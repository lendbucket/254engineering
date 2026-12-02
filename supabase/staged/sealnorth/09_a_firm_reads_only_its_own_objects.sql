/*
 * SEALNORTH PHASE 1, STAGED FILE 09: A FIRM READS AND WRITES ONLY ITS OWN
 * STORAGE OBJECTS.
 *
 * Staged, applied to no database (see 01). Written by hand. It depends only on
 * 01 and 02, so it applies in the first sitting with 01 to 07; when the staged
 * files are renumbered into migrations it lands before 08.
 *
 * Today the twelve eng- buckets are private, storage.objects has row level
 * security on and no policy names them, so only the service role reaches an
 * object. No object key carries a firm: keys lead with a file id, a person's
 * id, a partner's id, or a fixed word such as `policies/` or `orders/`.
 *
 * THE RULE. An object belongs to the firm whose id is its key's first folder.
 * Every object written before phase 1 is 254's, because 254 is the only firm,
 * so a key whose first folder is not the id of a firm in sn_firms is firm
 * one's. Nothing is moved and no key is rewritten. From phase 1 a firm's
 * client writes `<firm id>/...`, and the policy refuses any other key from
 * it, so a firm two upload that forgot its prefix is refused rather than filed
 * as 254's.
 *
 * WHY sn_object_firm() IS SECURITY DEFINER, AND IT IS THE TRAP IN THIS FILE.
 * The firm role reads only its own sn_firms row (02). Asked as the firm role,
 * "is this first folder some firm's id" sees no other firm, so firm one would
 * class firm two's objects as its own legacy objects and read every one of
 * them. The function reads sn_firms as its owner instead. It returns a uuid
 * and reads nothing else; the proof injects the invoker version and watches
 * firm one reach firm two's objects.
 *
 * NOT DONE HERE, BECAUSE A REPLAY CANNOT SAY WHETHER SUPABASE PERMITS IT.
 * storage.objects belongs to supabase_storage_admin on Supabase, and the
 * Storage API switches to the JWT's role on that connection. So the grants
 * below and the membership grant are the part a development read decides:
 * docs for that read are in STORAGE.md beside this file.
 */
create or replace function public.sn_object_firm(object_name text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select f.id from public.sn_firms f where f.id::text = split_part(object_name, '/', 1)),
    '00000000-0000-4000-8000-000000000254'::uuid
  )
$$;

comment on function public.sn_object_firm(text) is
  'SealNorth: the firm a storage object belongs to, from its key''s first folder; a key led by no firm id is firm one''s (every object before phase 1 is 254''s).';

revoke execute on function public.sn_object_firm(text) from public, anon, authenticated;
grant execute on function public.sn_object_firm(text) to eng_firm, service_role;

do $grants$
begin
  if exists (select 1 from pg_roles where rolname = 'supabase_storage_admin') then
    grant eng_firm to supabase_storage_admin;
  end if;
end;
$grants$;

grant usage on schema storage to eng_firm;
grant select, insert, update, delete on storage.objects to eng_firm;
grant select on storage.buckets to eng_firm;

create policy sn_firm_objects on storage.objects for all to eng_firm
  using (
    bucket_id = any (array[
      'eng-documents', 'eng-engineer-drafts', 'eng-evidence', 'eng-franchisee-certificates',
      'eng-insurance', 'eng-messages', 'eng-onboarding', 'eng-partner-assets',
      'eng-partner-branding', 'eng-protocol-sources', 'eng-seals', 'eng-uploads'
    ])
    and public.sn_object_firm(name) = (select public.sn_request_firm())
  )
  with check (
    bucket_id = any (array[
      'eng-documents', 'eng-engineer-drafts', 'eng-evidence', 'eng-franchisee-certificates',
      'eng-insurance', 'eng-messages', 'eng-onboarding', 'eng-partner-assets',
      'eng-partner-branding', 'eng-protocol-sources', 'eng-seals', 'eng-uploads'
    ])
    and split_part(name, '/', 1) = (select public.sn_request_firm())::text
  );

/* The firm role reads which buckets exist, which the Storage API asks before an upload. */
create policy sn_firm_buckets on storage.buckets for select to eng_firm using (true);
