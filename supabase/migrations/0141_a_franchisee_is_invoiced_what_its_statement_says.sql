/*
 * 0141: A FRANCHISEE IS INVOICED WHAT ITS STATEMENT SAYS, ONCE A MONTH.
 *
 * Robert's add-on of 2026-11-29, item 2: "From the existing statements, each
 * franchisee gets one Stripe invoice a month: royalty 7%, brand fund 2%, and
 * the $400 technology fee. Every line matches the statement to the cent ...
 * Paid, open and failed invoices show on the franchisee record and the
 * franchisor report ... Build and prove it in Stripe test mode only." Item 3:
 * a franchisee with no Stripe customer or no billing email is a plain
 * sentence, never a zero.
 *
 * THE ACCOUNT is Craftline Brands Franchising LLC's own Stripe account
 * (src/config/franchise-billing.ts), never 254 Engineering LLC's. Nothing in
 * this migration names an account; the refs it holds are whatever the
 * franchisor's key made, and livemode says which mode.
 *
 * 1. THREE COLUMNS ON eng_franchisees: the billing email, the Stripe customer
 *    made from it, and that customer's mode. A customer is never recorded
 *    without the email it was made from, and once recorded it does not change
 *    (a wrong one is corrected by an administrator in a sitting).
 *
 * 2. eng_franchise_invoices: one row per franchisee per month, the Stripe
 *    invoice made for it and the statement's cents copied onto it. The cents,
 *    the month, the franchisee and the invoice ref are written once; only how
 *    the invoice STANDS in Stripe moves (its status, whether a payment failed,
 *    what was paid, when it was last read). It is never deleted: an invoice is
 *    a financial record, voided in Stripe rather than removed here.
 *
 * ADDITIVE ONLY: three nullable columns with checks every existing row
 * satisfies, one table, two trigger functions and two triggers. Development
 * only until Robert's sitting.
 */

/* ------------------------------------------------------------- 0. the ground */
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'eng_franchisees' and column_name = 'fdd_received_on') then
    raise exception 'eng: 0141 follows 0140, which adds fdd_received_on to eng_franchisees. It does not exist here.';
  end if;
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'eng_franchise_invoices') then
    raise exception 'eng: 0141 expects no eng_franchise_invoices before it runs.';
  end if;
end;
$$;

/* ---------------------------------------------- 1. who a franchisee is billed as */
alter table eng_franchisees add column billing_email text;
alter table eng_franchisees add column stripe_customer_ref text;
alter table eng_franchisees add column stripe_customer_livemode boolean;
alter table eng_franchisees add constraint eng_franchisees_billing_email_shape check (
  billing_email is null or (billing_email = lower(btrim(billing_email)) and billing_email like '%_@_%._%' and length(billing_email) <= 254)
);
alter table eng_franchisees add constraint eng_franchisees_stripe_customer_whole check (
  (stripe_customer_ref is null and stripe_customer_livemode is null)
  or (stripe_customer_ref like 'cus\_%' and stripe_customer_livemode is not null and billing_email is not null)
);

comment on column eng_franchisees.billing_email is
  'Where the franchisor bills this franchisee, as recorded by an administrator. The Stripe customer is made from it. 0141.';
comment on column eng_franchisees.stripe_customer_ref is
  'The franchisee as a customer on Craftline Brands Franchising LLC''s own Stripe account, never 254''s. Written once. 0141.';

create or replace function eng_franchisee_billing_guard()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if old.stripe_customer_ref is not null
     and (new.stripe_customer_ref is distinct from old.stripe_customer_ref
          or new.stripe_customer_livemode is distinct from old.stripe_customer_livemode) then
    raise exception 'The franchisee''s Stripe customer is recorded once. A wrong one is corrected by an administrator in a sitting.';
  end if;
  return new;
end;
$fn$;

create trigger eng_franchisees_billing_guard before update on eng_franchisees
  for each row execute function eng_franchisee_billing_guard();

