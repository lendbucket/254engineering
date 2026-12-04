/*
 * 0140: A FRANCHISEE WAITS FOURTEEN FULL DAYS AFTER IT RECEIVES THE FDD.
 *
 * Robert's add-on of 2026-11-29, item 1, and his ruling Fq3 of that evening
 * (issue #1, 7265982865): "Add the FDD receipt date and the FDD version to the
 * franchisee record. The 'Agreement signed' step cannot be met until 14 full
 * days after the receipt date."
 *
 * FOUR COLUMNS ON eng_franchisees, whole or not at all: the day this
 * franchisee received the FDD, the version it received as the record names it,
 * who recorded it, and when. The shape of 0128's agreement columns.
 *
 * ONE TRIGGER, the database's half of the rule the code asks first
 * (src/lib/franchisee-onboarding-rules.ts, agreementRefusal):
 *
 *   - once recorded, the FDD receipt does not change. A wrong day is corrected
 *     by an administrator in a sitting, the rule 0128 set for the agreement.
 *   - an agreement day may be written only when an FDD receipt is on record
 *     and the day is at least fifteen days after it: the receipt day plus the
 *     fourteen FULL days that follow it. Received 2026-12-01, the first day an
 *     agreement may be signed is 2026-12-16.
 *
 * THE TRIGGER ASKS ONLY WHEN THE AGREEMENT OR THE RECEIPT IS BEING WRITTEN,
 * never on any other update. A franchisee whose agreement was recorded before
 * this migration has no receipt, and a check constraint would refuse every
 * later change to that row, its status and office included. The onboarding
 * step reports such a row as not met and says why, which is the truth about it.
 *
 * WHAT THIS DOES NOT HOLD: the FDD's ISSUE date. That is configuration,
 * src/config/franchise-fdd.ts, recorded as not yet given (Fq1).
 *
 * ADDITIVE ONLY: four nullable columns, one check every existing row
 * satisfies, one trigger function and one trigger. Development only until
 * Robert's sitting.
 */

/* ------------------------------------------------------------- 0. the ground */
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'eng_franchisees' and column_name = 'agreement_signed_on') then
    raise exception 'eng: 0140 follows 0128, which adds agreement_signed_on to eng_franchisees. It does not exist here.';
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'eng_franchisees' and column_name = 'fdd_received_on') then
    raise exception 'eng: 0140 expects no fdd_received_on on eng_franchisees before it runs.';
  end if;
end;
$$;

/* --------------------------------------------------------- 1. the FDD receipt */
alter table eng_franchisees add column fdd_received_on date;
alter table eng_franchisees add column fdd_version text;
alter table eng_franchisees add column fdd_recorded_by uuid references eng_profiles (id) on delete restrict;
alter table eng_franchisees add column fdd_recorded_at timestamptz;
alter table eng_franchisees add constraint eng_franchisees_fdd_whole check (
  (fdd_received_on is null and fdd_version is null and fdd_recorded_by is null and fdd_recorded_at is null)
  or (fdd_received_on is not null and btrim(coalesce(fdd_version, '')) <> '' and fdd_recorded_by is not null and fdd_recorded_at is not null)
);

comment on column eng_franchisees.fdd_received_on is
  'The day this franchisee received the FDD. The agreement may be signed no earlier than fifteen days after it, the fourteen full days that follow (Robert, Fq3 of 2026-11-29). Written once. 0140.';
comment on column eng_franchisees.fdd_version is
  'The FDD version this franchisee received, as the record names it. Written with fdd_received_on. 0140.';

/* ------------------------------------------------------- 2. the fourteen days */
create or replace function eng_franchisee_fdd_wait_guard()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if tg_op = 'UPDATE' and old.fdd_received_on is not null
     and (new.fdd_received_on is distinct from old.fdd_received_on
          or new.fdd_version is distinct from old.fdd_version
          or new.fdd_recorded_by is distinct from old.fdd_recorded_by
          or new.fdd_recorded_at is distinct from old.fdd_recorded_at) then
    raise exception 'The FDD receipt is recorded once. A wrong day is corrected by an administrator in a sitting.';
  end if;
  if new.agreement_signed_on is not null
     and (tg_op = 'INSERT'
          or new.agreement_signed_on is distinct from old.agreement_signed_on
          or new.fdd_received_on is distinct from old.fdd_received_on) then
    if new.fdd_received_on is null then
      raise exception 'No FDD receipt is on record, so no agreement may be recorded: the agreement waits fourteen full days after the FDD is received.';
    end if;
    if new.agreement_signed_on < new.fdd_received_on + 15 then
      raise exception 'The FDD was received %, so the agreement cannot be signed before %, fourteen full days after it.',
        new.fdd_received_on, new.fdd_received_on + 15;
    end if;
  end if;
  return new;
end;
$fn$;

create trigger eng_franchisees_fdd_wait before insert or update on eng_franchisees
  for each row execute function eng_franchisee_fdd_wait_guard();

/* A trigger function only: nothing outside the database calls it (0102). */
revoke execute on function public.eng_franchisee_fdd_wait_guard() from public, anon, authenticated;

/* ------------------------------------------------------- 3. what must be true */
do $$
begin
  if (select count(*) from information_schema.columns
      where table_schema = 'public' and table_name = 'eng_franchisees'
        and column_name in ('fdd_received_on', 'fdd_version', 'fdd_recorded_by', 'fdd_recorded_at')) <> 4 then
    raise exception 'eng: 0140 expects the four FDD columns on eng_franchisees.';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'eng_franchisees_fdd_wait' and tgrelid = 'public.eng_franchisees'::regclass) then
    raise exception 'eng: 0140 expects the eng_franchisees_fdd_wait trigger.';
  end if;
end;
$$;
