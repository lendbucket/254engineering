# SealNorth phase 1, staged

Robert, 2026-11-29: draft the phase 1 migrations, starting with `sn_firms` and 254 as firm one,
and stage them on the branch without applying anything to any database. The full build starts
the moment window 1's franchise migrations are on main.

**Nothing here has been applied to any database.** These files sit outside
`supabase/migrations`, so no replay, no ledger entry in `supabase/applied.mjs` and no audit reads
them as part of the chain. The only thing that runs them is
`scripts/proofs/a-second-firm-reaches-none-of-254s-rows.mjs --staged`, against a throwaway PGlite
replay.

## The order they apply in

| # | File | What it does | Written | Destructive |
| --- | --- | --- | --- | --- |
| 01 | `01_sn_firms_and_254_as_firm_one.sql` | `sn_firms`, and 254 as firm one under the fixed id `00000000-0000-4000-8000-000000000254` | by hand | no |
| 02 | `02_the_firm_role_and_the_request_firm.sql` | `eng_firm` (no BYPASSRLS), `sn_request_firm()` from `request.jwt.claims`, `sn_whoami()` for the firm client's self check, the firm's read of its own `sn_firms` row | by hand | no |
| 03 | `03_every_firm_table_carries_its_firm.sql` | `firm_id` on 108 firm tables (not null) and 7 nullable ones, backfilled to firm one by a constant default, with no UPDATE | generated | no |
| 04 | `04_a_row_never_moves_between_firms.sql` | the immutability trigger on those 115 tables | generated | no |
| 05 | `05_a_child_names_only_its_own_firms_parent.sql` | 249 composite foreign keys on (firm_id, the reference), backed by unique (firm_id, the referenced columns) | generated | no |
| 06 | `06_the_firm_role_reads_and_writes_its_own_rows.sql` | one policy and the table grants per table, for `eng_firm` only | generated | no |
| 07 | `07_each_firm_key_lands_beside_its_firmless_key.sql` | 97 unique indexes on (firm_id, the key), each beside the firmless key it replaces, so both conflict targets resolve | generated | no |
| 09 | `09_a_firm_reads_only_its_own_objects.sql` | a firm reads and writes only storage objects under its own prefix, and an object with no firm prefix is 254's. Its one SECURITY DEFINER function, `sn_object_firm(text)`, is permitted by name in route L on Robert's answer 4 of 2026-11-30. It needs only 01 and 02, applies in the same sitting as 01 to 07, and lands before 08 when renumbered (`STORAGE.md`) | by hand | no |
| | **the deploy** | the 20 upserts in `src` that name a redrafted key name `firm_id` too | | |
| 08 | `08_the_firmless_keys_go.sql` | each of the 99 firmless keys dropped; 07's index becomes the constraint under the old name. The two keys other tables reference become `primary key (firm_id, ...)`, with each reference rebuilt under its original delete rule | generated | **yes**: Robert runs it in the SQL editor, per `docs/production-sitting-destructive.md`, after the deploy is live |

03 to 08 are written by `node scripts/sealnorth/stage-phase1.mjs` from a replay of the chain.
Edit the generator or `scripts/sealnorth/tenancy-classes.mjs`, never the output.

**Why 07 and 08 are two files.** An upsert names its conflict target, and Postgres accepts it only
when an index matches exactly. Replacing a key in one step would make all 20 of those upserts fail
between the migration and the deploy. `scripts/proofs/a-firm-key-lands-before-its-firmless-key-goes.mjs`
proves the order by asking the planner about every upsert it sweeps from `src`: after 07, both the
target `src` names today and the one with `firm_id` first resolve; after 08, only the second does.

**One key stays unique across the platform**, on Robert's answer 1 of 2026-11-29: `eng_profiles(id)`,
because one sign-in is one person in one firm. It is named in `PLATFORM_UNIQUE` in
`tenancy-classes.mjs`, pinned at one, and the proof fails if the name stops matching a real key.

## Before they become migrations

1. Window 1's franchise migrations are on main, 0140 included.
2. The four franchise tables come out of `DEFERRED` in `tenancy-classes.mjs`, the generator is
   re-run, and the 13 franchise foreign keys and 4 franchise keys it skipped are drafted.
3. 01 to 07 are renumbered after the last migration on main and moved into `supabase/migrations`
   on their own stage branch, each with its ledger entry. 08 goes on a later branch of its own,
   because it merges only after the deploy that names `firm_id` in the upserts.
4. They are applied to development first and the proofs run against the chain with no flag. They
   reach production only in a sitting: 01 to 07 in one, then the deploy, then 08 by Robert's hand.

The proof also needs the application side before it passes, which no migration provides: check A.
`supabaseForFirm` is drafted in `src/lib/supabase.ts` (2026-11-30) and nothing calls it.
`scripts/sealnorth/admin-callers.mjs` marks each of the 150 files that call `supabaseAdmin()`:
135 move to the firm path and 15 stay on the platform path. Check A's second line counts how
many of the 135 have moved, and today that is 0.
