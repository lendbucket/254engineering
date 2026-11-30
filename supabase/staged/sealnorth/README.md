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
| 02 | `02_the_firm_role_and_the_request_firm.sql` | `eng_firm` (no BYPASSRLS), `sn_request_firm()` from `request.jwt.claims`, the firm's read of its own `sn_firms` row | by hand | no |
| 03 | `03_every_firm_table_carries_its_firm.sql` | `firm_id` on 108 firm tables (not null) and 7 nullable ones, backfilled to firm one by a constant default, with no UPDATE | generated | no |
| 04 | `04_a_row_never_moves_between_firms.sql` | the immutability trigger on those 115 tables | generated | no |
| 05 | `05_a_child_names_only_its_own_firms_parent.sql` | 249 composite foreign keys on (firm_id, the reference), backed by unique (firm_id, the referenced columns) | generated | no |
| 06 | `06_the_firm_role_reads_and_writes_its_own_rows.sql` | one policy and the table grants per table, for `eng_firm` only | generated | no |
| 07 | `07_a_unique_key_is_unique_within_its_firm.sql` | 93 unique keys redrafted with firm_id first; 7 left for hand drafting, named in its header | generated | **yes**: Robert runs it in the SQL editor, per `docs/production-sitting-destructive.md` |

03 to 07 are written by `node scripts/sealnorth/stage-phase1.mjs` from a replay of the chain.
Edit the generator or `scripts/sealnorth/tenancy-classes.mjs`, never the output.

## Before they become migrations

1. Window 1's franchise migrations are on main, 0140 included.
2. The four franchise tables come out of `DEFERRED` in `tenancy-classes.mjs`, the generator is
   re-run, and the 13 franchise foreign keys and 4 franchise keys it skipped are drafted.
3. The seven files are renumbered after the last migration on main and moved into
   `supabase/migrations` on their own stage branch, each with its ledger entry.
4. They are applied to development first, the proof runs against the chain with no flag, and
   they reach production only in a sitting, 07 by Robert's hand.

The proof also needs the application side before it passes, which no migration provides: check A,
a firm path in `src/lib/supabase.ts` (`supabaseForFirm`). Today 150 files under `src` call
`supabaseAdmin()`.
