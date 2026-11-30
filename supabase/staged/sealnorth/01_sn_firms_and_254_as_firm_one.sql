/*
 * SEALNORTH PHASE 1, STAGED FILE 01: THE FIRM, AND 254 AS FIRM ONE.
 *
 * STAGED, NOT A MIGRATION. This file sits outside supabase/migrations on
 * purpose: nothing replays it, no ledger names it, and it has been applied to
 * no database. Robert, 2026-11-29: draft the phase 1 migrations and stage them
 * on the branch without applying anything to any database. They are numbered
 * into the chain only when window 1's franchise migrations are on main, so
 * the numbers cannot collide with 0140 or whatever follows it.
 *
 * WHAT IT ADDS. sn_firms, one row per engineering firm on the platform, and
 * 254 as its first row under a fixed id, so every later file can name it.
 *
 * WHAT IT DELIBERATELY DOES NOT HOLD. The firm's legal name, its registration
 * number, its engineers and its insurance. Those have one home today, the
 * register in src/config/credentials.ts, which firmName() and
 * registrationLine() derive from. Typing the name here would give it a second
 * home, the defect CLAUDE.md section 7 counts six times. They move into
 * sn_firm_registrations and its siblings in phase 2, as rows written by a
 * verification act (answer 2), and the register retires in the same commit.
 *
 * Status is the vocabulary section 4 of the scope gives. 254 is live.
 */
create table if not exists public.sn_firms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  status text not null check (status in ('applied', 'verifying', 'onboarding', 'live', 'suspended', 'ended')),
  created_at timestamptz not null default now()
);

comment on table public.sn_firms is
  'SealNorth: one row per engineering firm. Names and registrations live in the register until phase 2 moves them into sn_firm_registrations.';

insert into public.sn_firms (id, slug, status)
values ('00000000-0000-4000-8000-000000000254', '254', 'live')
on conflict (id) do nothing;

/* A firm is never deleted while anything names it; every firm_id references this with on delete restrict. */
create or replace function public.sn_forbid_firm_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'a firm is never deleted; it is ended (sn_firms.status)' using errcode = 'P0001';
end;
$$;

create trigger sn_firms_never_deleted before delete on public.sn_firms
  for each row execute function public.sn_forbid_firm_delete();

alter table public.sn_firms enable row level security;
revoke all on public.sn_firms from public, anon, authenticated;
revoke execute on function public.sn_forbid_firm_delete() from public, anon, authenticated;

/* Read back in the same file: firm one is there, under the fixed id. */
do $check$
begin
  if not exists (select 1 from public.sn_firms where id = '00000000-0000-4000-8000-000000000254' and slug = '254' and status = 'live') then
    raise exception 'staged 01: 254 is not firm one';
  end if;
end;
$check$;