/* ---------------------------------------------------------- 2. the invoices */
create table eng_franchise_invoices (
  id uuid primary key default gen_random_uuid(),
  franchisee_id uuid not null references eng_franchisees (id) on delete restrict,
  month text not null check (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  stripe_invoice_ref text not null unique check (stripe_invoice_ref like 'in\_%'),
  stripe_invoice_number text,
  hosted_invoice_url text,
  livemode boolean not null,
  royalty_cents integer not null check (royalty_cents >= 0),
  brand_fund_cents integer not null check (brand_fund_cents >= 0),
  technology_fee_cents integer check (technology_fee_cents is null or technology_fee_cents >= 0),
  total_cents integer not null check (total_cents > 0),
  stripe_status text not null check (stripe_status in ('draft', 'open', 'paid', 'uncollectible', 'void')),
  payment_failed boolean not null default false,
  amount_paid_cents integer not null default 0 check (amount_paid_cents >= 0),
  issued_by uuid not null references eng_profiles (id) on delete restrict,
  issued_at timestamptz not null default now(),
  status_read_at timestamptz not null default now(),
  constraint eng_franchise_invoices_one_a_month unique (franchisee_id, month),
  constraint eng_franchise_invoices_lines_add_up check (total_cents = royalty_cents + brand_fund_cents + coalesce(technology_fee_cents, 0)),
  constraint eng_franchise_invoices_paid_within check (amount_paid_cents <= total_cents),
  constraint eng_franchise_invoices_failed_is_open check (not payment_failed or stripe_status = 'open')
);

create index eng_franchise_invoices_month on eng_franchise_invoices (month);

comment on table eng_franchise_invoices is
  'One Stripe invoice per franchisee per month, on the franchisor''s own account, with the statement''s cents copied onto it (Robert''s add-on of 2026-11-29, item 2). Only its standing in Stripe moves; never deleted. 0141.';

alter table eng_franchise_invoices enable row level security;
revoke all on eng_franchise_invoices from public, anon, authenticated;

create or replace function eng_franchise_invoice_guard()
returns trigger
language plpgsql
set search_path = ''
as $fn$
begin
  if tg_op = 'DELETE' then
    raise exception 'A franchise invoice is a financial record and is never deleted. Void it in Stripe; its standing is read back here.';
  end if;
  if new.id is distinct from old.id
     or new.franchisee_id is distinct from old.franchisee_id
     or new.month is distinct from old.month
     or new.stripe_invoice_ref is distinct from old.stripe_invoice_ref
     or new.livemode is distinct from old.livemode
     or new.royalty_cents is distinct from old.royalty_cents
     or new.brand_fund_cents is distinct from old.brand_fund_cents
     or new.technology_fee_cents is distinct from old.technology_fee_cents
     or new.total_cents is distinct from old.total_cents
     or new.issued_by is distinct from old.issued_by
     or new.issued_at is distinct from old.issued_at then
    raise exception 'A franchise invoice''s month, amounts and Stripe invoice are written once. Only how it stands in Stripe is read back.';
  end if;
  return new;
end;
$fn$;

create trigger eng_franchise_invoices_guard before update or delete on eng_franchise_invoices
  for each row execute function eng_franchise_invoice_guard();

/* Trigger functions only: nothing outside the database calls them (0102). */
revoke execute on function public.eng_franchisee_billing_guard(), public.eng_franchise_invoice_guard() from public, anon, authenticated;

/* ------------------------------------------------------- 3. what must be true */
do $$
begin
  if (select count(*) from information_schema.columns
      where table_schema = 'public' and table_name = 'eng_franchisees'
        and column_name in ('billing_email', 'stripe_customer_ref', 'stripe_customer_livemode')) <> 3 then
    raise exception 'eng: 0141 expects the three billing columns on eng_franchisees.';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'eng_franchise_invoices_guard' and tgrelid = 'public.eng_franchise_invoices'::regclass) then
    raise exception 'eng: 0141 expects the eng_franchise_invoices_guard trigger.';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'eng_franchisees_billing_guard' and tgrelid = 'public.eng_franchisees'::regclass) then
    raise exception 'eng: 0141 expects the eng_franchisees_billing_guard trigger.';
  end if;
end;
$$;
