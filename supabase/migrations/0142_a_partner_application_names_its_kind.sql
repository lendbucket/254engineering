/*
 * ===========================================================================
 * 0142: A PARTNER APPLICATION NAMES ITS KIND.
 * Robert's add-on of 2026-12-28 (P2, "Make it one program"), plan 8160182249.
 * ===========================================================================
 *
 * The partner program takes roofers first and then realtors, brokerages,
 * property managers, lenders, builders and investors. Applications have been
 * roofer only since 0113. Since 0117 every roofer only column (crew count,
 * roofs a year, work mix and the rest) is nullable and its check allows null,
 * so a realtor's row already fits the table. What it lacked is a word for
 * what the applicant is, and the four answers Robert's application asks of
 * every kind: the cities worked, a licence number, and the work needed.
 *
 *   partner_type    which kind of business applied. Existing rows are
 *                   roofers, so the default is 'roofer' and the backfill is
 *                   the default itself, with nothing guessed.
 *   cities          the cities the applicant works in, as typed.
 *   license_number  the licence the applicant names, as typed. For a
 *                   realtor it is the TREC licence that B4 will check; that
 *                   check and its record are 0143, not this file.
 *   work_needed     what the applicant's customers most often need, in
 *                   their words.
 *
 * The table keeps its name. Renaming eng_roofer_applications would touch
 * every read, the RPC and the audit action names for no change in meaning,
 * and the constraint names already carry it. The column is the vocabulary.
 *
 * The intake function learns the four fields and maps the kind onto the
 * prospect vertical 0123 allows: roofer is roofer, realtor and brokerage are
 * real_estate, lender is lender, and property manager, builder and investor
 * are other. A roofer's sign up writes exactly what it wrote before.
 *
 * Additive only: one column with a default, three nullable columns, two
 * checks, and a replaced function. No row is deleted or rewritten beyond the
 * default.
 */

alter table eng_roofer_applications
  add column partner_type   text not null default 'roofer',
  add column cities         text[],
  add column license_number text,
  add column work_needed    text;

alter table eng_roofer_applications
  add constraint eng_roofer_applications_partner_type_known check (partner_type in (
    'roofer', 'realtor', 'brokerage', 'property_manager', 'lender', 'builder', 'investor'
  )),
  add constraint eng_roofer_applications_partner_answers_bounded check (
    (cities is null or cardinality(cities) between 1 and 40)
    and (license_number is null or length(btrim(license_number)) between 1 and 40)
    and (work_needed is null or length(btrim(work_needed)) between 1 and 2000)
  );

comment on column eng_roofer_applications.partner_type is
  'The kind of business that applied (0142). Every row before 0142 is a roofer.';

/* ------------------------------------------------------------- the intake */

create or replace function public.eng_take_roofer_application(p jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $fn$
declare
  v_id        uuid := (p->>'id')::uuid;
  v_account   uuid := nullif(p->>'account_id', '')::uuid;
  v_kind      text := coalesce(nullif(p->>'partner_type', ''), 'roofer');
  v_vertical  text;
  v_cities    text[];
  v_existing  uuid;
  v_prospect  uuid;
  v_today     date := (now() at time zone 'America/Chicago')::date;
begin
  if v_account is null then
    raise exception 'eng: a partner application since 0117 names the account its sign up opened' using errcode = '23514';
  end if;

  v_vertical := case v_kind
    when 'roofer' then 'roofer'
    when 'realtor' then 'real_estate'
    when 'brokerage' then 'real_estate'
    when 'lender' then 'lender'
    else 'other'
  end;

  if jsonb_typeof(p->'cities') = 'array' then
    select array_agg(btrim(c)) into v_cities
      from jsonb_array_elements_text(p->'cities') as c
     where btrim(c) <> '';
  end if;

  /* Already on the sales list, by the same rule 0112's unique key uses. */
  select id into v_existing
    from public.eng_prospects
   where name_normalized = public.eng_crm_normalize_name(p->>'legal_name')
     and phone_normalized = public.eng_crm_normalize_phone(p->>'phone')
   limit 1;
  v_prospect := coalesce(v_existing, gen_random_uuid());

  insert into public.eng_roofer_applications (
    id, legal_name, owner_name, email, phone, landing_path, referrer, user_agent, prospect_id, account_id,
    partner_type, cities, license_number, work_needed
  ) values (
    v_id, p->>'legal_name', p->>'owner_name', p->>'email', p->>'phone',
    nullif(p->>'landing_path', ''), nullif(p->>'referrer', ''), nullif(p->>'user_agent', ''), v_prospect, v_account,
    v_kind, v_cities, nullif(btrim(p->>'license_number'), ''), nullif(btrim(p->>'work_needed'), '')
  );

  if v_existing is null then
    insert into public.eng_prospects (
      id, company, contact_name, phone, email, prospect_type, vertical, follow_up_on,
      next_action_at, next_action_kind, created_by, roofer_application_id
    ) values (
      v_prospect, p->>'legal_name', p->>'owner_name', p->>'phone', p->>'email', v_vertical, v_vertical,
      v_today, now(), 'review_application', null, v_id
    );
  else
    update public.eng_prospects
       set next_action_at = now(), next_action_kind = 'review_application',
           follow_up_on = least(coalesce(follow_up_on, v_today), v_today)
     where id = v_prospect and status = 'open';
  end if;

  insert into public.eng_prospect_sources (prospect_id, source, source_record_id, raw)
  values (v_prospect, 'roofer_application', v_id::text, p - 'user_agent');

  return jsonb_build_object('application_id', v_id, 'prospect_id', v_prospect, 'existing_prospect', v_existing is not null);
end;
$fn$;

revoke execute on function public.eng_take_roofer_application(jsonb) from public, anon, authenticated;
grant execute on function public.eng_take_roofer_application(jsonb) to service_role;

/* ------------------------------------------------------------- closing checks */

do $$
begin
  if (select count(*) from information_schema.columns
       where table_schema = 'public' and table_name = 'eng_roofer_applications'
         and column_name in ('partner_type', 'cities', 'license_number', 'work_needed')) <> 4 then
    raise exception 'eng: 0142 expects the four partner columns after it runs.';
  end if;
  if exists (select 1 from public.eng_roofer_applications where partner_type is distinct from 'roofer') then
    raise exception 'eng: 0142 expects every existing application to read roofer after it runs.';
  end if;
  if (select count(*) from pg_constraint
       where conname in ('eng_roofer_applications_partner_type_known', 'eng_roofer_applications_partner_answers_bounded')) <> 2 then
    raise exception 'eng: 0142 expects its two checks after it runs.';
  end if;
  if position('v_vertical' in pg_get_functiondef('public.eng_take_roofer_application(jsonb)'::regprocedure)) = 0 then
    raise exception 'eng: 0142 expects eng_take_roofer_application to map the kind onto a vertical after it runs.';
  end if;
end $$;
