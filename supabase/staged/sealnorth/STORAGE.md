# SealNorth phase 1: the storage proof, designed

Robert, 2026-11-30 overnight: the storage proof design, with nothing applied to any database.
This is that design. It has two halves. The first runs now, against a replay. The second needs
staged 01, 02 and 09 applied to development. Window 1's franchise migrations reached main in
`cbe56f9` and this branch merged it on 2026-12-03; the chat applies the three files to development
and posts the three reads below on issue #1, and the probe runs only on Robert's word after that.

## What storage holds today

The chain creates 12 private buckets: `eng-documents`, `eng-engineer-drafts`, `eng-evidence`,
`eng-franchisee-certificates`, `eng-insurance`, `eng-messages`, `eng-onboarding`,
`eng-partner-assets`, `eng-partner-branding`, `eng-protocol-sources`, `eng-seals` and
`eng-uploads`. `storage.objects` has row level security on and no policy names any of them, so only
the service role reaches an object. Every read and write goes through `supabaseAdmin()`, and the 18
signed URLs in `src` are minted with it.

No object key carries a firm. Keys lead with a file id (`<file_id>/<document_id>.pdf`), a person's
id (`<profile_id>/<kind>/<id>.png`), a partner or franchisee id, a thread id, or a fixed word
(`policies/`, `orders/`).

## The rule, in staged 09

An object belongs to the firm whose id is its key's first folder. A key whose first folder is not a
firm's id is firm one's, because every object written before phase 1 is 254's. Nothing is moved and
no key or `storage_key` column is rewritten. From phase 1 a firm client writes `<firm id>/...`, and
the write check refuses any other key from it. So a firm two upload that forgot its prefix is
refused, not filed as 254's.

**The trap, which the proof injects.** The firm role reads only its own `sn_firms` row. If the policy asked
"is this folder some firm's id" as the firm role, firm one would see no other firm and would class
firm two's objects as its own legacy objects. So `sn_object_firm()` is SECURITY DEFINER and reads
`sn_firms` as its owner. With it made invoker, the proof shows firm one reading firm two's object
in all 12 buckets.

**What that costs, and the ruling.** Route L of the main proof forbids the firm role any SECURITY
DEFINER function. The function reaches no row. What it gives away is an answer to "is this uuid a
firm's id", for any uuid the caller guesses. Robert's answer 4 of 2026-11-30 (issue #1,
7279814076) took the exemption: `sn_object_firm(text)` is named in `PERMITTED_DEFINER` in
`scripts/sealnorth/tenancy-classes.mjs`, counted and pinned at one, and route L fails if the entry
stops matching a function, or if the function stops returning a uuid or names any table but
`sn_firms`. The two designs it was set against, kept for the reasoning:

| Design | Definer | What it costs |
| --- | --- | --- |
| Legacy rule by `sn_object_firm()` (staged 09), **ruled** | yes, one, exempted by name in L | a firm can check whether a uuid it guesses is a firm's id |
| Legacy rule by `created_at` before the cutover | no | a cutover time fixed at the sitting, and an object 254's old deploy writes after it but before the new deploy is lost to 254 |
| Move every legacy object under `<firm one>/` | no | a destructive move of every object and of every key column that names one, by Robert's hand |

**Overwriting a legacy key.** The write check means that from the deploy, firm one also writes under
its prefix. Overwriting a legacy key from the firm client (`own-document-seal.ts` uploads its
drafts with `upsert: true`) is refused, so the deploy that moves a caller to the firm path also
moves its key to the prefix.

## Half one: against the replay, now

`scripts/proofs/a-firm-reads-only-its-own-storage-objects.mjs` replays the chain, applies 01, 02 and 09,
turns row level security on in the replay's `storage.objects` stub (Supabase already has it on), and
writes four objects into each of the 12 buckets: two in the legacy shapes, one under firm one's
prefix, and one under firm two's. It then asserts:

- firm two sees its own object in all 12 buckets, and no legacy or firm one object;
- firm one sees its own and every legacy object (36), and no firm two object;
- a request carrying no firm sees nothing;
- firm two may write under its own prefix, and may not write an unprefixed key, a key under firm one's
  prefix, or a key in a bucket the policy does not name;
- firm two may not rename a legacy object into its prefix, overwrite firm one's object, or delete a
  legacy object, and may delete its own;
- the server still reaches all 48.

PASS on 2026-11-30. Injected four ways, each read for which line went red:

1. `sn_object_firm` made invoker: "and no firm two object" went red in all 12 buckets.
2. `eng-seals` dropped from the read side: 11 of 12, and 33 of 36.
3. The write check's prefix clause removed: the unprefixed and firm one prefixed writes went
   through.
4. The firm clause removed from the read side: five lines went red, including the request with no
   firm seeing all 48. The overwrite line stayed green, because the write check refuses it too, so
   that line has two guards and the proof says which.

## Half two: against development, when Robert says

Nothing here has run, and none of it runs before staged 01, 02 and 09 are applied to development.
This half proves what the replay cannot: whether the Storage API runs a firm token as `eng_firm`.

**Before it runs, three reads on development, written down with who read them and when:**

1. Whether Supabase permits 09's grants: `grant select, insert, update, delete on storage.objects to
   eng_firm`, and `grant eng_firm to supabase_storage_admin`. Supabase owns `storage.objects` as
   `supabase_storage_admin`, so `postgres` may not hold the grant option. If it does not, 09 fails at
   apply, loudly, and the design changes before anything else.
2. Whether the project verifies a token signed by the firm's imported standby key before that
   key is rotated in. The chat read both projects on 2026-11-30 (issue #1, 7279828804): each signs
   with an ECC P-256 current key, lists the legacy HS256 secret only as a previous key, and has no
   standby key. Robert's answer 2 (7279814076) put the firm token on the standby key, ES256, from
   `SUPABASE_FIRM_SIGNING_KEY`. Importing the key is a console step on each project, by Robert or
   the chat, and nothing here does it.
3. Which header decides the role at the gateway when the apikey is the service role key and the
   bearer is a firm token. `assertFirmClient` refuses the wrong answer, and this read says whether it
   would.

**The probe.** It is `scripts/sealnorth/storage-probe.mjs`, written 2026-12-03 and run nowhere
until the chat has posted the three reads and Robert's word to run it is on issue #1 (his answers 1
to 4 to 7376724558). It refuses without `--word <that comment id>`, refuses any project but
development by ref, and takes its service role client from `db-target.mjs` with `neverProduction`.
It uses two firm clients minted by `supabaseForFirm`: firm one and a probe firm,
`5e000000-0000-4000-8000-000000000003`, slug `storage-probe`.

**The probe firm's row is written once and kept** (Robert's answer 1). This design first said the
run writes and removes it, and staged 01's `sn_firms_never_deleted` refuses every delete on
`sn_firms`, so that teardown would have failed on its own row and left a new one each run. The row
is written with `on conflict do nothing`, reused by every run, and set to `ended` with `--end` when
the proof is done. The policies read the key's folder and the token's firm, never the status.

For each of the 12 buckets:

| Step | As | Expected |
| --- | --- | --- |
| upload `<probe firm>/probe-<run>.pdf` | probe firm | written |
| download it, sign a URL for it, list `<probe firm>/` | probe firm | each succeeds |
| download, sign, list, move, copy and remove it | firm one | each refused or empty, never the object |
| download a legacy object 254 already holds, sign a URL for it, list the bucket root | probe firm | each refused or empty |
| upload an unprefixed key, and one under firm one's prefix | probe firm | refused |
| `assertFirmClient` on both clients | | accepted, firm and role as minted |
| `assertFirmClient` on `supabaseAdmin()` | | refused, naming `service_role` |

A signed URL is a capability once minted, so the refusal that matters is at minting. The probe asks
for one and expects an error, and it never fetches a URL it was given for an object that is not its
own.

**Teardown** is what CLAUDE.md section 6b permits: the run removes the objects it created, on development, by
prefix through the service role, along with every key a wrongly allowed move, copy or upload could
have made, then reads back that nothing under `<probe firm>/` and no such key remains. A failed
removal fails the run. The read-back is its own pass. The probe firm's row stays.

**Its prediction**, stated before it runs: 12 buckets, every probe firm step written or readable,
every firm one step and every cross-firm step refused, 0 objects left under the probe prefix.

**Its injections**, after the first green, in two parts. Each part replaces a policy on development,
which is destructive SQL and so Robert's in the SQL editor, with the restore written beside it:

1. 09's object policy replaced with one whose read side is `using (true)`. Every cross-firm step
   must go red. A proof that reads only refusals would stay green under the opposite injection, so
   this is the one that tests them.
2. The object policy dropped. Every refusal stays green, because with no policy the firm role reaches
   nothing, and the probe firm's own steps go red. That shows the green steps were reached through
   the policy and not past it.

09 is then restored, and the run is repeated and must be green.
