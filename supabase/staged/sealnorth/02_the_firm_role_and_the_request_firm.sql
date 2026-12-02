/*
 * SEALNORTH PHASE 1, STAGED FILE 02: THE FIRM ROLE, AND THE FIRM A REQUEST CARRIES.
 *
 * Staged, applied to no database (see 01).
 *
 * Today every query in src runs as service_role through supabaseAdmin(), and
 * service_role bypasses row level security. So the boundary between two firms
 * would be every one of 150 files remembering a filter. Scope section 1,
 * question 1, ruled yes: a second server side path, a role with no BYPASSRLS,
 * reached by a short lived JWT the server mints per request carrying the firm.
 *
 * eng_firm. NOLOGIN, NOINHERIT, NOBYPASSRLS. PostgREST reaches it through the
 * JWT's role claim, which needs the authenticator role to be granted it. That
 * role exists on Supabase and not in a replay, so the grant is conditional.
 * Minting the JWT, and the server path that uses it, is phase 1 application
 * code (src/lib/supabase.ts), not this file.
 *
 * sn_request_firm(). Reads the firm from the same setting Supabase's
 * auth.jwt() reads, request.jwt.claims, and returns null when there is none.
 * A claim that is not a uuid raises, so a malformed token fails closed. Every
 * policy in staged file 06 compares against it, and a null compares as
 * unknown, so a request carrying no firm sees nothing.
 */
do $role$
begin
  if not exists (select 1 from pg_roles where rolname = 'eng_firm') then
    create role eng_firm nologin noinherit nobypassrls;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticator') then
    grant eng_firm to authenticator;
  end if;
end;
$role$;

grant usage on schema public to eng_firm;

create or replace function public.sn_request_firm()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'firm_id', '')::uuid
$$;

comment on function public.sn_request_firm() is
  'SealNorth: the firm the current request carries, from request.jwt.claims. Null when there is none.';

revoke execute on function public.sn_request_firm() from public, anon, authenticated;
grant execute on function public.sn_request_firm() to eng_firm, service_role;

/*
 * sn_whoami(). Who the database thinks the caller is: the role the request
 * runs as and the firm it carries. assertFirmClient in src/lib/supabase.ts
 * calls it before a firm client's first query and refuses anything but
 * eng_firm with the expected firm, so a client the gateway quietly ran as the
 * service role is caught before it reads a row. It returns two facts about the
 * caller and reads no table.
 */
create or replace function public.sn_whoami()
returns table (role text, firm_id uuid)
language sql
stable
set search_path = ''
as $$
  select current_user::text, public.sn_request_firm()
$$;

comment on function public.sn_whoami() is
  'SealNorth: the role the current request runs as and the firm it carries. Reads no table.';

revoke execute on function public.sn_whoami() from public, anon, authenticated;
grant execute on function public.sn_whoami() to eng_firm, service_role;

/* The firm role reads its own firm's row and nothing else in sn_firms. */
grant select on public.sn_firms to eng_firm;
create policy sn_firms_own_row on public.sn_firms for select to eng_firm
  using (id = (select public.sn_request_firm()));

/* Read back: the role cannot bypass row level security and is not a superuser. */
do $check$
begin
  if exists (select 1 from pg_roles where rolname = 'eng_firm' and (rolbypassrls or rolsuper or rolcanlogin)) then
    raise exception 'staged 02: eng_firm can bypass row level security, is a superuser, or can log in';
  end if;
end;
$check$;
