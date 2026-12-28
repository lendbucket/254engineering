# Backlog

Work that has been identified and deliberately not built yet. Nothing here is a
commitment to a date. An item earns a place on this list by having a stated
reason and, where one exists, the concrete incident that produced it.

## OUTSIDE PROOF: THE THIRD-PARTY LISTINGS, MOSTLY NOT CHECKED

Robert's add-ons of 2026-12-28 (issue #1, 8167192418, item 7, and the digest
add-on, item 4, U10). The checklist and the status of each listing are in
`docs/outside-proof.md`. One was read live (the TBPELS roster, whose address and
phone differ from the site's) and one was read missing (BBB). The rest need a
sign-in or a script and wait on Robert. Nothing on the site may claim a listing
on the strength of that file.

## THE X BOOKMARKS DIGEST, 2026-12-28: IDEAS SORTED, NONE BUILT

Robert's order of 2026-12-28 (17:02 Central): read every X bookmark and apply
it to 254, Sealed Engineering and StampMyPlans. The record is
`docs/x-bookmarks-digest.md`: what was read and what was not, where Google
overrules a bookmark, and three lists (use it, already have it, leave it out
and why). Nothing in it is built. Content items go through section 8 first.

## SEALNORTH: THE PLATFORM LICENSED TO OTHER REGISTERED FIRMS, SCOPED, NOT BUILT

Robert's ruling of 2026-11-29 (issue #1, 7265982865): build the white label for
other TBPELS registered firms, scoping pass first, report only. The scope is
`docs/sealnorth/scope.md`: all 130 tables derived from the migrations, every
single-firm assumption in src with its file, sealing across firms, sign-up,
billing, the staff role, shared database against one project per firm, and a
phased plan. Not built. Robert answered all sixteen questions in its section 9
"yes, as recommended" on 2026-11-29. Phase 1 runs alone and starts only after
window 1's franchise migrations are on main. The SealNorth fee (question 4) and
the exit period (question 15) are figures still his. The ruling itself is recorded in
`docs/partner-program-decision.md` section 2a; the September rejection of
unregistered parties presenting as the firm stands.

## THE FRANCHISE DOCUMENTS: GAPS FOR ROBERT AND HIS ATTORNEY

Robert's overnight orders of 2026-11-10 into 2026-11-11, item 2. Internal
working documents under `docs/franchise/`; nothing in them is an offer, and
FR13 stands. Each lists what the repository does not hold as a gap rather than
inventing it:

- `docs/franchise/territory-map.md` (FR5): the county groups for each pool,
  and whether another measure stands beside population. Robert ruled the
  minimum (150,000, working), Harris as one territory, the held back regions
  and Frisco as Collin alone on 2026-11-11.
- `docs/franchise/fdd-inputs-for-counsel.md` (FR8): the entities' formation
  facts and the Texas exemption notice (FR2); transfer and renewal fees (FR3;
  Robert gave the four fee readings on 2026-11-11, for counsel to confirm);
  franchisee coverage limits (FR6); platform costs
  beyond the technology fee; the owner's initial training (FR10); and the
  marks' filing numbers (Item 13).
- `docs/franchise/operations-manual.md` (FR7): the franchisee firm line
  (FR1); a franchisee's office NAP (X1, X5); franchisee Google Business
  Profiles; franchisee content; the engineer's supervision of franchisee
  technicians (FR1, FR10); what a franchisee owner may see (X2); and the
  owner's initial training program.

**Not built because** each needs Robert's word or his attorney's. Since
2026-11-11 backlog-audit reads every folder under `docs/` and names these three
documents individually, so this entry is checked rather than kept by hand
(Robert's answer 9 of that day).

## PLATFORM ITEMS X5 AND X7: HELD UNTIL THE TBPELS LETTER (FR1)

Two of the franchise platform items are held by Robert's word rather than
built. The other five are on stacked branches from `stage/0126-franchisees`
(issue #1, 6806406761).

- **X5, brand standards in the product.** "Franchisee office NAP and GBP posts
  generated from the template with the firm line, never editable past the
  standards." Held by Robert's answer 13 of 2026-11-11: the posts are public
  copy carrying the franchisee firm line, which is FR1. The office name, address
  and phone already live on the franchisee record (X1).
- **X7, the franchisee P&L.** "From its field fees, commissions and fees paid."
  Held by Robert's answer 16 of 2026-11-11: what 254 pays a franchisee per job
  is the capacity fee and commission question waiting on FR1 (22 TAC
  137.63(c)(4)), and no payment either way is recorded. The territory revenue
  and the statement it would read are built (X3, `territory-revenue.ts`).

**Not built because** both wait on the TBPELS opinion letter, FR1.

## THE OCTOBER 2026 PRODUCT AUDIT'S RECORDS: INDEXED BY PATH, NOT RE-CHECKED

When backlog-audit first read the subfolders of `docs/` on 2026-11-11, it found
six records of the October 2026 product audit that carry open-work markers and
were named nowhere in this file by path:

- `docs/audit-2026-10/REPORT.md`, the ranked report, whose section "Defects
  found and still open, with the reason" is the list;
- `docs/audit-2026-10/notes/admin.md`, `docs/audit-2026-10/notes/engineer.md`
  and `docs/audit-2026-10/notes/partner-customer-order.md`, the screen notes it
  was drawn from;
- `docs/audit-2026-10/FINDING-partners-under-a-254-mark-2026-10-15.md` and
  `docs/audit-2026-10/FINDING-verbatim-quotes-2026-10-15.md`, two findings
  written for rulings.

**What this entry does not claim.** Many of their items were fixed or indexed
separately since October (the report marks several fixed, with the merge), and
`docs/audit-2026-10/RUN-2026-10-10.md` was already named. Whether each remaining
item is still open has **not** been re-checked item by item; this entry makes
the records findable from the index, which is the rule in `CLAUDE.md` section 7.

**Not built because** a re-check of each item against main is its own piece of
work, and nobody has asked for it.

## THE FRANCHISE SCREENS ARE NOT YET SWEPT FIGURE SURFACES

Platform items X2 (0127, `feat/x2-franchisee-owner`) and X3 part two
(`feat/x3-franchise-statement`). `/portal/franchise` shows a franchisee owner
the revenue in their territories by month and the orders in their counties, and
the royalty and fee statement on `/portal/franchisees` shows an administrator
that revenue with the royalty, brand fund and technology fee on it.
`src/lib/figure-surfaces.ts` is the declaration of every surface that renders a
figure, and demo-audit inserts a demonstration record and asserts no figure on
any of them moves (operator ruling of 2026-09-09). Neither is in it.

**What protects them today:** both read their revenue through
`src/lib/territory-revenue.ts`, which reads orders with `is_demo = false`, and
the X2 proof asserts that filter. That is the instance; the class, a sweep that
would notice the next figure on either screen, is missing.

**The fixture exists since 2026-11-12** (Robert's order of that day, item 1):
`scripts/seed-franchise-demo.mjs` put one demonstration franchisee on
development, Demo Coastal Franchise LLC, with a territory, an owner, a recorded
agreement and three certificates, and `scripts/lib/franchise-seed.mjs` is how
an audit reaches it. native-audit and contrast-audit now measure the
administrator's record of it and the owner's own screen as a probe owner who
belongs to it, and native-audit reads its statement CSV.

**The figure sweep is built (2026-11-13, Robert's overnight orders, item
2a).** `figure-surfaces.ts` declares three franchise surfaces, each read through
the reader its screen uses: franchisor reporting, every franchisee's statement,
and the owner's revenue by month. demo-audit asserts all three are swept and
carry the seed's figures, then inserts a demonstration order that is paid,
priced and placed today in the seed's own county, the record that WOULD move
them if territory revenue lost its is_demo filter (the fixture rule in CLAUDE.md
section 6). Its control counts that order in the seed's counties unscoped.

**Built the same night (item 2b):** mobile-overflow-audit and
v10-layout-audit read the seed too and measure its three views, so five browser
audits now open the franchise screens with a franchise on them. Nothing on this
entry is left open; it stays as the record of how the gap was closed.

## THE STORE APP'S DEVICE SESSION: BUILT AS 0125, ON PRODUCTION SINCE 2026-11-12

**THIS ENTRY WAS STALE, FOUND 2026-11-17** while working this file in order
(Robert's order of that morning). Every requirement below is met on main:

- the token is kept in the phone's keystore through the SecureStorage plugin,
  wired in `src/lib/native-shell.ts`, and traded for a portal session at
  launch through `/api/portal/device-token/exchange`;
- sign out stamps the row revoked and the keystore forgets it, and a moved
  session epoch refuses the token and stamps it, so a phone cannot outlive the
  rules a browser obeys;
- migration 0125 (`1da2c878`, 2026-11-10), with proof
  `a-phone-token-dies-with-its-epoch-and-its-sign-out.mjs`.

Robert ruled its figures on 2026-11-10 (6767214731, questions 1 and 5): thirty
days, and field technicians only. 0125 is recorded as on production since
2026-11-12 in `supabase/applied.mjs`. Nothing on this entry is left open; it
stays as the record, and the store submission is not waiting on it. What is
still open before the first store submission is the console work in
`docs/store-console-steps.md` (from `store/prep`, corrected the same way on
2026-11-14 and merged here 2026-11-20).

### As first written

Robert's T8 answer 1 of 2026-11-08 (issue #1, 6725977818). The debug build of
the store app keeps the portal's sign-in cookie inside its own web view, and
that stays. Putting the sign-in in the phone's keystore, which his T8 order
names, needs a device session the server issues:

- a device token, stored by `@aparajita/capacitor-secure-storage` (installed,
  not wired), exchanged for a portal session at launch;
- revoked on sign out, and when the session epoch moves (M2, 0120), so a phone
  can never outlive the session rules every browser obeys;
- a migration for the device tokens, a proof, and its own full-lane board.

**Not built because** it is new security behaviour on the sign-in path, and the
debug build does not need it. **It must be built before the first store
submission.** The account of the store build is `docs/mobile-store-build.md`.

## THE WRITERS SHARD CAN STOP ON ITS OWN SERVER: A TEARDOWN RACE ON PORT 4300: BUILT, MERGED

**Re-checked 2026-11-18** (the one-time pass): `fix/port-free-before-start` is
merged into main (`c4f009e`), so the fix below is on main. The heading did not
say so.

Board 42505750069 (bundle 125, kinds at `fee37b9`, 2026-11-08). After
`native-audit` finished its 64 signed in screens, the next audit found port 4300
still answering and the runner refused to start, correctly, because attaching
to whatever is there would score the wrong server. The suite printed `THE SUITE
DID NOT RUN TO COMPLETION` and 14 writers audits never ran. Nothing on the
branch touched the harness.

**Built 2026-11-13 on `fix/port-free-before-start`** (Robert's overnight
orders of that day, item 3): `scripts/lib/dev-server.mjs` makes `stop()` wait
for the port to fall silent after the tree is stopped, and a start that finds
the port answering waits the same 30 seconds before it refuses, naming the
listener (`netstat` on Windows, `lsof` or `ss` elsewhere) when it does. The cause
was that off Windows `stopTree` resolves when npx exits, before the Next server
it spawned has let go of the port. Proved by
`scripts/proofs/a-port-falls-silent-before-the-next-server.mjs` on real sockets.
Reported on issue #1 (6725342962).

**The same run also showed development under load**: the queue 1,444 deep and
4,315 accounts, both audit residue, and a credential read abandoned at 20
seconds. The queue's growth is the entry "eng_jobs grows forever" below. The
account count has no entry of its own, and is named here, with the queue,
because a writer proof's single red sat beside both.

## THE TRAVEL PROOF CRASHES AT EXIT ON THIS WINDOWS MACHINE: A LOCAL HARNESS FAULT, NOT A FINDING

**Ruled 2026-11-30** (Robert's answer 6, issue #1 7279814076): recorded here as
a local harness fault rather than a finding.

**What was seen.** On 2026-11-30, run standalone on the operator's Windows
machine, `scripts/proofs/travel-is-its-own-line-and-follows-the-trip.mjs`
printed 24 of 24 PASS and then the process died in libuv teardown with exit
code 127, so the shell reported a failure the proof never made. Every check had
already answered.

**Why it is not a finding.** `proofs-audit` runs each proof as a child process
and takes its exit code as the verdict, and the board runs on `ubuntu-latest`.
The nightly board 46373937160 on main `eff8f63` passed `proofs-audit` with this
proof in it, so on the runner it exits 0. The crash has been seen only on this
machine.

**The probable cause, a hypothesis and not re-checked.** The proof ends with
`process.exit(wrong === 0 ? 0 : 1)`. Four scripts already record a libuv
assertion on Windows when `process.exit()` runs with a socket or handle still
open, and each sets `process.exitCode` instead for that reason
(`preflight-audit`, `preflight-build`, `placeholder-audit`,
`protocol-register-check`), counted by a search for "libuv" under `scripts/`.

**What would close it, and why it is not done.** Set `process.exitCode` in place
of `process.exit()` in the proof, then run the proof standalone on Windows and
read that it exits 0 on a pass and 1 on an injected wrong answer. That is a
proof repair, so it needs its own run. It is not done because the ruling asked
only for this record. **Until it is done,** a standalone Windows run of this
proof is read by its PASS and FAIL lines, never by its exit code.

## A WRITERS DEV SERVER ANSWERS 404 ON NESTED PAGES, TWICE IN SIX DAYS, UNEXPLAINED

**IT RECURRED ON 2026-11-17**, board 44136393166 (`fix/machine-lock-wx` at
`89f8639`), and the account below is corrected by what that run showed
(issue #1, 6958192887):

- **15 routes answered 404 at every width**: `/order/start/roof-inspections`,
  `/order/referred/demo-title`, seven `/portal/crm/*` screens,
  `/portal/files/dispatch`, `/portal/intake/script`, `/portal/jobs/offline`,
  `/portal/partners/disputes`, `/portal/profile/seal` and
  `/portal/protocols/rc-001`. The parent of each answered 200 in the same run
  (`GET /portal/crm 200` beside `GET /portal/crm/accounts 404`).
- **"A static segment beside a dynamic sibling" is not what they share.**
  `intake/script`, `profile/seal`, `protocols/rc-001` and `files/dispatch` have
  no dynamic sibling, and **`/portal/files/[id]`, named below as one, does not
  exist on main.** What all 15 share is being a page nested one level under a
  section that has its own page.
- **This time the 404s spent 15 to 31ms in application code**, where the first
  run recorded about 3ms of Next.js time.
- **Nothing was restored from another tree** (the first check ruled): npm's
  download cache keyed on `package-lock.json`, Playwright's browsers, and the
  same run's own `next-build` artifact, digest verified.

The same commit, boarded once more unchanged on Robert's word (44311411205),
measured every route clean, and so did every board after it that day. **Robert's
ruling of 2026-11-18, answer 3: if it recurs a third time on any commit, build a
diagnostic that dumps the dev server's route state when a page that exists on
disk answers 404, and never loosen the check.**

### As first written

Board 43490081874 (`feat/insights-index-by-section` at `7b18bcf`, 2026-11-13).
mobile-audit's dev server on port 4301 answered 404 in about 3ms of Next.js
time, with no error line, on 14 routes. Every one was a static segment beside
a dynamic sibling, such as `/order/start/roof-inspections` beside
`/order/[ref]` and `/portal/files/dispatch` beside `/portal/files/[id]`, while
`/order/[ref]` itself answered 200. Not reproduced: `next dev` on the same
commit on this machine answered every one of those routes, twice. On Robert's
word the commit was reboarded once unchanged (board 43520384059) and every
route measured clean, 65 of 65. The board restores only one cache across runs,
Playwright's browsers, keyed on `package-lock.json`, and each shard's `.next`
comes from its own run's build, so a cache from another tree is not the
explanation on reading the workflow. That was not confirmed against the
failing run's logs, because the reboard passed. **If it recurs:** stop, do not
board the same commit a third time, and check that run's logs for anything
restored from another tree before anything else (Robert, 2026-11-13).

## A TURBOPACK PANIC CAN KILL A WRITERS AUDIT'S DEV SERVER, AND THE BOARD STAYS GREEN

Board 42636411651 (T7 at `26c9550`, 2026-11-09). contrast-audit's dev server on
port 4302 died while compiling `/portal/techs`. Its log ends:

    thread 'tokio-rt-worker' (33314) panicked at turbopack/crates/turbo-tasks-backend/src/backend/operation/aggregation_update.rs:2021:17:
    turbo-tasks: an internal panic occurred outside the per-task panic boundary. This is a bug in turbo-tasks/Turbopack ...
    Aborting.

Every page after it answered connection refused, so contrast-audit measured
nothing on 16 screens at both 390 and 1280, 32 combinations: account
forgot-password, home, order, orders, settings, sign-up and statements; partner
agreement, home, materials, referrals and statements; portal techs, training,
waiting and windstorm-inquiries. It reported each as COULD NOT TELL and exited
zero, so the board read PASS while writers COULD NOT TELL stood at 44 against the
standing 11. T7 changed the enrolment form only. It boarded again unchanged
(42703705505) and the panic did not recur; it has not been seen on any other
board.

**What to build, full lane, on its own branch, beside the port 4300 entry
above:** when an audit's own server stops answering mid-run, the runner says so
in the audit's verdict rather than leaving a run of COULD NOT TELL lines that a
green board carries, and it names the server log's last line. Not built because
the harness is shared by every board and a change to it boards on its own.
Robert's answer 2 of 6757746292: record it, no fix now.

## SALES LIST IMPORTS (CRM R2, 2026-11-02): SIX SOURCES WAIT, AND THE PLACES LOOKUP IS CLOSED

Built on `feat/crm-r2-imports`, Robert's sales CRM ruling R2. The full account of
every source, its terms and its state is `docs/crm-sources.md`; this is the
pointer, not a second copy.

- **Waiting on Robert:** Austin runs the day he records the City's open data
  terms date (the PDF could not be read here). Houston, Dallas, Fort Worth and
  Corpus Christi wait for the open records letters he is sending; each needs its
  fields mapped and its terms recorded in `src/config/crm-sources.ts` when the
  answer arrives. TDHCA waits for its terms to be read.
- **The Google Places lookup is closed:** it needs a Google Maps Platform key,
  which the firm has not added. A held company gets its phone typed by a person
  until then, and the import screen says so.
- **Held rows beyond the first 500 of a run are counted, not stored**
  (`HELD_KEEP`): TREC alone gives well over a hundred thousand records with no
  phone. They are read again on the next run of the source.

## SALES SEQUENCE EMAILS (CRM R7, 2026-11-02): REPLIES WAIT FOR THE SUBDOMAIN, BOUNCES ARE NOT SEEN

Built on `feat/crm-r7-email`, Robert's sales CRM ruling R7. The reasoning is in
`src/lib/crm-email.ts` and `src/lib/crm-inbound.ts`; this is the pointer.

- **Replies wait for Robert's DNS** (records posted, issue #1 comment
  6588394106). When `reply.254engineering.com` reads verified in Resend:
  set `RESEND_WEBHOOK_SECRET` in Vercel (Production only), create the
  webhook for `email.received` at `/api/inbound/resend`, and set
  `CRM_REPLY_DOMAIN` in `src/config/crm-email.ts`. Until then the route
  answers 404, Reply-To is the support mailbox, and a rep records a reply by
  hand on the company page. Setting the domain needs `REPLY_TO_EXCEPTIONS`
  in `src/config/email-identity.ts` to name the tagged address, which
  email-audit pins.
- **Bounces are not seen.** Nothing in this platform receives Resend's
  delivery events, so an address Resend refuses is known only from Resend's
  own log, and the sequence moves on as if the email went. A delivery
  webhook (`email.bounced`, `email.complained`) recorded against the send
  ledger, with a bounced address suppressed, is the build. **QUEUED by
  Robert, 2026-11-02 (issue #1 answer 4 to 6592143963): "yes, delivery
  webhook in BACKLOG."** Not built in R7, which named suppression and a bounce
  note, not a delivery feed.
- **List-Unsubscribe headers. QUEUED as a follow-up by Robert, 2026-11-02
  (issue #1 answer 6 to 6592143963): "add the List-Unsubscribe and
  List-Unsubscribe-Post headers to every marketing template as a follow-up;
  the footer link stays."** Every template in `MARKETING_TEMPLATES` gains
  `List-Unsubscribe: <https unsubscribe URL>` (and a mailto if one is ruled)
  and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, passed through
  `notify()` to Resend as headers; the one-click POST needs the unsubscribe
  route to accept POST. The footer link and its wording stay. Not built.
- **No Resend idempotency key on this branch.** Q12 (office F3) adds one per
  job; until Q12 merges, the queue's own key (address, subject, text) and the
  send ledger are what stop a second send.

## PLANNED, Q1 2027: 254 ONTO ITS OWN SUPABASE PROJECT

Robert, 15:07 Central 2026-10-31: the parked production cutover is acknowledged
through 2027-03-31 (`src/config/parked-work.ts`, id `production-cutover`), and
the move itself, this firm off the shared production project
`fsaryeciduszuahgjbly` onto a Supabase project of its own, is a **planned item
for Q1 2027**.

- **January 2027: a written plan goes to Robert first.** Nothing moves before he
  reads it. It covers what moves, in what order, downtime, rollback, and how
  secrets, webhooks and the Vercel environment switch over.
- **It revises `docs/production-cutover-plan.md` rather than starting beside
  it.** That plan is parked and stale: its target project
  `qmvcqvkywmkogxbyzsaz` was replayed at migration 0023, and the chain has moved
  far past that since. Two accounts of one cutover is the defect this repository
  records most often. The 2026-10-02 row "254 needs its own project" is the same
  item and now points here.
- **What it costs while parked** is stated on the park itself: a shared
  `auth.users` holding another application's sign-in capable accounts, and
  171 public tables (read 2026-09-22) this repository cannot see.
- **The clock is watched.** compliance-audit fails every board from 2027-04-01
  unless the move is done or re-ruled, and from 2027-02-14 it prints a WARNING
  line, 45 days ahead (Robert, same message).

## WPI-8 ONGOING CONSTRUCTION IS "QUOTED" ON PUBLIC PAGES UNTIL IT OPENS: RESTORE THE FIGURE THEN

Robert's ruling Q14 of 2026-11-02, from the live site audit (issue #1,
6585009543, issue 1): "remove the $995 figure from the five pages and
llms-full until the line opens, saying ongoing construction is quoted". Built
on `fix/q14-website`. The price book keeps $995 (`WPI8_BY_TIER`); what a page
prints is `statedPriceCents()` in `data/catalog.ts`, null for any deliverable
in `SCOPE_ADDENDUM_REQUIRED`, because a prerendered page cannot read the
engineer's signed addendum that opens the tier (only the money door can, 0095).

**OPEN: when the engineer signs the WPI-8 ongoing addendum and the line opens,
the public pages still say "quoted" until somebody restores the figure.** Two
places to change on purpose: `statedPriceCents()` (or make those pages read the
signed record at revalidation, as `deliverableAsSigned` does for llms-full), and
the fixed sentence in `src/config/prices.ts` (`windstorm-wpi-8.whatChangesIt`,
which cannot import the catalog). The proof
`the-ongoing-wpi8-price-is-not-printed` will then go red, which is it asking
whether you meant it: rewrite it to the opened state.

## THE OFFICE MOVED TO SAN ANTONIO, 2026-10-29: TWO RECORDS STILL HOLD THE OLD ADDRESS

**Re-checked 2026-11-18** (the one-time pass), item by item:

1. **Ruled and built.** Robert ruled on 2026-10-29 (CLAUDE.md section 2): a
   `/san-antonio` location page, with `/corpus-christi` kept as a highlighted
   market and no street address. Both pages are on main (`/san-antonio` since
   `3310975`, 2026-11-01).
2. **Still open.** `supportAddress` in `src/config/stripe-console.ts` still
   reads 5601 South Padre Island Drive, Suite E, Corpus Christi. It is the
   dated record of Stripe's console, and the address Stripe prints on a
   receipt, so it moves only when Robert changes the console and somebody
   reads it back.
3. **Still open.** `mailingAddress` in `src/config/credentials.ts` still reads
   the same Corpus Christi address, as the Board's letter of 2026-09-21 stated
   it. It moves when the Board's record moves.
4. **Not checkable from here.** The Google Business Profile is a console this
   repository cannot read.

Robert, 12:50 Central 2026-10-29: the office is 11103 San Pedro Ave, San Antonio,
TX 78216, the phone stays (281) 940-4490, and the hours are Monday to Sunday,
8:00 AM to 8:00 PM Central. `feat/sa-address` moved the one declared address in
`src/config/contact.ts`, declared the hours there with two derivers
(`hoursLine()`, `openingHoursSchema()`), and carried both to the footer,
/contact, /press, the Organization and ProfessionalService node, and seo-audit's
pinned literals. These four things it did not move, each on purpose:

1. **/corpus-christi, the firm's single location page** (CLAUDE.md section 2;
   `src/content/location.ts`). It is written as "the one place the firm actually
   sits", and it prints `contact.street` and `contact.city`, so it now shows the
   San Antonio office on a page about Corpus Christi. **Robert to rule** whether
   it is retired with a permanent redirect to /coverage/coastal-bend, and whether
   a San Antonio location page is written in its place from primary sources. The
   windstorm hub's link to it ("based in Corpus Christi") was rewritten to a
   plain sentence without the link.
2. **The Stripe support address** in `src/config/stripe-console.ts` is a dated
   record of what Stripe's console held when somebody last read it. Nothing
   compares it to `contact.ts`. It moves when Robert changes the console and
   somebody reads it back.
3. **The Board's mailing address** in `src/config/credentials.ts` is the TBPELS
   record as the Board's letter of 2026-09-21 stated it. Nothing compares it to
   `contact.ts`. It moves when the Board's record moves.
4. **The Google Business Profile** is Robert's to change. `docs/gbp-brief.md`
   now states the values and the description to paste.

## W3 ROUND 2, 2026-10-28: THE WALK'S 28 MISSING AND OFF-SCREEN STEPS

From the W2 walk on board 40789442209 (20 missing, 8 off-screen). Robert's loop
of 21:07 Central and his pre-approval of 21:11 Central, tonight only: build my
own recommendation unless it changes one of his rulings, touches a payment,
price or money flow, touches sealing, or exposes anything new to customers or
partners. Those are questions, below.

| Class | Count | Steps |
| --- | --- | --- |
| Off-screen by nature, the map is right | 7 | WF-002 step 2 and WF-008 step 3 (Stripe Checkout); WF-003 steps 2, 3, 5 and 6 (email to the buyer); WF-030 step 6 (an in-app notice) |
| Map wording corrected | 1 | WF-007 step 4: the call log lives on four screens, now named (prospects, clients, files, order lookup) instead of "any record" |
| No screen by design, a machine door or the scheduler | 4 | WF-001 step 4 and WF-002 step 5 (sister sites), WF-002 step 4 (the account API), WF-026 step 1 (the scheduler) |
| A code edit by design or by ruling | 8 | WF-004 step 1 and WF-018 step 2 (already asked, both wait on Robert); WF-020 step 1 (the first administrator); WF-024 steps 2, 5 and 6 (gate conditions, prices, service lines: CLAUDE.md sections 1 and 6c); WF-027 step 3 (retention, dry run first); WF-032 step 1 (verbatim transcription) |
| Built | 1 | WF-016 step 3, below |
| Asked, not built | 7 | Below |

**Built: WF-016 step 3, the onboarding invite is emailed.** The `onboardingInvite` template existed and nothing sent it, so every onboarding link was carried by hand. The invite now asks how the link goes out: by email to the address on the application (the default, as the staff invite on `/portal/people` already does) or by hand. The link comes back to the screen only by hand, or when the email could not be queued; the audit row says how it went out and never carries the link. Proof: `the-onboarding-invite-is-emailed-and-the-licence-refusal-is-true.mjs`.

**Repaired in passing: WF-017 step 6.** `revokeCertification` and `restoreCertification` refuse everybody but the licensed role, and both said "Only an engineer or an administrator can", telling an administrator he could do what the line above refuses. They now give `licenceRefusal`. The map row named the admin; it now names the engineer. Same proof.

**Decided overnight, Robert to confirm:**
- The onboarding invite is emailed by default, with "by hand" kept as the other choice (WF-016 step 3).
- WF-007 step 4's screen cell names the four screens that carry the call log.

**Questions for Robert, each with a recommendation:**
1. **WF-017 step 6, withdrawing or restoring a technician's certification has no screen.** It is a licensed action, so only the engineer may send it, and the engineer cannot open `/portal/techs`. Recommend: a panel on `/portal/review` beside the training decisions, engineer only, with the reason required. **BUILT on `feat/cert-panel`, Robert's ruling of 10:52 Central 2026-10-29 (issue #1 comment 6501552714).** The panel sits below everything already on `/portal/review`, so the queue's order is untouched, and is drawn only for the licence holder. `revokeCertification` and `restoreCertification` stay the one path: restore now takes a reason too, both write `certification.revoke` or `certification.restore` through `writeAuditOrRefuse` before the change and refuse if it fails, and a change that touched no row is recorded as `_failed` and reported. Proof: `scripts/proofs/the-engineer-withdraws-a-certification-on-review-with-a-reason.mjs`.
2. **WF-021 step 4, releasing a sign-in lock has no screen.** The route behind `releaseLock` takes the operator's token. Recommend: keep it off-screen; a screen would put the break-glass token, or its equivalent, behind an ordinary session.
3. **WF-022 step 3, setting an account's credit limit and terms has no screen.** That is a money flow. Recommend: an administrator panel on `/portal/accounts`, with a fresh second factor, once you rule.
   - **BUILT 2026-10-29 on Robert's ruling of 10:52:** password re-entry, not an authenticator code.
   - **The screen:** the "Change terms" panel on each row of `/portal/accounts`, drawn on `accounts.manage`.
   - **The server:** `setAccountTerms` in `ops-accounts-admin.ts` asks the grant, then `verifyOwnPassword`, then writes `account.terms_changed` with both sides of each field through `writeAuditOrRefuse`, then updates. No row changed is recorded as `account.terms_change_failed`.
   - **Money:** whole cents, never rounded. The `set-terms` branch no longer writes a terms column or calls `Math.round`.
   - **The proof:** `an-accounts-terms-change-asks-the-password-and-is-recorded-first.mjs`.
4. **WF-024 step 3, the proving charge has no screen.** A live charge. Recommend: an administrator button on `/portal/launch` that shows the blockers first; build only on your word.
   - **BUILT 2026-10-30**, on Robert's ruling of 10:52 Central 2026-10-29 (6501552714): `ProvingChargePanel` on `/portal/launch` states the charge, then takes the typed reference and the password again.
   - **The server:** `runProvingCharge` in `ops-proving-charge.ts` asks the confirmation, then `provingChargeBlockers`, then refuses a probe account and a proving order already past payment, then `verifyOwnPassword`, then writes `proving_charge.started` through `writeAuditOrRefuse`, then `startProvingCheckout`.
   - **The proof:** `the-launch-buttons-refuse-before-they-act.mjs`.
5. **WF-024 step 4, telling the waitlist the firm is open has no screen.** It emails customers. Recommend: a button on `/portal/launch`, enabled only once the gate reads live, sending a preview to you first.
   - **BUILT 2026-10-30**, on the same ruling: `AnnouncementPanel` on `/portal/launch`.
   - **The server:** `sendAnnouncementPreview` sends to `business.notificationEmail` only. `sendAnnouncementToWaitlist` refuses content whose hash was not previewed, and refuses content already sent. Both are `roles.manage`, the gate, no probe account, and the password again, with `announcement.previewed` and `announcement.sent` written first.
   - **Open:** a send that fails partway is recorded as sent, so a second press cannot mail anybody twice. The remainder is then sent by hand from the job queue's record. Recommend keeping that direction.
6. **WF-006 step 2, a customer cannot ask to be forgotten except by calling.** A new customer-facing form. Recommend: keep it staff-taken for now; `/portal/deletion-requests` already records it.
7. **WF-030 step 5, a technician cannot delete a capture.** `deleteCapture` writes no audit row, and the evidence feeds what the engineer seals. Recommend: a delete button on the capture screen while the file is in the field, and an audit row added to `deleteCapture` first. **Ruled yes by Robert, 10:52 Central 2026-10-29, and built:** `deleteCapture` writes `capture.delete` through `writeAuditOrRefuse` before the row goes and refuses when it cannot, refuses a capture a repair was verified against, and the job screen draws a Remove control per capture from the same rule (`captureDeleteRefusal`). Proved by `scripts/proofs/a-capture-is-removed-only-with-its-record.mjs`. Still open: the stored photograph stays in the evidence bucket after its row goes, named in the audit row's `storage_key`.

## OFFICE READY: WHICH STAFF LISTS EXPORT CSV: THE SEVEN FINDINGS ARE RULED, ONE LATER FINDING IS OPEN

**Re-checked 2026-11-18** (the one-time pass). The "seven left" below were
put to Robert in the morning report of 2026-10-29 and **ruled at 10:52 Central
that day** (issue #1, 6501552714, "yes to the chat's recommendations on
everything open"):

- **No list controls** on orders, the job queue, waiting, the technician's jobs
  and messages.
- **List controls for onboarding**, built and merged since (`feat/onboarding-list`).
- **No re-sorting or filtering on `/portal/review`**: "Its order is what the
  engineer reviews first."

**Still open, and not found in that ruling:** "Applications not yet invited"
on `/portal/onboarding` is the newest 200 applications minus everyone with an
onboarding, which cannot be searched or paged in one query without a
migration. The screen states its bound; the recommendation below (leave it
bounded and stated) has no ruling recorded against it.

Robert, 21:07 Central 2026-10-28: "list every staff list screen without a CSV
export. Build the missing ones as one bundle, owner or admin only, with the
shared CSV safety and an audit row, the same as the accounts export." The
inventory, taken from `src/app/portal/(app)/` on `feat/office-csv`:

| Screen | Exported before | This bundle |
| --- | --- | --- |
| /portal/accounts | yes, `report=accounts` | unchanged |
| /portal/clients | yes, `/api/portal/clients/export` | unchanged |
| /portal/inbox | yes | unchanged |
| /portal/order-lookup | yes | unchanged |
| /portal/payment-links | yes | unchanged |
| /portal/prospects | yes | unchanged |
| /portal/quotes | yes | unchanged |
| /portal/refunds | yes | unchanged |
| /portal/files | yes, the selected files | unchanged |
| /portal/billing, /portal/reports, /portal/charge-log, /portal/documents | yes | unchanged |
| /portal/applications | no | `report=applications` |
| /portal/inquiries | no | `report=design-briefs` |
| /portal/windstorm-inquiries | no | `report=windstorm-briefs` |
| /portal/techs | no | `report=technicians` |
| /portal/partners | no | `report=partners` |
| /portal/tasks | no | `report=tasks` |

The six new ones sit in the export door, gated on `accounts.manage` (the
administrator's grant the accounts export uses; `src/lib/list-exports.ts`
says why one grant and not six) and on the screen's own grant, through each
screen's own read and filter with every row, the shared `csv.ts` writer and
`moneyCell`, an `export.<report>` audit row, and a 503 with no file on a
failed or partial read.

**Not built, and why.** These screens show rows but have no list controls yet
(no search, filter, sort or page), so an export "through the screen's own
query" has no query to follow: the job queue, orders, onboarding, review,
waiting, the technician's jobs and messages. Each needs
its list controls first (section 2d), and its export then follows the same
pattern. /portal/procedures is a document a role reads, not a list of
records, and is left out.

**The seven left are FINDINGS FOR ROBERT, by name (section 2d says a screen
that cannot meet an item is reported, never quietly exempted).** Read
2026-10-29; none is built, each with a recommendation:

| Screen | What it is | Recommend |
| --- | --- | --- |
| /portal/orders | Three exception panels (refund failed after refunded, paid with no account, waiting on payment), each meant to be empty | **Exempt.** A filter on an exception queue is a way to hide a stuck payment. |
| /portal/queue | Queue health per kind and the dead letters | **Exempt** for the same reason; the dead letters already page. |
| /portal/waiting | The engineer's files waiting on an owner | **Exempt**; it is a short worklist read whole. |
| /portal/review | The engineer's review queue, 853 lines of workflow | **Sort and filter only**, built after you rule, because it is the engineer's desk and changing its order changes what he reviews first. |
| /portal/onboarding | Applications to invite and onboardings in progress | **Build** search and a status filter; no ruling needed beyond yes. |
| /portal/jobs | The technician's own offers, on a phone | **Exempt**: a field screen rather than an office list. |
| /portal/messages | Message threads, which already carry a search | **Exempt**: the search is the control a thread list needs. |

**Built on `feat/list-controls-1` (2026-10-29): five of the thirteen.**
People, do not contact, asked to be forgotten, insurance and credential review
now search, filter, sort and page through one engine (`src/lib/staff-lists.ts`),
each reading its whole register so every count is of the whole matching set.
Three reads were capped or unbounded and are read in full now: people (an
unbounded select), do not contact (the same), and the credential queue (cut at
200 by hand, with its panel titled by the length of what came back). People
and do not contact export as `report=people` and `report=suppressions` on the
same gate. Three do not export, each a finding by name (section 2d):

- **Asked to be forgotten: a question for Robert.** Each row quotes a
  person's own words about what they want erased. Whether that leaves the
  screen as a file is his to rule. **Recommend no** until counsel has answered
  what the firm may keep, because a CSV of erasure requests is itself a copy of
  the personal data the request is about.
- **Credential review:** a queue that empties as each submission is verified;
  its rows are working items rather than a record anybody reconciles in a
  spreadsheet. Export it if Robert wants one; it is one report.
- **Insurance:** a register of a handful of policies, each with its
  certificate one click away. Same answer.

**Built on `feat/list-controls-2` (2026-10-29): the audit trail.** It read the
newest 200 events and said "capped at 200 for now", so nothing older was
reachable from the portal. It is searched and paged in the database now
(`src/lib/audit-trail-list.ts`), a hundred to a page with an exact count of the
whole matching set, and exports as `report=audit-trail` on the staff list gate
plus `audit.read`, with the action key as stored rather than its label.

**Built 2026-10-29 on `feat/onboarding-list`: /portal/onboarding, Robert's
ruling of 10:52 Central ("Build list controls for onboarding").**
- The "In onboarding" list searches name, email and phone. It filters by status, and by role for a grant that may see both roles. It sorts by invited or name and pages 50 at a time.
- The query is in the address and the count is exact, from `src/lib/onboarding-list.ts`. The technician scope is applied in the query.
- The unbounded `listOnboardings()` is gone; it read past nobody's ceiling and showed "Nobody yet" on a failed read.
- The invited set reads every row against an exact count, and a failure is said. The applications read is null on error, not "Nothing waiting".
- Proof: `the-onboarding-list-searches-filters-sorts-and-pages.mjs`.
- Onboarding had no CSV export, and none was added.

**Still open on that screen, a finding for Robert.** "Applications not yet
invited" is the newest 200 applications minus everyone with an onboarding, a
difference between two tables. It cannot be searched or paged in one query
without a database view or function, which is a migration. The screen now states
the bound when a read fills it. Recommendation: leave it bounded and stated. An
older application is reached on `/portal/applications`, which already pages.

## /portal/accounts COUNTS SUPERSEDED ACCOUNTS IN "ALL": RULED, BUILT ON feat/superseded-hidden

**Ruled by Robert, 21:11 Central 2026-10-28:** "Superseded accounts: hidden
from /portal/accounts and its counts by default, with a status filter that
shows them." The recommendation below, adopted as written.

**What was built.** The roster reads `superseded_at`, and the paging rule keeps
superseded accounts out of every view but their own: "all", active, suspended
and closed leave them out, and a new status value, "Superseded, kept as
records (N)", shows only them, counted exactly across pages. "All" is now every
account in use. The cannot-order warning never names a superseded account, and
the unbilled count is over the accounts in use. The CSV export takes the page's
own query, so it follows the same rule, and its preamble says when superseded
accounts are left out. Proved in `the-accounts-list-pages-on-the-server.mjs`
and, against development, in `the-accounts-screen-refuses-what-it-could-not-read.mjs`.

**Found while building it:** the roster read had never excluded superseded
accounts, against the 2026-09-14 ruling, and accounts-audit's "every read of an
account excludes superseded rows" passed it because the check is per file and
another function in `ops-accounts-admin.ts` names the column. The read is
correct now, and the check was sharpened in the same bundle.

**Closed in the same bundle (`18d24f9`, merged as `da6d165`, board
40817335866):** accounts-audit's supersession sweep now asks each read of
`eng_customer_accounts` rather than each file, and with the roster fix reverted
it named `src/lib/ops-accounts-admin.ts:216`. It reads "18 reads scoped, 4 in 2
declared exception files" on the board.

**The question as it stood:**

The accounts list reads the whole roster, superseded accounts included, so
"all" counts them, and so do the paged list and the CSV export (bundles 10
and 11). This is how the screen behaved before paging. Robert's answer 4b of
2026-10-28, 16:11 Central (issue #1 comment 6480742347): leave the count as
it is, and ask him separately.

**The question:** should superseded accounts be listed on /portal/accounts and
counted in "all", or left out, or shown only under a filter? An account is
superseded rather than deleted, and every customer probe a board runs leaves
one. Development lists about 3,020 accounts; how many of them are superseded
has not been counted.
**Recommendation:** leave them out of the default list and its count, with a
"superseded" status filter that shows them, so the firm's own accounts are not
buried under probe records and nothing is hidden for good.

## SEALED ENGINEERING ORDERS: THE DOOR IS CONFIRMED, CLOSED BY A SWITCH, AND ITS THREE THINGS ARE BUILT

Robert's addendum of 2026-10-25, item 10, built 2026-10-27 on
`feat/sealed-handoff-and-w2`. The spec for the Sealed repository is
`docs/sealed-order-handoff.md`; this entry is the pointer. `/api/orders` places
a keyed sister's order through `placeOrder` and opens checkout with
`startCheckout`, and `sisterOrdering` in `src/config/sister-ordering.ts` keeps
Sealed and StampMyPlans closed until Robert opens one. **The three things this
entry listed as open were answered by Robert's ruling 6 of 2026-10-27 and built
the same night** (0959af0, migration 0100 on production since 2026-10-28): twenty
requests a minute per site, a signed upload door for a sister's files, and a
checkout asked again for a repeat whose order is unpaid. This entry still read
"open" until 2026-11-01, when Robert's ruling P6 asked for them again; corrected
then, with the spec. **What is left is outside this repository:** opening Sealed
waits on Sealed's repository changing first.

## THE SIGN-UP AND INSURANCE OVERRIDE SCREENS: SHOWN ON THE LAUNCH SCREEN, NOT SWITCHABLE, AWAITING A RULING

Robert's W2 ruling of 2026-10-27 asked for screens to turn on self-service
sign-up and to set and clear the insurance override. Both are gate conditions in
configuration (`selfServiceSignUp` in `src/config/launch-conditions.ts`,
`insuranceOverride` in `src/config/credentials.ts`), and the gate may read the
database for a signed protocol only (CLAUDE.md section 1, ruling 11). So
`/portal/launch` now shows each switch, who set it, when, and the edit that
changes it, under "Switches stated in configuration", and writes nothing.
Whether a screen may set them is the question in `docs/workflows.md`, 254-WF-004
step 1 and 254-WF-018 step 2.

## 0099, UPLOADS AFTER ORDERING, TURNAROUND TARGETS AND THE ALERT LIST: BUILT, FOUR THINGS OPEN

Robert's addendum of 2026-10-25, items 4, 6 and 8b, with his targets of
2026-10-27, on `feat/uploads-turnaround-alerts`. **Open:**
(1) the status page's target date is held behind the gate, the same hold as the
published roof figure, so no customer sees one until the firm is open; for the
six lines whose target has no segments behind it (PUBLISHED_TURNAROUND), whether
the date shows at gate open is Robert's ruling;
(2) CLOSED 2026-11-01 by Robert's ruling P8: business days skip the seven firm
holidays declared in `src/config/firm-holidays.ts` (a fixed date on a weekend
is observed on the weekday beside it), proved by
`scripts/proofs/business-days-skip-the-firm-holidays.mjs`;
(3) the eng-uploads bucket now takes 40 MB for every upload in it, and a career
upload is held to 10 MB by the application alone;
(4) item 8b keeps evidence thumbnails and the paged export here, as ruled
(thumbnails: "Evidence thumbnails: a column that has never been written",
below).

## 0098, QUOTES: BUILT, AND A DESIGN QUOTE CANNOT YET BE PAID

## DESIGN BRIEFS: "START A QUOTE FROM THIS BRIEF", BUILT ON feat/brief-to-quote

Robert's answer 2 of 2026-10-27, 11:48 Central (issue #1 comment 6447951314).
A brief sent through `/design-inquiry` is written to `eng_design_inquiries`,
which is a separate table from `eng_quote_requests`, so it never reaches the
quote list on `/portal/quotes`. Built 2026-10-28 on `feat/brief-to-quote`, not
yet boarded: the inquiries screen offers "start a quote from this brief" to
`quotes.manage`, which opens a quote request through `requestQuote` keyed on the
brief, as the design deliverable the office picks. **The tables are not
merged**, on his answer. While the gate is shut, `requestQuote` refuses every
quote request, this one included, and the screen shows its sentence.

## 0098, QUOTES: BUILT, AND HIS FIVE ANSWERS OF 2026-10-27 ARE IN

Robert's addendum of 2026-10-25, item 3, on `feat/quotes` (0098). A quote is
requested, keeps its files, is priced and sent from `/portal/quotes`, and is
accepted and paid from the emailed link through the one checkout. His answers
of 2026-10-27, 11:48 Central, are built: design is offered and paid on an
accepted quote and his signed design_share addendum, with no protocol and no
technician training, by name (`deskLines`); a sent quote holds 30 days; a
design quote shows its own refund sentence; the v1 route keeps refusing quote
files outside this site's upload folder. Briefs are the entry above. Declining a
quote emails nobody; the office replies itself.

## THE MOBILE APP IS A PLAN: NOTHING BUILT, SIX QUESTIONS FOR ROBERT

Robert's instruction of 2026-10-27, written as `docs/mobile-plan.md`: the roles,
the screens for each role, the shared API, the second factor, the technician's
offline needs, and the publisher entity. That document is where the reasoning
lives; this entry is the pointer. What is open: the six questions there, the
first being which legal entity publishes the app, and the five phases, none of
them started.

## THE STORE APPS (T8): A SHELL CONFIGURED, NOTHING INSTALLED OR BUILT, WAITING ON CRAFTLINE'S ACCOUNTS

Robert's T8, in scope since 2026-11-07 (issue #1, 6716719712, 6716738509, and
answer 8 of 6717223376): Capacitor around the technician screens, with the
camera, native push and the session in the keystore, publishing under Craftline
Brands' D-U-N-S and Apple account once they exist. The plan, the steps and what
Robert provides are in `docs/mobile-store-build.md`; this entry is the pointer.
What is open: the accounts, the app identifier's domain, the secure storage
plugin and the per-device session it needs, and the native push token's
migration. Boarded only once T2 to T7 are merged.

## THE NIGHTLY BACKUP IS BUILT AND SWITCHED OFF: ROBERT CREATES THE BUCKET AND SETS THE SECRETS

Robert's addendum of 2026-10-25, item 11, built 2026-10-27 on
`feat/addendum-11-backups`. The full procedure, the secrets list and the test
restore are in `docs/backups.md`; this entry is the pointer. What is open:
switching it on (the bucket, a read-only database role, eight GitHub Actions
secrets and the `BACKUP_ENABLED` variable, all Robert's), the first test
restore, and three questions asked there with recommendations: where the test
restore goes, which key the backups are sealed to, and whether the dump holds
only the firm's tables. Nothing deletes old backups, because how long to keep
them is counsel's retention question.

## 0095 AND 0096, WPI-8 ONGOING THROUGH A SCOPE ADDENDUM: BUILT, TWO THINGS LEFT

**Built since** (same branch): the owner's panel on `/portal/pricebook` and
`/api/portal/addenda/draft`, the card on the engineer's review home, his WP-001
signature put in force when he signs, dispatch choosing the protocol by the
order's tier, and his $175 credited through `productionCreditFor`. **Left:**
(1) the certification check takes the line's headline tier, so a check on
254-WP-001 itself needs a tier passed to `/portal/certification`; (2)
`cost-per-job.ts`, the price book's estimate, still shows no engineer cost for
ongoing, because it reads configuration and the figure now lives in the signed
record. (The CLAUDE.md amendment beside ruling 11 is written, on Robert's answer
10 of 2026-10-26.)

### As first written

Robert's rulings of 2026-10-26, 07:10 and 08:19 Central, on
`feat/wpi8-ongoing-addendum`, with
`docs/production-sitting-0095-and-0096-wpi8-ongoing.md`. 0095 lets a scope
addendum pay a flat amount per job; 0096 puts a protocol in force for its tier,
so 254-WP-001 can go in force for ongoing construction without retiring
254-WS-001. The money door reads the signed addendum first. **Not built yet:**
the screen where the owner drafts an addendum, the engineer's home card, putting
his existing WP-001 signature in force when he signs, dispatch choosing the
protocol by the order's tier, and the pay figures. Boards after 0094, in
migration order.

## 0093, THE SECOND FACTOR FOR THE ADMINISTRATOR, THE OFFICE AND THE REP: BUILT, ON PRODUCTION SINCE 2026-10-27

**Re-checked 2026-11-18** (the one-time pass over every open entry, Robert's
order of that morning): `supabase/applied.mjs` records 0093 applied to
production on 2026-10-27, so the heading's "held before any sitting" was stale.
The text below is the record as written.

Robert's addendum of 2026-10-25, item 5, on `migration/0093-second-factor-for-staff`
with `docs/production-sitting-0093-second-factor-for-staff.md`. **Not posted for
a sitting yet, and the reason is the shared development database.**
`mfa-audit` uses `admin` as its example of an OPTIONAL role ("an optional role
with no factor is offered enrolment and can decline into the portal"), and the
same probe's cookie walks the enrolment screen in a browser later in the audit.
The moment 0093 is on development, that check reads the requirement as a
defect on every branch's board. The example moves to a role that stays
optional, in the same branch, measured by its board, and only then is 0093 sat
on development. The probes for every other audit enrol whenever they are sent
to enrolment, required or not (`scripts/lib/probe-mfa.mjs`), so they need
nothing.

## THE SITTINGS FOR 0091 AND 0092: RUN 2026-10-27; ONE QUESTION ON THE SEAL'S PLACE STAYS OPEN

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0091 and 0092 applied to production on 2026-10-27, and
`feat/repair-spec-own-document` is merged into main, so the repair
specification no longer waits on them. **Still open:** "where the seal goes on
his document", below, is Robert's to rule and nothing found settles it.

`docs/production-sitting-0091-three-letters-seal-without-a-template.md` and
`docs/production-sitting-0092-the-engineers-own-document-has-its-own-drafts-bucket.md`,
both written 2026-10-26, in order after 0090. Both were applied to development
by the chat at 07:05 UTC 2026-10-26 (issue #1); production follows each board. 0091 is
item A of Robert's ruling of 2026-10-25, 23:51 Central; 0092 is the bucket
item C needs. Until 0092 is on production and `feat/repair-spec-own-document`
merges, repair specification orders are taken and paid and wait at sealing,
and the customer's page says the specification is being prepared, with no
date, which is the same ruling's own instruction.

**Owed a look from Robert: where the seal goes on his document.** The
platform adds a final page carrying the letterhead, the registrant with
F-29811, the document's title and the seal block, and draws nothing on his
pages, so no stamp can cover a line he wrote (control 16). The alternative,
stamping his last page or every page, risks covering his content on a layout
the platform cannot see. No new sentence is printed on the added page.

## BUILT 2026-10-28 ON feat/backlog-small: COPY-PROJECT'S BUCKET LIST IS DERIVED FROM THE CHAIN

**Built.** `scripts/lib/chain-buckets.mjs` reads every `insert into
storage.buckets` in `supabase/migrations/`, and `copy-project.mjs` takes its
list from it. migration-audit now compares that parse with the replayed
database: "copy-project copies every eng- bucket the replay holds (11)".
Injected by making the parse drop `eng-seals`: that check went red naming it,
and the file was restored byte identical. **The chain creates eleven eng-
buckets, not twelve**: the replay holds eleven, the five that were listed
plus the six named below, so the "twelve" written here was a miscount.

The entry as first written:

`scripts/copy-project.mjs` copies five buckets. The chain creates twelve:
eng-documents, eng-seals, eng-partner-branding, eng-protocol-sources,
eng-insurance and eng-engineer-drafts are not in its list, and nothing
compares the two. It matters only on the cutover, which is deferred
(`docs/production-cutover-plan.md`). The fix is to derive the list from the
migrations, as migration-audit already derives the buckets the code names.

## THE WORKFLOW MAP IS WRITTEN AND NOT WALKED: W2, W3 AND W4 ARE OPEN

Robert's instruction of 22:05 Central, 2026-10-26. `docs/workflows.md` maps 36
workflows (254-WF-001 to 254-WF-036) across the seven roles, derived from the
code at main `b6abbde`, and marks every step that needs SQL, a script or a code
edit, and every step with no screen. Every step's W2 result reads "not walked
yet". What remains is W2 (the Playwright walk against development, as probes,
built as `scripts/w2-walk-audit.mjs` in the board's writers shard by Robert's
ruling of 22:48 Central, 2026-10-27), W3 (the fixes, by severity, one board per bundle) and
W4 (each role's home and Procedures page). The reasoning and the counts are in
the document; this is the pointer.

## W2 WALKED, 2026-10-28: WHAT IT FOUND AND WHAT W3 DID WITH IT

The first walk ran on board 40635489767 (`90dced2`), 138 of 138 steps at 390
and 1280: 163 works, 23 friction, 10 broken, 20 missing, 8 off-screen and 24
unreached, one line per step and width. W3 (`feat/w3-walk-findings`) took them
by severity:

- **Speed, two staff screens over the 2 second standard of section 2d, not
  fixed, and the reason is section 6c.** The server's own log on that board:
  `/portal/accounts` spent 8.4 to 9.1 seconds in application code on four loads,
  and `/portal/review` 6.3 seconds. `accountRows` reads every account and every
  service order of every account, unpaged, on each load; that is a hypothesis
  about the cause and nobody has profiled it. Both screens carry figures money
  is decided on, so a fix waits on a measurement and Robert's ruling.
- **Broken, all ten lines, were the map naming a role the code refuses on
  purpose.** The ops manager holds neither `profiles.create` (`/portal/
  applications`) nor `profiles.list` (`/portal/techs`), and `/portal/protocols`
  and its actions are licensed (`protocols.author`, `protocols.publish`), so the
  admin is refused by design. The map names the role the code allows. Robert's
  answer 3 of 2026-10-28 gives the ops manager `applications.read`,
  `profiles.list` and `profiles.update` (0104, `feat/tech-mfa-and-ops-grants`),
  and the map names him again on those steps.
- **Friction, twelve "no control" lines, were empty lists.** Refunding an order,
  reconciling, attaching an account, retrying a dead job, accepting and declining
  an offer: every control exists in the source and renders on a row, and the
  probe's list had no rows. `EmptyState` now carries `data-empty-state`, and the
  walk reads such a step as unreached rather than friction.
- **Unreached, twelve steps, need records the probes do not own**: a job
  assigned to the technician probe, an order reference, a prospect, a referral
  code, an onboarding token. Reaching them means the walk seeding a record per
  step on development, which is a later bundle and a ruling about what it may
  write.
- **Records for them, Robert's order of 2026-10-28 (`feat/walk-records`, not
  yet boarded).** The walk now reads or makes a record where CLAUDE.md 6b
  allows it: it reads the newest demonstration order (order lookup) and the
  demonstration partner's code `demo-title` (the referred order page); it issues
  a one day signed link to that order through `issueCustomerLink` (the status
  page), as v10-layout-audit does; and it makes one prospect (`eng_prospects`)
  and one dead job of an unregistered kind with no external effect (`eng_jobs`),
  both removed in teardown and read back.
- **And the job, the offer and the order, Robert's item 5 of 2026-10-28, 16:11
  Central (issue #1 comment 6480742347):** "give the probes the records they
  need (an assigned job, an order reference, an offer)". Each run makes two
  demonstration files (`254-DEMO-W2...`, on a demonstration client) with an
  `eng_assignments` row for its own technician probe, one offered at $185.00
  and one accepted and dispatched, and one demonstration order
  (`254-O2026-DEMO-W2...`, buyer at `audit-probe.invalid`) left awaiting
  payment. They are written directly, as `an-offer-without-a-rate-cannot-be-
  accepted.mjs` writes its offer, and not through `sendOffers` or `acceptOffer`,
  which notify; nothing is written against the order, so no order event or
  payment pins it. **What each run leaves on development: nothing.** All five
  rows (two files, two assignments, one order) and any file events go in
  teardown by their marks, read back, and a crashed run's go in the next run's
  first sweep. Still unreached, with its reason in its own line: the onboarding
  link (254-WF-016 step 4), whose token exists only when issued and whose
  record cannot be deleted. **Not yet boarded**, so which steps the records
  actually reach is the next board's sealed log, not this entry.

## THE MANUFACTURED HOME AND SOLAR LETTERS ARE BUILT; WHAT THEY LEAVE FOR A RULING

Item B of Robert's ruling of 2026-10-25, 23:51 Central, on
`feat/three-letters-from-the-drafts` (on 0091, which must be on production
before this merges). Both letters are drafted from
`docs/letter-drafts/letter-drafts-for-adoption-2026-10-24.md`, the drafted
wording on file, and the facts 0087 records; the engineer adopts each by
sealing it after reading its full preview. Each point below was decided toward
refusing rather than choosing for him, and is owed a word:

1. **The four template sentences** the drafts document says "carry no
   confirmation mark from you" (manufactured home) are not printed, because
   they are not among its lines. If he wants any, they are added by name.
2. **"The HUD Permanent Foundations Guide for Manufactured Housing, HUD-7584"**
   prints as he wrote it, capital T included, mid-sentence ("conform to The
   HUD..."). Lowercasing it would be an edit of his words.
3. **A requirement other than HUD-7584** is refused: his answer is "another
   requirement only where I approve it before dispatch", and no record holds
   that approval.
4. **The solar letter where the installer's survey was used** is refused: the
   drafts say the date sentence changes, and the date sits in a sentence of
   his own.
5. **The two attached pages' headings**, "Attached repair list, file N" and
   "Attached list, file N", follow each letter's own sentence. They need
   Robert's word, as the roof letter's headings did (F14).

**The WPI-8E postconstruction report is not built**, nor its report of
non-compliance. Open: 28 TAC 5.4626 (Substantiating Information) is cited and
not held; the applicable windstorm code under the plan of operation is per
job; how "evidence relied on" prints; and section 10's non-compliance report
belongs to a stage after repairs are not made. The office facts it needs (ZIP,
TDI Application ID) can be recorded today.

## THE SITTING FOR 0090, INSURANCE IS A REGISTER: RUN 2026-10-27

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0090 applied to production on 2026-10-27. The heading said open.

`docs/production-sitting-0090-insurance-is-a-register.md`. Written 2026-10-25 on
`feat/insurance-register`, to Robert's addendum of that night, item 1: the
register, the private certificate bucket, the warnings at 45, 14 and 1 days to
the office and the owner, and the insurance.manage grant. Applied nowhere yet;
posted on issue #1.

**Robert ruled on 2026-10-25, 23:49 Central: ordering stays live and insurance
does not close it.** The owner's override runs to 2026-12-31 (its own branch,
`fix/insurance-override-to-2026-12-31`), and its expiry is the only hard close.
The register is still built: when a policy is recorded there, the gate counts it
and the warnings run, and the register never closes the gate while the override
stands. The owner is reminded 14 days before the override expires, by the
register's daily sweep, once (built on this branch).

**Owed back to Robert: how the gate counts a register policy.** The gate is
read when pages are built and at each money door, and CLAUDE.md lets it read the
database for one thing only, a signed protocol, in the closing direction. A
register policy would be a second database read and in the opening direction.
Recommendation: until 2026-12-31 nothing needs it, because the override holds
the condition met; before then, the office records the policy in the register
and the same policy in `verifiedInsurance` in one deploy, which the gate already
counts, and the register goes on driving the warnings. Until he answers,
recording a policy here opens nothing and closes nothing.

## THE LETTERHEAD PRINTS "254 ENGINEERING LLC" UNTIL THE BOARD CONFIRMS "254 ENGINEERING"

Robert's addendum of 2026-10-25, item 7. A sealed letter's head prints the
registrant until Robert confirms "254 Engineering" is on F-29811's board
record as an assumed name. `letterheadBrand()` in `src/lib/letter-seal.ts`
switches back by itself: record the confirmed name in the registration's
`dbas` in `src/config/credentials.ts`, as the board's record states it, and
the next letter carries the brand. The register's assumed names on 2026-10-25
are Sealed Engineering, Stamp My Plans and 254 Engineering Services.

## INDEXNOW SUBMITS FROM THE PRODUCTION BUILD: WATCH ITS FIRST LOG LINE

Ruled by Robert on 2026-10-25, option (a): `scripts/indexnow-after-build.mjs`
is npm's postbuild and submits only when `VERCEL_ENV` is production. What
"changed" is measured against is production's live sitemap, read during the
build. Vercel's bot checkpoint answers a script with 403 elsewhere on this
site, so the first production build after the merge may log "nothing sent:
production's sitemap answered 403". That line is owed a look in the first
deploy's build log, by Robert's counterpart on Vercel. If it says so, the
previous sitemap needs another source, which is a ruling.

## THE KEYWORD REGISTRY NAMED FORM 20-18: CORRECTED IN THIS REPOSITORY 2026-11-20, THE TWO SIBLINGS OWE THE SAME EDIT

**Ruled 2026-11-19** (Robert's ruling 8, yes: 20-19 in all three repositories,
each by its own window). This repository's `data/keyword-registry.ts` names
20-19 in all five angles that named 20-18; this entry said two, and a
`grep` found five (the buyer's inspection, the free inspection, the provider
comparison, the roof certification signer and the agents' roof post). **Open
until Sealed and StampMyPlans take the same five edits**, because the file is
synchronized verbatim and differs between the three until they do.

`data/keyword-registry.ts` describes two angles in terms of "TREC form 20-18"
(the buyer's inspection post and the agents' roof post). The rendered posts
moved to form 20-19 on 2026-10-26 by Robert's ruling. The registry is not
rendered, and it is synchronized verbatim across the three repositories, so
it is corrected in all three at once rather than here alone.

## AFTER 0089: RETIRE THE FIFTEEN- AND SIXTEEN-ARGUMENT SEAL DOORS: BUILT AS 0094, ON PRODUCTION SINCE 2026-10-27

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0094, and 0093 ahead of it, applied to production on 2026-10-27. The heading
said it was waiting.

0089 (a seal act records who it prints) is sat on both projects: development
2026-10-25 19:41 UTC (20261025194122) and production 2026-10-26 03:17 UTC
(20261026031701), every figure matching, recorded in `supabase/applied.mjs`.
0081's fifteen- and 0088's sixteen-argument `eng_record_letter_seal` doors were
deliberately not replaced, so the code deployed before the merge sealed
throughout.

**Built 2026-10-26 as 0094** (Robert's addendum of 2026-10-25, item 9), on
`migration/0094-retire-the-old-seal-doors` with
`docs/production-sitting-0094-the-old-seal-doors-refuse.md`. This entry once
called it destructive and an SQL editor job; it is neither, by the 0081
pattern 0089's own header names: each door keeps its signature and its body
becomes a refusal, so `apply_migration` runs it. It sits behind 0093 in the
chain, which is held, so it waits with it. The sitting's first read checks
that no letter sealed in the last day went through an old door.

## FIXED: EVERY CLOUD BOARD SHARED ONE SIGN IN RATE LIMIT BUCKET

Fixed 2026-10-24 on this branch, to Robert's ruling 5 of that day: the board
sets `BOARD_RUN_ID` from its run id in the shard's environment, and `clientKey`
reads it only when the database is development; no request header can choose a
key, and there is no preload. Proof
`scripts/proofs/each-board-run-has-its-own-sign-in-bucket.mjs`; dropping the
development check turns three checks red. mobile-overflow-audit signs a probe
in through a real browser and reads the bucket it landed in. The entry as it
was written follows, and its header design is superseded.

**And the key keeps main's buckets, Robert's answer to question 2 of
2026-10-25.** Board 40141490603 put every sign in of a run into one bucket and
missed on 429s, because forms-audit's wrong-credential checks spent its twenty.
The key is now `board:<run>:<the address main uses>`, so a run has as many
buckets as main and shares none with another run.

`src/lib/ops-rate-limit.ts` and `.github/workflows/board.yml`, on its own
branch `fix/ci-board-sign-in-key`. Ruled by Robert on 2026-10-23. Main's board
`40035266531`: every probe sign in in the writers shard answered HTTP 429
(roles, mobile-overflow, native, v10-layout FAIL; messaging, dashboard-speed,
break-glass COULD NOT TELL). `takeLoginAttempt` counts in the shared
development database keyed by `clientKey()`, which is `x-forwarded-for` or else
`"unknown"`, and a runner calling localhost sends no forwarded header, so every
board's sign ins land in one bucket; five boards' other shards were signing in
while main's writers ran. **The limiter is not loosened.** The fix: each board
run sends its own key, a header the board sets from its run id, which
`clientKey()` honours only when the database is development
(`ythzaiqeoijlrdibnieo`) and never otherwise. Proof owed: on a production target
the header is ignored and the address key is unchanged, injection-verified by
honouring it unconditionally. Until it lands, boards are never pushed in a
burst.

## THE SITTING FOR 0088, A LETTER SEALS ONLY FROM A TEMPLATE HE SIGNED: RUN 2026-10-25

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0088 applied to production on 2026-10-25. The heading said open.

`docs/production-sitting-0088-a-letter-seals-only-from-a-template-he-signed.md`.
Written 2026-10-24 on `feat/letter-adoption`, narrowed by Robert's ruling 4 of
that day to the manufactured home, solar and WPI-8E lines. Development sat at
18:21 UTC (version `20261024182158`), then the board, then the chat's
production sitting. 0081's fifteen-argument seal door is not replaced, so roof,
foundation and permit letters seal throughout; Section 2 asserts every line
open before is open after.

## FIXED: THE INSTRUMENTATION HOOK REACHED node:crypto IN THE EDGE BUNDLE

Fixed 2026-10-24 on this branch: `onRequestError` loads `ops-observability`
only inside `if (process.env.NEXT_RUNTIME === "nodejs")`. Proof
`scripts/proofs/the-instrumentation-loads-node-code-only-in-node.mjs` follows
every import loaded in every runtime through its static imports and refuses a
node built-in or a server-only module; removing the guard turns three checks
red. The entry as it was written follows.

`src/instrumentation.ts`, on its own branch `fix/instrumentation-nodejs-runtime`.
Ruled intermittent by Robert on 2026-10-23. Main's board `40035266531` on
`6c87099`: launch-audit's live mode dev server on 4305 never came up, "Ecmascript
file had an error" with the Edge Instrumentation import trace
`instrumentation.ts` to `ops-observability.ts` to `ops-mfa.ts` to `totp.ts`'s
`node:crypto`, then `GET / 500`, so the audit measured nothing and printed FAIL.
The same tree passed on `38774fa` at 13:20, on five branch boards that night,
and on attempt 2 of the same shard. The cause, read from source:
`onRequestError` imports `@/lib/ops-observability` with no runtime guard, so it
is bundled for the Edge runtime too. It must load only when
`process.env.NEXT_RUNTIME === "nodejs"`. Proof owed: every server-only import in
the hook sits behind that guard, injection-verified by removing the guard.

## THE SITTING FOR 0085, A LETTER STATES ONLY RECORDED FACTS: RUN 2026-10-24

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0085 applied to production on 2026-10-24. The heading said open.

`docs/production-sitting-0085-a-letter-states-only-recorded-facts.md`. Written
2026-10-23 on `feat/fc-pl-records` under ruling 7: the facts the foundation and
permit letters print, the engineer's triage and his added capture items.
Queued for the chat's development sitting after 0084, then the board, then
production.

## THE ENGINEER'S ADDED CAPTURE ITEMS ARE SHOWN, NOT YET CAPTURED AGAINST, OPEN

Ruling PL-5 (2026-10-23): the capture list starts as PL-001's items and he may
add items at triage. The items are recorded (0085) and shown to the technician
above the checklist, but evidence attaches to a protocol item, so a photograph
cannot yet be filed against an added item, and the checklist's completeness
does not count them. Making them capture items needs evidence to carry a file
level item as well as a protocol one, a migration and a change to the capture
screen and its gate, which is a change to dispatch for a ruling.

## THE SITTING FOR 0084, A LINE OPENS ONLY WHEN TRAINED: RUN 2026-10-24

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0084 applied to production on 2026-10-24. The heading said open.

`docs/production-sitting-0084-a-line-opens-only-when-trained.md`. Written
2026-10-23 on `feat/training-record`. Two append-only tables for supervised
training and the engineer's decision on it, a backfill of the interim events
of 2026-10-07 onward, and `eng_line_is_trained`, which the money door now asks
of every line opened by a portal signature; roof's path is unchanged. Queued
for the chat's development sitting after 0083, then the board, then production.
## THE FOUNDATION AND PERMIT LETTERS SEAL ON MAIN, AND ALL NINE POINTS WERE RULED (RULING 7, 2026-10-23)

**Re-checked 2026-11-18** (the one-time pass). "Sealing either letter is not"
built, below, is stale: `SEALABLE_PROTOCOLS` in `src/lib/letter-seal.ts` holds
254-FC-001 and 254-PL-001 "since ruling 7 of 2026-10-23" (with RC, MH and SL),
and `src/lib/letter-draft-fc-pl.ts` drafts both, from `edb7c5b` on 2026-10-23.

**All nine points are ruled and built, each read in the code that applies it:**
FC-1 and FC-4 in `src/content/letters/foundation-certification.ts`; FC-2 and
FC-3 there too ("the recipient, the purpose and the foundation type come from
the file"); PL-1 in `data/catalog.ts`, where PL-001's intake asks the authority
and the permit number as separate fields (`aec7477`, 2026-10-23); PL-2 to PL-5
in `src/lib/letter-facts.ts` (who records each fact, migration 0085).

**CORRECTED THE SAME NIGHT.** A first version of this note said a search found
no ruling for FC-2 or PL-1. The search had matched "ruling" beside a point's
name, and those two are written "FC-2, FC-3" and "PL-1, operator ruling 7", so
it missed them. Reading the code found both; the note was a search result, and
it was wrong.

`docs/fc-pl-letters-open-points.md`. Written 2026-10-23 on
`feat/fc-pl-letters`. Determination recording for 254-FC-001 and 254-PL-001 is
built; sealing either letter is not, because his templates name facts the
platform does not hold or a mapping nobody has ruled: four for FC (which
determination is option C, recipient and purpose at intake, foundation type,
the method for a crawlspace) and five for PL (permit number and authority
apart, the authority's address, the element described, the visit or desk
triage record, and the documents schedule with his per job capture list).

## THE SITTING FOR 0080, THE SIGNED SOURCES GO PRIVATE: RUN 2026-10-22

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0080 applied to production on 2026-10-22. The heading said open.

`docs/production-sitting-0080-protocol-sources.md`. Written 2026-10-22 on
`fix/protocol-sources` and applied nowhere, development included. One private
bucket, eng-protocol-sources; the two signed RC-001 copies and the letter
templates move into it on development and leave the tree, with their digests
kept. Development first, then the branch is boarded and held for production,
where the bucket is created empty.

## REMOVING THE SIGNED PROTOCOLS FROM HISTORY, HELD FOR ROBERT

`docs/history-rewrite-proposal-2026-10-22.md`. Aman's handwritten signature is
in both RC-001 PDFs and his licence line in the letter templates, public since
2026-09-16 and 2026-10-06. Removing them from the tree is ruled (2026-10-22);
rewriting history is not, because it rehashes about 955 commits and force
pushes 126 branches. Written up and held for his decision.
## THE CLOUD BOARD'S WRITERS RUN ONE AT A TIME, AND A LOCAL RUN IS NOT IN LINE

`.github/workflows/board.yml`, `scripts/ci/shards.mjs`, 2026-10-22. Two gaps,
both stated in the files. **The writer shard is serial** across every run,
because each probe helper sweeps the whole probe domain, so two writers at once
would delete each other's fixtures; unique probe prefixes per job would let it
split, and that changes the sweep in every probe helper, which is a fixture
change for a ruling. **A run on the operator's PC is not in the line**
(`scripts/ci/dev-db-turn.mjs` reads GitHub runs only), so a local perf run
beside a cloud writer shard would sweep the same probes. perf-audit's cloud
verdict was informational until calibrated; three clean main runs passed with
no FAIL and no NOT STABLE, and it gates since the operator's ruling of
2026-10-22 (`INFORMATIONAL` in `scripts/ci/shards.mjs` is empty).

## A PUSH TO MAIN RE-BOARDS A COMMIT THAT ALREADY HAS A GREEN BOARD, BUILT ON ci/skip-green-reboard

**Built 2026-10-29, as ruled: same commit only.** A `prior` job in
`board.yml` runs `scripts/ci/prior-green.mjs`, which asks the Actions API, with
the run's read-only token, for completed runs of `board.yml` on this exact
commit. It skips the build, and so every shard, only when a run passed with
build, preflight, every declared shard and board all successful. A run that
was itself a skip never counts. Any API error or doubt boards, and a failed
`prior` job still boards (`!cancelled()`). The preflight runs on every push.
`board-verdict` opens "Cloud board: SKIPPED" and "skipped: the same commit
passed on run N", never PASS. **What it does not do, by the ruling:** a --no-ff
merge commit is a new commit, so a merge whose tree equals its boarded branch
is still boarded. Proved by `a-green-commit-is-not-boarded-twice.mjs`.

`.github/workflows/board.yml`. Ruled 2026-10-22, not built that night. Moving
main to `c063762` started run `39879066187` on the exact commit that run
`39872774654` had just passed 61 of 61, and its writers shard would have held
development past the 0082 sitting; it was cancelled before its shard ran. **The
rule to build:** a push to main whose exact commit already has a green board of
the same workflow is skipped by the board, and the skip names the earlier run
id. Same commit only: a different tree on main is always boarded.

## THE SITTING FOR 0079, TWO STAFF ROLES AND THE WORK THEY DO: RUN 2026-10-21

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0079 applied to production on 2026-10-21. The heading said open.

`docs/production-sitting-0079-staff-roles.md`. Written 2026-10-20 on
`feat/staff-roles` and applied nowhere, development included. Robert applies it
to development; the branch is then boarded there and held for the chat's
production sitting. Additive only: five tables, two roles, 63 grant rows.

## THE SITTING FOR 0078, AN INTAKE ANSWER CAN BE A STORED FILE: RUN 2026-10-16

**Re-checked 2026-11-18** (the one-time pass): `supabase/applied.mjs` records
0078 applied to production on 2026-10-16. The heading said open.

`docs/production-sitting-0078-intake-photo.md`. Written 2026-10-16 on
`migration/intake-photo-0078` and applied nowhere. Without it the firm cannot
open a 254-RC-001 job by telephone, because the signed protocol requires a
front-of-property photo at order and nothing let the firm attach one. Additive
only; development first, then production, each read back.

## THE SITTING FOR `release/2026-10-20`, PARTS A AND B RUN 2026-10-07, PART C OPEN

`docs/production-sitting-2026-10-20.md`. **Parts A and B ran on 2026-10-07**
with the operator present: 0061 to 0064 applied to production and read back,
every prediction held, and recorded in `supabase/applied.mjs`; the rollup
backfill wrote 15 rows for 2026-09-04 to 2026-09-08 (five days, not the two the
document first named) and read back equal. The credentials column drop was
deferred out of the release and waits on `migration/credentials-0062`. **Part
C's C1 to C3 ran the same day** (profile, 254 counties, the roof certification
of 2026-09-23); **C4, his two credentials, waits on his documents.** The W-9
and contractor agreement are covered by the owner exemption in code.

**WITHDRAWN 2026-10-07: "the People screen's audit row is wrong for Robert's
profile".** It was diagnosed from code without a production read and it was
false. The counterpart read production: a new login, `profile.create` event 508
correctly saying invited, and `auth.set_password` event 509 23 seconds later.
The corrective event was cancelled unwritten. The account is in the sitting
document under C1. **What remained open was narrower:** whether
`createAccount`'s LINKING path, for an address that already has a login, writes
a false `profile.create` row.

**PROVEN ON DEVELOPMENT 2026-10-07: IT DOES, ON MAIN.** A login made first on the
probe domain, then the product's `createAccount` for the same address, returned
`linked: true`, a profile with status `active`, and 0 set password tokens; main's
People route writes `status: invited` and an invite delivery for every create,
as a literal. The route itself was not called (it needs a session and a server);
its diff depends on no data except the delivery choice. Teardown read back
clean. **`fix/people-linked-audit` (`fe6f898`) records a linked profile as
linked, and by operator ruling of the same day stays open and is boarded
together with the credentials screen.**

**AND NO PRODUCTION PROFILE CARRIES A FALSE ENTRY, read by the counterpart on
2026-10-07.** The query for every profile whose login predates it by more than a
minute returned one row: `fd2dceac-cb9e-4471-89d5-1b00ab9f25f9`, `ceo@36west.org`,
active, login 2026-09-02 16:45:18 UTC, profile 17:57:25 UTC, and no
`profile.create` event at all. That is the first administrator, seeded by
`scripts/seed-admin.mjs`, not the People screen, so it carries no such row, true
or false.

## CONTRAST-AUDIT CANNOT SEE TEXT ON A GRADIENT BAND: BUILT, MERGED 2026-11-13

**Re-checked 2026-11-18** (the one-time pass): `fix/contrast-on-gradient-bands`
is merged into main (`ca71093`, 376 gradient nodes measured on its board), so
the class fix below is on main. The heading did not say so.

Found 2026-10-10 from product audit defect 25. Two links on /about and
/government were `text-slate` on a `from-slate to-slate-deep` band, navy on
navy, visible only by their underline, and contrast-audit was green over both.
axe cannot compute contrast against a background image, so it files every such
node as INCOMPLETE rather than as a violation, and `scripts/contrast-audit.mjs`
reads violations only. Every text node on `Section tone="navy"` and on /about's
model band has therefore never been measured. **`fix/links-on-the-navy-band`
fixed the two instances, not the class.** The class fix is a check that takes
each incomplete color-contrast node whose background is a gradient, parses the
gradient's stops, and fails on the worst stop under AA; it needs a server to
run standalone, so it was not written in a run whose lock another project held.
Its injection is this branch's two links put back.

**Built 2026-11-13 on `fix/contrast-on-gradient-bands`** (Robert's overnight
orders of that day, item 3): contrast-audit asks axe for its incomplete results
too, measures every color-contrast node axe set aside for a background gradient
against every stop of the nearest gradient behind it, and fails on the worst
stop under 4.5:1, or 3:1 for large text. It prints how many such nodes it
measured, and a run that measured none fails. Its injection board puts the two
links back; it boards in the cloud, because contrast-audit makes probe accounts
and so does not run on this PC while the board gates.

## MOBILE-AUDIT PRINTS ALL GREEN OVER SCREENS IT DID NOT MEASURE

Found 2026-10-17 in the readers of `67dca66` on `content/blog-windstorm`.
`scripts/mobile-audit.mjs` printed 20 lines of the form
`portal: protocols @390: NOT MEASURED (no engineer session)`, five engineer
screens (`profile/seal`, `protocols`, `protocols/rc-001`, `review`, `waiting`)
at four widths each, and then printed `ALL GREEN` and exited 0. It did not
recur on the board of `67dca66` or on the readers and board of `04d89e4`, so
the missing engineer session is intermittent; its cause was not looked for.
**Ruled 2026-10-17: a NOT MEASURED screen is reported as COULD NOT TELL, never
under ALL GREEN.** That tightens a check, so it is built after launch on its own
branch. The line is printed at the `NOT MEASURED` log call in that file; the
injection is a run with the engineer probe withheld, which must not end green.

**ALREADY BUILT, FOUND 2026-11-13; THIS ENTRY WAS STALE.** Robert's answer 2 of
that day said to build it now, and reading the code showed it had been built
under his answer 9 of 2026-10-26, which came after this entry and never updated
it. `scripts/mobile-audit.mjs` records a portal template with no session as
COULD NOT TELL ("no <role> session, not measured"), adds it to the unmeasured
route set, and takes its verdict from `scripts/lib/unmeasured-verdict.mjs`:
anything unmeasured exits 3 and never prints ALL GREEN, and more than 10% of
routes unmeasured fails the run outright.
`scripts/proofs/an-unmeasured-route-is-could-not-tell-and-blocks.mjs` proves the
verdict, both unmeasured paths in this file, the suite reading exit 3, and that
mobile-audit is not exempt. Nothing is left open.

## THE INSIGHTS INDEX IS 386PX UNDER ITS CEILING: BUILT 2026-11-13, GROUPED BY SECTION

**Built on Robert's answer 3 of 2026-11-13.** The hub shows each section's
newest `HUB_POSTS_PER_SECTION` (3) posts in full and links to that section's
own page, `/insights/section/<slug>`, which lists every post in it and links
the other sections. The sections, their labels and their page copy are
declared in `src/content/insight-sections.ts`, kept out of `insights.ts`
because guide-dates reads every `slug:` block there as a post. The section
pages are in the sitemap with no per-page date, like the hub. seo-audit asserts
from the rendered pages that every post in the sitemap is linked from
`/insights` or from a section page it links. **This entry had gone partly
stale:** on 2026-10-30 the hub was already cut to the newest twelve in full and
the rest compact, which still grew with every post. **Open:** a single section
page grows with its own section; the largest, coastal, has 16 posts. When one
section nears the ceiling, the same shape applies one level down. The original
entry follows.

Found 2026-10-18 in the readers of `80b6216` on `content/blog-roofs`.
mobile-overflow-audit measured `/insights` at **15,614px at 390**, the tallest
route on the site, against the 16000px content ceiling. The hub
(`src/app/(site)/insights/page.tsx`) renders every post in `insightsByDate`
as one list: 35 posts after the roofs section, by `sectionOf()` core 4,
coastal 16, buyers 7, roofs 8. The next section of any size puts it over.
**Ruled 2026-10-18: build it before the next blog section merges**, as one of
two shapes: the index grouped by section, a fixed number of posts per section
and a link to the rest of that section, or the index paginated. **Never trim a
post to fit the index.** Whichever shape is built, every post stays reachable
from the hub and the sitemap, as the related reading cap already promises.
Two checks: mobile-overflow-audit's existing ceiling, and a new one that every
post in `insights` is linked from the hub or from a page the hub links. The
height alone cannot prove the shape works, because 35 posts unlimited is under
the ceiling today; its injection is a fixture section large enough to cross
16000px unlimited, run with the limit removed. The reachability check's
injection is a section's "rest of" link removed.

## NOTHING MEASURES SEALED AGAINST STAMP FOR NEAR-DUPLICATE PAGES

Found 2026-10-17 while porting the siblings' registry audits. This repo's
`scripts/registry-audit.mjs` scores titles, H1s, descriptions and heading
structure for 254 against each sibling, and fails at 0.75. Neither sibling's
audit scores anything, so the Sealed Engineering and StampMyPlans pair is
measured by nothing, and the doorway prohibition in CLAUDE.md section 2 has no
check on that pair. **Ruled 2026-10-17: add the same similarity check to the
sibling audits, built after launch.** It is a new check on a pair that has never
been measured, so its first run may find something; its injection is a sibling
page given the other sibling's H1.

## THE REVIEW REQUEST WAITS ON A LINK AND A DELAY

`feat/review-request`, run item 25 of 2026-10-10. Built and inert: nothing is
sent while `REVIEW_LINK` in `src/config/review-request.ts` is empty, and every
delivered order records on its timeline that it was not sent and why. Open:
Robert gives the Google Business Profile review URL; the delay of 7 days is
the run's default and needs his ruling (it is pinned in the proof). The email
links to the firm's own `/review`, which redirects to the configured URL,
because email-audit holds every email link to the production domain.

## APPLIED: 0073, NO eng_ FUNCTION IS CALLABLE WITHOUT THE SERVICE ROLE

`docs/production-sitting-fix-function-grants.md`. A security defect the
counterpart found on production on 2026-10-10: every `eng_` function was
executable by `PUBLIC`, `anon` and `authenticated`, so the publishable key could
call `eng_set_trade_price` (SECURITY DEFINER) through PostgREST and write a
trade price. 0073 revokes those grants on every public `eng_` function and
grants `service_role` only; migration-audit's replay now carries Supabase's
roles and default grant (`scripts/lib/replay-stubs.mjs`) and fails if any
function is executable by anon or authenticated. **Applied to development
and production 2026-10-11 13:54 CT** by the counterpart, read back on both:
anon 0, authenticated 0, service_role 38 of 38; the jobs cron and health-watch
ran ok after. **Still open, for a ruling:** the public schema's default
privileges still grant a NEW function to anon; 0073 leaves them alone because
production's public schema is shared with other applications, so the guard is
the board rather than the database.

## SURVEY OWED: READS WHOSE ERROR IS DISCARDED, SO A FAILED READ READS AS CLEAN

Found 2026-10-11 by reading a green board's transient retry lines. demo-audit's
"the clients screen lists none of them" looked up every listed client in one
`in()` request and discarded the error; from the 0070 board on, the request
failed on its size (`UND_ERR_HEADERS_OVERFLOW`, about four hundred ids), and the
check passed over a read that never happened. `fix/demo-audit-reads-its-error`
fixes THAT INSTANCE: paged reads, the error read, COULD NOT TELL on a fault, and
demo-audit now exits 3 when anything is unmeasured instead of 0.

**The class is not fixed.** A search for `const { data } = await ... .in(` with
no `error` taken found 21 such reads under `scripts/`, mostly teardown checks
over a handful of probe ids (`bulk-audit`, `queue-audit`, `doors-audit`,
`scripts/lib/probe-ledger.mjs`, `scripts/lib/portal-probe.mjs`). A teardown
verification that reads a null as "nothing left" is the mirror-sweep defect in
CLAUDE.md 6c. Open: survey each, report which can read a failure as a pass,
then fix those on a ruling.

## OPEN: SCREEN READS THAT STILL HIDE A FAILURE, FOUND BY THE FETCH TIMEOUT

`fix/db-fetch-timeout`, 2026-10-12. Operator ruling: a failed or stalled read
never renders as an empty state. That branch fixed the session read, the design
brief list and every dashboard read (proof
`a-stalled-database-is-said-not-hidden`). Reading the dashboard's helpers found
the same defect on other screens, left for the survey because each needs its own
error sentence:

- **`/portal/orders`** reads `ordersNeedingAttention()`, which still answers a
  failed read with an empty list ("nothing waiting on a payment"). The dashboard
  now reads `ordersNeedingAttentionRead()`, which says null.
- **`/portal/billing`** reads `uncreditedReviews()` the same way. The credit
  itself now refuses on a failed read.
- **`/portal/tasks`** reads `listTasks()`, which answers a failure with no tasks.
- **The portal bell** (layout): `listNotifications` and `unreadCount` discard
  their errors, and a stall in both holds every screen 40 seconds.
- **`/portal/windstorm-inquiries`**: `windstormInquiries()` has the shape
  `/portal/inquiries` had.
- **Partner and customer session reads** (`partner-auth.ts`,
  `customer-auth.ts`) still answer a failed read as signed out. The ruling named
  the staff portal's session read.
- **Partial reads, no failure involved**, found on the dashboard path:
  `listTasks` `.limit(300)`, `fileMargins` and `uncreditedReviews` `.limit(500)`,
  the unpaged credential, account, order and refund reads, and two `.in()` lists
  that can exceed the 150 id cliff (`partnerCostByFile`, the production ledger
  lookup). Each is a figure computed from part of its set with nothing saying so.
- **The login redirect's `next`**: `(app)/layout.tsx` reads `x-invoke-path`,
  which Next 16 does not set, so it always sends `next=/portal`.

**RE-CHECKED AGAINST MAIN `c730cf6` ON 2026-11-17, ITEM BY ITEM** (Robert's
order of that morning to work this file in order), because several had been
fixed since without this entry saying so:

- `/portal/orders`, `/portal/tasks` and `/portal/windstorm-inquiries`: **already
  fixed.** Orders reads `ordersNeedingAttentionRead`, tasks reads
  `listTasksPage` and says a failed read, and windstorm inquiries returns
  `{ ok: false }` and the page renders it.
- **`/portal/billing`: fixed on `fix/bell-and-return-path`.** The page called
  `uncreditedReviews()`, the folded form, so a failed read hid the panel of
  pay nobody credited. It reads `uncreditedReviewsRead()` now and says "The
  reviews still owed a credit could not be read".
- **The bell and the login redirect's `next`: fixed on the same branch.** `listNotificationsRead` and `unreadCountRead`
  feed the bell, which says "Your notifications could not be loaded" rather
  than "Nothing yet", and shows no number for a count it could not read. The
  proxy stamps the path it lets through (`src/lib/portal-return-path.ts`), and
  the layout reads it back through `returnPathFrom`, which keeps only a
  `/portal` path. Proof `the-bell-and-the-return-path-say-what-happened.mjs`
  covers all three screens, injection-verified five ways (the bell's folded
  list, `x-invoke-path` read again, the backslash test, the whole-segment test,
  billing's folded read); a sixth, removing a `//` guard, left it green because
  that guard could never fire, so the guard was removed.
- **Partner and customer session reads**: still open, and **for a ruling**:
  showing a customer or partner an error where they now see "signed out" is a
  customer-facing change of words and behaviour.
- **Partial reads** and the two `.in()` lists past the 150 id cliff: not
  re-checked in this pass.

**RE-CHECKED AGAINST MAIN `a494599` ON 2026-11-19** (Robert's all-day prompt,
job two; `docs/master-undone-2026-11-19.md` rows N4, N5, N15):

- **The production ledger lookup and `uncreditedReviews`: already fixed.** Both
  read through `readEvery` and `readEveryIn` (`src/lib/ops-engineer.ts`, the
  uncredited reviews read). `fileMargins` reads through `readEvery`.
- **`partnerCostByFileRead`: fixed on `fix/day-batch-1`.** It was one `.in()`
  over every partner file; it now reads through `readEveryIn`.
- **Found in the same pass, and fixed on the same branch:** the Orders screen's
  "Waiting for travel" panel read the first 500 travel requests with no order,
  so past 500 a customer's held order could drop off the one panel that sends
  its payment link; `ordersHeldForTravel` sent one `.in()` over every id; and
  the failed-refund panel read the newest 500 and sent one `.in()` over their
  orders. The survey below then found two more on money paths, fixed on the
  same branch: `ordersNeedingAttentionRead` (the Orders screen's and the
  dashboard's unpaid orders) sent one `.in()` over every unpaid order for its
  charges and again for its checkouts, and the pipeline report's cycle time
  sent one over every paid order's file. Proof
  `a-money-list-reads-every-row-past-the-transport-limits.mjs` runs all six
  against a stub with the transport's two limits, and each restored old read
  turned exactly its own checks red.
- **Still open, a survey:** `src` holds **69** `.in()` reads that take a
  variable list without chunking, counted by `grep` for `.in("` across `src`
  `*.ts`/`*.tsx` on main `a494599` (173), less the lines that name a `chunk`
  (45), less those whose list is a literal or a status, role, kind, event,
  action, state or stage column (59). Each is owed a read of how long its list can grow. Not the
  `listTasks`, `timeLog` or `listDocuments` caps either, which were not
  re-checked line by line.
- **Batch 2 of the same day, `fix/day-batch-2`, worked the survey's money,
  dispatch and staff-record sites:** `filesByIds` (bulk dispatch and the bulk
  export; it discarded both errors, so a failed read reviewed a selection as
  having no files), `listDocuments` and the files it checks (the Documents
  screen's "Filed documents" panel; it discarded its error and its cap of
  300), and a bulk batch's checkout expiry (one `.in()` over every order in
  the batch, so a large batch's expiry was refused on every retry). Proof
  `a-selection-of-files-is-read-whole-or-said-unreadable.mjs`. Read and left
  as bounded by design: the file's own order answers, record search
  (`SEARCH_LIMIT`), the inquiries page (one page of keys), unreleased payments
  (200), the partner portal's referrals (`REFERRAL_PAGE`). **Still owed:** the
  rest of the 69, chiefly the partner statement close's claim write, the
  partner attribution reads by visitor key, `timeLog` and `listTasks`.
- **Worked on `fix/batch-1124-money-reads`, 2026-11-24** (Robert's all-day
  add-on of that day, item 3, on main `99103d0`):
  - **The partner statement close's claim write: fixed.** `closePartnerPeriod`
    claimed every payable entry with one `.in()`, so a partner with more than
    about 150 payable entries in a period was refused at every close and could
    not be paid. It claims in chunks of `IN_FILTER_CHUNK`; a chunk refused
    after earlier ones says how many were attached and that closing again
    finishes it, which it does, onto the same open statement.
  - **The partner roster's referrals, people and ledger reads: fixed.** The
    referrals and people reads were one request each, so past 1,000 referred
    orders the counts after the cut were short with no error, and past about
    150 partners all three reads were refused. All three go through
    `readEveryIn`.
  - **`revisionFor`: fixed.** It read the oldest 500 revision events, so the
    newest round, which decides whether a package may be submitted, was the
    part left out on a longer file. It reads every matching event.
  - **`timeLog`: fixed.** It dropped its error, so `/portal/charge-log` said
    "Nothing logged by hand yet" over a failed read. It returns a read result
    and the screen says the failure. Its cap of 300 stays: the screen shows the
    newest twelve and sums nothing from it.
  - **Read and left, bounded by construction:** the partner attribution reads by
    visitor key (`attributeOrder` and the dispute screen, at most two keys and
    then 50 touches), the dispute screen's partner names (at most 50), and
    `accountCandidatesFor`'s client names (at most two). `listTasks` was
    already done on main (`a693a83`).
  - Proof `a-long-claim-and-three-reads-reach-every-row.mjs`, 31 checks against
    a stub with the 150-id cliff and the 1,000-row cap. Main's version of each
    of the five changed files, put back one at a time, turned exactly its own
    section red.
  - **Still owed:** the rest of the 69 outside money and customer paths, which
    were not each read today.
- **The rest of the survey, re-run and read on main `15b5e12`, 2026-12-27**
  (Robert's add-on of that day; report on issue #1, 8130607620). Counted the
  same way: 175 `.in("` lines in `src`, less 67 that name a chunk, less 60
  whose list is a literal or a status, role, kind, event, action, state or
  stage column, leaves **48**. Five of them were read and left on 2026-11-24;
  the other 43 were each read. It is a count from one derivation, a script,
  so it is a claim rather than a census.
  - **Three found, built on `fix/in-filter-chunks` at `d14682e`, not merged**
    (proposal A): the CRM import review's candidate companies
    (`crm-imports.ts` `runRows`, a silent cut at 200 ids); the technician pay
    button (`setLedgerStatus`, one `.in()` over every ticked row, a money
    write that failed whole past the cliff); and the reads past the 150 the
    repository chose (`crm-pipeline.ts` `ownersOf`, `applyAssignments` and
    the sales list's two reads beside them, in chunks of 200; `dayPackFor`'s
    visit times, up to 200 files and capped at 1,000 rows with nothing said).
    Proof `a-long-selection-is-read-and-stamped-whole-in-chunks.mjs`.
  - **Found beside them and not changed:** `dayPackFor` reads the
    technician's own files with `.limit(200)`, so a technician with more than
    200 active files would get a pack missing some. Owed a ruling.
  - **Read and left, bounded by construction** (a handful per file or
    person): the certification page's templates, `readVerification` and
    `fileRelated` (at most 2 each), `mergeInto` (2), a file's sealed letters,
    passes, orders, deciding engineers and open reviews, one technician's
    offers on a line, one engineer's addenda (at most 50), a rep's
    territories. **Bounded by a page:** the inquiries page, partner referrals
    (`REFERRAL_PAGE`), the conversation list, record search (`SEARCH_LIMIT`).
    **Retention's rollup days** (`ops-retention.ts`): one short date per day
    in the purge window, at the cliff only past about 800 days of backlog.
  - **Owed when the staff roster passes about 100:** the reads of every
    technician or rep in one `.in()`, which are dispatch's `candidateTechs`,
    `techRoster`, the credential reads, `trainingAwaitingEngineer`, the
    territory holders and the reports' name lookup. Production has one active
    technician today.
  - **Errors discarded on the way**, recorded for the discarded-errors survey
    (L1406) rather than here: the sessions read in `creditUncreditedReviews`,
    `markRead`, the partner asset versions, the partner portal's entries for a
    page of referrals, the dispute screen's touches and partner names, and the
    verifier names on a technician's credentials. Each reads a failure as an
    empty list.

## APPLIED: 0075, A PAYMENT EVENT IS APPLIED ONCE

**Applied to development and then production 2026-10-13 07:0x CT** by the
counterpart from d3d9766, after section 0 returned no rows on production, read
back exact on both (shape 318b0fa3 across 1206). Merges on its board.

Ruled 2026-10-12 (the entry that stood here asked for it): Stripe's resends are
allowed, every payment event is recorded once by its id before any effect, each
webhook branch's money writes commit in one transaction with that record, the
release runs after commit under claimed then done, and anything uncommitted
answers non 2xx. Built on `fix/stripe-webhook-once`, which builds on
`feat/partner-billing` because 0075 follows 0074. Sitting:
`docs/production-sitting-fix-stripe-webhook-once.md`, whose section 0 is the
read-only query for charges already taken with no work released. Proof:
`scripts/proofs/a-payment-event-is-applied-once.mjs`, on a replay served by
`scripts/lib/replay-rest.mjs`, because development refuses deletes on every
money table. Merges only after 0074 and 0075 are applied to production and
read back.

## APPLIED: 0076, A REFUND UPDATE IS APPLIED ONCE

**Applied to development and then production 2026-10-13** by the counterpart
through the connector, each in one try with no cancel, read back exact on both
(four kinds, the function closed to anon and authenticated, no event rows,
shape 318b0fa3 across 1206). Merged as 449216f, read READY in production by
the counterpart at 16:16Z on 2026-10-14. Robert confirmed on 2026-10-14 that
`charge.refund.updated` is on the live endpoint, and `registeredEvents` gains
it on `copy/scope-structural`. Still open: the keyed live half of
`stripe-webhook-audit` has not read the four events back from the account;
`liveConfirmedOn` stays 2026-09-16 until it does.

Ruled 2026-10-13: Stripe's `charge.refund.updated` through the same ledger in
one transaction; pending to succeeded marks the refund row succeeded; pending to
failed or canceled marks it failed or cancelled, firm alerted, nothing
reinstated and the customer not told; an unknown failed refund raises a staff
task; the orders screen names "Refund failed at Stripe, order still marked
refunded"; and a refund pending when issued is told to the customer as issued,
never as refunded. Built on `fix/refund-update-event`. Proof:
`scripts/proofs/a-refund-update-is-applied-once.mjs`. Sitting:
`docs/production-sitting-fix-refund-update-event.md`, section 0 first. The
migration carries one drop statement by ruling, so the connector is tried once
and, if it cancels, Robert runs it in the SQL editor. After the merge and the
deployment, Robert adds `charge.refund.updated` to the endpoint in the Stripe
dashboard; until he confirms, `stripe-webhook-audit` fails one line naming it.

## APPLIED: 0077, EVERY PROTOCOL REQUIRES STRUCTURAL; WP-001 v1.2 AND FC-001 SIGNABLE

**Applied to development and then production 2026-10-14** by the counterpart
through the connector, each in one try with no cancel, read back exact on both
(the eight read structural, WP-001 v1.1 null, RC-001 unchanged, shape 318b0fa3
across 1206). Open for what is still owed, below.

Ruled 2026-10-14. WP-001 v1.2 and FC-001 v1.0 join the list the engineer signs
from (`src/content/protocols/signable.ts`), and WP-001 v1.1 leaves it because
v1.2 supersedes it. The engineer's written answer of the same day, recorded as
`every-service-is-structural` in `src/config/engineer-directions.ts` with the
operator's attestation as its evidence, sets Structural on the eight signable
protocols through 0077; WP-001 v1.1's row gets none. Built on
`feat/protocol-signing-wp-fc`. Sitting:
`docs/production-sitting-feat-protocol-signing-wp-fc.md`, section 0 first.
Still owed: his signature on WP-001 v1.2, WS-001 v1.1 and FC-001 v1.0, his
approval of each protocol. The scope statement (no architectural or MEP work)
is rendered in the operator's ruled wording of 2026-10-14 on `/terms` and
`/design-inquiry`, on `copy/scope-structural`.

## FROM THE WEBHOOK WORK OF 2026-10-13: THREE BUILT, ONE WAITS ON BILLING, THREE FOR A RULING

**RE-CHECKED AGAINST MAIN `43fbc10` ON 2026-11-17**, working this file in order
on Robert's order of that morning. The heading said "not built"; three of the
seven are:

- **Item 2 is built.** Migration 0076 (`a_refund_update_is_applied_once`)
  handles Stripe's `charge.refund.updated` through the same ledger, proved by
  `scripts/proofs/a-refund-update-is-applied-once.mjs` (pending to succeeded,
  pending to failed).
- **Item 3 is built**, by the operator's ruling of 2026-10-14: `cancelAndRefund`
  and `settleDecision` in `src/lib/ops-payments.ts` count a pending refund as
  already given back, so a second refund cannot look owed.
- **Item 6 was already marked built** below, on `fix/existing-client-account`.
- **Item 1 waits** on partner billing being switched on, as ruled.
- **Items 4, 5 and 7 were put to Robert** in the evening report of
  2026-11-17 and **ruled on 2026-11-18**, each as recommended. **4: leave it**
  until a partner refers a batch or statement customer. **5: yes**, a batch
  paid after its expiry writes `payment.unexpected`, **BUILT on
  `fix/batch-paid-after-expiry`**: `markBatchPaid` writes the internal line on
  each order that was cancelled before the payment, once per order and charge,
  after the release, and a failed read or write fails the delivery; proof
  `a-batch-paid-after-its-expiry-says-so-on-each-order.mjs`. **7:
  BUILT on `fix/checkout-with-nothing-to-attach`**: a paid checkout naming no
  order, batch or statement is recorded as a fault, raises a task keyed on the
  checkout session, and sends one office alert (`ops.payment_unattached`) only
  when that task is new; a task that cannot be raised answers 500 so Stripe
  delivers it again. `src/lib/unattached-payment.ts`, proof
  `a-payment-with-nothing-to-attach-is-a-fault-and-an-alert.mjs`.

### As first written

Each found while building 0075, outside what the ruling asked for, and left
for a ruling rather than fixed on the way past.

1. **The partner billing lane keeps its own event table.** 0074's lane records
   each Stripe event once in `eng_partner_billing_events`, keyed by event id,
   and does not use `eng_payment_events`. **Ruled 2026-10-13:** it stays
   separate until billing is switched on, then folds into `eng_payment_events`
   on its own branch, before the switch. Billing is not turned on until that
   is done.
2. **NEXT, ruled 2026-10-13, after the webhook merge and ahead of partner
   onboarding. A pending refund is never marked succeeded.** settleDecision and
   cancelAndRefund write Stripe's status at the moment of the call, which can
   be pending, and nothing updates it later: the webhook is not subscribed to
   `charge.refund.updated`. 0075 now counts pending refunds as on file, which
   is what stops the double record, but a pending row stays pending for ever.
   The ruling: handle the provider's refund update event through the same
   ledger, one transaction, and prove pending to succeeded and pending to
   failed.
3. **settleDecision and cancelAndRefund count only succeeded refunds** when
   working out what is still owed. A pending refund there would make a second
   refund look owed. Stripe's own idempotency key (charge and amount) stops a
   second identical refund leaving, so the money is safe; the figure is not.
4. **A batch or statement refund reverses no commission.** Commission accrues
   per order, and a refund against a batch or statement names no order, so the
   refund is recorded and the audit row says the reversal is for a person. If
   partners ever refer batch or statement customers, this needs a rule.
5. **A paid batch whose expiry arrived first** is marked accepted with its
   orders still cancelled, and nothing says a payment arrived. A single order in
   the same race gets a `payment.unexpected` event; the batch gets nothing.
   Behaviour unchanged by 0075.
6. **NEXT, ruled 2026-10-13, first after the webhook merge. An existing client
   paying from a new address** cannot open an account:
   `eng_customer_accounts` is unique per site and client, so account creation
   refuses. Before 0075 that was an `account.not_opened` event and the release
   finished; now the release stays claimed and shows as "Paid, work not
   released" after fifteen minutes, which is visible but repeats on every
   resend. Found by the proof's fixture. The ruling: match the payer to the
   existing account by the order's client record, not the payment email; with
   no safe match, open nothing, show it on "Paid, work not released" with a
   one-click staff action to attach the account, and prove both paths.
   **Built on `fix/existing-client-account`**, with the second ruling of the
   same day: a match links the order and nothing more, and the confirmation
   goes to the account's active owner, else its billing email, else nobody
   (the panel says so). Proof: `an-existing-client-is-matched-by-its-record`.
   **Not built, by ruling:** adding the paying address as a sign in on the
   account. It is never automatic; if staff ever need it, they add a user
   through the existing account management path. A one-click "add this
   address" on the attach panel would be its own decision.
   **Also open:** an order whose account has no address on file waits for
   Stripe's next delivery after somebody adds one (Stripe retries for three
   days); there is no "release again" button.
7. **A completed checkout with no order, batch or statement id** still answers
   200 with nothing written. Money moved with nothing to attach it to; it is
   logged, and nothing else notices.

## APPLIED: 0072, A PARTNER'S LOGO IS APPROVED BEFORE IT SHOWS

`docs/production-sitting-feat-partner-branding-upload.md`. Run item 19's
branding upload: four logo states on `eng_partners` and a private raster-only
bucket. **Applied to development and production 2026-10-10 16:41 CT** by the
counterpart, after 0071, read back as predicted (shape 3cffb39b across 1181;
the constraint query lists four rows, and the document now says so). What
stays open: the partner order page (`feat/partner-order-page`) shows an
approved logo, which is not wired yet because the two branches are separate.

## APPLIED: 0071, SIGN IN ATTEMPTS ARE COUNTED IN THE DATABASE

`docs/production-sitting-fix-sign-in-limiter-in-the-database.md`. The sign in
limiter (decision 14) counts in `eng_sign_in_attempts` through
`eng_take_sign_in_attempt` instead of in each instance's memory; a reset is a
row, so nothing deletes. **Applied to development and production 2026-10-10
15:06 CT** by the counterpart, read back as predicted (shape bc55a14f across
1176); the in-memory count answers until this code is deployed. What stays
open: the sign up limiter in the same file still counts in memory, and was
outside decision 14.

## APPLIED: 0070, THE SECOND FACTOR IS REQUIRED FOR THE ENGINEER

`docs/production-sitting-fix-second-factor-required.md`. The `engineer` row of
`eng_roles` moves from optional to required (operator ruling 2026-10-10, gap
3). The `admin` row stays optional by the operator's later ruling the same day,
replacing gap 4's; 0070 was amended and renamed before any apply. **Applied to
development and production 2026-10-10 15:06 CT** by the counterpart, the
amended file from cbb718c, read back: engineer required, administrator
optional. The SOC 2 gap's engineer half closes with it; **its administrator
half stays open, reason: operator's choice.**

## APPLIED: 0069, WP-001 v1.2 AND FC-001 v1.0 ENTER AS DRAFTS

`docs/production-sitting-feat-wp-001-v1-2-and-fc-001.md`. Two draft template
rows, each carrying its Word file's SHA-256; transcribed verbatim into
`src/content/protocols/docx-received.ts` and proved word for word by
protocol-registry-audit section 9. **Applied to development and production
2026-10-10 11:55 CT** by the counterpart, after 0068, read back as predicted;
merges with `feat/wp-001-v1-2-and-fc-001`. What stays open: the two are TEXT,
not yet STRUCTURE (intake, checklist, decision rules): that is parsed when the
engineer signs and the protocol moves into PROTOCOL_ENTRIES, which waits on the
operator's ruling recorded in `docs/audit-2026-10/RUN-2026-10-10.md` (item 4).

## APPLIED: 0068, A DECISION AND ITS CREDIT ARE ONE WRITE

`docs/production-sitting-fix-review-and-credit-one-write.md`. One function,
`eng_record_review_decision`, and three decision checks widened to include
`repairs` (a defect: a repairs decision could not write its charge log row or
its credit). **Applied to development and production 2026-10-10 11:55 CT**
through `apply_migration`, not cancelled, read back as predicted; merged as
c14144f. What stays open from the same ruling: the transaction proof runs in an in-process replay, because no
development database URL exists in this repository; a direct development
transaction needs one.

## APPLIED: 0074, PARTNER BILLING, BUILT AND OFF

`docs/partner-billing-plan.md` (item 17 of the run of 2026-10-10), approved by
the operator on 2026-10-11 as designed: $800 upfront and $99 a month, paid to
254 through 254's one Stripe account. Built on `feat/partner-billing`: the
webhook's partner lane, the two tables of 0074
(`docs/production-sitting-feat-partner-billing.md`), the partner's billing
panel and `/api/partner/billing`. **Applied to development and production
2026-10-13 00:29 CT** by the counterpart from a898ba4, read back exact (shape
e4b2e350 across 1194). **Billing is off.**
Open, each the operator's or counsel's:
- **Before turning it on, ruled 2026-10-13:** the lane folds into
  `eng_payment_events` on its own branch (item 1 of the webhook list above).
- **Turning it on** is a separate step after the attorney confirms the
  structure; `enabled` needs `counselSignOff` beside it, and the proof refuses
  one without the other.
- **The six questions** stay pending values in `src/config/partner-billing.ts`
  and appear in no copy, order page, onboarding text or email until ruled:
  grace period (null: nobody is suspended), the $800's refund rule (null: no
  refund path), cancellation (null: no portal cancel), a lapsed partner's past
  credit (compensation untouched), sales tax (not collected), receipt name.
- **Before turning it on:** subscribe the Stripe endpoint to `invoice.paid`,
  `invoice.payment_failed`, `customer.subscription.updated` and
  `customer.subscription.deleted` (a dashboard change), and teach
  `stripe-webhook-audit` the partner lane's events
  (`PARTNER_BILLING_STRIPE_EVENTS` in `src/lib/partner-billing-rules.ts`); it
  reads only `event.type ===` literals in the adapter today, so it does not see
  them. Wire `partnerMayOrder` into partner ordering and the partner order page,
  and write the suspension job that reads the grace period.

## THE SITTING OF 2026-10-10: 0067, ONE PENDING CREDENTIAL OF EACH KIND, RUN

`docs/production-sitting-2026-10-10.md`. One additive migration on
`fix/credential-one-pending`: a unique partial index so two submissions in
flight cannot both write a pending row (reproduced twice by the product audit).
**Applied to development and then production on 2026-10-10 by the counterpart;
the duplicate dry run returned no rows on both and the index read back as
predicted on both**, recorded in the ledger. The two read-only queries: no
offer or assignment holds a null rate, and all five protocol seal acts'
`content_sha256` equal the transcriptions' digests. The same sitting found
production's `eng_fee_schedule` empty, which is the engineer pay branch. What
stays open: the branch merges once its board passes.

## THE SITTING OF 2026-10-09: 0066, A CREDENTIAL'S ISSUING STATE, RUN

`docs/production-sitting-2026-10-09.md`. One additive migration on
`fix/certification-unblock`: `eng_credentials.issuing_state` and its check.
**Applied to development and production on 2026-10-09 by the counterpart and
read back identical on both, every prediction held**, recorded in the ledger.
The production read for ruling 4 found the operator's roof certification
against 254-RC-001 v1.1, which the session had predicted absent; corrected in
the rulings row below. What stays open: the branch merges once its board
passes.

## THE SITTING OF 2026-10-08: 0065, THE SEVEN PROTOCOLS AS DRAFTS, RUN

`docs/production-sitting-2026-10-08.md`. One migration, `feat/protocols-v1-1`:
seven `eng_protocol_templates` rows at v1.1, status draft, with each PDF's
digest. **Applied to development and production on 2026-10-08 by the
counterpart and read back on both, every prediction held**, recorded in the
ledger. It opens no line. What stays open: Aman signs each in the portal, and
loading them into the portal follows 10-20.

## WHEN AMAN SIGNS EACH v1.1 PROTOCOL, ITS LINE'S "WHAT YOU RECEIVE" IS QUOTED FROM IT

Operator ruling, 2026-10-08. "What you receive" in `data/catalog.ts`, shown on
the order status page and in the order email, carries a line's own SIGNED
protocol quoted word for word, or `SCOPE_PENDING` alone: "The scope of this
service is published here once the engineer of record signs its protocol."
Today only roof certification quotes (254-RC-001 v1.1 section 11); the other
ten deliverables carry the sentence.

**Owed, one per signature:** when Aman signs 254-WP-001, WS-001, MH-001,
SL-001, PL-001, RS-001 or DS-001, a follow-up branch replaces that line's
pending sentence with sentences quoted from the signed document. The signature
alone changes nothing on the page, because `protocol-registry-audit` reads
"signed" from `PROTOCOL_ENTRIES` with signature evidence, and the drafts are not
there; the follow-up registers the signed protocol and quotes it in the same
branch. The check refuses a signed line that still carries the pending
sentence, so the registration cannot quietly leave it behind.

The WPI-8 disclaimers moved to `notes` word for word and are pinned in the same
audit; a new note is a deliberate edit listed for the operator's review.

**DONE FOR SIX, 2026-10-30, on Robert's 09:28 Central instruction.** The
follow-ups above never happened, and nothing went red, because the check read
"signed" from `PROTOCOL_ENTRIES`, where the portal-signed protocols never went:
0081 put DS, FC, MH, PL, RS, SL and WS in force on production on 2026-10-23,
and the windstorm completed page went on saying its scope waited on a signature.
The windstorm completed, foundation, manufactured home, solar, structural letter
and repair specification lines, and their six service pages, now quote section
11 of WS-001, FC-001, MH-001, SL-001, PL-001 and RS-001 (`PROTOCOL_RECEIVES` in
`data/catalog.ts`). The rule moved to `scripts/lib/receives-check.mjs`, which
reads "in force" as the code declares it, SIGNABLE_PROTOCOLS less
HELD_OUT_OF_FORCE plus the paper-signed entries, and refuses pre-signature
wording of any spelling on such a line. protocol-registry-audit and the static
proof `a-deliverable-quotes-its-protocol-in-force.mjs` both apply it.
**Still pending, correctly:** windstorm ongoing (254-WP-001, held until his
scope addendum) and the three design tiers (no protocol).

## OUR LOCK AND WATTSMITH'S WERE BOTH HELD AT ONCE, 2026-10-09: THE WX FIX IS MERGED; THE CAUSE IS STILL NOT SHOWN

**Re-checked 2026-11-18** (the one-time pass): `fix/machine-lock-wx` is merged
into main (`87ff8f0`), so the lock is created with `wx` and never overwritten.
The race it closes is one way two holders can coexist; it is not shown to be
what happened on 2026-10-09, so "not explained" still stands for that day.

Read, not inferred. At 04:22:32Z the lock file named wattsmith
(`test/reds-batch3`, pid 26716, start 04:20:51Z). At 04:22:43Z a screenshot run
of ours printed `lock taken` without logging a single wait, built, and started
a server. A later hand read, while ours was still running, showed wattsmith's
record again, pid 26716 alive. Ours was stopped and its three processes ended
(each verified ours by command line); wattsmith's process and lock were not
touched.

What differs between the two implementations, read from both files: wattsmith
creates the file atomically (`openSync(path, "wx")`) and never overwrites;
ours writes with `writeFileSync`, which overwrites, then reads back. Both judge
liveness the same way (`process.kill(pid, 0)`, EPERM alive). Neither difference
explains the sequence on its own, and no hypothesis is recorded as the cause.

Until it is explained: a run of ours starts only when the lock file is ABSENT,
and the file is read by hand after launch to confirm it names our pid. The fix
worth considering is `wx` creation here too, so the two projects use the same
primitive; it is not built.

**BUILT 2026-11-17 ON `fix/machine-lock-wx`**, working this file in order on
Robert's order of that morning. Reading `takeLock` found a race that explains
one of the ways two holders can coexist, though it is not shown to be what
happened on 2026-10-09: two takers that both find no file each write it
(`writeFileSync` overwrites), each read back their own pid in turn, and each
return holding the lock, because the first one's read-back has already passed
when the second one writes. The lock is now created by `createLockFile` with
`wx`, so the second create fails with EEXIST and goes round again. A lock file
nobody can read, which the overwrite used to replace, is removed only when it
is still unreadable after a one second pause, so a live writer's half written
file is never taken. Proof
`the-machine-lock-is-created-never-overwritten.mjs` works on a scratch file and
never touches the real lock, injection-verified twice (`w` for `wx` lets the
second taker overwrite the first; reaping on first sight); the existing
`the-machine-lock-holds-and-reaps.mjs` passes A to F on the new code.

## A STANDALONE AUDIT TAKES NO MACHINE LOCK: BUILT 2026-11-13

**Built on Robert's answer 1 of 2026-11-13, as a wrapper rather than the `pre`
hook.** A lock taken in `pre<audit>` is released when that hook's process
exits, before the audit itself starts, so the hook could never hold it for the
run. Every `*-audit` script in package.json now reads
`node scripts/run-audit.mjs <its own command>`: the wrapper takes the lock,
runs the command unchanged, passes its exit code through (3 stays 3), and
releases on exit. Under the board it inherits `MACHINE_LOCK_HELD` and runs at
once. `auditScriptOf` in `scripts/lib/audit-runtime.mjs` reads the audit's own
file past the wrapper, because the first path in each command is now the
wrapper and would have judged every audit by it. A direct
`npx tsx scripts/x-audit.mjs` still takes no lock; the npm script is the
standalone entry. Proved by `scripts/proofs/a-standalone-audit-takes-the-lock.mjs`,
injection-verified three ways. The original entry follows.

Found 2026-10-08, recorded on the operator's ruling 5 of that day. Only the
board runner (`scripts/audit.mjs`) and the build preflight
(`scripts/preflight-build.mjs`) call `takeLock`. An audit run on its own, as
`npm run contrast-audit` or `npx tsx scripts/x-audit.mjs`, takes no lock, and
most of them start a Next server, so a standalone run can sit beside a board,
a build or another project's suite with nothing to stop it. The session has
been wrapping standalone runs in the lock by hand from a scratchpad script.
The fix is the `pre<audit>` preflight taking the lock (it already runs for
every audit through npm), with `MACHINE_LOCK_HELD` keeping the board's own
calls re-entrant. Not built: it changes every audit's entry path, so it boards
on its own.

## THE V10 LAYOUT CHECK, RULED 2026-10-07, BUILT AND MERGED 2026-10-08

Operator rulings 2 and 3 of 2026-10-07. A board check that MEASURES THE
RENDERED PAGE, not token names: any border radius above 2px outside inputs,
any shadow, any monospace text, any four-sided box around content. Every route
not on a dated "not yet V10" list must pass; the list may only shrink; any entry
still on it after **2026-10-19** fails the board. Proven red on today's
`/portal/profile` before anything comes off the list. Customer screens are held
to it and fixed in the admin phase. It is built after the shell and shared
pieces are restyled, per ruling 1.

**IT MUST COVER ROUTES WITH AN ID IN THE PATH**, operator ruling of the same
day, naming `/portal/techs/[id]`, `/portal/jobs/[id]` and `/portal/partners/[id]`.
Today no browser audit visits any of them: `routesOf` in
`scripts/lib/surfaces.mjs` skips every `[segment]` directory, so these screens
have never been measured for contrast, overflow, tap targets or anything else.
The check resolves a real id for each dynamic route from development data (a
probe technician, a probe job, a probe partner it creates and sweeps), and
fails, rather than skipping, a dynamic route it cannot resolve an id for, so a
new `[id]` screen cannot fall outside it by being new.

## WHAT THE ORDER PATH WALK OF 2026-10-07 LEFT FOR A RULING

`scripts/exercises/order-path-walk.mjs` drove an order to a sealed letter and a
refund on development, and fixed four defects on the way (commit `8e31266`).
Three things it found are not the session's to decide:

1. **RC-001's routing questions route nothing.** Questions 8 to 12 (open claim,
   litigation, active leak, adverse report, recent storm damage) are documented
   as "a yes routes this job to the engineer before anybody is dispatched".
   `protocolRoutesToEngineer` in `data/protocol-fields.ts` implements the rule,
   and `protocol-registry-audit` tests it with answers handed to it, and **no
   product code calls it**: a yes is dispatched like a no. Building it means a
   dispatch hold until the engineer pre-reviews, which is a behaviour ruling.
   **BUILT 2026-10-07 by operator ruling 1** in `8608b7f`: any yes holds the job
   before dispatch until the engineer records accept or decline; an open claim
   is held like any other yes, with Aman's standing ruling shown as the reason,
   and declined only by him, with his referral. `src/lib/dispatch-hold.ts`,
   proved both ways.
2. **Template 1 runs two lines together.** Aman's document has the recipient's
   name and address in one paragraph, and "Texas File {{file_number}}" on the Re
   line, so the sealed letter prints them run on. The transcription is his text
   exactly and is not changed; whether those are separate lines is his to say.
   **Ruled 2026-10-07: on Aman's list as question 3** in `docs/conflicts-v1.1.md`;
   his text stays as it is.
3. **Three walk files on development carry real sequence numbers.**
   `254-2026-0001` to `0003`, opened before the demo-file fix, with is_demo false;
   the database refuses the flag without the DEMO number, and `0002`'s number is
   printed in a sealed, locked letter. **Ruled 2026-10-07: they stay, as
   recorded here.**

## SEVENTEEN PORTAL FILES TOKEN-AUDIT HAS NEVER READ: CLOSED 2026-10-29 ON feat/token-coverage

**Built.** By 2026-10-29 eight of the seventeen had been read along the way
(the four MFA files, the protocol document and RC-001, the open account
client, deletion requests), nine were still unread, and sixteen files built
since had joined them: 25 in all. All 25 are on `PORTED` now, and token-audit
has the class check: "every portal .tsx is read by this audit or named as not
read, with a reason", with the not-read list counted (0) and each entry
required to be a real file with a reason. A new portal file nobody listed is
red, naming it.

**What reading them found:** 61 off-scale sizes in eleven staff files and three
fallback colours behind tokens that do not exist (`--surface-muted`,
`--surface-2`, `--bad`). Sizes moved by the 2026-10-07 precedent (14px to
13.5px, 13px to 12.5px); the two muted panels to `--canvas` and the error text
to `--red`. `src/app/(order)/layout.tsx` joined the customer scale, which every
page under it already uses. Styling only: no copy, no behavior. Two duplicate
`PORTED` entries came out. Injected twice: an unlisted portal file turned the
class check red naming it, and the old fallback colour put back turned "no
portal component contains a raw colour" red.

**Not closed here:** three other ported files (deletion requests, its page,
and suppressions) still write `text-[var(--bad)]`, a token `portal.css` does
not define, so that text inherits its colour instead of reading as an error.
token-audit does not ask whether a named token exists; that is its own small
item.

**Closed on `fix/bad-token`, 2026-10-29.** token-audit now asks "every
var(--name) a portal file uses is defined", against the custom properties of
the stylesheets the root layout loads (followed through their @imports, 86
names) and any a portal file sets inline. Its first run found nine undefined
names in 31 uses across eight files, not one: `--bad`, `--danger`, `--good`,
`--ink-soft`, `--line`, `--radius-sm`, `--red-bg`, `--red-border` and
`--paper`. Each became the defined token for the same role: `--secondary`,
`--border`, `--radius-control`, `--canvas`, and `bg-white` for the red tint,
which has no token. An error or success became `--ink` on the six V10 screens,
whose rule is that red and green are not colours the design has, and `--red`
on the two staff screens still on the old standard. Injected by putting one
`var(--bad)` back: the check went red naming the file and line, restored byte
identical.

**As first written:**

Found 2026-10-07 by the integration board, which caught `text-[14px]` in two
panels built that day and in no list: `docs/new-surface-checklist.md` row 8,
the trap it already describes. A sweep then found **21 of 90** `.tsx` files
under `src/app/portal` named nowhere in `scripts/token-audit.mjs`. The four that
day's work touched were added (the two panels, `/portal/pricebook`,
`/portal/launch`) and their off-scale sizes moved to the staff scale. **The
other seventeen are not added yet**, because each may carry findings older than
the release and the integration loop is not the place to open them: the trade
pricing screen and its client, deletion requests, bulk dispatch, design and
windstorm inquiries, the RC-001 protocol page and `protocol-document.tsx`, the
open account client, and the four MFA enrol and challenge files. **The class
fix** is a check in token-audit that every `.tsx` under `src/app/portal` is on
`PORTED` or in a counted exemption, which is the shape of surface-audit's check
for routes. Not built; it needs the seventeen read first.

## MAY THE FIRM SEAL SOMETHING THAT IS NOT ONE JOB'S DELIVERABLE? NOBODY HAS RULED

Raised 2026-10-03 by a constraint that was written, refused and withdrawn
before it was applied anywhere. **It needs the operator and the engineer of
record, not a session.**

`0061_a_sealed_deliverable_says_who_and_when.sql` was drafted with two check
constraints. The second read

    check (sealed_at is null or kind = 'deliverable')

on the argument that `eng_documents.kind` permits six values and five of them
are the firm's own paperwork, so a seal on one of those would be a sealed
engineering document the engineer never issued.

**`migration-audit` refused it, and what it named settles that the question is
real rather than pedantic.** A fixture in that audit inserts a sealed
`firm_document` **with no file at all**, deliberately, to prove 0032's delete
trigger reads `sealed_at` through `to_jsonb(old)` so a seal defends itself
whatever it hangs off. Somebody had already decided a sealed document need not
be a per-file deliverable, and wrote a check that depends on it.

**So the clause was not a schema tightening, it was a ruling about what the firm
may put a seal on, invented by a session in a migration comment.** An engineer
may well seal a document that is not one job's letter: a sealed opinion on a
standard detail, or a sealed statement about the firm itself. The constraint
that survived, `(sealed_at is null) = (sealed_by is null)`, needs nobody's
ruling, because neither half of a seal has a legitimate reading alone.

**What a ruling has to decide:** which of the six `kind` values may ever carry a
seal. If the answer is only `deliverable`, the clause goes back in and the
fixture's `kind` changes to match. If it is more than one, nothing changes and
this entry records why.

## THE DEFERRED CREDENTIALS DROP: ITS BRANCH'S NUMBER, 0062, IS NOW TAKEN ON MAIN

**Re-checked 2026-11-18** (the one-time pass). The renumbering below was
overtaken the same day it was done:

- **On 2026-10-07 the operator deferred the drop out of `release/2026-10-20`**
  (the 2026-10-02 row of the table further down, and `supabase/applied.mjs` at
  0062: "eng_credentials.storage_key stays"). The sealing migrations then took
  the numbers: on main, **0061 is `a_sealed_deliverable_says_who_and_when` and
  0062 is `a_seal_is_applied_once_and_locked`**, both on production since
  2026-10-07.
- **`migration/credentials-0062` still carries
  `0062_credentials_hold_no_documents.sql`**, read off the branch on
  2026-11-18, so it collides with main's 0062 and cannot land as it stands.
  Main's chain now ends at 0137.
- **What is open:** the drop of `eng_credentials.storage_key` is still deferred
  and still destructive, so it runs only by the operator in the SQL editor
  (`docs/production-sitting-destructive.md`). **When it is run it takes the
  next free number**, and that sitting document's references to 0062 move with
  it.

Recorded 2026-10-03. `0061_credentials_hold_no_documents.sql` on
`migration/credentials-hold-no-documents` is the `drop column` parked because
the Supabase MCP cancels a destructive statement before it runs. Its sitting
procedure and worked example are in `docs/production-sitting-destructive.md`.

**That number is now taken.** The sealed delivery migration was written as 0062
precisely to avoid the collision, and `migration-audit` refused the gap:

    FAIL: they are numbered contiguously from 0000 (got 0 ... 60, 62)

**The check is right and the collision-avoidance was wrong**, because the two
problems are not the same size. A duplicate number is found by `git` the moment
two branches meet, loudly, with both files in front of somebody. A gap is a
chain that cannot be replayed into an empty database and reads exactly like a
migration that was lost, which is the recovery case that audit exists for.

**So the renumber is two edits on that branch**, not done here because the
branch is the operator's and its sitting script names the file: rename
`0061_credentials_hold_no_documents.sql` to `0062_...`, and update the two
places `docs/production-sitting-destructive.md` names it. **RENUMBERED 2026-10-07
on `migration/credentials-0062`**, stacked on `feat/sealed-delivery`, with its
ledger entry and migration-audit's pins at 1,154 columns; the original branch
is untouched. **The sitting doc is renamed too, 2026-10-07:** the teardown
branch was split, its three teardown commits merged into `release/2026-10-20`
with the doc now naming 0062, and the unfinished staff walk harness
(`scripts/walk/`, its captures, and `setup.mjs`, which had ridden in the first
teardown commit) kept whole on `wip/staff-walk-harness` at `4607a2b` and
removed from the release branch. Its ledger entry is written at the sitting
either way.

## TWO DEFECTS THE STAFF WALK FOUND, 2026-10-03: BOTH CLOSED, THE CLIENTS QUESTION RULED AND BUILT 2026-11-18

**Confirmed on main `2f06c26`, 2026-11-19** (`docs/master-undone-2026-11-19.md`
section 7): the open question below was ruled by Robert's answer 8 of
2026-11-18, a real second client with a possible-duplicate mark, and built as
`8454509` (`src/lib/client-duplicate-rules.ts`). The body is the record.

**RE-CHECKED AGAINST MAIN `0daa9c0` ON 2026-11-17**, working this file in order
on Robert's order of that morning. The heading said neither was fixed:

- **Defect 2 is fixed.** `/portal/clients` reads one bounded page of
  `CLIENT_PAGE_SIZE` with an exact count beside it and a pager (`b13c36bf`,
  office ready, 2026-10-24).
- **Defect 1's double click is fixed** (2026-10-07, below). **Still open, for a
  ruling:** whether a second client at the same address is an error, the same
  client, or a legitimate second client. Until that is ruled, two requests in
  the same instant can still both insert, because the guard is a read before
  the insert and a constraint needs the ruling. Put to Robert in the evening
  report of 2026-11-17. **RULED 2026-11-18 (answer 8): a real second client,
  no unique constraint, and the clients screen marks a possible duplicate when
  two clients share an address. BUILT on `feat/possible-duplicate-clients`**:
  the address is the email (what the guard compares and what a client record
  carries), compared trimmed and without case; the row and the phone card say
  "Possible duplicate: another client has this email", and a failed check is
  said. `src/lib/client-duplicate-rules.ts`, proof
  `a-shared-email-marks-a-possible-duplicate-client.mjs`. The same-instant
  double insert stays possible by this ruling and is now marked on the screen.

### As first written

Operator ruling, 2026-10-03: added to the fix list, not fixed now. Both were
found by driving the product's own routes rather than by reading them, which is
the argument for the walk.

### 1. `create_client` has no double-submit protection

`POST /api/portal/files` with `action: "create_client"`, fired twice with the
same name and email, produced **two client rows 0.6 seconds apart**, both
answering HTTP 200. There is no idempotency key, no unique index on the
address, and no read-before-insert.

**Why it is not merely untidy.** A coordinator who double-clicks, or whose
connection retries, splits one customer into two clients. Everything that hangs
off a client then splits with it: files, orders, the account a checkout opens,
and every figure that counts clients. Nothing downstream can tell the two rows
apart, because they are identical apart from the id.

**The two rows it produced on development are the reason `demo-audit` went red
on the board of 2026-10-03**, and they were marked `is_demo` by hand on the
operator's ruling the same day, by UPDATE and never DELETE, ids recorded in
that session. Marking them removed the symptom and not the defect.

**What a fix has to decide**, and it is a behaviour question rather than a
mechanical one: whether a second create with the same address is an error, a
no-op returning the first row, or a legitimate second client at the same
address. A household and a landlord are both real, so a unique index on the
email would be the wrong answer on its own.

**THE DOUBLE CLICK IS FIXED, 2026-10-07, ON `release/2026-10-20`, AND THE
QUESTION ABOVE IS STILL OPEN.** `createClient` now returns the first row when
the SAME PERSON creates a client with the same name and the same address (or
both with none) within two minutes, which is a double click or a retry and
nothing a person means as a second client. A different address, or a different
person, is still a second client, and the order engine's own creates are
outside the guard because they carry no author id. Proved on development by
`scripts/proofs/a-client-created-twice-is-one-client.mjs`, both directions;
a zero window turns exactly the three repeat checks red. **Not closed:** it is a
read before the insert, so two requests in the same instant can still both
insert, and closing that needs a constraint, which needs the ruling above.

### 2. `/portal/clients` has no bound, so its list grows with the table

`native-audit` failed on the board of 2026-10-03 with

    FAIL: /portal/clients: the list is bounded (253 row(s))

and it was right. The screen renders every client it reads, so its height is a
function of the table. Development holds 913 clients, 653 of them probes, and
the screen rendered 253 rows in one page.

**This is the `/portal/queue` lesson with a different table.** That screen was
38,744 pixels tall at 1280 and every check looking at it was green, because
nothing on the board measured how tall a portal screen is. `native-audit` now
does, which is why this one was caught rather than discovered by opening it.

**It is the second half of the probe silt problem rather than a separate
item.** The 641 stranded clients already recorded below are what pushed this
screen over its bound, so the two interact: clearing the silt would hide this
defect again without fixing it, and a bound on the list fixes it whatever the
table holds. The bound is the real fix and the silt is the reason it was
visible.

## THE NINE ROW CHECKLIST HAD NO ROW FOR A PUBLIC TOKEN-GATED API ROUTE: CLOSED 2026-11-18 (`7c5a7dd`)

**RULED AND WRITTEN 2026-11-18** (Robert's answer 9 to the evening report of
2026-11-17, 6963018405, on `docs/checklist-row-2-any-api`): row 2 of
`docs/new-surface-checklist.md` widens from "a portal API route" to any API
route, where a public one gated by a token owes a no-token and a bad-token
check, refused alike. `/api/order-document`'s pair in `security-audit.mjs` is
the worked example.

**THE SWEEP IS BUILT, 2026-11-19, on `feat/public-route-sweep`** (Robert's
answer 6 of the night of 2026-11-18). `scripts/lib/public-api-routes.mjs`
declares all 22 public API routes: 5 token routes, 17 with a reason read off
each route's own source. `every-public-api-route-is-declared.mjs` fails on an
undeclared route, a declared route that is gone, and a route whose source reads
a link token but is not declared a token route (found by injection: a relabel
otherwise slipped through). `security-audit` sends every token route the pair
from the declaration. **What it found: the two onboarding routes,
`/api/onboarding` and `/api/onboarding/training`, had never had a pair.** Both
refuse correctly, now proven (HTTP 404 and 404, the same body); a route made to
answer an empty token differently turns exactly that check red.

### As first written

Found 2026-10-03 while reading `docs/new-surface-checklist.md` before building
the sealed delivery path, which is what that document is for.

Row 2 covers a PORTAL API route and row 1 covers any signed in SCREEN. A public
API route whose only authorization is a signed token in the query string
belongs to neither, and the customer's read of a sealed document is the first
one this platform will have.

**The precedent is a page rather than a route.** `/order/[reference]` is public
and token-gated, and `security-audit.mjs:1351` asserts both halves of it: no
token and a bad token must not open an order, read by looking for the failure
SENTENCE rather than for a status code, because that page answers 200 while
refusing. An API route of the same class needs the same pair and has no row
telling anybody to write it.

**Not closed as part of the delivery branch, deliberately.** The route being
built there carries its own two assertions, so the instance is covered. Whether
the checklist gains a tenth row, or row 2 widens from "a portal API route" to
"any API route, with the public ones owing a token pair", is a decision about
that document rather than about this feature, and the same reasoning that made
row 1 say "any signed in screen" on 2026-10-03 applies: widening the scope is
the class fix, adding one path is the instance.

## 641 PROBE CLIENT ROWS ON DEVELOPMENT, DEFERRED BY RULING 2026-10-03

**Deferred, not forgotten, and harmless where it sits.** `destroyCustomerProbes`
attempted `delete from eng_clients` on every run and was refused every time:
`eng_customer_accounts.client_id` is `on delete restrict` and the account had
been superseded rather than removed. **The delete's return value was never
read**, and `left` was computed by counting `eng_customer_users`, which really
was zero, so it returned `ok` on every run for nineteen days.

**The dry run, so the numbers are not re-derived later:**

| | Count |
| --- | --- |
| probe clients (`audit-probe.invalid` **and** `is_demo`) | 641 |
| probe accounts | 641 |
| accounts blocked by a statement or a trade price | **141** |
| accounts that would be deleted | **500** |
| clients that would be deleted | **500** |
| clients kept, held by a blocked account | **141** |
| blocking rows: `eng_statements` | 21 |
| blocking rows: `eng_account_trade_prices` | 277 |
| oldest surviving probe client | 2026-09-14 |

**Why it is harmless.** No credential: `eng_customer_users` and `auth.users` on
the probe domain are both zero. No figure is wrong: all 641 carry `is_demo`,
which migration 0027 and a check constraint tie to the reference, so they are
excluded by construction rather than by care.

**THE CLEARANCE IS DROPPED. Operator ruling, 2026-10-03. The silt stays,
demo-marked.** Not deferred and not pending: there is nothing to come back to.

**Why, and it is 0048 rather than the 141.** The first reason was that zero was
unreachable: 141 accounts are held by `eng_statements` and
`eng_account_trade_prices`, both `RESTRICT`, both financial records. Then the
real answer appeared. **Migration 0048 installs `eng_forbid_account_delete()`, a
trigger that raises on EVERY delete against `eng_customer_accounts`**, with no
exemption for development:

> An account is superseded, never deleted. Set superseded_at with a reason and an
> actor. The orders, statements and trade prices attached to it are the record of
> what somebody was charged.

0048's own notes say it refuses every delete rather than only priced accounts,
because a guarantee holding "only for accounts that happen to have been priced"
is one nobody can state. **So not one of the 641 accounts can go, and a client
cannot go while its account holds it.** The operator ruled on 2026-10-03 that
0048 stands as written, no exemption, no workaround. An earlier ruling permitting
a hard delete on development was withdrawn the same day on learning this.

**It grows by one per customer-probe run**, and not only billing ones: any audit
creating a customer probe adds one permanent client and one superseded account.
Phase 0 of the staff walk took it from 641 to 642.

**THE MCP CANCELLATIONS HAVE A CAUSE, FOUND 2026-10-03 FROM THE TRANSCRIPT RATHER
THAN BY RETRYING.** Of 45 supabase MCP calls this session, every cancelled one is
DESTRUCTIVE and every write that succeeded is additive:

| Shape | Outcome |
| --- | --- |
| `create or replace function`, two `insert into` | ok |
| two `update` | ok |
| `alter table ... drop column` | CANCELLED, twice |
| `do $$ ... delete from` | CANCELLED, twice |

The result is `{"status":"cancelled"}` with no error body, which is a call
stopped before execution rather than one Postgres refused. **This also explains
migration 0061**, cancelled twice and parked as unexplained: it is
`drop column storage_key`, the same destructive shape. The hosted MCP at
`mcp.supabase.com` carries no local flags, so any destructive-operation guard is
configured on Supabase's side, which is a console this repository cannot read.
**A cancelled write is reported and stopped, never retried.**

## A FIXED PROBE BILLING ACCOUNT, PROPOSED AND NOT BUILT

The 141 exist because tests exercising statements and trade prices mint a fresh
account each run, and both tables are `RESTRICT`. The set grows by about one per
billing run, for ever.

**Proposed:** one long-lived probe billing account on development, a known uuid,
`is_demo`, created once by `seed-field-demo` and never torn down. Billing tests
attach to it instead of minting. The teardown skips it by id and reports it as
kept by design.

**The cost, which is why it is a proposal.** The fixture carries history between
runs, so a test asserting "this account has one statement" becomes "has one more
than before". Resetting it between runs would mean deleting from append-only
tables, which is not a workaround worth having.

**Teardown now reports a per-run kept count** (`keptCount` and `kept`), which is
the half of this that did ship.

## WAITING ON ROBERT

Operator ruling, 2026-10-01: stop and ask only for behaviour, money, customer
promises, roles and permissions, or database migrations. When one of those comes
up it is written here and the next item that does not depend on it continues.

**An item leaves this section only when he has ruled, and the ruling is recorded
beside it rather than in a commit message**, because a ruling that lives only in
a commit is one the next session has to go looking for.

| Asked | Subject | State |
| --- | --- | --- |
| 2026-10-06 | **Technician onboarding cannot finish, queued after roof certification works end to end** | **BUILT 2026-11-01 ON `feat/onboarding-end-to-end`, Robert's ruling P1; MERGES AFTER MIGRATION 0105 IS READ BACK FROM PRODUCTION.** Each item is accepted or rejected on /portal/onboarding, a rejection with its reason, an audit row first and an email to the person (`src/lib/onboarding-decisions.ts`, the rule in `src/lib/onboarding-decision-rules.ts`, `setItemDecision` its write); identity and the I-9 are recorded as the document type seen, who and when, with no copy (`src/lib/admin-onboarding.ts`, `src/lib/onboarding-verification.ts`, the columns and constraints in 0105), and the two operator items take their state from that record; activation records an engineer's license number on the profile and its expiry as a verified credential, readiness asks counties of `COVERAGE_REQUIRED_ROLES` (the technician) and the screen renders the form for exactly those; the step text, the invite email, the submitted email and the completion screen no longer ask for an ID or a tax form and count per role (`firmItemLabels`). Item (2) below had already closed on 2026-10-28 (the invite is emailed). Proved by `scripts/proofs/onboarding-finishes-in-the-portal.mjs` and walked invite to activated by `scripts/onboarding-walk-audit.mjs` on the board, which says COULD NOT TELL until 0105 is on development. The 2026-10-06 survey, kept: Surveyed read only on 2026-10-06 against main: (1) activation requires every dispatch-required and admin item to be `accepted` (`src/lib/ops-credentials.ts`, `activationReadiness`) and nothing in the portal can accept one: `setItemDecision` in `src/lib/onboarding.ts` has no caller, and `setVerification` in `src/lib/admin-onboarding.ts` has had no importer since the `/admin` screens were deleted on 2026-09-06, so the identity and I-9 verification steps lost their screen; (2) the `onboardingInvite` email has no sender, and the link is shown once for the operator to copy; (3) the step text in `src/content/onboarding-checklists.ts` still mentions photo ID, W-4 and I-9 uploads and a voided check, and the completion screen says two steps still need the firm when an engineer has five; (4) the engineer path never records a licence number at activation, and the coverage form renders only for technicians while readiness requires counties for every role. Until this is built, Aman and Robert's technician profile are set up through the People screen's create and invite. |
| 2026-10-06 | **Technician training academy, queued after roof certification works end to end** | **ENGINE BUILT 2026-11-01 on `feat/training-academy`, Robert's ruling P3; TWO THINGS WAIT.** Built: the courses in `src/content/academy/courses.ts` (course 1 drawn verbatim from each signed protocol's sections 4 to 8 plus 254-RC-001's photo procedure, a quiz per lesson, each lesson naming the protocol version it teaches; course 2 a placeholder), the rules in `src/lib/academy.ts` (pass mark, version binding by content hash, nothing graduated against a draft), approvals and attempts in migration 0106 (pending, `stage/0106-academy`), `/portal/training` for the office and the engineer, the courses on the technician's onboarding link, and one question asked by every door that enrolls a field technician (activation, the People screen, the roles screen). **Waits:** (a) the engineer of record's approval of course 1 on `/portal/training`; (b) Robert's text for course 2. Until both are in force nobody can graduate, so no new field technician can be enrolled. Proofs: `the-academy-teaches-the-protocols-own-words`, `nothing-graduates-against-a-draft`. No video and no generated person, by the same ruling, which replaces the video sentence below. The instruction as first queued: Two courses a technician must graduate before the `field_tech` role is enrolled: (1) duties, responsibilities and each signed protocol, with content and quiz questions approved by Aman and versioned to the protocol version it teaches; (2) a firm safety course on ladder use and fall protection on roofs, written by Robert. Video lessons may be AI generated, never presenting a generated person as staff, with narration matching the protocol text. Graduation is the entry requirement only: certification still requires Aman's sign off after a supervised inspection. |
| 2026-10-06 | **0055 carries `requires_discipline = null`, and it is known** | **KNOWN, NOT A DEFECT ON PRODUCTION.** Production's RC-001 row carries `structural`, read by the operator's chat counterpart on 2026-10-06, so 0056 corrected it there. The `null` in 0055 is a seed artifact. 0055 is applied and on main and is not changed. The generator no longer reproduces 0055 because of it, which is recorded on `feat/protocol-registry`. |
| 2026-10-06 | **Dispatch readiness on production: a sitting script, and a role that blocks it** | **OPEN, SCRIPT WRITTEN, NOT RUN.** `docs/production-sitting-dispatch-readiness.md` writes Robert's roof certification, all 254 counties and two credentials. Dispatch only considers role `field_tech` and his profile is `admin`, so the role has to be ruled first (the document recommends a second technician profile). The W-9 and contractor agreement block is held for a ruling on whether an owner needs them. |
| 2026-10-22 | **The engineer of record's three answers, from his email of 2026-10-22** | **RULED, recorded in `docs/rulings-2026-10-22.md`.** PL-001 option A pass, B pass with a condition in the schedule (refused when empty), C repairs required; the RS-001 completion letter is drafted and goes to him as a SAMPLE PDF, and its sealing stays closed until Robert says he approved the letter itself; FC-001 v1.0 is signed as it stands with his two sentences in the letter template. **OPEN, HIS, NOT THE FIRM'S:** Aman adds "This letter is not a warranty or a guarantee of any kind." and the items-not-observed sentence to FC-001 section 11 at his next revision. **BUILT, PENDING ITS SITTING:** the option and the schedule are recorded with a PL determination by migration 0083 (`docs/production-sitting-0083-permit-letter-option.md`), so a B with an empty schedule cannot be recorded and no sealing step can be handed one; queued behind 0082. |
| 2026-10-06 | **Four rulings, and two facts with two homes that disagree** | **RULED, recorded in `docs/rulings-2026-10-06.md`.** Ordering stays live; the platform drafts the letter and the engineer seals it in the portal (the law is in `CLAUDE.md` section 1); Robert's RC-001 v1.1 training is accepted on his statement; his coverage is all 254 counties. **OPEN:** ~~the training register says trained while `eng_certifications` on production holds no row~~ **CORRECTED 2026-10-09: that half was wrong.** The counterpart read production in the sitting of 2026-10-09: one roof certification row, status certified, certified_at 2026-09-23T05:00:00Z, against 254-RC-001 v1.1 (published), the operator's own, taken against the current version. The session predicted no row from this entry and the read disproved it; the entry was a claim nobody had read against production. The TDI appointment register says not held while `eng_profiles` says appointed; that half stands, and the appointment waits on Aman's number and date. |
| 2026-10-06 | **Three findings from the one-protocol-to-many groundwork, none fixed** | **OPEN, REPORTED.** (1) Since 0056 declared the discipline on 2026-09-21, `scripts/seed-protocol.mjs --document 254-RC-001 --emit-sql` no longer reproduces 0055: it would write `structural` where the applied file says `null`, so running it rewrites a migration that has run on production. Proven by re-emitting and diffing, then restored by copy. The generator should refuse to overwrite an existing migration. (2) The RC-001 portal screen still says the protocol "has not been approved in the platform"; it was approved on 2026-09-22. Carried unchanged because the ruling was that RC-001 behaves exactly as before, and replaced by the signed record when portal signing is built. (3) `protocol-register-check` against development reports the RC-001 row approved 2026-09-28 while the register says 2026-09-22; the check is written for production, where the dates agree, and development's row was approved on a later day. |
| 2026-10-01 | HR pay rates | **RULED.** No defaults anywhere. Rates are entered per person in admin by the owner, with effective dates. A person with no rate set cannot be assigned paid work or appear in a pay export, and the screen says why in plain words. |
| 2026-10-01 | Contractor agreement and handbook text | **RULED.** Build the flow that carries an uploaded document, its version, and a dated acknowledgement per person. Placeholder text marked "Awaiting attorney review" until he uploads the real documents, and nothing goes out while the placeholder is there. |
| 2026-10-01 | The HR migration | **RULED.** Write it after the Part A and Part B report, apply it to development only, board it. Production waits for a sitting with him. |
| 2026-10-02 | **254 needs its own project: production is shared with another app's data** | **PLANNED FOR Q1 2027, Robert 2026-10-31: see "PLANNED, Q1 2027: 254 ONTO ITS OWN SUPABASE PROJECT" at the top of this file. The plan goes to him in January 2027.** **OPEN, PLAN ONLY, AND IT IS NOT A NEW IDEA.** Established by a read-only production count on 2026-10-02: that project holds an `applications` bucket with 31 objects and an empty `resumes` bucket, neither `eng_` prefixed. This firm's code writes to neither, and the twelve buckets this codebase names are all `eng-` prefixed, so those belong to another app. **Not opened and not to be opened.** The operator wants the cutover planned as a sitting with him, with a written plan first: what moves, in what order, downtime, rollback, and how secrets and webhooks switch over. Plan only, no changes. **A plan and a target project already exist and both are stale:** `docs/production-cutover-plan.md`, PARKED by his ruling of 2026-09-15 and dated 2026-09-22, against project `qmvcqvkywmkogxbyzsaz`, which was replayed at **migration 0023** while the chain is now at **0060**, so thirty seven migrations of drift sit between the plan and the world. The new plan supersedes or revises that document rather than starting beside it, because two accounts of one cutover is the defect this repository records most often. |
| 2026-10-02 | **Migration 0061, written and not applied** | **DEFERRED 2026-10-07 by operator ruling: out of `release/2026-10-20` and the 2026-10-20 sitting, because the connector refuses the drop; it waits on `migration/credentials-0062` for a later number.** Previously: **RULED and in flight.** Drops `eng_credentials.storage_key` and sharpens the comments on `eng_onboardings` and `eng_credentials`. Operator ruling: apply to development, board it, production in one sitting with him bundled with the suspension trigger migration. **Written on branch `migration/credentials-hold-no-documents`, which is held off `main` deliberately**, because standing law says a migration reachable from `main` is never pending and merging it would have blocked the onboarding hotfix from pushing. Not yet applied, not yet fingerprinted, not yet boarded. **AND THE REASON IT COULD NOT BE APPLIED IS NOW KNOWN, 2026-10-03: the Supabase MCP CANCELS a destructive statement before it runs**, which is why `apply_migration` was cancelled twice on it and the cause was filed as a mystery for a day. It is `drop column`, and every `DROP` and `DELETE` in that session was cancelled while every additive write succeeded. **It is prepared for the sitting in `docs/production-sitting-destructive.md`**, as three blocks the operator runs in the Supabase SQL editor: a dry run read, the statement, and a verification read. The session wrote all three and runs none of them. **Why the column goes rather than being guarded:** nothing writes it, development holds 17 credential rows with 0 documents and production holds 0 rows at all, and an empty register is a guard nobody has exercised. The credential KINDS stay, including `drivers_license` and `w9`, because two of them are `REQUIRED_FOR_DISPATCH` and a credential is the fact that something exists and when it lapses, never a copy of it. |
| 2026-10-03 | **`EXPECTED` in `roles-audit` states three roles and the platform ships seven** | **CLOSED ON `feat/permissions-nine-roles` (P2), 2026-11-02, WHEN IT MERGES.** Robert approved the full nine-role table (issue #1, 6567596115) with one addition, and roles-audit now carries `EXPECTED_NINE`, all nine roles across all 71 actions, typed from the approved table and agreeing with the three-role table on every cell they share. The grant changes are 0108 (pending, staged on `stage/0108-permissions-nine-roles`), and every CSV export asks the administrator's export gate (`mayExport`). Two single-record CSVs, the monthly responsible charge log and the evidence binder, were not in the approved table and keep their gates until he rules. **The entry as it stood:** **OPEN, AND IT IS THE REAL ANSWER TO THE CSR RULING RATHER THAN THE ONE I BUILT.** `EXPECTED` is the independent second statement of who may do what, and it carries `admin`, `engineer` and `field_tech` only. `customer_service`, `dispatcher`, `sales` and `read_only` are outside it entirely, so every action any of those four could gain would be gained silently: the table cannot disagree about a role it does not mention. **Tonight's CSR money ruling is enforced by a named rule instead**, which is injection-verified and catches `billing.read` where nothing else does, and that is a patch over the hole rather than the hole closed. **Recommendation: extend `EXPECTED` to all seven roles, which is roughly 350 cells and every one a judgment about who may do what.** That is a sitting with him, not a thing to type at the end of a long run, and it is the kind of work that is worth a morning because the output is the firm's own statement of its permissions. |
| 2026-10-03 | **"Next payout run" is drawn on the owner dashboard and no payout run exists** | **OPEN, AND IT IS A MONEY QUESTION, SO NOTHING WAS BUILT.** `V10A-dashboard` draws "Next payout run, Fri Oct 2" in the Money panel. There is no payout run in the schema or in any code path: `payout_run`, `next_payout` and `payoutRun` return nothing across `src`. More to the point, his ruling of 2026-10-01 puts **all payroll and contractor payments in Gusto**, so a date drawn here would be this platform asserting a schedule another system owns, which is the same shape as the onboarding hotfix that was shipped on 2026-10-02. **Recommendation: do not build it. Replace the line with "Owed to technicians" and "Owed to engineers", which this platform does know, and let Gusto answer when they are paid.** Stage 2 ships the Money panel without the line. |
| 2026-10-03 | **Two automatic checks drawn on the engineer's queue cannot be computed, and I left them off the screen** | **DECIDED AND BUILT THAT WAY, RECORDED BECAUSE IT IS WHAT THE ENGINEER SEES.** `V10E-queue` draws five "Automatic checks". Three are real: items captured, phone clock within 60 seconds (migration 0057 and the ruled tolerance), technician trained on the approved protocol version. **Two cannot be computed by anything.** "Location within 50 m of the property" has no property point to measure from: photographs carry `captured_lat`/`captured_lng` since 0001, but `eng_files.latitude` is never geocoded and three separate files in `src` say so outright. "No duplicate photos found" has no content hash on `eng_evidence_items` at all. Drawing either as a tick is the fabricated assurance this repository already ruled on when the evidence hash column was dropped from the responsible charge log. **They are off the screen entirely rather than greyed or marked unavailable**, because a row saying "unavailable" still teaches an engineer the check exists, and a busy reader takes an absence for a pass. The counter reads 3 of 3. **If he wants either check for real, each is a build: a geocoder this stack does not have, or a content hash on every evidence item.** Full reasoning in `docs/design-v10/stage-2-reconciliation.md`. **UPDATED 2026-11-01, Robert's ruling P5: the duplicate check is BUILT, per job and byte for byte, on `feat/evidence-sha256`.** Migration 0107 adds `content_sha256`, written by the server from the stored object in `recordCapture`; the package shows one line from `duplicateCheckSentence`, and a package with any unhashed photograph (everything captured before 0107) reads "not checked", never a pass. Not "compared with earlier files": the ruling is per job. **The location check stays off and no geocoder is added**, by the same ruling. Proof `a-duplicate-photo-is-found-and-unhashed-is-not-checked.mjs`. |
| 2026-10-03 | **Monospace on a one-time secret, where V10's rule may not have been thinking** | **OPEN, AND IT BLOCKS NOTHING: the rule is already implemented as written.** `DESIGN_V10.md` says "No monospace anywhere, including file numbers, times and money", and twelve uses survived on customer screens with no check comparing the document to the code. All twelve are gone and `token-audit` now refuses a thirteenth, injection-verified. **The one I would ask about is the API recovery key on `/account/settings`**, which is shown exactly once, is never recoverable, and is transcribed by hand: monospace is what distinguishes 0 from O and 1 from l, and Inter does not. The three things the rule names are a reference, a time and a total, all of which a person reads rather than copies character by character, so a credential may simply not have been in view when it was written. **Recommendation: leave it as it is now, with no monospace anywhere, and revisit only if somebody mistypes a key.** The cost of being wrong is one failed paste and a reissued key; carving an exemption costs a list that grows until the check covers nothing, which this repository has already recorded as the worse trade. |
| 2026-10-01 | Customer phone verification | **RULED: DO NOT BUILD IT.** There was no such screen to restyle; searching `verify_phone`, `phone_verified`, `verifyPhone`, `otp` and `OTP` across `src`, `data` and every migration returned only the staff TOTP second factor. `V10-verify-phone` is removed from the stage 1 row in `docs/design-v10/DESIGN_V10.md`, with the ruling recorded there rather than the row being silently shortened. If text reminders are added later, the number is confirmed by the customer replying YES to the first message, as part of that opt in, so no separate screen is owed. |

**Five open, and none blocks anything.** The cutover is plan only and waits on a
sitting. The monospace question is already decided the way the document says, so
it is a request to confirm rather than a thing to wait for. The two stage 2 items
are both decisions I made the only honest way and recorded because they are what
the engineer and the owner see: nothing was fabricated and nothing waits. The
other two screens in stage 1 item 3, the tracker and the done page, were already
V10 and needed capturing rather than restyling.

## DEVELOPMENT RAN THREE MIGRATIONS BEHIND MAIN, IN `docs/development-drift-2026-10-07.md`

Recorded 2026-10-07. 0058, 0059 and 0060 were on production from 2026-09-24 and
on development only from 2026-10-07; the engineer held `pricing.read` on
development throughout. No check caught it because every check of the rule
builds the engineer from `DEFAULT_ROLES`, and nothing reads the ledger's
development record for whether development has caught up. A three-layer check
is proposed there and is NOT BUILT, by the operator's order: report only until
his word.

## THE v1.1 PROTOCOLS DISAGREE WITH THE PLATFORM IN 27 PLACES, IN `docs/conflicts-v1.1.md`

Recorded 2026-10-07 under operator ruling 6: the protocol wins every conflict,
and each catalogue or copy change is built before its line opens. Three are
built; the rest are TO BUILD or REFERRED, the referred ones because each needs a
money ruling (moving solar, structural letters and repair specifications from
desk to field orders, a price for the manufactured home return visit, a
verification order for repair specifications) or the engineer's answer (whether
TWIA's WPI-8-C route is still current). The file is the list; this is the pointer.

## STAGE 2 WAS READ AGAINST THE CODE BEFORE IT WAS STYLED

`docs/design-v10/stage-2-reconciliation.md` gives every claim on the six stage 2
screens a verdict against the code, in both directions, as CLAUDE.md section 2c
requires. What it leaves open, beyond the two rulings in the table above: the
first pass rate, the median review time and the time under responsible charge are
all computable from columns that already exist and none is computed; every KPI
sparkline is drawn and no series is produced for any of them; and "Export PDF for
TBPELS" on the responsible charge log needs a PDF generator this repository does
not have, CSV being what the log can honestly offer today. None of those is a
false statement on a screen, which is why none of them stopped stage 2: an absent
number is absent.

## A BOARD WAS VOIDED BECAUSE I CHANGED THE TREE UNDERNEATH IT, 2026-10-02

Operator instruction: record the voided run. It is recorded here rather than only
in a commit message because the lesson is about how the void happened, not about
the branch it happened on.

**What the harness said.** A background command running `npm run audit` was
reported `killed`, with a note that the system had stopped it because memory was
critically low, that this said nothing about the command, and that it should not
be restarted unasked.

**What had actually been stopped was the SHELL WRAPPER.** The board itself,
`node scripts/audit.mjs` as pid 30176, kept running for another twenty five
minutes. It still held the machine lock, it still had a dev server on port 3223,
and its child was `npm run mobile-audit`.

**And I then corrupted it.** Believing it had exited, I ran `git checkout` three
times, moving the working tree from `fix/onboarding-holds-no-documents` to `main`,
to a new migration branch, and back, while the suite was measuring that tree. I
also wrote a migration file and committed in the worktree.

**That is a worse version of CLAUDE.md instance six, not the same one.** Instance
six was READS during a board, and the operator voided the run anyway on the
principle that a session deciding mid-run which of its calls are harmless is doing
the thing the rule exists to stop. This was not reads. **The files changed under
the suite.** Whatever number it would have printed describes no tree that ever
existed. It had also crashed on its own, ending with
`Harness error: browserContext.newPage: Target crashed`, which is consistent with
the memory pressure that started it.

**The failure was a verification I owed and did not perform.** I reported the
board as stopped, told the operator I had "stayed off every heavy process since",
and never checked whether the process was alive. One process listing would have
answered it, and I only ran one twenty five minutes later for an unrelated reason.
The harness's word for what it had done was not evidence about what was still
running, and I treated it as though it were.

**What follows practically.** A notification that a board was killed is a
statement about the SHELL, not about the suite. Before believing a board has
stopped, confirm the process is gone and the lock is released, because the lock
outliving the shell is the tell. The run was discarded unread, the tree of 14
processes was killed on the operator's approval after confirming the dev server's
absolute path was inside this checkout, the lock was removed only after the pid
was confirmed gone, and the board was run again from a clean machine.

## THE HR LIFECYCLE IS INVENTORIED AND SIX THINGS ARE OWED

Recorded 2026-10-02. The reasoning, the readings and every citation are in
`docs/audits/hr-lifecycle-2026-10-02.md`, which is the Part A and Part B report
the operator ordered. This entry is the pointer and not a second copy of it.

**What it found, in the order it blocks things.** No classification on a person,
so nothing downstream can branch on contractor against employee. **Seven
onboarding checklist items collect documents the Gusto ruling says the platform
must not hold**, which is the only finding that is live today rather than a gap.
Checkr and the whole FCRA flow are absent. No retention rule covers applications
or onboarding records. ~~The rules file with citations that an audit can read
does not exist, so none of the compliance rules is enforceable.~~ **The rules
file is BUILT, 2026-10-03, as Part C item 5: `src/config/hr-rules.ts` with
`scripts/proofs/every-hr-rule-cites-its-source.mjs`, which `proofs-audit` reaches
by enumerating its directory. Seven rules, seven lifecycle steps, twelve
references resolving in both directions, injection-verified twice. SEVEN OF SEVEN
CITATIONS REMAIN UNVERIFIED AND THE COUNT IS PINNED**, so one becoming settled
costs a deliberate edit by somebody who read the statute. It makes the
declaration enforceable and asserts nothing about whether the firm complies,
which the file, the proof and the proof's output each say in their own words.
Offer generation,
interview scheduling, the Texas new hire report, equipment, emergency contact and
per person reporting are missing and block nothing.

**Why it is not built yet.** Operator ruling: write the migration after this
report, apply it to development only, board it, and production waits for a
sitting with him. The report also lists four open questions where I could not
establish an answer and did not want to imply one.

## THE SWEEP'S PROMISE DETECTOR FINDS ONE REAL SENTENCE IN SIX, AND THE FIX IS KNOWN

Recorded 2026-10-01 from the break it sweep. The detector in
`scripts/sweep/run.mjs` looks for hedging and warranting words and reports the
sentence around each. It earns its keep: it found the one sentence on
`/structural-engineer/cost` that states an unsourced market price range and
imputes a motive to other firms. It also reported five sentences that are not
promises at all.

| Route | The matched word is about |
| --- | --- |
| `/account/settings` | a form label, "Counties you usually work in", the reader's own habit |
| `/insights/post-construction-evaluation-report` | a misconception the paragraph is correcting, with the denial three sentences earlier and outside the negation window |
| `/services/structural-letters` | engineering practice, "it is usually a mistake to try" |
| `/structural-engineer/when-you-need-one` | a heading, "What is usually worth looking at", whose body says it is not a diagnostic list |
| `/services/roof-inspections` | what a lender or carrier asks for, hedged honestly |

**The fix is to require a promisor, not to exempt the instances.** A promise needs
the firm as its subject and a future action. Four of the five contain no reference
to the firm at all, so requiring a first person firm subject near the hedge, `we`,
`our`, `this firm`, `the firm`, cuts them and keeps both sentences that are
genuinely about what the firm does. That is the operator's standing ruling on a
matcher that is earning its keep: sharpen the subject rather than grow a list.

**DONE THE SAME DAY, AND IT WENT FROM SIX ROWS TO TWO.** The promisor requirement
landed and the operator's own replacement text removed the one real finding. Four
of the five false positives above are gone.

**WHAT IS STILL OPEN IS NOT THE PROMISOR RULE. IT IS THE WINDOW.** The first and
one new row still report: the form label on `/account/settings`, and a queue
description on `/portal` that only became visible once the sweep could open a
portal screen as staff at all. In each, the sentence window of 70 characters
either side of the match spans two unrelated pieces of rendered text, so a
promisor belonging to a NEIGHBOURING label satisfies the test. On the settings
screen "As soon as the firm can" sits beside "Counties you usually work in", and
the window takes the first as the promisor for the second.

That is the matcher window reaching into its neighbour, which CLAUDE.md records
six times, happening inside the fix written to sharpen a matcher. The promisor
rule works. The span it is applied to is too wide, which is the same defect as the
eight line window that reached into the next query block.

**The fix is to bound the window at a sentence boundary** rather than at a
character count, so a promisor has to be in the same sentence as the hedge. Not
done on 2026-10-01 because it needs its own sweep run to verify and the run that
measured these two is already committed, and a matcher changed without a run
behind it is the thing this entry exists to avoid.

## NO BOARD BUILDS THE WAY A BUILDER DOES, AND THAT IS HOW A DEFECT REACHED THE DEPLOY

**Operator ruling, 2026-09-28. Recorded, not built.**

The production build of `0d4024e` failed on Vercel in `prebuild`, because
`bc2397b` had put the machine lock in front of it and the lock wrote to a typed
`C:/Users/salon/.test-lock`. Production was unaffected only because Vercel went
on serving the previous deployment. The fix is on
`fix/the-lock-is-not-a-build-requirement` and is proved by
`scripts/proofs/a-builder-has-no-machine-lock.mjs`.

**WHAT IS NOT BUILT IS THE THING THAT WOULD HAVE CAUGHT IT.** Every board builds,
and sixty of them have. Not one has ever built the way a builder does: every one
runs on the machine whose home directory happens to exist, holding a lock file
that happens to be there, with no `VERCEL` or `CI` in the environment. The board
and the deploy run the same command and do not run the same thing, so "the build
passes" had quietly meant "the build passes HERE" for four days.

**It is this repository's vacuous green wearing an environment**, which is the
class already recorded against a thousand row ceiling and a sitemap that failed
to parse: a check is only ever over the conditions it ran in, and nothing said
which conditions those were.

**THE SHAPE OF THE FIX, AND WHY IT IS NOT BUILT TONIGHT.** A board phase that
runs `npm run build` a second time under a CI-shaped environment, with a home
directory that is not this one, asserting exit 0. It costs a second full build,
which is minutes on every board, so whether it belongs on every run or on a
pre-merge run is a decision worth making deliberately rather than at 4 AM.

**The narrower version worth considering first** is a check with no build in it
at all: assert that nothing reachable from `preflight-build.mjs` writes to a path
outside the repository without deriving it from `os.homedir()`, which is cheap
and would have caught the typed constant that actually broke this.

## DEVELOPMENT'S JOB QUEUE WAS PRUNED AGAIN ON 2026-11-14, AND THE LEDGER WAS WHY

**Robert's ruling 4 of 2026-11-13: "prune the job queue rows past the ceiling
on development only."** The reading posted before anything was deleted
(6870906132): the 530 oldest pending rows, leaving 1,000. **Done 2026-11-14
about 03:35 UTC, development only:** pending 1,530 before (1,056 `email.send`,
438 `notification.deliver`, 36 `report.export`, created 2026-09-28 to
2026-11-14); 530 deleted (304 `email.send`, 190 `notification.deliver`, 36
`report.export`, created 2026-09-28 to 2026-10-21); read back in separate
statements, 1,000 pending, the sampled pruned ids absent, the 750 done rows
untouched. The pruned ids are kept in the session's scratchpad. Production was
not touched.

**Why it climbed back past the ceiling after the 2026-09-24 sweep.** The
board's queue ledger (`scripts/lib/queue-ledger.mjs`) read the queue after each
audit with `.limit(5000)`, and PostgREST answers at most 1,000 rows with no
error. Once the table passed a thousand rows the ledger saw an arbitrary
thousand of them, removed only the new rows that happened to be among them,
and reported the rest as nothing; the nightly of 2026-11-13 printed "removed 25
pending or dead row(s) this run caused" while rows from that run stayed. The
audits leaving rows each run are onboarding-walk-audit, forms-audit,
doors-audit, messaging-audit and proofs-audit; the ledger is what removes
them, so the fix is the ledger: it now reads through `readEveryRow`, counted and
refusing a short read, proved by
`scripts/proofs/the-queue-ledger-sees-every-row-a-run-left.mjs` (the old read
finds 0 of 30 added rows past the cap). One pending row left by forms-audit is
addressed to `ceo@36west.org`, development's configured notification address;
nothing on development sends it.

## DEVELOPMENT'S JOB QUEUE WAS SWEPT ON 2026-09-24, AND THE COUNTS ARE THE RECORD

**Operator ruling, 2026-09-24, in his words: "(c), development only. One-off
sweep of development's pending and dead jobs that audits created, recorded with
the counts and my ruling, dated. Then teardown in every audit that enqueues, so
it cannot recur, with a check that an audit run leaves the queue as it found it.
Production is untouched."**

Recorded here because a destructive action taken by hand is a claim nothing
supports unless something checked, and this file already carries that rule about
a project that was said to be deleted and was alive eleven days later.

**HOW IT WAS FOUND, WHICH IS SIDEWAYS.** `queue-audit` went red saying the
eligible queue had passed PostgREST's thousand row ceiling, so the check could
no longer read its own probes. The queue had grown until it broke a check about
the queue. Nothing was watching the depth itself.

**WHAT WAS THERE, AND WHAT CAUSED IT.** 2,344 rows: 1,017 pending, 577 dead, 750
done. 21 created in the previous hour, 79 in a day, 771 in a week, and the rate
tracked how many audits had been run rather than any background process. The
newest were `report.export` and `email.send` stamped at the minute
`reporting-audit` and `doors-audit` had been running. **324 of the pending rows
were `email.send` addressed to the operator's own address**: had a worker ever
run on development he would have received a thousand emails about fixtures.

**THE RETENTION POLICY COULD NOT DO IT, AND THAT IS WHY A RULING WAS NEEDED.**
Measured against the real rule, `delete_after` with a 30 day floor aged on
`finished_at`: **zero** rows qualified. 750 done rows were inside the floor, and
the policy's own `neverDelete` protects pending and dead precisely because "a
pending job older than the floor is a defect somebody has to see, and a dead one
is the evidence of what failed". Running the prune as first instructed would
have deleted nothing and left the check just as blind.

**THE SWEEP, COUNTED BEFORE AND AFTER RATHER THAN ASSERTED.**

```
BEFORE: {"pending":1017,"dead":577,"done":750,"running":0}
deleted: 1594
AFTER:  {"pending":0,"dead":0,"done":750,"running":0}
VERIFIED: no pending and no dead rows remain. done and running untouched.
```

Looked at before deleting: every address in the swept rows was the firm's own
domain, `audit-probe.invalid`, `example.com` or `mobile-audit.invalid`. Nothing
outside those, which is what made "audit residue" a reading rather than a belief.

**PRODUCTION WAS NOT TOUCHED AND DOES NOT HAVE THIS PROBLEM.** Read-only through
the MCP the same day: 5,854 rows, **every one `done`**, zero pending and zero
dead, oldest 2026-09-04 and newest that minute. It drains everything and merely
accumulates terminal rows, which the retention policy governs.

**WHAT STOPS IT RECURRING** is `scripts/lib/queue-ledger.mjs`, wired into the
board runner around every audit in all three phases. It is NOT teardown inside
each audit, and the reason is worth keeping: **the audits do not enqueue.** They
drive the product and the product enqueues, so an audit cannot clean up rows it
does not know it made. What it can be held to is the property the operator
named, which is observable from outside: the queue afterwards is the queue
before. Growth is attributed by audit name, removed at suite end rather than
between audits, and only for pending and dead.

Items are removed when they ship, not when they are attempted.

**THIS FILE IS THE INDEX, AND ON 2026-09-06 IT WAS NOT.**

CLAUDE.md says this file carries every known and undone thing. Seven items the
operator could name from memory were not in it: three messaging capabilities, the
scroll position half of native standard point 8, the Sentry DSN, queue depth
alerting, and metric charts. Every one was recorded honestly somewhere else.

A sweep for open work markers across `docs/` then found the defect was
systemic rather than seven oversights: **five of the eight documents carrying
open work were never named here at all.**

That is this repository's own recurring defect one level up. A check that passes
while looking at the wrong thing, where the check is "read the backlog".

**The rule now, and `scripts/backlog-audit.mjs` enforces it.** An item may keep
its reasoning wherever that reasoning belongs. What it may not do is exist only
there. Every document that carries open work is named in this file, and every
item recorded elsewhere has a pointer entry here saying what it is, why it is not
built, and where the full reasoning lives. A pointer entry is not a second copy:
duplicating the reasoning is how two accounts of one decision start to disagree.

## RULINGS OWED FROM THE OVERNIGHT OF 2026-09-21, IN `docs/overnight-2026-09-22.md`

Pointer entry, not a second copy. The reasoning for each, with a recommendation,
is in **section 3 of that report**, which is the authority for how many there
are and what each says.

**THIS ENTRY CARRIED A COUNT IN ITS HEADING AND THE COUNT WAS WRONG, WHICH COST
REAL WORK ON 2026-09-22.** Operator ruling, 2026-09-22: the heading states no
number.

It read SIX. Section 3 of that report numbers **eight**, and the two this entry
never listed are the two that went missing:

- **Ruling seven**, widen the US spelling check to JSX text and interpolated
  templates, was never recorded here at all.
- **Ruling eight**, whether `stripe-webhook-audit` should FAIL rather than shrug
  when the key reaches an account that is not the registrant, was never recorded
  here **and had already been BUILT**, hours after the report was written, in
  `57d66f6` on 2026-09-22. A session reading this file on 2026-09-22 took it as
  owed and began rebuilding it before reading the audit.

That is this repository's most frequent defect wearing a heading: **one fact
with two homes, and the drift lands in whichever one nothing checks.** A pointer
is allowed to say where the reasoning lives. It is not allowed to restate a
quantity, because a quantity is a second copy.

### Where each one stands, read on 2026-09-22 rather than remembered

| | Ruling | State |
| --- | --- | --- |
| 1 | **"Field Technician" or "Field Inspection Technician"** for `field_tech`. `DEFAULT_ROLES` and `ROLE_LABELS` disagree. One fact, two homes | **OPEN** |
| 2 | **May a registered DBA appear in partner copy**, now that TBPELS records three assumed names on F-29811 | **OPEN** |
| 3 | **Audit action wording**: a deterministic transform of the key, or named overrides | **OPEN** |
| 4 | **The three photo time values** | **CLOSED.** Ruled and built. `0057_a_photograph_carries_three_times`, applied to production 2026-09-22 and read back. It stores `clock_skew_seconds` and `clock_disagrees` **at write time**, which was the recommendation, because a difference computed on read answers what is true when somebody looks rather than what was true at sync. Nothing backfilled, so a null is "nobody measured" |
| 5 | **Ten years, or longer.** Section 13 makes ten a floor the engineer raises where TBPELS rules or the liability policy require. Nobody has asked him | **OPEN.** Goes to him separately from any approval |
| 6 | **`CLAUDE.md` said the gate carries seven conditions and it carries nine** | **CLOSED.** `CLAUDE.md` now carries the nine-row table and says so in terms. `compliance-audit` confirms the pinned id list is at nine, not seven: *"the gate carries exactly the 9 ruled conditions"*. Nothing was unpinned |
| 7 | **Widen the US spelling check to JSX text and interpolated templates** | **OPEN, accepted, not built.** Its own section below |
| 8 | **Should `stripe-webhook-audit` FAIL rather than shrug** on a non-registrant account | **CLOSED, AND IT WAS CLOSED BEFORE THIS ENTRY EVER LISTED IT.** Built in `57d66f6`, 2026-09-22 08:55:45 -0500, *"a key that reaches the wrong company fails, it does not shrug"* |

Of the four still open, none blocks a morning sitting.

## THE ENGINEER'S TDI ORIENTATION, AS REPORTED BY HIM AND NOT VERIFIED

Recorded 2026-09-23 on the operator's instruction. **The engineer reported on
his TDI orientation by email on 2026-09-22 at 9:18 PM.**

**THE STANDING OF EVERYTHING BELOW, and it governs all seven items.** This is
what he SAYS, recorded because a licensee's account of the rules he works under
is a fact worth holding. It is not verified against TDI, and recording it
**changes no service line, no price and no rule.** Nothing here has been acted
on. No personal detail from the email is in this repository.

Why the distinction is kept this hard: `src/config/engineer-directions.ts`
exists precisely because his emailed rulings needed a home that states what each
one establishes and what it does NOT, with the evidence digested. These seven
are a rung below that, because they are his account of a third party's rules
rather than his own professional judgement, and item 2 is the one that shows
why.

### 1. Designated representatives, and what they may sign

He states a designated representative may assist an inspection under his **close
monitoring and direct supervision**, and may prepare and sign the inspection
report.

**Not acted on.** It touches who may sign what, which is the centre of this
firm's regulatory posture, and the platform's `LicensedAction` construction
currently makes several of those acts unrepresentable for anyone but the
engineer of record. Widening that is not a records change.

### 2. VERIFIED BY SOURCE, 2026-09-23. HE WAS RIGHT, AND OUR SERVICE LINE NAMES THE WRONG FORM.

**No longer reported-not-verified.** The operator put the TDI source on file and
the page was captured on 2026-09-23.

| | |
| --- | --- |
| Page | `tdi.texas.gov/wind/completed-construction-certificates.html` |
| Captured | `docs/compliance/TDI-completed-construction-certificates-09-23-2026.html` |
| sha256 | `41c01a1195cb5aae7c6f20afb40a8b5d287acd271b896d8047a6884755f2cffd` |
| Bytes | 30028 |
| Read | 2026-09-23 |

**What the page says, read off the capture rather than summarised:**

> Access the Completed Construction Inspection Form (**WPI-2E**) while logged in
> to the windstorm system.

> **Not appointed by TDI** [section heading] Request access to the windstorm
> system to create and track your WPI-2Es.

> The following documents must be submitted before TDI can issue a certificate
> of compliance for completed construction (**WPI-8E**): A signed WPI-2E
> application.

It cites **28 TAC 5.4604 and 5.4606** and **Insurance Code 2210.2515**.

**So the engineer's account was correct on every point.** Any TBPELS licensed PE
may perform completed construction inspections; an engineer NOT appointed by TDI
may inspect completed construction only; the engineer files a **WPI-2E** with a
sealed inspection report; TDI issues **WPI-8E**.

### THE NAMING DEFECT, RECORDED AND NOT FIXED

**Our service line names WPI-8. It should name WPI-2E filed and WPI-8E issued**
for the completed construction route.

`src/content/services.ts:100-111` carries slug `windstorm-wpi-8`, name
"Windstorm WPI-8 Certifications", and describes the route where "a Texas
licensed Professional Engineer **appointed by the Department**" documents
compliance on form **WPI-2** so TDI can issue the **WPI-8**.

**That is a real and different product from the one the source describes**, and
it is the one this firm cannot perform: WPI-8 is ongoing construction inspected
by a TDI APPOINTED engineer, and no engineer here holds that appointment.
`verifiedCredentials` records the absence and the windstorm pages disclose it,
so nothing published is dishonest.

**The sharp version: the line the firm advertises is the one it cannot serve,
and the route it could serve with any TBPELS PE is not offered at all.**

**The insights corpus already has this right**, which is worth knowing because
it means the error is local rather than systemic.
`src/content/insights-coastal.ts:567` already describes "the application as a
WPI-2E and the resulting certificate as a WPI-8E", and cites 2210.2515(c) and
the two routes within it.

**Not fixed. Records only, on the operator's instruction.** Changing a service
line's name, slug and copy is a service line change. What opening the completed
construction line would need is a question for the operator in
`docs/overnight-2026-09-23.md`.

**One thing nothing does yet:** the captured page's digest above is recorded
here and **hashed by no check**. The Stripe captures are hashed by
`stripe-webhook-audit`; this one has no register to live in until the line is
opened. That is the same "a digest in a comment is a digest nothing hashes"
shape, recorded rather than left implicit.

### 3. Ongoing construction requires his desk review of sealed drawings, on every job

He states ongoing construction needs **his desk review of the design engineer's
sealed drawings on every job**. Compensation to be agreed.

**Not acted on**, and it has a cost attached. A per job review by the engineer
of record is a unit economics question and a throughput question before it is a
protocol question.

### 4. Technicians must read plans and locate structural elements

He states technicians must be able to read plans and locate structural elements,
and that **prior experience is required**.

This is adjacent to the section 5 qualification he already ruled on in
`engineer-directions.ts`, and is NOT the same statement. That one is recorded
with its evidence; this one is his account of what TDI expects.

### 5. Four inspection phases, a report at each, and a form after final

He states TDI requires **four inspection phases**, a report at each, and
**WPI-2** after the final one.

**For a future windstorm protocol, not for 254-RC-001.** The roof certification
protocol is a single inspection of an existing roof, and section 2 of it says in
terms that it does not cover windstorm inspections of ongoing construction.
Folding a four phase scheme into it would be a change to a signed document.

### 6. Retention, and the firm's floor is longer

He states TDI requires **five years**. The firm's floor is **ten**, in
`src/lib/retention-policy.ts`, pinned by `retention-audit`.

**No conflict, and no change.** A floor above a requirement is the requirement
met. Section 13 of 254-RC-001 makes ten a floor the engineer RAISES where rules
or the liability policy require longer, so a shorter external requirement never
lowers it. He also states product labels and evaluation reports are required,
which is an evidence question for a future windstorm protocol rather than a
retention one.

### 7. AQI-1, AND IT HAS A DEADLINE

He has **90 days from 2026-09-22** to submit form AQI-1. The operator has asked
him to start.

**That is 2026-12-21**, computed rather than counted: 8 days to the end of
September, 31 in October, 30 in November, 69 used, 21 into December.

**NOT BUILT. Operator instruction, 2026-09-23.** A dated item that goes red if
no submission is recorded by the deadline is exactly what the parks mechanism
does, and the proposal for WHERE a submission would be recorded is in
`docs/overnight-2026-09-23.md`. It is a proposal awaiting a ruling, because an
expiry with nowhere to record the satisfying event can only ever expire.

## THE OVERNIGHT OF 2026-09-23 IS IN `docs/overnight-2026-09-23.md`

Pointer entry, not a second copy. That report carries what was done, each
commit, the board against its prediction, and the questions waiting for the
operator in the order he should answer them. **It states no count of questions
here**, for the reason the rulings pointer above records: a quantity in a
pointer is a second copy, and it was wrong for two of them once already.

**Its open items**, each explained there rather than restated:

- **`a-signed-protocol-is-not-a-draft` fails and is not weakened.** Two checks
  red. One is diagnosed, and the code is not what is wrong: 0052 added a trigger
  that pre-empts the check constraint the proof names, so the protection is
  stricter than the proof asserts. The other is recorded as **unexplained**.
  The board is red on `proofs-audit` by one check until this is ruled.
- The TDI orientation items the engineer reported, recorded as reported and not
  verified.
- Where an AQI-1 submission would be recorded, which is a proposal awaiting a
  ruling rather than something built.
- Self service sign up, reported on and not touched.

## THE BUILD GUARD CANNOT TELL A FOREIGN CHECKOUT'S NEXT SERVER FROM OURS

Found 2026-09-23 during the production sitting, with evidence. **Not built.**

**What happened.** The board refused to start:

```
1 process(es) are holding .next or an audit port:

  PID 14096
    a next server whose repository could not be established from its
    command line, so it is reported rather than assumed harmless
    "...node.exe" node_modules/next/dist/bin/next start -p 3141
    OWNED BY PID 9616 (launch-audit.mjs), which will start another server
    if you kill only the one above. Kill the owner instead.
```

**That server belongs to another project on this machine, not to this
checkout.** Established three ways rather than assumed: `full-suite`, the script
that started it, does not exist in this repository's `package.json`; this repo
invokes `launch-audit` as `tsx --conditions=react-server` and that process is
plain `node` with no flag; and ours uses ports 3227 and 3228 while that one held
3141, which is outside the audit range entirely.

**The guard was right to refuse.** `node_modules/next/dist/bin/next start -p
3141` is a relative path that names no checkout, so the guard genuinely cannot
tell, and it fails closed and says so in those words. Failing closed is the
correct direction and must not be traded away.

**The cost, which is what makes it a backlog item.** Any other project running
Next on this machine blocks this repository's board completely, and the message
the guard prints recommends `taskkill` on a process belonging to somebody else's
work. A session following that advice would destroy an unrelated suite run to
unblock its own. On 2026-09-23 the session declined to do it and waited, which
is the right call and is exactly the kind of judgement a guard should not be
asking a tired session to make at the end of a long sitting.

**The fix, in outline.** Read each candidate's WORKING DIRECTORY rather than
parsing its command line, and classify on that. Where the directory genuinely
cannot be read, keep failing closed but change the words: say "a Next server
from another checkout, or one whose checkout could not be established" and do
not offer a `taskkill` line for a process this repository cannot claim. The
owner-naming half is unaffected and is working: it named the owner correctly
twice on 2026-09-23, which is the second and third real encounters since it was
built that morning.

**Why it is not built tonight.** It is a change to the guard that stands between
a board and a torn artifact, and the moment it was found was the moment it was
blocking a board at the end of a production sitting. That is precisely when not
to loosen a safety check. It belongs in daylight with an injection proving a
foreign server is still refused when its directory cannot be read.

### AND THE SECOND HALF, WHICH REMOVES THE COLLISION RATHER THAN DETECTING IT

Operator ruling, 2026-09-23. **Move this repository's audit ports into a range
no other project on this machine uses**, so both suites can run at once.

**It is the better of the two fixes and they are not alternatives.** Reading a
working directory tells the guard whose server it found, which it needs anyway
for its message to be honest. Moving the ports means the two suites stop
competing at all, so the guard has nothing to adjudicate and neither project
waits on the other. Today they overlap only by accident: ours is 3223 to 3232
and the other held 3141, so tonight's block was not even a port collision, it
was a Next server the guard could not place.

**What it touches**, so nobody discovers the extent halfway through:
`AUDIT_PORT_RANGE` in `scripts/lib/build-guard.mjs`, `AUDIT_PORT` in the
runner, the per audit defaults (`LAUNCH_AUDIT_PORT`, `LAUNCH_AUDIT_LIVE_PORT`,
`BREAK_GLASS_PORT_*` and the others), and the preflight's documented
`npx next start -p ...` line. The range is typed in more than one place today,
which is its own small instance of one fact with two homes and should be fixed
in the same pass rather than propagated.

## THE PRODUCTION SITTING OF 2026-09-24 IS IN `docs/production-sitting-2026-09-24.md`

Pointer entry, not a second copy. That document carries the checklist in order,
what the operator runs and what the session runs, and the two questions that
must be answered before it starts.

**The one thing worth reading here rather than there**, because it changes what
the sitting IS: the third item was asked for as a secret ROTATION, and
`src/config/credential-inventory.ts` describes a SPLIT with Production
untouched. For `MFA_ENCRYPTION_KEY` that is the whole safety margin, because
every enrolment's ciphertext is under the current value and changing it presents
as a wrong code on a working phone. That is the 2026-09-13 lockout.

**Its open items**, each explained there:

- Whether "layer two" in Aman's approval means the database half of the approval
  or the commit guard's unbuilt git hook.
- Whether the secret work is a split or a genuine rotation.
- `feat/0058-retired-protocol` is based on `cdb1508` and needs rebasing onto
  `main` before it can be measured or merged.

## NOTHING TYPECHECKS THE GATE FIXTURE'S OUTPUT, AND IT WAS WRONG FOR SOME TIME

Found and fixed 2026-09-30. The fix is one field; the entry is about why nothing
saw it.

**What was wrong.** `withGateConditionsMet` patches an approved protocol into
`launch-readiness.ts`, and it types that object by hand. `ApprovedProtocol`
gained a required `versionLabel` when the registry learned that a row's numeric
key and the version a signed document states are two different facts. The
fixture kept emitting the old shape.

**Why nothing noticed.** Every caller runs under `tsx`, which does not
typecheck, so the patched file imported and ran happily. The shape is only
checked by a BUILD, and **nothing had ever built under this fixture**: the board
builds first and patches second. It surfaced the first time something needed the
gate open in a BUILT app, which was capturing the order flow, and it surfaced as
`error TS2741`.

**So thirteen audits' live halves have been running against a config file that
would not compile.** They were not wrong: the values they needed were all
present, and the missing field is one nothing reads at runtime. But the fixture
had drifted from the type it claims to produce, and the only thing that can
notice is a build.

**Recommended.** A proof that builds under the fixture, or more cheaply, one
that imports the patched module and asserts the object satisfies the type. It is
the third time `CLAUDE.md` has recorded that this fixture states a shape rather
than deriving it, and the previous two were about the CONDITIONS rather than the
protocol.

## WHETHER ANYTHING DEPLOYED DRAINS THE DEVELOPMENT JOB QUEUE. UNCONFIRMED.

Recorded 2026-09-30. It blocked the signed-in screen captures, which came back
COULD NOT TELL rather than being taken against a probe account.

**The operator's condition**, before a probe customer could be created on
development: confirm that nothing deployed drains the job queue the development
app writes to. A queued job that something drains is an email or an SMS to
whatever address the probe carries.

**What configuration says, by name.** `vercel.json` schedules three crons, and
`/api/cron/jobs` runs every minute. It is the only route in `src/app/api` that
drains the queue. `credential-inventory.ts` records, from a console read on
2026-09-12, that the Preview `SUPABASE_URL` names the DEVELOPMENT project, so a
Preview deployment reads the same database an audit does.

**Why that is not a confirmation.** Whether a scheduled cron executes against a
Preview deployment is a fact about the Vercel platform and that project's
settings, not about anything in this repository. On the platform's documented
behaviour crons run against Production only, which would mean the deployed
drainer touches production's queue and never development's. That is an argument,
not a reading.

`CLAUDE.md` records three separate occasions where the sharpest finding of a day
came from the Vercel console and no check here could see it, including
`CUSTOMER_SESSION_SECRET` set for All Environments and `OPS_SESSION_SECRET`
believed split for twelve days while it was not. This is the same shape: a claim
about deployment scoping that only the console settles.

**What would settle it,** in a daylight sitting: open the project's cron
settings and confirm which deployment environment they execute against, then
record it in `credential-inventory.ts` beside the other console reads, dated and
attributed, so a future session has a fact to compare against rather than an
argument to re-make.

**Until then the rule holds and no probe account is created.** The cost of being
wrong is mail to a real address from the firm's own sender.

## TWO AUDITS GO RED ON THE FIRST OF EVERY MONTH, AND NOTHING ABOUT THE CODE CHANGES

Found 2026-10-01, by the calendar rather than by a commit. **Report only, not
fixed, because the fix is a decision about what those checks are for.**

**What happened.** The board passed 58 of 59 on 2026-09-30 and the same tree
returned 57 of 59 hours later, with `reporting-audit` and `demo-audit` newly red.
Nothing was committed in between that either audit reads: the four commits are
screenshots, scripts, one page and one string, and none touches reporting, demo
data or seeds.

**The cause.** `periodOf()` in `src/lib/ops-reports.ts` returns the CURRENT
CALENDAR MONTH in the firm's timezone, and `boundsOf` turns that into
`[Oct 1, Nov 1)`. Every demonstration row on development is dated 3 to 6
September. So at midnight on the first the period emptied, and both audits'
subjects went to zero.

**The checks were right to fail.** They are vacuity guards, and their messages
say so exactly:

    there are money cells in an export to parse (0)
      (a parse over no money cells passes forever, which is why both scopes are measured)
    revenue has standing demonstration payments to be proved against (real 0, including demonstrations 0)

That is the "a check that filters live data for a subject that does not exist is
vacuous" rule working. The database holds 6 payments, 6 demo orders and 11 demo
files; it is the WINDOW that is empty, not the table.

**THE ACTUAL DEFECT IS THAT THEY SAY FAIL RATHER THAN COULD NOT TELL.** The
audit cannot distinguish "there is no demonstration data" from "there is none in
this period", and those are different facts with different responses. The first
is a real gap; the second is the first of the month. `CLAUDE.md` already records
that unreachable is not failed, and this is that distinction one level in: the
subject could not be assembled, so the property was never measured.

**And it is the "subject expires" rule on a monthly clock.** `CLAUDE.md` asks of
every check whether it still has anything to look at if the firm succeeds at
what it is currently trying to do. This one empties on a date instead, every
month, with no warning and no commit to blame.

**Options, for a ruling.**

1. **Report COULD NOT TELL when the period is empty**, naming the period and the
   row counts outside it. Smallest change, and it makes the first of the month
   quiet without making the check weaker.
2. **Widen the demo check's window** to the most recent period that holds data,
   stating which it used. Keeps a real measurement every day of the month.
3. **Re-seed demo data into the current period** on a schedule. Keeps the audits
   honest and puts fixture rows into the database every month, which is its own
   cost.

**Recommended: 1 and 2 together.** 1 is correctness about what the audit knows;
2 is what keeps it measuring something. 3 alone would leave the audit lying on
any month a seed failed.

**What it means for the push.** Per the standing rule that a board is blocked by
a finding on the branch and never by an audit that could not measure something
the branch did not touch, these two do not hold the four commits. They are
recorded here instead.

## A FALSE ALARM ABOUT THE DEVELOPMENT DATABASE, AND THE ONE LINE THAT CAUSED IT

Recorded 2026-09-30. **There is nothing wrong with the development database
configuration.** This entry exists because I told the operator twice that there
was, and a false finding that vanishes is one the next session re-makes.

**What I reported.** That `describeTarget()` printed "an unrecognised database",
meaning the ref in the environment matched neither `PRODUCTION_REF` nor
`DEVELOPMENT_REF`, and that it might be the cutover project `CLAUDE.md` says
nothing should point at. The operator ordered an entry for a daylight sitting to
identify it.

**What is actually true.** The environment points at the project declared as
DEVELOPMENT. Established by comparing the ref against every project declared in
`scripts/lib/db-target.mjs` and `supabase/projects.mjs` and printing only the
matching NAME.

**THE CAUSE IS ONE MISSING ARGUMENT.** The signature is

    export function describeTarget(url)

and I called it as `describeTarget()`, with nothing. So `refOf(undefined)`
returned nothing and the function returned its fallback string, which is written
for a URL it cannot parse. It described the absence of an argument, and I read it
as a description of the database.

**Why it is worth an entry rather than a shrug.** It is the defect class this
repository names most often, arriving from a new direction: a check looking at
the wrong subject. Not a matcher with the wrong window, not a green over an empty
set, but a DIAGNOSTIC called wrongly, whose fallback answer is indistinguishable
from a real finding. "An unrecognised database" is exactly what a genuinely
misconfigured environment would produce.

**It survived two reports because it agreed with something plausible.**
`CLAUDE.md` declares a fourth project nothing should point at, so an unrecognised
ref had a ready explanation waiting for it. A wrong answer that fits a story
already in the reader's head does not get questioned.

**What would have caught it in seconds:** asking what the function's parameters
are before believing its output. The fix is not a check, it is that a diagnostic
string is evidence about the diagnostic until the call that produced it has been
read.

**Nothing was changed.** No configuration was touched, then or now.

## THE NAVY HOVER STATE WAS INVISIBLE AGAINST THE NEW NAVY. RESOLVED 2026-09-29.

**Operator ruling, 2026-09-29:** "Deepen it to about `#00152F`, keeping the
existing convention (pressed is darker than navy). Target roughly the old 1.2
ratio against `#012758`. Leave `--ink-navy` as is."

**Applied and measured.** `--navy-hover` is `#00152F` at **1.25** against the
navy, where the old pair was 1.21. `#00182F` would have been nearer at 1.22 and
the difference is invisible; he named a value and it lands inside what he asked
for. Its twin `--color-slate-deep` moved in the same commit, and that token is a
surface on the public site as well as a portal hover, so white on it was
measured too and rose to 18.29.

`--ink-navy` stays, on his ruling.

The finding as first recorded follows, because the reasoning is why it was
brought to him rather than fixed.

### As first recorded

Found 2026-09-29 by measuring, while applying the operator's palette ruling. Not
adjusted, because the fix means changing a shade beside a colour he had just
chosen.

`--navy-hover` `#0E2347` is the hover and pressed state for anything on a navy
ground: the sidebar items, the primary buttons. Against the OLD navy `#14315D`
it measured **1.21**, which is subtle. Against the new `#012758` it measures
**1.06**, which is not a state at all. The new navy is darker than the old, and
the hover shade was already darker than both, so the gap closed.

`--ink-navy` `#0B1B36` moved the same way, 1.33 to **1.17**. It is used for
scrims and device frames, where being nearly indistinguishable is closer to the
point, so it is probably fine and is recorded for completeness.

**NEITHER IS A COMPLIANCE FAILURE.** No text is involved and no WCAG threshold
applies to a hover ground against its own surface. This is a usability finding.

**The options.**

1. **Make the hover LIGHTER than the navy rather than darker.** A pressed state
   that lifts rather than deepens. Something near `#0E3570` gives a visible
   step, and it inverts a convention the portal has used since it was built.
2. **Deepen it further**, to around `#00152F`, which keeps the convention and
   buys a visible step in the same direction.
3. **Leave it.** The active-nav gold bar already marks the current item, so the
   hover may be carrying less than it appears to.

**Recommended: 2.** It keeps the existing direction, so no other screen needs
re-reasoning, and it is one token. 1 is the better interaction and a bigger
change. 3 is defensible only after somebody looks at the sidebar and agrees the
gold bar is doing the work.

## THE FIRM HAS TWO CANDIDATE NAVIES AND V10 DID NOT RULE ON WHICH. RESOLVED 2026-09-29.

**RESOLVED BY THE OPERATOR'S RULING OF 2026-09-28, WHICH EXISTED BEFORE THIS
ENTRY WAS WRITTEN AND WHICH I DID NOT HAVE.** The logo's colours win, on both
surfaces: navy `#012758`, gold `#D6A62A`, with the staff portal moving to match
rather than the firm keeping two navies. Applied 2026-09-29 across
`PORTAL_DESIGN_STANDARDS.md`, `src/styles/portal.css` and `src/app/globals.css`
in one commit.

**Kept rather than deleted, because the mistake in it is worth not repeating.**
This entry said the palette was "a design ruling nobody has made". What was
actually true is that *I had no record of one*, and I wrote the stronger claim.
An absence in a session's notes is not an absence in the world, and the correct
move when the operator is asleep and the question is his was to apply the
conservative option AND say plainly that I might simply not know, rather than
asserting he had not ruled.

The original entry, with its three options and its recommendation, follows.

### As first recorded, before the ruling surfaced

Found 2026-09-29 on the type scale branch, **reverted rather than shipped**, and
it is the palette version of the question the operator answered for the type
scale that morning.

`token-audit` asserts twelve TWINS: colours that exist under two names, once in
the site's Tailwind theme and once under the portal standards name, holding the
same value. That invariant is "one brand, two vocabularies", and it is what
stops the firm accumulating four navies nobody can choose between.

**V10 specifies different values for two of them.**

| | V10 | portal standards |
| --- | --- | --- |
| navy | `#012758` | `--navy` `#14315d` |
| gold | `#d6a62a` | `--gold` `#d9a032` |

Stage 1 set the V10 values in `globals.css`, and `token-audit` went red on both
twins. **They are reverted to the portal values on the branch**, with the reason
written beside each in the file, because the operator ruled on the V10 TYPE
SCALE and said nothing about the palette, and two navies across the firm is a
design decision rather than a styling detail.

**The three answers, and a recommendation.**

1. **The portal follows V10.** Both halves of each twin move, the invariant
   holds, and the staff portal is restyled at the same time. Largest change,
   cleanest result, and it is a second design port.
2. **V10's navy yields.** The customer surface keeps `#14315d`. Costs nothing
   but the exact hue, and the difference between `#012758` and `#14315d` is not
   one most readers would name.
3. **The two surfaces are declared to have separate palettes**, and the twin
   check learns which files belong to which, exactly as it learned two type
   scales on 2026-09-29.

**Recommended: 2 for now, 1 when the portal is next touched.** The hue is not
worth a second port today, and 3 weakens an invariant that has been earning its
keep, for a difference nobody asked for.

## STAGE 1 RESTYLED THE SHELLS OF FOUR SIGNED IN SCREENS AND NOT THEIR INTERIORS

Recorded 2026-09-29, at the end of the overnight stage 1 pass, because it is a
visible seam rather than an invisible one and should be named before somebody
opens the screen and finds it.

**Done:** header, headings, copy and footer on V10 and the customer type scale,
for `/account/settings`, `/account/statements`, `/account/orders/[reference]`
and `/account/order`.

**Not done:** their interiors. `SettingsClient` (408 lines), `BulkOrderClient`
(418 lines), the statement rows and the per property rows are still on the staff
palette and the staff scale. Each of those four screens therefore reads as a V10
shell around an older middle.

**Why it stopped there, stated as a judgement rather than as a limit.** A token
pass over `SettingsClient` is not a restyle. That form holds API keys, billing
contacts and saved properties, and `BulkOrderClient` is where an organisation
commits to paying for several properties at once. Rewriting every control on
either at speed, overnight, unsupervised, on the screens where a customer edits
what the firm bills them, is the wrong trade against a seam that costs nothing
but looks unfinished.

**Recommendation.** One session each, in daylight, with `forms-audit` run
standalone before and after, because both are forms and that audit is the one
that can tell whether a control still behaves. Neither is urgent: nothing about
them is wrong, they are merely older.

## THE CUSTOMER SCREENS STILL ON THE STAFF TYPE SCALE

Recorded 2026-09-29 with the customer scale. `token-audit` now holds eight
restyled customer files to the customer scale and every other ported file to the
staff one. These customer surfaces are ported but **not yet restyled**, so they
are still judged against the staff scale, which is what they still are:

`src/app/account/order/BulkOrderClient.tsx`, `src/app/account/order/page.tsx`,
`src/app/account/orders/[reference]/page.tsx`,
`src/app/account/settings/SettingsClient.tsx`,
`src/app/account/settings/page.tsx`, `src/app/account/statements/page.tsx`,
`src/app/account/statements/PayStatementButton.tsx`,
`src/app/account/set-password/page.tsx`,
`src/app/account/set-password/SetPasswordForm.tsx`,
`src/app/account/forgot-password/page.tsx`,
`src/app/account/forgot-password/ForgotPasswordForm.tsx`,
`src/app/account/layout.tsx`, `src/app/account/login/AccountLoginForm.tsx`.

They are not unchecked. Each moves onto the customer scale when stage 1
restyles it, and `CUSTOMER_V10` prints the remaining count on every run so
stalling is visible. This entry exists so the list is a plan rather than a
silence.

## THE TRIGGER THAT INVALIDATES TOKENS AT SUSPENSION: BUILT AS 0063 AND 0064, ON PRODUCTION SINCE 2026-10-07

**Re-checked 2026-11-18** (the one-time pass). Everything this entry calls owed
is done:

- **The trigger is 0063** (`a_suspension_spends_every_live_link`, not 0064 as
  written below: it was renumbered), applied to production on 2026-10-07 per
  `supabase/applied.mjs`.
- **The question on closing was ruled the same day**, Robert, 2026-10-07:
  "Closing an account spends its users' links too: yes." That is
  **0064** (`closing_an_account_spends_its_links_too`), also on production
  since 2026-10-07. An account changing into `suspended` or `closed` spends its
  users' live links, and the audit event says which.

The text below is the record as written before either landed.

**The application half shipped on 2026-09-29** and is not in question. What is
owed is the migration.

**Operator ruling, 2026-09-29.** "A password reset changes the password only,
never the account status. A suspended account stays suspended until I lift it.
Suspending an account also invalidates every outstanding reset and set password
token for its users. Only an operator action reactivates." A suspended person
opening a dead link sees the generic "that link is not valid", with no
disclosure. Trigger as the guarantee, application row as the record with the
actor.

**What shipped.** `setCustomerPassword` refuses a suspended holder before the
token is spent, and the write that sets `active` carries `neq("status",
"suspended")` as the race guard with its result counted. `invited` still becomes
`active`, which is the sign up door completing. Proved per door by
`scripts/proofs/a-suspension-is-not-lifted-by-a-link.mjs`, 13 checks, deriving
the doors from the registry so a fourth is covered the day it is declared.

**WHAT IS STILL OWED, and it is the half that cannot be walked around.** A
trigger that marks every outstanding `set_password` and `reset_password` token
SPENT at the moment a customer user is suspended. **Marks spent, not deletes**,
on the operator's ruling: a deleted token leaves no evidence it existed, and the
question afterwards is "was there a live link when we suspended them", which
only a spent row can answer. Plus the application audit row naming the operator
who suspended.

**WRITTEN 2026-10-07 AS 0064, ON `release/2026-10-20`, APPLIED NOWHERE.**
`0064_a_suspension_spends_every_live_link.sql` fires on a change INTO
`suspended` on `eng_customer_users` and on `eng_customer_accounts`, marks every
outstanding token for that person or that account's users spent, and writes one
`customer_links.spent_at_suspension` event naming the token ids, because a spent
row alone cannot say whether it was used or spent by a suspension. The portal's
account route now writes `account.suspended` naming the operator, beside it.
Eight replay checks in `migration-audit`, including the rows that must NOT move;
removing the `used_at is null` guard turned exactly two of them red. It goes to
production in the sitting with 0062, as ruled.

**ONE QUESTION FOR THE OPERATOR, NOT DECIDED HERE.** An account can also be
`closed`. The ruling names suspension, so the trigger does not fire on closing,
and a closed account's users keep any live link. Whether closing should spend
them too is a ruling.

**Why it waits.** It is a production migration, and standing law says a
migration on main is never pending, so the branch holding it does not merge
until the operator is at a keyboard to run the production half.

**What the gap is in the meantime.** The application guard covers every path
that goes through `setCustomerPassword`, which is all three declared doors and
the only route that spends a customer token. What it cannot cover is a route
written later in raw SQL, which is exactly what the trigger exists to make
impossible.

### As first recorded, before the ruling

Found 2026-09-29 while building the password reset door, which is why it was
recorded rather than fixed: it was pre-existing, it was not reachable through
anything that branch added, and the fix changes a path all three account doors
share.

`setCustomerPassword` in `src/lib/customer-auth.ts` ends with

    .update({ password_hash: hash, password_salt: salt, status: "active" })

**unconditionally.** So the sequence below reopens a closed account:

1. A link is issued while the account is active, by any of the three doors.
2. An operator suspends the account.
3. The holder opens the link, which is still unspent and unexpired, and sets a
   password. The row goes back to `active`.

Both new reset routes refuse a suspended account at ISSUE time, so neither
makes this more reachable. The hole is the window between issuing a link and
somebody using it, which is up to 72 hours by `VERIFICATION_TTL_HOURS`.

**Why it is a ruling rather than a mechanical fix.** The obvious change is to
write `status` only when it is not `suspended`, but that silently gives a person
a working password on an account they cannot sign into, which is its own
confusing state. The alternatives are to expire outstanding tokens when an
account is suspended, or to refuse the link outright with a sentence. Which one
is right depends on what suspension is FOR, and that is the operator's call:
whether it means "this person is temporarily barred" or "this account is
closed".

**What is not in doubt:** all three are better than the current behaviour, where
the platform quietly undoes a decision a member of staff made.

## TWO DESIGNS DELIVERED 2026-09-23, NEITHER BUILT, IN `docs/overnight-2026-09-23.md`

Pointer entry. Sections 14 and 15 of that document.

- **The operator's path to the first live charge and refund**, which breaks the
  deadlock where a charge needs an order, an order needs the gate open, the gate
  needs the `stripe` condition, and that condition needs a charge. Four
  independent conditions on one route, and it deliberately does NOT write its
  own proof: the operator pastes the identifiers into configuration, because a
  platform that writes its own gate condition is a gate with one home. Four
  rulings owed, listed there.
- **Insurance and technician training as conditions.** Nothing in this
  repository records the firm's insurance at all, checked rather than assumed.
  Training follows the protocol per line and is keyed on the protocol VERSION,
  because a technician trained on v1.0 is not trained on v1.1 and a record
  without a version reads as current for ever. Three rulings owed.

**One sentence in section 15 was deliberately not asserted**: whether TBPELS
requires professional liability cover for a registered firm had not been
verified and had to be confirmed before anybody relied on it.

**CLOSED BY OPERATOR RULING, Robert Reyna, 2026-09-28: Texas does not require
professional liability insurance for a registered engineering firm. It is a
business choice, not a regulatory condition.**

**It is closed as HIS RULING and not as a verification, and that distinction is
kept on purpose.** The item asked to be settled with the board or with counsel;
what settles it is the owner stating it in his own name with a date. Anybody
reading this later should know which of the two they are looking at, because
this repository has already paid for a claim written to serve an argument being
read afterwards as an observation: `OPS_SESSION_SECRET` was asserted split in
prose for twelve days while its own data said unknown.

**What it changes.** The firm launched on 2026-09-28 with no cover, under
`insuranceOverride` in `src/config/credentials.ts`, expiring **2026-10-28**.
That override now covers one thing rather than two: a commercial exposure the
owner accepts, and no open regulatory question. **The expiry is deliberately
kept** so the gate goes red on that date and the firm is reminded to buy a
policy, which is the only reason the override is safe to have written down at
all. Proven by case H of
`scripts/proofs/insurance-and-training-block-the-gate.mjs`.

## THE OVERNIGHT OF 2026-09-24 IS IN `docs/overnight-2026-09-24.md`

Pointer entry, not a second copy. That document carries what was built, what was
stopped, the exploratory findings ranked by harm, and the questions in the order
to answer them. It states no count of questions here, for the reason the other
pointers record: a quantity in a pointer is a second copy and it has been wrong
before.

**The one thing worth reading here rather than there**, because it is a rule
disagreement rather than a defect: **the operator's stated rule that the engineer
never sees prices, margins or payouts is the OPPOSITE of what this platform
deliberately does.** `roles-audit` asserts "an engineer keeps pricing" and
`pricing.read` is held by `admin`, `engineer` and `read_only`, with a written
reason. The technician is the role that is redacted. Nothing was changed; it
needs a ruling on which rule stands.

**Its open items**, each explained there:

- The engineer and money, above.
- The proving charge path, stopped at a three way fork with a recommendation.
- `eng-uploads`, a bucket the product depends on that no migration creates.
- UTC dates used as business dates in fourteen files, one of which decides which
  partner commission terms apply.
- The SOC 2 pack's "Generated on" date, which is the last job's timestamp.
- Three tables nothing reads.

## THE MORNING OF 2026-10-15 IS IN `docs/MORNING-2026-10-15.md`

Pointer entry, not a second copy. That document carries why almost nothing
boarded that night, what was blocked and on what, and the numbered questions
with a recommendation each. Added 2026-10-17, when `backlog-audit` on
`docs/product-audit-2026-10` found the document carrying open work and named
nowhere here. The document had been on that branch since c1a2082 and the branch
had not been boarded since, so nothing had read it.

**Its open items**, each explained there:

- The live half of 0076, which waits on the operator's keyed Stripe run.
- Five defects, each waiting on a ruling.
- Search appearance on `fix/search-appearance`, not started.
- Partner onboarding and the ledger fold, not started by order.
- The engineer's signatures and approvals on the incoming protocols.

## A REGION HAD NO SOURCES, SO A REGION PAGE COULD NOT CARRY A SOURCED FACT: BUILT ON `fix/day-batch-2`, 2026-11-19

**Built**, on Robert's all-day prompt of 2026-11-19, job two
(`docs/master-undone-2026-11-19.md`, N3): `Region` carries an optional
`sources` in a post's `Source` shape, the region page renders them the way a
post does and only when a region has one, using the post sources band's own
heading and lede, and `citation-audit` already reads every `url:` under
`src/content`. Proof `a-region-page-shows-the-sources-its-region-carries.mjs`
builds its own subject, because no region carries a source yet. **What stays
open is the writing:** the Frisco sentence for DFW below is not written, and
a sourced sentence on any region is new public copy that goes to Robert first.

Operator ruling, 2026-10-17. Not built. `Region` in `src/content/regions.ts`
has no sources field, and the coverage region page renders none, so a sentence
there that needs a primary source has nowhere to show it. The instance was a
Frisco sentence for the DFW region on `content/blog-windstorm`: by the rule that
a sourced claim is shown the way post sources are shown, it was not written.
Frisco went in as the fifth DFW anchor only, after the four that render.

The work: a `sources` field on `Region` using the same `cite()` shape the posts
use, a rendered list on the region page the way post sources render, and the
audits that read regions taught to check it. Until then a region carries no
sentence that needs a source.

## `voice-audit` HAS NO LIST OF BRITISH WORDS, AND "RING" WAS FOUND BY A PERSON

Operator ruling, 2026-09-23. **Proposed, not built.** The list below is a
proposal and nothing in it is enforced today.

**What happened.** The trading refusal in `data/catalog.ts` told a Texan to
"Ring the office". The operator read it and ruled the change. A sweep for the
whole word then found **five more rendered strings** carrying the same
Briticism, including two that a person reads at the moment a form has just lost
their work. `voice-audit` was green throughout, and correctly: it enforces
banned AI phrasing, structural tells and present-tense service claims under the
gate, and **it has never had a register or dialect rule at all.**

**Why it matters more than tidiness.** This firm's authority rests on reading
like a Texas engineering firm. Copy that reads as though it was written
elsewhere is the same class of defect as a stock photograph of a building the
firm has never been in: nothing in it is false, and it quietly says the author
is not who they claim to be. It is also the exact shape this repository keeps
recording, **a fact nothing is looking at**, found by a person rather than by a
check.

### The proposed list, and it is the part that needs a ruling

Words where the British form is wrong for this firm's voice and the American
form is unambiguous. Each would be matched in RENDERED copy only, never in
source comments, never in CSS, and never in a transcribed signed document,
which is carried verbatim under the 2026-09-16 ruling.

| British | American | Note |
| --- | --- | --- |
| ring, rang | call, called | The instance. `focus:ring` and a progress ring are not copy. |
| whilst | while | |
| amongst | among | |
| licence (noun) | license | **Load bearing.** A PE licence number is a regulated term and the board spells it `license`. |
| defence, offence | defense, offense | |
| organise, organisation | organize, organization | |
| recognise | recognize | |
| enquiry | inquiry | **Already inconsistent in this repository**: the routes are `design-inquiry` and `windstorm-inquiry` while prose says enquiry. |
| programme | program | |
| cheque | check | |
| post (verb, mail) | mail | Ambiguous with posting a message. Probably not worth matching. |
| storey | story | |
| metre, litre | meter, liter | |
| kerb | curb | Plausible in a site description. |
| aluminium | aluminum | Plausible in a materials note. |

**Three of those are judgment calls rather than mechanical**, and the ruling
should say which way each goes: `post`, because the platform genuinely posts
messages; `enquiry`, because changing it touches an existing route name; and
`licence`, because it appears inside quotations from TBPELS material where the
source spelling should stand.

### The shape it should take, if it is built

**Not an allowlist that grows until it checks nothing**, which is the 2026-09-20
ruling. The list is the SUBJECT, and an exemption is derived from a property
rather than added by name: copy inside a transcribed protocol is exempt because
the registry marks it as transcribed, not because somebody listed it.

**And it is exercised rather than counted.** A set of dialect patterns that
matches none of its own examples is dead whatever its length says, which is the
2026-09-20 backspace lesson. Each entry carries a sentence it must catch.

**Where it belongs.** `scripts/lib/voice-blocklist.mjs`, beside the banned
phrasing, because that file is already shared between site copy and email
templates so the two surfaces cannot disagree.

### What is NOT proposed

A general British-to-American spelling dictionary. That would fire on every
source comment in this repository, which is written in the operator's own
register, and on `docs/` prose, and the resulting noise is how a check becomes
something people switch off.

## RESOLVED 2026-09-23: SIX PROOFS HAD NEVER RUN ON A BOARD, AND ONE WAS CITED AS ENFORCEMENT

Operator ruling, 2026-09-22. **Built on 2026-09-23 as `scripts/proofs-audit.mjs`,
second in `PHASE_ZERO`.** The record below is kept because the reasoning is what
makes the fix the right shape, and because one thing it predicted came true on
the first run: a proof nobody had executed was wrong.

**WHAT CLOSING IT FOUND, and it is the argument for the whole exercise.** Five
of the six passed. `a-signed-protocol-is-not-a-draft` fails on two checks, and
the CODE is not what is wrong: 0052 added a trigger that pre-empts the check
constraint the proof names, so the guarantee is stricter than the proof asserts
while the proof, written at 0049, was never run as the schema moved to 0058. It
is not weakened and not excluded, and the board is red on it pending a ruling.
The full account is in `docs/overnight-2026-09-23.md`.

**AND THE RUNNER FOUND A SECOND THING NOBODY WOULD HAVE SEEN.** One proof
reports a failure under bare `node` and passes under `tsx`, because it imports a
TypeScript module. A runner that did not derive the invocation would have
reported a perfectly sound proof as broken for ever. The invocation is derived
from the source.

### As first recorded

**PROOFS ARE NEITHER ENUMERATED NOR LISTED.** `grep -n 'proofs' scripts/audit.mjs`
returns nothing. A proof in `scripts/proofs/` reaches the board only because
some audit happens to `import` a function from it. Nothing spawns one as a
child process, and nothing walks the directory.

**So a proof that no audit imports is a file, not a check**, and six of the
thirteen are in exactly that state. Found 2026-09-22 when the operator asked
whether a newly written proof would run on the board. It would not have.

| Proof | Reached by | Runs on a board |
| --- | --- | --- |
| `unreachable-is-not-failed` | imported by asset, mobile-overflow, native | yes |
| `qr-decodes-to-what-it-encoded` | imported by `mfa-audit` | yes |
| `a-replaced-key-says-so` | imported by `mfa-audit` | yes |
| `perf-verdict-fires-where-it-should` | imported by `perf-audit` | yes |
| `licensed-actions-are-unrepresentable.ts` | read by `reporting-audit`, and it is a COMPILE TIME proof | yes, through `tsc` |
| `the-system-actor-is-not-a-person.ts` | same shape | yes, through `tsc` |
| `the-build-guard-knows-whose-server-it-is` | imported by `db-guard-audit` **as of 2026-09-22** | yes |
| **`totp-matches-the-rfc`** | **a comment and a string** | **NO** |
| **`the-commit-guard-refuses-the-shape`** | nothing | **NO** |
| **`the-firm-name-is-one-value`** | nothing | **NO** |
| **`a-mismatched-stripe-account-stops-charges`** | nothing | **NO** |
| **`a-signed-protocol-is-not-a-draft`** | nothing | **NO** |
| **`windstorm-scope-is-the-date-of-the-work`** | nothing | **NO** |

**THE FIGURE AND WHAT PRODUCED IT:** every file in `scripts/proofs/` searched
for by name across `scripts/` and `package.json`, excluding the proofs
directory itself, then each surviving hit read to see whether it EXECUTES the
proof or merely names it. Two hits turned out to be prose.

### THE SHARPEST ONE IS A FALSE CLAIM IN A COMPLIANCE ARTIFACT, AND IT IS CORRECTED FIRST

**`scripts/lib/soc2-controls.mjs` tells a SOC 2 reader that a control is
enforced by a proof the board never runs.** Its `enforcedBy` string reads:

> pinned to 6 digits and 30 seconds by `scripts/proofs/totp-matches-the-rfc.mjs`

**Correct that before anything else tomorrow.** A readiness pack that overstates
enforcement is the access review defect in its worst form: the reader believes
they have looked. Either the proof runs and the sentence is true, or the
sentence says what is actually enforced.

**And it is a section 6c pin.** `CLAUDE.md` lists the TOTP digits and period as
a ruled business constant whose two homes must be edited on purpose, naming that
proof as the pinned half. **One of the two places is never read by any board**,
so the mechanism section 6c describes has been running on one leg. Section 6c
also records why this one bites: advertising eight digits while the generator
emits six locks out every enrolled account at their next sign in, on a phone
that is working perfectly.

### THE CLASS FIX

**The suite enumerates `scripts/proofs/` and runs every `.mjs`**, plus a check
that FAILS if any proof is reached by nothing. The second half is the part that
does not rot: enumeration makes today's six run, and the reachability check is
what stops the seventh being written into the same hole.

**Two things whoever builds it decides first.**

Some proofs may need a server or credentials, and a runner that cannot satisfy
those would either fail the board or need exemptions, which is the allowlist
shape the operator has already refused once. Read each of the six before
designing the runner rather than after.

And **running five proofs that have never run on a board is its own event**.
They may not pass. That is worth finding out deliberately, with a prediction
stated first, rather than as a rider on a commit that was about something else.

## THE BUILD GUARD'S PORT RANGE WAS TYPED AND COVERED A FRACTION OF THE PORTS AUDITS CLAIM: BUILT AS `664948a9`, 2026-10-02

**Built, confirmed on main `99103d0` on 2026-11-24** (master undone list N11,
which still said "Recorded, not built"). The harnesses declare their ports in
`scripts/lib/ports.mjs`, the honest shape this entry names below, and
`AUDIT_PORT_RANGE` in `scripts/lib/build-guard.mjs` is
`[PORT_RANGE.from, PORT_RANGE.to]`, derived from that declaration rather than
typed. `scripts/proofs/every-port-comes-from-one-declaration.mjs` asserts that
every declared port is distinct and inside the range, and that no script writes
a port literal. The account below is the entry as recorded on 2026-09-22.

Operator ruling, 2026-09-22. **Recorded, not built** (as of that date). The detection half of this
was fixed the same night and is not this entry; this is the half that was left.

**What produced it.** A board on `feat/rulings-2026-09-22` printed

```
[build-guard] nothing holding .next, proceeding.
```

and then stopped after **32 of 58** audits with `THE SUITE DID NOT RUN TO
COMPLETION`, the server having been killed mid run. A `next start -p 3141`
running out of this repository had been alive for eighteen minutes.

**Two independent defects. One is fixed, one is this entry.**

**FIXED THE SAME NIGHT:** `nextProcessesInThisRepo()` kept a process only when
the repository root appeared in its COMMAND LINE, and the orphan's command line
named the binary relatively, so ownership could not be established and the row
was silently dropped. Unknown ownership is now REPORTED. It errs shut.

**NOT FIXED, AND THIS IS IT:** the scanned range is typed.

```js
export const AUDIT_PORT_RANGE = [3223, 3229];
```

Its own comment claims the range is "scanned whole rather than as a list, so a
harness that claims a new port inside it is covered before anyone remembers to
update this comment." **The premise is false.** Harnesses claim ports outside
it. Every port named by a log file in the temp directory on 2026-09-22, which is
a record of what harnesses actually started:

```
3124 3125 3128 3129 3131 3132 3134 3141 3143 3145 3147 3151 3155 3161 3168
3223 3224 3225 3226 3227 3228 3229 3230 3231 3232 3233 3234 3235 3244
```

**Fifteen below the range and six above it.** The orphan sat on 3141, unscanned,
and a second orphan was found on 3155 while proving the fix.

**THE FIGURE AND WHAT PRODUCED IT:** a listing of `/tmp/*.log` filenames, which
carry their port in the name. It is what harnesses HAVE started, not a
declaration of what they MAY start, and it is therefore a floor rather than the
set.

**WIDENING THE TYPED RANGE IS THE WRONG FIX AND IS EXPLICITLY NOT WHAT THIS ASKS
FOR.** A typed range is what went stale here, and a wider typed range goes stale
the same way, more slowly and less visibly. **The range should be DERIVED from
the harnesses that claim ports**, the way `scripts/lib/surfaces.mjs` derives
routes by walking directories rather than listing them, and the way
`email-audit` derives its template list by parsing `compose()` calls.

**What stands in the way, and whoever builds this decides it first.** There is
no declaration the harnesses agree on today. Ports are passed as literals at
call sites in `launch-audit`, `dev-server.mjs` and several browser audits, so a
deriver has to either parse those call sites or the harnesses have to start
declaring their ports somewhere a scan can read. The second is the honest shape
and the larger change.

**Until it is derived, the fixed detection is what covers this**, because a
`next start` out of this repository is now reported whatever port it holds. That
is a real mitigation and it is not the same thing: a foreign process on an
unscanned port is still invisible, and so is anything that is not a next server.

## THREE CHECKS NOTHING HAS: WHAT THE OTHER APPLICATIONS DO TO THE SHARED PRODUCTION PROJECT

Operator ruling, 2026-09-22. **Recorded, not built, all three.**

**What produced them.** An outside audit of Vercel and Supabase on 2026-09-22
read production `fsaryeciduszuahgjbly` and found **171 public tables**, and that
**another application migrated it that day**. Neither figure exists anywhere in
this repository, and nothing here could have produced either.

**The sharing itself is not the finding and never was.** It is recorded in
`CLAUDE.md` section 6b, in `supabase/projects.mjs` (which names the project
`wattsmith`, the other application's name, as our own declaration of it), and in
four places in this file. The finding is that **the repository knows in prose
and checks nothing**, so the other side can move without anything here noticing.

**What was verified rather than assumed, on 2026-09-22:**

- **The gate does not know.** None of the nine launch conditions concerns
  tenancy. The only occurrences of "shared" in `src/lib/launch.ts` are about the
  session secret shared between Preview and Production, a different fact.
- **No audit counts tables on production, or reads another application's DDL.**
  Searched for; nothing references a table count or a foreign schema.
- **`project-accountability-audit` says so out loud**: `THIS CANNOT SEE THE
  ORGANISATION.` It asserts that every project the REPOSITORY names is declared
  and explained. That is the whole of its reach, and it is correct about it.

### One: nothing checks the table count or foreign DDL on production

The `eng_` prefix separates TABLES. It does not tell this firm that the project
grew by forty tables overnight, or that somebody ran a migration against the
database holding its regulatory record. A count read and recorded on a date,
compared on later runs, would make growth visible without pretending to govern
it.

### Two: a check that FAILS if an `eng_` table was altered by a role other than this firm's

The sharpest of the three, and the one with teeth. Every object this firm owns
is `eng_` prefixed, so "who last altered an `eng_` object" is answerable. An
alteration by a role that is not this firm's is not a tidiness question: it is
somebody else's migration reaching into the firm's regulatory memory.

**The hard part is naming the roles**, which is configuration rather than code,
and it needs a read of what roles exist on that project before anything is
written. Do not guess the set: an allowlist of roles somebody grows is the
mechanism this repository already refused for credential names.

### Three: a check that lists `auth.users` accounts not belonging to this firm

**`auth.users` is the one namespace the prefix cannot separate**, and it is the
one that decides who can sign in. The five wattsmith audit accounts recorded
below are the demonstrated instance: real, sign-in capable, carrying no
`eng_profiles` row, and therefore correctly invisible to every check this firm
owns. A list is not a deletion and must not become one: **these accounts are not
this firm's to delete**, and the check reports rather than acts.

**All three are consequences of the shared project, and none of them is fixed by
the cutover being parked.** The cutover is what ends the class. Until then these
three are the only visibility available, and today there is none.

## RULING SEVEN, ACCEPTED 2026-09-22: THE US SPELLING CHECK READS STRING LITERALS ONLY

Operator ruling: **accepted, backlogged, not built now.** Reasoning in section 3
of `docs/overnight-2026-09-22.md`; this is the pointer.

`voice-audit`'s US spelling sweep reads **string literals**. It does not read
JSX text nodes, and it does not read template literals carrying an
interpolation. Both hold rendered copy.

**It already says what it does not read**, which is the part that was fixed at
the time: its output names the two shapes outside its reach, so its green stops
implying coverage it does not have. What remains is widening it.

**THE FIGURE, AND WHAT PRODUCED IT, BECAUSE THE TWO AVAILABLE NUMBERS MEASURE
DIFFERENT THINGS.**

| Figure | What produced it |
| --- | --- |
| **Roughly nineteen `cancelled` and eleven `licence`** | The overnight report's own sweep of 2026-09-22, counting instances of **real rendered text** in the two unread shapes. Not re-derived since |
| **74 `cancelled` and 97 `licence`** across `src/**/*.ts` and `.tsx`; **14** and **6** in `.tsx` alone | A plain word count run 2026-09-22. An **upper bound in every direction**: it counts identifiers, comments, database column names and string literals the check already reads |

**Neither is the number the widened check would flag**, and no number is,
because that requires the widened check to exist. Both are recorded with what
produced them rather than one being offered as the extent of the problem.

**Why it is not widened tonight**, unchanged from the report: it will name
several dozen strings and each one is a copy change on a live page. That is a
sitting, not an overnight. And the hazard is already recorded one section down:
`eng_partners.organisation` is a **database column**, and the fixer has already
rewritten it as prose twice, once invisibly to `tsc` inside an embedded
PostgREST select.

## `CountUp.tsx` IS RECOVERABLE FROM A TAG, NOT FROM A BRANCH

Recorded 2026-09-22 on the operator's ruling, as `feat/design-bold` was closed.

**What the branch was.** One commit, `26f2893`, 2026-08-24, the bold homepage
and an image contrast audit that measures glyphs. It sat **1 ahead and 624
behind** `origin/main` and carried no migration.

**Why it was closed rather than merged or left.** Its audit work reached `main`
by another route the same day, in `6ded53f`, and was then developed further
through the approved v5 design port: `main`'s `image-contrast-audit.mjs` is
**397 lines against the branch's 279**, and diffing branch to main is
**+143/-25**. Merging would have reverted that. Its homepage predates the
artifact `CLAUDE.md` section 2b makes the single source of visual truth, and
`HomeHero.tsx` on main has been rewritten twice since, most recently on
2026-09-18 for the ruled H1.

**Leaving it was refused for a stated reason:** an unmerged branch that can never
merge reads to the next session as work in flight, which is exactly how the
handoff of 2026-09-22 recorded it, as unreviewed with a diff and a board owed.

**THE ONE THING NOT SUPERSEDED IS `src/components/motion/CountUp.tsx`**, which
exists at no path on `main`. It is the count-up animation component and it never
landed.

**It is recovered from the tag, not the bare hash:**

```
git show archive/design-bold:src/components/motion/CountUp.tsx
```

The tag `archive/design-bold` was pushed **before** either delete, so the commit
stays reachable and is not left to the reflog. A bare hash in a backlog entry is
a hash somebody garbage collects.

**Nothing about this says the component should be used.** It was drawn against a
superseded design direction and would be read against the approved artifact
before anything rendered it.

## `compliance-audit` COMPUTED TODAY IN UTC: FIXED, MERGED 2026-11-18 (`11aff7b`)

**BUILT 2026-11-17 ON `fix/compliance-audit-firm-calendar`**, working this file
in order on Robert's order of that morning. The decision this entry said had to
come first was already made: the operator ruled the firm's calendar is
America/Chicago, and the product has decided every expiry against
`todayInFirmCalendar()` since 2026-09-24 (`src/lib/launch.ts`). So the audit
follows the product. **It was three comparisons, not the one this entry
named:** an engineer's licence lapsing, the roster acknowledgement, and an
active registration each read a UTC date. All three now read one `FIRM_TODAY`
taken at the top of the audit, and the parked-work check, already on the firm's
calendar, reads the same value. Proof
`compliance-audit-keeps-the-firms-calendar.mjs` pins the reading recorded below
(19:19 Central on 2026-09-22 is 2026-09-23 in UTC), injection-verified twice.

### As first written

Operator ruling, 2026-09-22. **Recorded, not built. It errs shut, which is why
it is not urgent, and it is still wrong.**

**The firm's calendar is America/Chicago.** `compliance-audit` computes today in
**UTC**, so for the five to six hours between 19:00 Central and midnight UTC the
audit believes it is already tomorrow.

**Observed rather than reasoned about.** On 2026-09-22 at 19:19 Central, the
same command that had printed `Today is 2026-09-22` earlier in the evening
printed:

```
Today is 2026-09-23.
```

with `date -u` reading `2026-09-23T00:19:16Z` and local reading
`2026-09-22T19:19:16 -0500`.

**What it costs.** An acknowledgement written `ACKNOWLEDGED THROUGH 2026-09-24`
becomes a finding from the start of 2026-09-25 **UTC**, which is **19:00 Central
on 2026-09-24**. The operator loses the last five hours of the day he was given.
The roster acknowledgement is live under exactly this arithmetic today.

**It errs SHUT**, which is the safe direction and the reason this is recorded
rather than fixed tonight: an acknowledgement expiring early turns something red
that a person then looks at. The opposite would let a lapsed acknowledgement read
as current.

**It is Phase 14 survey 2's subject arriving in practice**, a boundary comparing
clocks across sources, and the survey already records that the retention cutoff
is the same shape and is the only cross-clock comparison that DESTROYS data.

**Whoever fixes it decides one thing first:** whether every date in the register
is Central, or whether each dated field says which clock it is in. The second is
more honest and more work, and picking the first silently is how the next
disagreement gets written.

**THE LANDING SITE EXISTS ALREADY, WHICH MAKES THIS ONE EDIT RATHER THAN A
HUNT.** `todayInFirmCalendar()` in `src/lib/firm-calendar.ts` was written on
2026-09-22 for the parked-work check and carries the operator's ruling that the
firm's calendar is America/Chicago. It uses `Intl.DateTimeFormat` with a named
zone rather than a fixed offset, because Central is UTC-6 in winter and UTC-5 in
summer and a fixed offset is silently wrong for half the year. Fixing the roster
acknowledgement means pointing its `TODAY` at that function.

**AND THE TWO CLOCKS ARE VISIBLE IN ONE SCREEN TODAY, WHICH IS WHY THIS IS NOT
LEFT IMPLICIT.** `compliance-audit` on 2026-09-22 at 19:19 Central printed both
in the same run:

```
ACKNOWLEDGED: ... roster entry ... Today is 2026-09-23.
ACKNOWLEDGED: parked work returns on a date: production-cutover
              ... Today is 2026-09-22 in the firm's calendar (America/Chicago).
```

Two clocks in one audit is the two-homes shape this repository keeps finding,
and it was accepted **deliberately for one pass** rather than drifted into: the
roster acknowledgement is live this week and changing an expiry in passing is
not a thing to do quietly. The comment above the parked-work check says so, so
the next reader meets the difference rather than discovering it.

## TWO REDS ON THE BOARD, 2026-09-21, AND BOTH ARE OWED HUMAN READS

Operator ruling. **Both are recorded here as owed rather than fixed, and the
board is expected to be red on exactly these two and nothing else.** Neither is
a code defect. Each is a fact about the world that no check in this repository
can reach, which is why each is red instead of absent.

### One: the Stripe legal business name has no evidence behind it

```
FAIL: the Stripe console record names the registrant on the board's record
```

TBPELS reissued F-29811 to 254 Engineering LLC on 2026-09-21, so `issuedTo`
moved and the equality went red naming the Stripe field as stale. **That is the
check working as designed**, and it was designed for exactly this day: the
operator's standing instruction was that Stripe's legal name changes in the
same sitting as `issuedTo`, and asserting the equality makes that instruction
mechanical rather than remembered.

The operator changed it in the dashboard the same day. **The evidence was taken
and then destroyed on purpose.** A screenshot of the Business details page
showed the new name, and it also showed his date of birth and his home address,
so he ruled it deleted. It was never staged and never committed, verified with
`git ls-files` and `git log --all` before deletion.

**So `legalBusinessName` still holds the last value anybody actually read**,
from 2026-09-16, and the check is red. A green there would say the platform had
checked something it has not.

**The general rule this produced, which outlives the incident:** a Stripe
settings page renders the account representative's personal details beside the
business ones, so a screenshot of it is a personal data file. The next capture
is cropped to the business fields or it is not taken.

**Two ways to close it**, and both keep the key out of the tree: a cropped
screenshot, digested into `stripeConsole.evidence`; or the operator running
`STRIPE_SECRET_KEY=sk_... npx tsx scripts/stripe-webhook-audit.mjs` himself, so
the key never enters a session transcript. `.env.local` sets no `STRIPE_*`
variable and will not.

### CLOSED 2026-09-22, BY THE FIRST OF THE TWO ROUTES

The operator took **two cropped captures** and put them in `docs/compliance/`.
They carry the business fields and nothing about the account representative,
which is exactly what the rule above asks for, so the artifact can live in the
repository where the 2026-09-21 one could not.

```
Public details / Customer-facing information
Legal business name      254 Engineering LLC
Public business name     254 Engineering

Settings / Business / Account details
Account name             254 Engineering LLC
Account ID               acct_1UFmIjA2kbTZN5C3
```

The account id in the second is the one `stripe-console.ts` already declared, so
the capture confirms the record rather than being compared against nothing.
`legalBusinessName` moved to the registrant and the check reads
`both say "254 Engineering LLC"`.

**AND CLOSING IT CREATED A DEFECT THAT WAS FIXED IN THE SAME COMMIT, WHICH IS
THE PART WORTH KEEPING.** `evidence` had been `null`, so nothing needed to check
it. The moment two digests were recorded, the record held a sha256 and a byte
count that **nothing hashed**, which is a declaration verified against itself.
That is the 2026-09-16 shape exactly, the one CLAUDE.md records about the PE
licence number: **a defect dormant while one home is empty, live the first time
somebody fills it in.**

`stripe-webhook-audit` now hashes every recorded capture against disk, mirroring
the engineer evidence check in `compliance-audit` rather than inventing a second
shape. `evidence` became a LIST so both captures are hashed, because the first
version recorded one and described the other in a comment, and **a digest in a
comment is a digest nothing hashes.**

**The note on the digest check was itself defective and the injection caught
it.** It printed the leading 16 characters of each digest, and the injection
changed the LAST character, so it printed two identical strings beside a FAIL
and read as a broken check rather than a caught one. It prints both digests
whole now. A truncated comparison can only report the difference it happens to
cover, which is the prefix defect recorded twice already in this file.

### STILL OWED BEFORE ANY CHARGE: THE ACCOUNT STATUS AND VERIFIED TABS

**Operator ruling, 2026-09-22: he will capture them cropped.** Not closed by the
captures above and deliberately not marked as such.

The Account details capture shows those two tabs **exist**, because they are
visible in its tab strip. **Neither was opened.** Seeing that a tab exists says
nothing whatever about what it contains, and `verificationNotice` says `STILL
NOT RECORDED` for that reason rather than saying none.

**Why it matters before a charge rather than as bookkeeping.** A requirement or
a restriction on either tab would not appear anywhere in this record, so the
firm would learn about it from a failed payout rather than from a file. The
absence of a notice on the Business details page is not the absence of a
requirement on the account, and only those two tabs answer the second question.

### Two: the engineer's roster entry has not been re-read since the reissuance

```
FAIL: and this firm appears on the engineer's own roster entry, which is the
      registration reflected from his side (254 Services LLC, Williams Scotsman Inc.)
```

`verifiedEngineers[0].employersOnRoster` holds what the operator read off the
TBPELS roster for Aman Dhakal **on 2026-09-16**: employers 254 Services LLC and
Williams Scotsman Inc. The firm's own record changed on 2026-09-21. **Nobody has
looked at the licensee's entry since.**

**`employersOnRoster` is an observation and must not be edited to match.** Its
own comment says so: "Recorded as the roster lists them, including the employer
that is not this firm, because an edited list is not what the roster says," and
"Nothing here can read the roster; this is what a person read, on a date, and
said." Editing it would assert a Board record nobody has checked, and would be
undetectable afterwards because the record would look read.

**Operator ruling: the check stays red, the array is not edited, and the check
is not loosened.**

**Why it matters rather than being bookkeeping.** TBPELS holds the FIRM and the
LICENSEE as two records and they can disagree. Three outcomes when somebody
looks, and they are different facts:

| The roster shows | What it means |
| --- | --- |
| 254 Engineering LLC | Both records moved together. Re-record with the date. |
| 254 Services LLC | The firm reissued and the licensee's entry still names the old employer. Worth knowing before anything is sealed. |
| Neither | A larger question about whether he is listed with this firm at all. |

## AN EATEN `\b` LEAVES A BARE `b`, AND NO READING CAN TELL IT FROM INTENT

Operator ruling, 2026-09-21. Recorded as a permanent limitation of the checks
added the same day, not as work somebody will finish.

**The backslash hazard has two shapes and only one leaves evidence.**

| Eaten escape | What lands on disk | Findable by |
| --- | --- | --- |
| `\b` | byte `0x08`, a backspace | **the control character check** in `project-accountability-audit` |
| `\s` `\d` `\w` | a bare `s`, `d`, `w` | a heuristic sweep, because the letter sits against a quantifier |
| **`\b` written as `\b` inside a pattern that is then re-typed** | **a bare `b`** | **nothing** |

The third row is the one this entry exists for. `b` is a legal thing to match:
`/bar/` is a perfectly ordinary pattern. There is no adjacency tell, because
`b` is followed by whatever the author meant to match next. **A bare `b` where
`\b` was intended is indistinguishable from a bare `b` that was intended**, by
any reading of the source, by any linter, and by both checks added today.

**So those patterns are verified only by the tests that exercise them.** Not by
reading, not by a scan, not by review. The question to ask of a boundary
assertion is never "does this look right", it is "what input does this pattern
have to match, and does something feed it that input and watch".

### Why this is not paranoia

Every instance so far was found by accident or by consequence, never by looking:

- `\b` in `compliance-audit`, found when the audit failed on correct copy.
- Twenty `\b` in `regulatory.mjs`, found when a gated set matched nothing and
  **passed by matching nothing**, which is the worst available outcome.
- Four `\b` in `backlog-audit`, found 2026-09-21 by the control character
  check. Its exclusions had never once fired; the verdict was unchanged, which
  is why nobody noticed for as long as no document used those phrases.
- `\s` in `bulk-order.ts`, found by the sweep, and it had been **refusing real
  Texas counties by name** the entire time.

**None of those was found by somebody reading the regex.** Three were found by
a check, one by a consequence, and the checks that found them cannot see the
`b` case at all.

### What follows practically

Where a `\b` carries weight, the check that proves it feeds the pattern a
string it must match and a string it must not. `backlog-audit` has that now, in
both directions, added the day its own boundaries were repaired. Every other
pattern in `scripts/lib/regulatory.mjs` already has it, because the operator
ruled on 2026-09-20 that a set which matches none of its own examples is dead
whatever its length says.

## SETTLED BY RERUN, 2026-09-21: `/coverage` LCP IS MACHINE VARIANCE, AND THE CEILING DID NOT MOVE

The board on `main` at `aac97ee` returned one FAIL, and it was the only FAIL in
the run:

```
FAIL: coverage hub: LCP 3447ms within 3400ms (/coverage, median of 3, spread 149ms)
```

**Operator ruling: rerun twice standalone against a real server, nothing beside
it, report all three figures, and do not touch the ceiling in either case.**
Both reruns came in under, on the same build:

| Run | LCP | Spread | Verdict |
| --- | --- | --- | --- |
| Board, in-suite | **3447ms** | 149ms | FAIL, 47ms over |
| Rerun 1, standalone | **3245ms** | 227ms | PASS |
| Rerun 2, standalone | **3243ms** | 4ms | PASS |

Build `6m-W5FhHKLj6Xw2MiUqTB`, confirmed by the preflight on both reruns, so all
three measured the same artifact. **So the board stands as 56 of 58 with its one
FAIL settled by rerun**, and the ceiling is unchanged at 3400ms.

**WHY THIS IS RECORDED RATHER THAN SHRUGGED OFF.** 47ms is 1.4 percent, and the
honest reading is that this route sits close enough to its ceiling that the
board's own load decides the verdict. The board runs 58 audits and several
browsers; a standalone run does not. That is a difference in the MEASUREMENT
CONDITIONS, not in the page, and it means this check will flip again.

The third verdict is what makes the history legible. One board earlier the same
route reported `COULD NOT TELL: median of 3, spread 462ms. The range 3222 to
3684ms straddles the ceiling and is wider than 340ms, so this run cannot say.`
It did not say, correctly. The next run's spread was 149ms, inside the stability
band, so the gate could say and said over. **The gate is working exactly as
designed and the number underneath it is marginal.**

**What is NOT concluded here**: that the page is fine. Nobody has asked what the
largest paint on `/coverage` actually is. The operator's ruling was explicit
that if either rerun had failed, the cause would be found and reported before
anything was fixed. Neither did, so that investigation is not owed today, and it
is owed the first time a rerun fails.

## FOR COUNSEL: TWO QUESTIONS ABOUT THE OFFER CLAUSE ON THE TERMS PAGE

Recorded 2026-09-21 on the operator's instruction. **Not now, and not a thing a
session decides.**

`src/app/(site)/terms/page.tsx` states, under Firm registration status:

> No page of this website should be read as an offer to perform engineering
> services.

**Question one: should "an offer" read "an offer capable of acceptance"?**
The everyday word is the one in the clause today. The term of art names the
thing actually being excluded, which is a communication a stranger could accept
and thereby bind the firm. The clause matters because the site publishes prices,
and a published price that is an offer capable of acceptance binds the firm to
perform at that price on somebody else's say-so. Its value goes UP when the gate
opens.

**Question two: is the point stated in two places, and should it be?** The
paragraph two above it already says an engagement begins only under a signed
written agreement identifying the scope and the engineer in responsible charge.
That is the same point in a different register. Two statements of one term are
two statements that can drift, which is this repository's most frequent defect
in its contractual form, and the answer may still be that a contract wants both.

**How the clause got here, because it explains why it is being asked.** It was
one half of a sentence whose other half had gone false, and this session removed
both, giving a reason that was exactly backwards: that published prices
contradict the disclaimer. Published prices are why it exists. The operator held
the change, ruled the split, and kept the clause word for word apart from its
dangling referent. `compliance-audit` passes it by construction rather than by
exemption: its matcher looks for the DENIAL, `does not offer or perform`, and
this sentence contains no denial.

## PLANNED, NEXT AFTER THE PROTOCOL LOAD: NO ACTION CHANGES A PROFILE'S LOGIN EMAIL

Operator ruling, 2026-09-21. Recorded as a planned feature, at the top of the
list once 254-RC-001 v1.1 is loaded into production and boarded. **Nothing is
built yet, and nothing is built without the operator's word.**

### What is true today, read from the source

`src/app/api/portal/people/route.ts` accepts five actions: `create`,
`force_reset`, `resend_invite`, `suspend`, `restore`. **There is no action that
changes the address a person signs in with.** Today that is a support request
with no path through the platform at all.

### Why it cannot simply be an update on a column

`issueSetPasswordToken` in `src/lib/ops-auth.ts` deletes outstanding unused
tokens **for that profile and that purpose** before minting a new one:

    .delete().eq("profile_id", profileId).eq("purpose", purpose).is("used_at", null)

**The tokens key on `profile_id`, never on the address.** So an invite or a
reset link already in flight to the OLD address stays valid for the profile
after the address changes, for the rest of its `SET_PASSWORD_TTL_HOURS` window,
which is 72. Whoever holds that old inbox can still set the password on the
account the change was made to move away from. The revocation has to be written
deliberately, because nothing about an email update would trigger it.

### The requirements, as ruled

1. Every outstanding token for that profile is revoked in the same transaction.
2. The new address is confirmed by a link sent to it before the change takes
   effect.
3. The old address is notified that the change happened.
4. Written to `eng_audit_events` with who, when, and both addresses.
5. The admin passes a fresh MFA check to perform it.
6. For any profile holding responsible charge or an engineer grant, the engineer
   confirms the change from his own session, or it does not happen. **An admin
   alone cannot repoint the engineer of record.**

The sixth is the one that decides the shape. A change that an administrator can
complete alone is a change that can move the account the firm's seals are
answerable to, which is the separation `LicensedAction` exists to hold.

## RESOLVED 2026-09-20: THE SIGNED PROTOCOL ROUTED WORK TO A LINE THE FIRM DOES NOT OFFER

Closed against the document's own words rather than deleted, and recorded here
because **it was never written down anywhere findable in the first place.**

**What it was.** 254-RC-001 v1.0, signed and in force, sent two situations to a
forensic line: Appendix C sent an open insurance claim "to forensic line under
its own engagement terms, or decline", and intake questions 8 and 9 described a
"potential forensic line instead" and a "likely decline or forensic line". On
2026-09-19 the operator ruled that the firm has eight service lines, not nine,
because the engineer of record refuses forensic engineering, and the line came
out of the catalogue and off the site the same day.

**So the signed protocol routed work to a service the firm had stopped
offering**, and a technician or coordinator following it would have had nowhere
to send the job.

**How v1.1 resolves it, quoted rather than paraphrased.** Section 2 moves
forensic out of the list of things covered elsewhere and states it plainly:
"The firm does not perform forensic or cause-of-loss investigation." Appendix C
becomes "Open insurance claim where the certification would function as claim
leverage -- decline and refer to an independent firm." Questions 8 and 9 become
"likely decline". The destination is a decline with a referral, which is a thing
the firm can actually do.

**THE PART WORTH KEEPING IS WHY IT WAS HARD TO CLOSE.** The operator asked for
this entry to be closed, and there was no entry: the disagreement had been
reported in conversation and named in a commit message, and neither is a place
anybody looks. `BACKLOG.md` says at the top that an item may keep its reasoning
anywhere but may not exist ONLY there, and this one existed only in a
transcript. A finding recorded in a report is a finding that closes when the
conversation ends.

## PHASE 14, AHEAD OF THE SURVEYS: THE DEVELOPMENT AGAINST REPLAY COMPARISON BECOMES A BOARD PREFLIGHT

Operator ruling, 2026-09-21. **Record only, do not build now.**

**Development was missing 0050, 0051, 0052 and 0053 for ONE DAY and every board
in that window was green.** They were applied to production on **2026-09-20**
and the ledger records that correctly. Nobody applied them to development, which
is the database every audit points at, until 2026-09-21.

**CORRECTED 2026-09-21. This entry first said EIGHT DAYS, and that figure was
invented.** Source, read rather than remembered: all four entries in
`supabase/applied.mjs` carry `production: "2026-09-20"`, and the provider's own
history agrees at timestamps `20260920141658`, `141741`, `141856` and `141943`.
The commit message of `e94c00c` carries the same wrong figure and is
deliberately not rewritten, because the board measured that hash. See
`docs/lessons.md`: a duration written into a file that outlives the session is
read from its source at the moment of writing, or it is not written.

**The duration was fiction and the finding is not.** Four migrations reached
production a day before development, and in that window every board ran green
against a database missing two tables the product reads from.

**Section 6b already says this is a defect and already says what catches it:**
"Every migration in `supabase/migrations/` applies to both, in order, and a
migration applied to one and not the other is a defect the fingerprint catches."
**The fingerprint does catch it. Nobody ran the fingerprint.** It is a by-hand
step, and the interval between somebody remembering is where this lived.

**WHY NO AUDIT NOTICED, WHICH IS THE PART WORTH KEEPING.** Both missing tables
are unreachable from every live audit, and each for a DELIBERATE and RECORDED
reason:

| Table | Why nothing live touches it |
| --- | --- |
| `eng_design_inquiries` | `forms-audit` drives the form and never completes a valid submission. It asserts empty-blocks and flags-block, so the POST never happens and the route is never reached. Recorded reason: inserting a brief would add probe rows to a screen that could not page, and "repeating a known mistake to gain a check is a bad trade". |
| `eng_repair_items` | Exercised only in `migration-audit`'s replayed database. Recorded reason: a live fixture that seals a file would put a sealed deliverable on a real database under a probe engineer's name. |

**Both decisions were right. Their side effect is that a missing table is
undetectable.** Every check that might have noticed was either passing over
validation that blocks before the write, or running against a replay that
builds the table itself. That is not a gap in the audits; it is the gap between
two good decisions, and only the fingerprint comparison spans it.

**THE SHAPE, for whoever builds it.** The board already refuses to run against a
stale artifact and already knows both fingerprints. Comparing development's
shape digest against the replay's before the first audit runs costs one query,
and it fails with the one sentence that matters: which migrations development
lacks. It belongs with the build guard rather than inside an audit, because an
audit that runs against the wrong schema has already wasted the run.

**Note for whoever reads the provider history:** development's
`schema_migrations` will show **0054 ahead of 0050 through 0053**, because 0054
was applied first while chasing this. It is a development artifact, the operator
has accepted it, and the schema is correct: shape
`56b351a693ec70cc86203fd0cbde481c`, 1,141 columns, 81 tables, RLS on all 81, 25
`eng_` functions, matching the replay exactly.

## PHASE 14: `mfa-audit` REPORTS AN UNREACHABLE DATABASE AS A CONTENT FINDING

**Survey 3's first live instance, and it is ranked first.** Operator ruling,
2026-09-21. Do not fix now: touching the audit means a receipt and another board.

On the board at `4f0eb66`, `mfa-audit` printed

    FAIL: the throwaway required role was cleaned up
      (mfa_probe_required_1790000129147 is still on development: TypeError: fetch failed)

The cleanup is `db.from("eng_roles").delete()`, a Supabase client call, so the
failed fetch was **reaching the development database** and not the local server.
`mfa-audit` is one of the four audits identified that same night as having no
preflight guard, and this is what that costs: a network fault becomes a sentence
about the state of the data.

**The sentence happened to be TRUE, which is the part worth sitting with.** The
role really was still there, because the delete that would have removed it is
the thing that failed. **A check cannot tell "I asked and the answer is no" from
"I could not ask", and here those two produce the same words.** The next time
the fetch fails after a successful delete, the same line will be false and will
read identically.

**Ranked first of survey 3** because its failure mode is a red that means two
things AND it leaves state behind, which the entry below is about.

## PHASE 14: `mfa-audit`'s TEARDOWN DELETES ONE KEY WHERE `destroyProbes` SWEEPS A DOMAIN

Operator ruling, 2026-09-21. Do not fix now, same reason.

`mfa-audit` removes `REQUIRED_ROLE`, the key minted by THIS run. It does not
sweep the probe domain. So a run whose teardown faults strands a role
**permanently**, and every later run passes its own cleanup check while the
stranded one sits there. Proven rather than argued: the audit was re-run
standalone, passed 57 checks, created and removed its own role, and **left the
earlier one untouched**.

**This lesson is already written down in `scripts/lib/portal-probe.mjs`, and
`mfa-audit` never received it:**

> "EVERYTHING ON THE PROBE DOMAIN, not only what this run made. The first
> version deleted the ids in `made` and then verified by sweeping the domain. So
> a run that crashed before teardown left its accounts behind, and every later
> run reported them as a failure it was not deleting: the cleanup and the
> verification were looking at different sets. Deleting exactly what the
> verification looks for is the only version where they agree."

`mfa-audit` has the same shape with the halves swapped: its cleanup and its
verification agree with each other perfectly, and both are scoped to one run, so
neither can see what an earlier run left.

**The general form, and it is the reason this is its own entry:** a lesson
recorded in the file where it was learned protects that file. Nothing carried it
to the other three places that create probe rows. That is the same failure as
the survey two entries above, one level up: **a fix recorded where it happened
is not a fix applied where it applies.**

## MANUAL REMOVAL UNDER OPERATOR WORD, 2026-09-21

`mfa_probe_required_1790000129147` was deleted from development by hand, that key
and nothing else, on the operator's explicit word.

**Why the run could not do it.** The teardown that would have removed it is the
call that failed, and `mfa-audit`'s sweep is scoped to its own run, so no later
run would ever have cleared it. The two entries above are why.

Confirmed immediately before: 0 grants, 0 profiles, 8 roles, 3 system. Read back
after: **7 roles, 3 system, 0 probe roles remaining.**

Recorded because a destructive action taken by hand is the class this repository
has already been bitten by: `docs/production-cutover-plan.md` once said a project
had been deleted and it was alive eleven days later. A deletion with no record is
a claim nothing supports.

## THE BOARD OF 2026-09-21, RECORDED TRUTHFULLY

**55 of 58. One FAIL, and it was TRUE rather than reclassified.**

The prediction was 56 of 58 with zero FAIL lines and was **falsified**. Every
prediction about the six commits under test held: `contrast-audit` passed after
its crash fix, `forms-audit` 121/121, `surface-audit` 25. The miss was
`mfa-audit`, which none of the six commits touches and which fails identically
at `5bd0121`.

Cause: one real network fault reaching the development database during teardown,
plus a run-scoped teardown that cannot heal itself. Two `COULD NOT TELL` as
ever, both `/portal/accounts`.

**`contrast-audit` did not meet the stall**, so the third verdict's emitted
output remains unproven. It measured `/portal/accounts` clean at both widths.

### CORRECTED AGAIN, SAME DAY, ONE BOARD LATER: FOUR AUDITS, AND THE UNDERCOUNT SPANS TWO

The correction below said three audits and a one-audit undercount. **The board
on `main` at `aac97ee` makes it four and two**, and it is corrected in place a
second time rather than accumulating entries.

```
mobile-overflow-audit   /portal/accounts @360 @390                45000ms
native-audit            /portal/accounts                          45000ms
mobile-audit            portal: accounts @320 @375 @390 @430      90000ms
contrast-audit          portal: accounts @390 @1280               90000ms
```

**FOUR AUDITS CANNOT REACH IT. TWO ABSORB THE MISS INTO A `PASS`.** `mobile-audit`
and `contrast-audit` both reported PASS at the roll-up while naming that screen
in their own output. The suite summary said:

> `2 of 58 audits could not measure: mobile-overflow-audit, native-audit`

**So the undercount is now two audits wide, and it widened without anybody
touching that code.** When it was one, it read as a quirk of the audit that had
just gained the third verdict. At two it is the shape of the mechanism: every
audit that adopts the third verdict removes itself from the roll-up's count
while keeping its own honest line, and nothing reconciles the two.

Nothing about this is a finding on the branch. Four audits, two timeout ceilings
(45s and 90s), one screen, and every branch will meet it identically.

### FRESH EVIDENCE, 2026-09-23: FOUR AUDITS, AND `contrast-audit` JOINS THE UNDERCOUNT FOR THE FIRST TIME

Operator ruling, 2026-09-23. Recorded here rather than as a new entry, for the
reason the 2026-09-22 block gives: it is the same mechanism, and a second entry
beside it would be a second account.

The board on `feat/overnight-2026-09-23` at `76057a9` returned **56 PASS, 1 FAIL,
2 COULD NOT TELL of 59**. The roll-up said:

```
2 of 59 audits could not measure: mobile-overflow-audit, native-audit
```

**Four audits failed to reach `/portal/accounts` on that run.** The two the
roll-up names, and both of these, each printing its own could-not-tell lines
inside a `PASS` verdict:

```
  portal: accounts   @320: COULD NOT TELL  (error: page.goto: Timeout 90000ms exceeded.)
  portal: accounts   @375: COULD NOT TELL  (error: page.goto: Timeout 90000ms exceeded.)
  portal: accounts   @390: COULD NOT TELL  (error: page.goto: Timeout 90000ms exceeded.)
  portal: accounts   @430: COULD NOT TELL  (error: page.goto: Timeout 90000ms exceeded.)
COULD NOT TELL: 4 combination(s) never loaded, so nothing was measured on them:
```

```
  portal: accounts @390: COULD NOT TELL, error: page.goto: Timeout 90000ms exceeded.
  portal: accounts @1280: COULD NOT TELL, error: page.goto: Timeout 90000ms exceeded.
COULD NOT TELL: 2 combination(s) never loaded, so no contrast was measured on them:
```

**THE SECOND BLOCK IS `contrast-audit`, AND THAT IS THE NEW FACT.** The
2026-09-22 block records that it had reached that screen cleanly on six
consecutive boards, and calls the asymmetry unexplained. **The asymmetry is
over.** It timed out at both widths on this run, which removes the only reason
anybody had to treat it as different from its three neighbours, and it removes
it in the direction that makes the stall look broader rather than narrower.

**So the undercount is now four audits wide against a roll-up that says two**,
and it widened again without anybody changing anything. The 2026-09-22 block
already made the point that this is the access review defect: a figure can be
arithmetically correct and still be a false statement about the thing it
describes. What this run adds is that **the size of the gap is not stable**, so
any fix that hardcodes which audits roll up their third verdict will be wrong
again within a week. The roll-up has to read what each audit actually reported.

**How it was found.** Not from the roll-up, and not from a check. By reading the
board's own log for the reasons behind the two named could-not-tells, and seeing
the same timeouts in two audits that had reported green. That is the artefact
rule doing the work the harness cannot.

**Phase 14 ranking unchanged**, restated so it is not re-derived: the stall goes
ahead of the surveys, the roll-up undercount goes first in survey 3.

### THE PROFILE ARRIVED, 2026-09-24. IT IS NOT A STALL, IT IS TWO DEFECTS, AND THE SECOND ONE RENDERS WRONG FIGURES ON A BILLING SCREEN

The 2026-09-17 ruling said this screen comes back for a decision **with a
measurement**, and that a plausible cause nobody has profiled is a guess. Here
is the measurement. It came out of the exploratory sweep, item 6, which caught
the stall live because it was already running when one arrived.

**`accountRows()` in `src/lib/ops-accounts-admin.ts`, measured three times
against development: 119097ms, 120046ms, 121079ms, 529 account rows each time.**

**IT IS NOT INTERMITTENT. It is two minutes, every time.** Every earlier
reading of "it measured fine on that run" needs re-reading in that light: the
browser audits could only ever report a navigation timeout, which the 2026-09-17
ruling correctly classes as could-not-measure and which therefore blocks
nothing, so the screen has been unusable and unmeasured for a week.

**WHAT ISOLATED IT WAS THE ROLE, NOT THE CLOCK.** The sweep drives seven roles.
`/portal/accounts` does `if (!can(actor, "accounts.manage")) redirect("/portal")`
before it reads anything, so six of the seven never reach `accountRows()` and
all six rendered instantly. The one role that runs it timed out at both widths.
The difference between the fast case and the slow case is not the machine and
not the moment: it is whether that function executes.

#### Defect one, the two minutes

`const balance = await accountBalance(id);` sits INSIDE the loop over accounts,
so it is 529 sequential round trips at roughly 220ms. That is the whole of the
120 seconds and it has nothing to do with the four reads above it.

#### Defect two, and it is the serious one

The four reads that follow the roster filter on `.in(ids)` with all 529 account
ids. Measured, same client, same table, ids sliced:

```
in( 50):    122ms  filter  1849 chars  ok
in(100):    120ms  filter  3699 chars  ok
in(150):    124ms  filter  5549 chars  ok
in(200):    134ms  filter  7399 chars  ok
in(250):    146ms  filter  9249 chars  ok
in(300):    145ms  filter 11099 chars  ok
in(400):   8116ms  filter 14799 chars  ERROR TypeError: fetch failed
in(529):   8454ms  filter 19572 chars  ERROR TypeError: fetch failed
```

**A CLIFF, NOT A GRADIENT**, somewhere between 11k and 15k characters of filter,
which is a request too large for the transport rather than a query that is slow.
The same tables read with no `in()` answer in 107ms and 223ms.

**AND THE FAILURE IS CONVERTED INTO ZEROS.** Each read is `readEvery` and each
carries a comment saying why: "a partial count is a wrong one", "an open
statement missed here is a bill the screen says does not exist". Those guards
are on TRUNCATION. On FAILURE the code does `clientRead.ok ? rows : null` and
then `(clients ?? [])`, so a failed read becomes an empty list. Read back from
the function itself, not inferred:

```
117979ms, 529 rows
clientName "Unknown organization": 529 of 529
orders 0:                          529 of 529
users 0:                           529 of 529
openStatement null:                529 of 529
```

beside a first row carrying `issuedUnpaidCents: 127500` and `canOrder: true`,
because `accountBalance` is the one read that still works.

So the screen a person waits two minutes for shows **every customer named
"Unknown organization", every one with no orders, no seats and no open
statement, beside a real outstanding balance of $1,275.00.** The comment above
the statements read names this exact outcome as the thing the read was written
to prevent.

**THE TRIGGER IS THE ACCOUNT COUNT.** Development holds 529. Below roughly 350
accounts every figure on this screen is right; above it every figure is wrong,
silently, with no warning and no error on the page.

**ANSWERED THE SAME DAY: IT WAS NEVER LIVE ON PRODUCTION.** Operator read,
2026-09-24, read only from outside the session: production's
`eng_customer_accounts` holds **zero rows**. Confirmed against the code rather
than taken on the name: that is the table `accountRows` reads first, at
`ops-accounts-admin.ts:90`, and all four `.in()` filters are built from
`accounts.map(a => a.id)`. With no rows the function returns at
`if (!accounts.length)` before a single oversized request is issued. The cliff
was not under its threshold on production; it was **unreachable**.

**Which is exactly why it was fixed rather than deferred.** A defect that is
dormant because a table is empty is the shape this repository has been bitten by
twice in one week: the PE licence number, harmless while the register held
nothing, and `sealingIsAvailable()`, correct until the first protocol was
approved. The first real customer account is what makes this live, and the firm
is working to have one.

**FIXED 2026-09-24** on `fix/the-accounts-cliff`. Chunked at
`IN_FILTER_CHUNK = 150`, `accountBalance` taken out of the loop into a bulk read
sharing one `balanceFrom`, and a failed read returns an absence the screen
renders as reasons. Profiled before and after: 117979 to 121079ms with 529 of
529 unnamed, against 1930 to 2866ms with none unnamed. The aggregate is recorded
in the source as the larger option with what it would cost.

**Recommended, in order.** Take `accountBalance` out of the loop. Chunk the four
`.in()` reads, or replace the counts with an aggregate the database computes.
And make a failed read an ABSENCE rather than a zero, which is the rule this
repository already applies to every figure on every report and which this
function predates.

### FRESH EVIDENCE, 2026-09-22: THE UNDERCOUNT CAUGHT ON A GREEN BOARD RATHER THAN FROM THE RECORD

Operator ruling, 2026-09-22. Recorded here rather than as a new entry, because
it is the same mechanism and a second entry beside it would be a second account.

The board on `main` at `81d214e` returned **55 of 58, one FAIL**, and the FAIL
was the Stripe legal name. It is as close to a clean board as this tree gets,
and the undercount was in it.

**`mobile-audit` reported `PASS` at the roll-up** while printing, in its own
output, at log lines 6964 to 6971 of that run:

```
COULD NOT TELL: 4 combination(s) never loaded, so nothing was measured on them:
  - portal: accounts @320: error: page.goto: Timeout 90000ms exceeded.
  - portal: accounts @375: error: page.goto: Timeout 90000ms exceeded.
  - portal: accounts @390: error: page.goto: Timeout 90000ms exceeded.
  - portal: accounts @430: error: page.goto: Timeout 90000ms exceeded.

GREEN ON WHAT LOADED, and 4 combination(s) were not measured either way.
```

And the suite summary, seven lines from the end of the same log:

```
2 of 58 audits could not measure: mobile-overflow-audit, native-audit
```

**THREE AUDITS COULD NOT REACH THAT SCREEN AND THE ROLL-UP SAID TWO.**
`mobile-audit`'s own line is impeccable and says exactly what it did not
measure, which is the third verdict working. The roll-up is where the honesty
is lost.

**`contrast-audit` reached it cleanly at both widths on this board**, which is
now the sixth consecutive board on which it has, and the asymmetry recorded
below stands unexplained rather than acquiring a story.

**Why this instance is worth more than the two already recorded.** Both earlier
ones were found on boards that were red for other reasons, where somebody was
already reading output closely. This one was found on a board whose roll-up a
reader would have accepted at a glance, and the figure a reader takes from
`2 of 58` is that two audits were blind. Three were. That is the access review
defect exactly: **a figure can be arithmetically correct and still be a false
statement about the thing it describes.**

**Phase 14 ranking unchanged**, restated so it is not re-derived: the stall goes
ahead of the surveys, the roll-up undercount goes first in survey 3.

**AND THE NEW ITEMS OF 2026-09-22 ARE RANKED, WITH THE TEARDOWN FIRST.**
Operator ruling. These are ranked against each other, not slotted into the list
above.

| Rank | Item | Why here |
| --- | --- | --- |
| **1** | **`roles-audit`'s teardown**, its own section below | It is the function that actually stranded the two accounts, and its green SAYS they were removed. A check that asserts the cleanup happened, while sign-in-capable accounts remain, is worse than no check: it is the only thing anybody consults. It runs on every board. |
| 2 | The commit guard cannot tell an applied migration from a pending one | Costs the operator a keystroke on every migration merge. Safe direction, no data at risk. |
| 3 | The five wattsmith accounts and the parked cutover | Nothing here can fix it, and the cutover ruling is the operator's. Recorded because the cost is now demonstrated rather than argued. |
| 4 | `mfa-audit`'s remaining red for an absent `OPS_SESSION_SECRET` | Same class as the fourteen fixed on 2026-09-22 and outside that day's ruling. One check, and its note already names the cause. |

**Rank 1 is not a close call.** The other three are inconveniences, a
recommendation, and one check's wording. This one is a cleanup that reports
success it did not achieve, on the database every audit on the board points at,
and it is the only item of the four that has already caused the thing it is
supposed to prevent.

### CORRECTED 2026-09-21 ON THE NEXT BOARD: IT MET THE STALL, AND THE THIRD VERDICT WORKED

The sentence above is no longer true and is corrected here rather than answered
by a second entry beside it, on the operator's ruling.

The board on `feat/protocol-load` returned **56 of 58, zero FAIL lines**, and
`contrast-audit` could not reach that screen either:

```
mobile-overflow-audit   portal: accounts @320 @375 @390 @430   Timeout 90000ms exceeded
native-audit            /portal/accounts                        Timeout 45000ms exceeded
contrast-audit          portal: accounts @390 @1280             Timeout 90000ms exceeded
```

**THREE AUDITS COULD NOT REACH IT AND THE BOARD COUNTED TWO.** `contrast-audit`
reported `PASS` at the roll-up, because the third verdict absorbed the miss:
"GREEN ON WHAT LOADED. No WCAG A/AA violations across the templates that
rendered, and 2 combination(s) were not measured either way." Its own output
says so loudly, exactly as the ruling requires. The SUITE SUMMARY then printed:

> `2 of 58 audits could not measure: mobile-overflow-audit, native-audit`

That figure is arithmetically correct and is a false statement about the thing
it describes. It is the access review defect in a different column: a reader
takes "2" to mean two audits were blind, and three were.

**AND THE STALL IS GETTING WORSE, MEASURED RATHER THAN IMPRESSION.** The
recorded figure was a 45 second navigation timeout and roughly fifty seconds of
application time. This run shows it exceeding **90,000ms** in two separate
audits at four widths. That is a worsening on a screen people use, on a database
shared with unrelated applications.

**RANKED BY THE OPERATOR, 2026-09-21.** The `/portal/accounts` stall goes
**ahead of the Phase 14 surveys**, because it is getting worse on a screen
people use. The roll-up undercount goes **first in survey 3**, because it hides
could-not-measure results inside green audits, which is the one failure mode the
third verdict was introduced to avoid rather than create. Neither is chased now.

**THE LAST FULLY GREEN BOARD REMAINS `5bd0121`**, and the next standalone sweep
still measures from there. This board is not green and is not recorded as green.

**One correction made before it reached a report:** a second `connect ETIMEDOUT`
in the log was counted as a network fault and is not one. It is `order-audit`'s
deliberate fixture, asserting that an unreachable provider changes nothing.
There was one real fault in the run, not two.

## PHASE 14: NOTHING ASKS WHETHER EVERY PORTAL SCREEN IS REACHABLE FROM THE NAVIGATION

Operator ruling, 2026-09-21. **Record only, do not build now.**

`/portal/windstorm-inquiries` shipped built, secured, declared in the surface
inventory, and **absent from `src/components/portal/nav.ts`.** No operator could
reach it. The board named the four declarations it was missing from and could
not name this one.

**THE PERIMETER AND THE RULINGS ARE SWEPT AGAINST DISK. THE NAVIGATION IS NOT.**
`security-audit` walks `src/app/portal` and fails on a page or an API route that
is not in its list. `roles-audit` does the same for the engineer ruling. Nothing
does it for the nav.

**Three audits import `NAV`, and every one asks the OUTWARD question:**

| Audit | What it asks |
| --- | --- |
| `compliance-audit` | is `/portal/launch` reachable from the nav. One hard-coded route, not a sweep. |
| `reporting-audit` | is everybody who may read a report offered its nav link. Nav outward to roles. |
| `overnight-roles.mjs` | which NAV destinations is each role offered, and which not. Nav outward again. |

All three start FROM the nav and ask who can see it. **None starts from disk and
asks what the nav is missing.** A screen that exists and is linked from nowhere
is invisible to all three, because it contributes no NAV entry to walk.

**THE SHAPE, for whoever builds it.** `surface-audit` already walks the portal
directories to derive screens, and `NAV` is a plain exported array. The check is
a set difference with an exemption list for screens that are deliberately
unlinked, each naming why, asserted so the exemptions cannot quietly grow. That
is the same mechanism `surface-audit` uses for API trees.

**One thing to decide first:** some screens are legitimately reached only from
another screen rather than from the nav, and a check that demands a nav entry
for every one of them would be refused into uselessness. The exemption list is
the whole design, not a detail of it.

## PHASE 14: THE DESIGN BRIEF HAS NO PROOF THAT A VALID SUBMISSION SAVES

Operator ruling, 2026-09-21. **Record only. The operator is testing the live form
by hand today.**

`forms-audit` drives `/design-inquiry` in a real browser and **never completes a
valid submission.** It asserts that an empty form blocks, that the three flags
block when untouched, and that the refusal names the missed question. Every
assertion is about validation stopping the POST, so the route is never reached
and **nothing has ever proved that a design brief reaches the table.**

That was a deliberate trade, recorded in the file: inserting a brief would put
probe rows where a person would see them, and "repeating a known mistake to gain
a check is a bad trade". The known mistake was `/portal/clients` filling with
probe rows.

**It is also how `eng_design_inquiries` being absent from development went
unnoticed**, since the only check that would have touched it stops before the
write.

**WHAT CLOSING IT TAKES, and the third part is the one that matters.** The
windstorm check now has the shape:

1. Submit a complete brief and assert it reaches the route.
2. **Read it back out of the table by this run's marker** and compare the
   answers, because a route can answer 200 and write nothing, which is
   `customer_link.issued` and is the defect the whole form was built around.
3. **Sweep by the MARKER, not by the id just written.** This is the difference
   between safe and another `/portal/clients`: a run that dies before teardown
   is then cleaned up by the next run rather than leaving a brief sitting on the
   operator's queue forever. It is the `portal-probe.mjs` lesson, and
   `mfa-audit` is the counter-example that stranded a role for a day.

The design brief can take the same three steps unchanged.

## PHASE 14: A COLUMN COMMENT DESCRIBES THE TEST AND NOT THE RECENCY

Recorded 2026-09-21. **Correct it in the next migration that touches the table.
No re-apply.**

`eng_windstorm_inquiries.most_recent_work_year` carries the comment "The test.
Work on or after January 1, 1988 is in scope whatever year the building went
up." That is true and it describes the RULE rather than what the column holds,
which is the MOST RECENT piece of work.

The meaning is carried in four other places, all verified: the column name
itself, the form label "Year of the most recent work", its hint "whichever was
last", and the reasoning in `src/lib/forms.ts`. So nothing is ambiguous today.

**It is not corrected now because 0054 is applied to development and editing the
file would put the two out of step immediately before a production apply.** A
comment is not worth that, and the operator ruled it waits.

## THE HANDOFF OF 2026-09-22 IS THE POSITION; THIS FILE IS THE INDEX

`docs/HANDOFF-2026-09-22.md` is where the firm, the gate, the ranked blockers,
the work in flight and the rulings owed stand as of 2026-09-22T19:18:03Z. It was
written as the final act of the session on the operator's previous Claude
account, for a session that has **no conversation history at all**.

**This is the pointer, not a second copy.** Where the two disagree, the source
each cites wins, and both are stale the moment something moves: the handoff's
own section 11 opens with the five commands that re-establish state from git,
the ledger and the provider rather than from either document.

**Open work it carries** that is not already a section here: the five rulings
owed in its section 8, and the four things it names as unverifiable, chief among
them the Stripe legal business name and the engineer's TBPELS roster entry.

## FIVE WATTSMITH AUDIT ACCOUNTS ON PRODUCTION, AND THEY ARE NOT THIS FIRM'S TO DELETE

Observed on production `fsaryeciduszuahgjbly` on 2026-09-22, during the sweep
the operator ordered after two stranded probes were found on development.
**Recorded, not touched.** Operator ruling, 2026-09-22.

| Observed | 2026-09-22 |
| --- | --- |
| Accounts | 5: `support+os-audit-tech`, `-office`, `-master`, `-owner`, `-hq`, all `@wattsmithelectric.com` |
| Created | 2026-08-05, within three minutes of each other |
| `eng_profiles` rows | **none**, for any of the five |
| Made by | the wattsmith application's own audit, not by anything in this repository |

**This session did not delete them and must not.** They belong to another
application on a shared project, and nothing here owns that repository or knows
what its audits still expect to find. The standing teardown permission covers
rows a run created, on development. This is neither.

**WHY IT IS RECORDED HERE, WHICH IS THE POINT RATHER THAN THE FIVE ROWS.** They
carry no `eng_profiles` row, so every check this firm owns is correct to ignore
them, and every one of those checks would go on being correct while they sat
there. **A stranded probe in one application's audit is a shared database
problem for every application on that project**: the accounts are real,
sign-in capable, and live in the same `auth.users` this firm's portal
authenticates against.

This firm found the identical defect in its own sweep on the same day, in its
own audit, and neither side could see the other's. `destroyProbes` was fixed
here because ours were ours. Nothing in this repository can fix, or even
notice, the next five.

**AND IT IS A LIVE COST OF THE PARKED CUTOVER.** The deferral is in
`docs/production-cutover-plan.md` and the reasoning for sharing is CLAUDE.md
section 6b, which is why every table this firm owns is `eng_` prefixed. **The
prefix separates TABLES. It does not separate `auth.users`**, which is the one
namespace this firm cannot prefix its way out of and the one that decides who
can sign in. A project of this firm's own is what ends that, and this is a
demonstrated cost rather than an argument about tidiness.

**Owed.** Nothing to the five accounts. Telling whoever owns wattsmith that its
audit strands probes is the OPERATOR'S to send, ruled 2026-09-22, and is not a
session's to do. The cutover ruling when it is taken up again.

## ROLES-AUDIT TEARDOWN CARRIES THE DEFECT destroyProbes JUST HAD FIXED

Found 2026-09-22 by reading, immediately after fixing `destroyProbes`, and
**not fixed**. This is the instance-versus-class question answered out loud: the
instance was fixed and the class was not, and this entry exists so nobody
believes otherwise.

`scripts/roles-audit.mjs` carries its own `PROBE_DOMAIN`, `roles-audit.invalid`,
and its own teardown. It has all three layers of the defect
`scripts/lib/portal-probe.mjs` was repaired for:

| | `destroyProbes`, fixed | `roles-audit` teardown, not fixed |
| --- | --- | --- |
| Subject | profiles AND auth users on the domain | only the ids THIS run made, so a crashed run strands rows |
| `deleteUser` failure | surfaced and reported | `.catch(() => {})`, swallowed |
| Verification | counts BOTH | counts `eng_profiles` only |

**It is the function that actually stranded the two accounts** deleted on the
operator's ruling of 2026-09-22: `probe-field_tech-1788582223356` from
2026-09-05 and `probe-cap_492250-1789391492250` from 2026-09-14, profiles swept,
auth users alive seventeen and eight days later.

Its check is named "probe accounts were removed" and reads green while
sign-in-capable accounts remain, because the verification looks at the table the
deletion already cleared. **A sweep verified in one place is a sweep of one
place.**

The fix is the one already written next door: derive from both, page
`listUsers` to exhaustion, stop swallowing the delete error, verify both. It is
not done here because `roles-audit` creates accounts across many roles and its
teardown interleaves with role deletion, which is a larger change than the
ruling of the day covered.

## PHASE 14: THE COMMIT GUARD CANNOT TELL AN APPLIED MIGRATION FROM A PENDING ONE

Operator ruling, 2026-09-22. **Recorded, not built.**

`migrationOnMainVerdict` in `scripts/hooks/commit-guard.mjs` refuses any commit
on `main` that stages a file matching `supabase/migrations/NNNN_*.sql`. It reads
the branch and the staged file list, and nothing else.

**That is exactly the state a CORRECT merge sequence passes through.** The rule's
own words are "either it goes to production in the merge sequence or it stays on
its branch". On 2026-09-22 migration 0057 went to production first, was read back
before and after, had its ledger entry moved to `production: "2026-09-22"` on the
branch, and the merge commit was then refused. Nothing was wrong; the guard
cannot see the difference, because "applied" is a fact in
`supabase/applied.mjs` rather than a fact about the file being staged.

**What it costs today.** A merge carrying a migration needs the operator to type
the commit, because the hook intercepts the session's tool calls and not their
terminal. That is a small cost and the safe direction, which is why it waits.

**The class fix, and it is not an exemption.** Read the ledger entry for each
staged migration and refuse only the ones declared `production: null`. A
migration the ledger says production already has is the sanctioned merge, and a
pending one is still refused. That keeps the guard's subject sharp rather than
adding a carve-out for merge commits, which would let any pending migration
through inside a merge, which is the incident the rule was written for.

**Do not weaken it to unblock a session.** It refused correctly by its own terms,
and a guard relaxed in a hurry is how the 2026-09-18 incident happened.

## PHASE 14, FIRST ITEM: A COMMIT TOUCHING AN AUDIT CARRIES A STANDALONE RUN RECEIPT

Operator ruling, 2026-09-21. **Recorded, not built.** It is the first Phase 14
item because the rule it mechanises has now failed as prose three times.

**What it costs when it fails.** Two boards died in one night to the same cause,
and a third would have cost the morning:

| Audit | The defect | What it took down |
| --- | --- | --- |
| `forms-audit` | referenced `PROBE_EMAIL`, a constant that does not exist in that file | four forms, including three that were fine |
| `contrast-audit` | `let navigated` declared inside the `try`, read in the `catch` | every template at both widths |

Neither was a wrong assertion. Both were crashes, and **a crash deletes the
whole subject and reports as one red audit among fifty-eight**, which looks like
one finding and is fifty-eight fewer answers.

**WHY PROSE HAS NOT BEEN ENOUGH.** The rule was written into CLAUDE.md after the
first crash. The second was already committed at that point and was recorded, in
this file, as "committed and unproven". The gap was named, the rule was written,
and the gap was not closed, because closing it meant a build and a server while
a board was already running. **Knowing the rule, having just written it, and
being able to quote it were all compatible with the second crash.** That is the
pattern this repository has now recorded three times, and the answer each
previous time was a hook.

**THE SHAPE, for whoever builds it.** A commit whose staged files include
anything under `scripts/` matching an audit or proof is refused unless a receipt
exists for each: the audit having exited zero against the file's CURRENT digest,
recorded where the hook can read it. The digest matters more than a timestamp,
because the failure mode is editing after running, not forgetting to run.

**The hard part is the ones that need a server**, which is most of the ones that
crash. `forms-audit` and `contrast-audit` both refuse to run without one, and
their preflights print the two commands that stand one up. A receipt scheme that
cannot be satisfied for those audits would be a hook everybody learns to bypass,
which is worse than prose. Whoever builds this decides that first.

## OWED: `contrast-audit`'s THIRD VERDICT IS COMMITTED AND UNPROVEN

Recorded 2026-09-20, stated rather than glossed, on the operator's instruction.

`0946bf7` gave `mobile-audit` and `contrast-audit` the `COULD NOT TELL` verdict
the rest of the board already uses, so a screen that never loaded stops being
reported as a content finding about a page nobody saw.

**`mobile-audit`'s half is injection-verified in both directions.** Every
navigation timed out and it said COULD NOT TELL, exited zero and claimed no
layout defect; a real tap target finding still reddened it and named the
control. The second direction is the one that mattered, because an audit that
called everything could-not-tell would have passed the first perfectly.

**`contrast-audit`'s half is neither injection-verified nor live-exercised.**
Its injection was still running when the tree was needed for other work, its
fixture was reverted surgically rather than by checkout because uncommitted
changes lived in the same file, and the board that followed measured
`/portal/accounts` successfully in that audit, so the new path never ran.

**A NEW FACT ABOUT THE STALL, 2026-09-21, AND IT IS THE FIRST IN DAYS.**

**Four audits visit `/portal/accounts`. Only three have ever failed to reach
it.** `mobile-overflow-audit` and `native-audit` have met the stall on every
board this week. `mobile-audit` met it on the board at `6fcec1c` and reported
`COULD NOT TELL` correctly, which is the third verdict proven live rather than
by injection. **`contrast-audit` has never once failed to reach that screen
since the verdict went in**, across five boards, and measures it clean at both
widths every time.

**So the stall is not uniform across visitors.** Six observations produced no
explanation; this is the first fact that narrows it. Whatever it is, something
about how `contrast-audit` reaches that screen differs from the other three, and
that difference is a lead rather than a curiosity.

**It is not chased here and no story is attached to it**, on the standing rule
that the operator would rather it stay unexplained than acquire a plausible
account. What is recorded is the asymmetry and the count, so the next session
starts from a narrower question than "why does it sometimes stall".

**It is exercised the next time the stall fires, not by manufacturing one.**
Operator ruling. The stall is intermittent and unexplained after six
observations, and a synthetic timeout proves the code path while telling us
nothing about the thing that actually happens. The next board where
`contrast-audit` reports `/portal/accounts` as could-not-tell rather than failing
is the proof, and if it fails instead, that is the finding.

**UPDATED 2026-09-21, AND THE STATE IS NOW THREE THINGS RATHER THAN ONE.**
Operator ruling: record it as parsed, reached, and unproven in what it emits.
It belongs to Phase 14 survey 3, the survey of audits that report an unreachable
server as a failure.

| | |
| --- | --- |
| **Parsed** | Yes. `contrast-audit` was run standalone against a live server after the fix: 160 combinations, exit 0. |
| **Reached** | Yes, and that is how the defect surfaced. The board entered the catch on a real navigation failure and threw `navigated is not defined`, because the flag was block scoped inside the try. Fixed in `21a99d8`. |
| **Unproven** | What it EMITS. That it no longer crashes is not evidence that it reports COULD NOT TELL rather than counting a page error, and those are different outcomes for the board. |

**Two routes to proving it are closed by ruling or by construction.** A
manufactured stall is refused by the operator, because it would prove the code
path while saying nothing about the thing that actually happens. A dead
`BASE_URL` cannot do it either: with `BASE_URL` set the preflight refuses
outright when the host is not answering, so the audit never runs and the catch
is never entered.

**So it waits for the real stall**, which has fired on six of the last several
boards in `mobile-overflow-audit` and `native-audit`. The next board that hits
it in `contrast-audit` settles it either way.

## SURVEY OWED: FINDINGS RECORDED WHERE NOBODY LOOKS

Operator ruling, 2026-09-20. Report only. **Phase 14 opens with this and the
prefix survey below.**

**Three instances in one night, and none of them was hidden. Each was written
down carefully, in a place that is not `BACKLOG.md`.**

| Where it was | What it was |
| --- | --- |
| A conversation transcript | The signed protocol routed open-claim work to a forensic line the firm had stopped offering. Reported, acted on, never filed. When the operator asked for the entry to be closed, there was no entry. |
| A constant in `engineer-pay.ts` | `WPI8_ONGOING_TIER = 3`, the engineer's ruling that ongoing construction is tier 3. Correct, committed, and **read by nothing** for two days. |
| A comment in `forms-audit.mjs` | "seven probe rows a run, 306 of them now, on a screen that cannot page. Repeating a known mistake to gain a check is a bad trade." A known defect, described precisely, explaining why a check was not added. It reached 349 rows before anything acted on it. |

**THE THIRD IS THE SHARPEST BECAUSE IT IS THE MOST CONSCIENTIOUS.** Somebody
declined to add a check, and wrote down why, at the exact spot where the next
reader of that file would see it. That is good practice for the file. It is not
a place anybody reads when asking "what is broken", and the defect grew for a
fortnight while its description sat in the source.

**THE RULE THIS FILE ALREADY MAKES, APPLIED TO FINDINGS RATHER THAN DOCUMENTS.**
The header says an item may keep its reasoning wherever that reasoning belongs,
and may not exist ONLY there. `backlog-audit` enforces it for documents under
`docs/`. Nothing enforces it for a finding recorded in a comment, a commit
message, a constant, or a report.

**WHAT THE SURVEY ASKS.** Where are the findings that never reached here. Places
to start, none checked: comments in `scripts/` explaining why a check was not
added or was narrowed; `as of` and `today` and `for now` in source comments;
declared constants nothing imports; and the commit messages of anything
described as "recorded" or "noted" that has no entry in this file.

**A finding recorded in a report closes when the conversation ends.** That is
the sentence to carry.

## SURVEY OWED: WHICH COMPARISONS MATCH A PREFIX WHERE THEY SHOULD MATCH THE WHOLE

Operator ruling, 2026-09-20. Report only. Not tonight.

**Two checks in two days passed over content they were not comparing, and both
were in the protocol registry, which covers the document the firm's work rests
on.**

| When | The check | What it actually compared |
| --- | --- | --- |
| 2026-09-18 | `RC001_ENFORCED` | that a rule had a key and a place, never that it was what the document says |
| 2026-09-20 | the checklist labels | the first 24 characters of each line, so every tail was unread |

The second is the instructive one because it had a REASON. Matching on a leading
fragment was deliberate: the declaration strips the document's own "[PHOTO]"
marker and the punctuation varies, so a whole-line match would have failed on
formatting. The fragment solved that and silently changed the question from
"is this what the document says" to "is something like this present". v1.1
changed a checklist item after its twenty-fourth character and the audit read
the new document against the old transcription and passed 44 of 44.

**THE QUESTION FOR THE SURVEY.** Every comparison in this repository that
matches on a prefix, a key, a length, a count, or a shape, where the thing that
matters is the whole content. For each: what would have to differ for it to
still pass, and is that difference one anybody would care about.

Places to start, none checked: the surface inventory's route matching, the
schema ledger's per-migration declarations, the email template list parsed from
`compose()` calls, `roles-audit`'s grant comparison, the demo detector's probe
address matching, and every `.slice(0, n)` or `startsWith` in `scripts/`.

**The tell is a normalisation with a good reason behind it.** Nobody writes a
prefix match by accident; they write it because a whole match failed on
something irrelevant, and the fix for the irrelevant thing quietly narrows the
subject. The right repair is to normalise the artifact and keep comparing the
whole, which is what the checklist check does now.

## SURVEY OWED: WHICH CHECKS EXPIRE WHEN THE FIRM SUCCEEDS

Operator ruling, 2026-09-20, from the trade floor pass. Report only, no fix
implied until the survey says what is there.

**What produced it.** `trade-pricing-audit` proved that a pending floor refuses
a trade price at any value, and it found its subject by patching a real pending
entry. The operator ruled the last two floors that day, so every floor is now
set and **there is no pending entry anywhere**. Three checks would have gone on
printing green over a subject that had ceased to exist, and a fourth, "every
pending entry says what it is waiting for", became `every` over an empty list,
which is true for ever without reading a sentence. Both were fixed in that pass:
the subject is built rather than found, and the second check asks its question
of every entry so its subject cannot empty.

**The general shape, which is why this is a survey and not one fix.** A check
whose subject is a TRANSITIONAL state expires at the moment of success. It is
the inverse of "build the subject": that rule is about a subject that does not
exist yet, this is about one the firm is working to stop having. Nothing about
the green says so, and the expiry arrives as a reward rather than as a fault.
The reasoning is in CLAUDE.md section 6, above the build-the-subject entry.

**What to look at, and none of these has been checked yet.**

| Candidate | Expires when |
| --- | --- |
| The `prelaunch` half of every gated check | the compliance gate opens |
| `awaiting_engineer` on the protocol status column | the engineer of record approves a protocol |
| The pending entries in `supabase/applied.mjs` | production catches up with main |
| `operatingNameOnBoardRecord` reading false | TBPELS reissues in the operating name |
| `COULD NOT TELL` on the Stripe live half | `STRIPE_SECRET_KEY` reaches a board run |

**The question to ask of each:** if the firm succeeds completely at what it is
currently trying to do, does this check still have anything to look at, and if
not, what should it assert instead. An answer of "nothing, and it should be
deleted" is a legitimate outcome; an answer of "it keeps passing" is the defect.

## RESOLVED 2026-09-19: THERE IS NOW A STATUS FOR A FILE WAITING ON AN OWNER

Opened and closed the same day. Recorded rather than deleted, because the
reasoning is what stops somebody collapsing the status back onto revisions the
next time five determinations and four actions look like four and a spare.

### As first recorded

Appendix C names five determinations and the platform had four review actions,
so **REPAIRS REQUIRED mapped onto nothing.** Every existing status would have
been a false statement about a file whose certification is withheld pending
repairs the property owner has to arrange. `DETERMINATION_ACTION` mapped it to
`null`, the write path refused with the reason written out, and a check failed
the day somebody quietly mapped it to revisions.

### The ruling, and what it produced

The operator ruled it the **third instance** of one lesson, after the null that
meant both "no price" and "nothing accepted" and the signed protocol that had to
be called a draft: a status vocabulary that lacks a word makes somebody choose
the nearest lie. Add the word.

0053 adds `repairs_required`, the `eng_repair_items` table holding the list one
requirement per row, and the impossibility the operator asked for rather than a
check: **a file cannot BE sealed while any repair item against it is open.** The
guard sits on the file rather than the review path, so it holds for routes
nobody has written, and it fires from the repair item side too, which is the
direction a review-path check would never see.

### THE ONE THING DECIDED RATHER THAN ASKED, AND WHAT IT COSTS

The operator asked whether a file in `repairs_required` ages, and what happens
to one nobody comes back to, with the instinct that it should stay open forever.

**Decided: it does not age out. No timer, no automatic close.** The operator's
sentence is the ruling and the code follows it: a homeowner who takes four
months to afford a roof repair has not abandoned anything, and a firm that
closes his file is the one who failed. `repairs_required` can reach only
`needs_dispatch`, for the revisit, and `cancelled`, which is a deliberate act
with its own audit row rather than a tidy-up. It cannot reach `closed` at all.

**The costs, measured rather than guessed.** Two that were worth fearing turned
out not to exist, and both were checked by reading the query rather than
reasoning about it:

- **Technician ranking: no cost.** `candidateTechs` counts open jobs as
  `dispatched`, `evidence_in_progress` and `revisions_requested` only. A parked
  file never made anybody look busy, so it cannot quietly starve a technician of
  offers.
- **Overdue and due-soon tiles: no cost.** Both filter on `TECH_OPEN_STATUSES`,
  which this status is not in, so a file waiting on an owner never reads as
  late. That matters: a permanent overdue count is how an overdue count stops
  being read.

**One real cost, and it is fixed.** The file kept its `assigned_tech_id`. A
technician would have carried a job on their list for months that they cannot
act on, and if the revisit went to somebody else the record would show two
technicians with no account of the handover. `decideReview` now releases the
technician and withdraws the accepted assignment on `repairs`, exactly as it
already did on `site_visit`.

**One cost that remains, and it cannot be engineered away by a timer.** A file
in `repairs_required` is invisible unless somebody goes looking. Nothing chases
it. If the owner never calls back, nobody notices, and the answer to that is
**visibility rather than expiry**: a list of files waiting on owners, oldest
first, reading the age off `repairs_required_at`, so the firm can ring somebody
in month three rather than discover them in year two. Waiting is not the same as
forgotten, and a status that quietly closed itself would convert the first into
the second while looking tidy.

That list is **not built**. It is the next thing this status wants and it is a
screen rather than a rule, so it is recorded here rather than bolted onto the
migration that created the state.

## AN APPROVAL IS ATOMIC AND ITS AUDIT ROW IS NOT, AND THE TWO FIXES ARE BOTH WRONG

Opened 2026-09-19, while building the approval bridge. A disclosed asymmetry
rather than a defect, because it is a decision nobody has made rather than a
mistake somebody made.

0052's `eng_approve_protocol` seeds the 51 items and records the approval in one
transaction, so those two facts cannot disagree. `approveProtocol` in
`src/lib/ops-field.ts` then calls `writeAudit` AFTER that transaction has
committed. A failed approval writes nothing, so the exposure is one sided and
narrow: an approval that succeeds and whose audit row fails to write leaves a
service line in force with nothing in `eng_audit_events` saying who put it there.

That is a regulatory record, which is why it is written down rather than
shrugged at. The firm's answer to "who approved this and when" would be the
template row's own `approved_by`, which is true and is not the audit trail.

**Both obvious fixes are worse, which is why this is open rather than done.**
Moving the audit INSERT inside the SQL function makes the audit trail's shape a
thing migrations write, out of reach of `writeAudit`'s redaction rules and of
the actor context every other audit row is built from. Wrapping the whole thing
in an application level transaction is not available: PostgREST has no
transaction spanning two calls, which is the reason the seeding is a function in
the first place.

The likely answer is a third thing, an outbox row written inside the same
transaction and drained by the job queue, and that is a shape decision for a
sitting rather than a patch. Nothing about the approval is unsafe today; what is
missing is a guarantee that the record of it is as durable as the act.

## RESOLVED 2026-09-19: `launch-audit` WAS MEASURING THE WRONG MODE, NOT THE WRONG COPY

Opened 2026-09-17 and closed 2026-09-19. The diagnosis in the original entry was
half right and the half it got wrong is the interesting one.

### What it turned out to be

The entry said the audit could no longer REACH prelaunch, and that was correct.
It also said the larger half was that the trading copy did not exist yet, so
rewriting the assertions first would mean inventing sentences in the audit and
writing pages to match them.

**The assertions never needed rewriting.** `LAUNCH_MODE=prelaunch` gates OPEN
alone since the three state ruling, and every trading condition is met today, so
that crawl was rendering the **trading** site and asserting prelaunch things
about it. Seven checks were red and not one of them meant what it said. The
prelaunch copy was correct the whole time.

**That is the inverse of a vacuous green, and worse in one respect.** A green
over an empty set is quiet. A persistent red teaches everybody to expect it, and
a red mark everyone has learned to ignore is where the next real failure hides.
`unreachable is not failed` was written for this shape and the audit was
breaking it rather than reporting it.

### The fix, and the proof

`withTradingBlocked` in `scripts/lib/gate-fixture.mjs` is the mirror of
`withGateConditionsMet`: it empties the engineer register, which is one of the
three trading conditions, and asks the gate **in a child process** whether it
actually shut before handing back control. The engineer register rather than the
registration, deliberately: emptying the registration would also blank the firm
number, and the prelaunch assertions include what the footer does with that
number, so the fixture would be deciding an answer the audit is asking.

Injection-verified conclusively. Neutering the fixture to a no-op brings back
**exactly** the original seven failures and nothing else, which proves both that
the fixture is load-bearing and that those seven were entirely an artefact of
measuring the wrong mode.

37 of 37 pass.

### Two smaller things the rewrite found

The crawl still listed `/services/forensic-engineering`, removed the same day,
so every route check failed on a 404. And `servicePages` was a hand written
list that had to agree with `ROUTES` with nothing asserting that it did: the
obvious repair, substituting another service page, named one `ROUTES` does not
carry and the audit **crashed** rather than failing a check. It derives from
`ROUTES` now.

One check was deleted rather than repointed: the forensic page's statement that
the engineer's obligation runs to the facts rather than to the paying party. No
other service page makes that claim because no other line has the same conflict
shape, so repointing it would have been a check on wording that happened to
pass.

## SUPERSEDED: `launch-audit` IS KNOWINGLY RED, AND REWRITING IT BEFORE THE COPY EXISTS WOULD BE WORSE

Opened 2026-09-17, as a disclosed judgement rather than an omission.

`launch-audit` runs the site in each mode and asserts what that mode must say,
must not say, and may never say. Eight of its assertions went red when the gate
became three states, and every one of them is a PRELAUNCH expectation the
operator has ruled out of existence:

    prelaunch: every service surface carries the opening soon treatment
    prelaunch: every service surface routes its CTA to the waitlist
    prelaunch: every page states plainly that no engineer of record is in place

**Two separate problems, and only one of them is about assertions.**

**It can no longer REACH prelaunch.** It forced the mode with
`LAUNCH_MODE=prelaunch`, and that variable now gates `open` alone. Reaching
prelaunch means making a TRADING condition unmet, which is a register patch in a
child process, the mirror of what `withGateConditionsMet` already does to open
the gate. That is real work and it is the smaller half.

**The larger half is that its trading assertions do not exist yet.** The audit's
whole job is to assert what each mode must SAY. The trading copy is Part 3 and
has not been written. Rewriting the audit first would mean inventing the
sentences in the audit and then writing pages to match them, which is the
audit-imports-its-expectation defect built deliberately: the check and the copy
would agree because one was copied from the other.

**So it is rewritten after Part 3, against copy that exists.** Until then it is
red, it is red for a reason written down here, and the reason is not that
somebody forgot.

## THE ROOF PAGE PROMISED REMAINING SERVICE LIFE AND THE PROCESS PAGE REFUSED IT: CLOSED

**Confirmed on main `2f06c26`, 2026-11-19** (`docs/master-undone-2026-11-19.md`
section 7): `src/content/services.ts:155` now says the letter "does not estimate
remaining service life", quoting 254-RC-001 (`cb46721`, 2026-10-08), and the
roof letter itself says the same (`src/content/letters/roof-certification.ts:67`).
The body is the record of how the two sources disagreed.

Found 2026-09-18 while retargeting the roof page. **Two of the operator's own
sources disagree about what the firm will put a seal on, and this is not a
wording difference.**

`src/content/services.ts` says a roof certification states remaining service
life, in six places, including the deliverable itself:

> a signed and sealed letter ... stating the scope of the inspection, the
> conditions observed, **the opinion of remaining service life**, and the
> limitations that opinion carries

and it names, as a buyer, "lenders and loan officers who need remaining service
life stated before a file can close".

`docs/254-site-copy.md`, which the operator approved and which `/process` now
renders, says the opposite in as many words:

> It does not estimate how many years are left. It does not forecast future
> performance ... an engineer who tells you otherwise is telling you something
> he cannot stand behind.
>
> If your carrier requires a remaining life figure, call us before you order.

**BOTH ARE HIS AND THE NEWER ONE IS EXPLICIT**, which is why this was not
resolved by a session at three in the morning. It is a claim about what may be
sealed, which the standing rules reserve to the operator, and resolving it
changes what the firm sells: if the process page is right, a carrier asking for
a remaining life figure is told no, and one named buyer segment on the roof page
goes with it.

**What was done and what was not.** The nine service descriptions had "Join the
waitlist" as their call to action and that is ruled out, so all nine now read
"See the price"; every one stayed inside the 140 to 160 character budget. The
roof page was retargeted onto "roof certification" using the approved copy's own
H1. **The remaining service life claims were left exactly as they are**, because
changing six sentences about what an engineer will opine on is not a
retargeting decision.

**The ruling needed:** does a roof certification from this firm state remaining
service life, or only observed condition? Whichever it is, one of the two
documents is wrong and should be corrected rather than left to disagree.

## THE SITE REBUILD: APPROVED COPY, RETARGETED KEYWORDS, AND THE GATE UNDER IT

Opened 2026-09-17. Three documents, each carrying open work, pointed at from
here rather than copied.

**`docs/254-site-copy.md`** is the approved copy the rebuild is written against,
supplied by the operator. Three placeholders in it are blank on purpose and are
owed by him: the turnaround per service line, the price per line, and the
expanded five steps on the process page. Turnaround renders as nothing until he
supplies it, because inventing one is forbidden.

**`docs/254-seo-revision.md`** supersedes the keyword targeting. Where the two
disagree, the revision wins on which page leads with which term and the copy
wins on voice.

**`docs/keyword-mapping.md`** maps the eleven keyword targets against the pages
that exist. It carries **two items the operator owes a ruling on**.

The first is a conflict with standing law. The SEO revision's target 11 asks each
coverage page to lead with "structural engineer <city>", and CLAUDE.md section 5
forbids city geo pages outright as the doorway trap, with `/corpus-christi` the
one deliberate exception because the firm is there. The coverage pages are the
eight REGIONS, not cities. CLAUDE.md outranks a build prompt, so no city page was
minted; the proposal is that regions take "structural engineer <region>",
`/corpus-christi` honestly takes its city term, and Houston, Dallas, San Antonio
and Austin wait for a ruling.

The second is a collision inside the TWIA cluster: `/windstorm/twia-coverage` and
ten insights articles both want "twia" at 1,500 a month. The proposal is that the
articles keep the informational terms and the service page keeps the
transactional ones, checked page by page during the build.

**`docs/gate-call-sites.md`** is the enumeration of all 41 `isPrelaunch()` sites
classified before the boolean became three states, and the eleven dependants of
`peInResponsibleCharge()`. It carries one item still needing a ruling:
`src/lib/partner-copy.ts:97` applies the REGULATED voice patterns only while
prelaunch, so under `trading` the check switches itself off at exactly the moment
the copy starts making present tense claims. It needs rewriting rather than
reclassifying, and it was flagged rather than changed.

## THE TRADE FLOORS ARE ALL RULED, AND THE COMPLIANCE GATE IS WHAT STILL HOLDS TRADE PRICING

Phase 13 Section 2, 2026-09-14. Full reasoning in
`docs/phase-13-section-2-report.md`; this is the pointer.

**REWRITTEN 2026-09-22 FROM `src/config/trade-floors.ts` ITSELF, BECAUSE THIS
SECTION HAD GONE FALSE AND NOTHING NOTICED.** Operator ruling.

It said, in its own words, *"Every entry in `src/config/trade-floors.ts` is
`pending`"*, and its heading said eleven awaited a ruling. **The operator ruled
the last two floors on 2026-09-20.** The file was read on 2026-09-22 and holds:

| State | Count |
| --- | --- |
| `set` | **8** |
| `minimum-engagement` | **3** |
| `pending` | **0** |

Eleven entries, none pending. `CLAUDE.md` records that ruling and this file did
not, for two days, which is the same defect the entry at the top of this file
records about a count: **a fact with two homes, and the drift lands in whichever
one nothing checks.**

**`minimum-engagement` is a ruled state, not a waiting one**, and the difference
is what stops somebody re-ruling a decision already made. Design is hourly at
$225 with a $2,000 minimum engagement, so there is no fixed price for a floor to
sit beneath: `set` would need a number, and any number invented there would be a
floor under a price that does not exist. It carries `by` and `on` exactly as
`set` does, because a settled decision has an author and an absence does not,
and that structural difference is what `trade-pricing-audit` asserts rather than
sniffing the prose.

**WHAT STILL HOLDS TRADE PRICING, NOW THAT THE FLOORS DO NOT.** The whole order
path sits behind the compliance gate, which is shut on four conditions. The
floors being ruled does not by itself make a trade price reachable by a
customer, and reading this section as "trade pricing is now live" would be
wrong.

**A floor is still a decision about money and no session writes one.** That rule
is unchanged by every floor being ruled; it is the reason they were ruled by a
person.

**RETAIL PRICING IS UNAFFECTED.** The catalogue price is what every customer
pays today and every order path is untouched by that file.

**There is a second, independent reason nothing sells at trade pricing today**,
and it is worth knowing before the floors are ruled: the whole order path is
behind the compliance gate, which is shut on four conditions. Ruling the floors
does not by itself make a trade price reachable by a customer.

**The account deletion question is ANSWERED and shipped.** It read, until
2026-09-14, that an account carrying a trade price could not be deleted and that
choosing between a soft delete and losing the money record was the operator's.
They chose: **an account is superseded, never removed**, with a reason and an
actor, and no cascade wins over a money record. It is migration 0048 and
`src/lib/account-scope.ts`. Nothing is outstanding here.

**What IS outstanding from the section's own verification list**: whether the
trade price joins `figure-surfaces` for the demonstration sweep, which is the
operator's word and has not been given. The report's position is that a trade
price is not a figure on a report, it is a price on an order, and the order's
figures are already swept.

## RESOLVED 2026-09-15: QUEUE-AUDIT INFLATED THE ATTEMPTS OF JOBS IT DOES NOT OWN

Fixed on the operator ruling: a job pushed past its limit fails permanently on its first real error, weeks later, with nothing connecting it to the audit that spent its retries. `restoreStrays()` now puts a swept up row back as it was, attempts included, at all three claim sites (one of which restored nothing at all before). The claim returns each row after incrementing, so the value restored is the returned one minus one. Proven on development: five foreign jobs at 18, 18, 16, 16, 16 attempts before a full run and the same five values after, where every earlier run added one.

**The leftovers already inflated are not repaired.** Those rows were created by earlier audit runs, not by this one, and rewriting rows a run did not create is outside the standing permission. On development only; they are pending, and a real failure would dead-letter them at once.

### As first recorded

Observed 2026-09-15 while checking what a run under the old queue guard touched. `queue-audit`'s direct claim tests call `eng_claim_jobs`, which sweeps up whatever backlog is eligible, and then put those rows back to pending. The claim increments `attempts`, and the restore at line 562 does not reset it (the one at line 575 does). Development's leftover pending jobs carry 13 to 16 attempts each. Nothing runs on them and nothing is sent: they sit at pending, with no error and no `finished_at`. But a job restored past its `max_attempts` dead-letters on its first real failure. Development only, since the audit never runs against production. The fix is to restore `attempts` to the value read before the claim.

## RESOLVED 2026-09-15: STATEMENT CHECKOUT DID NOT CHECK THE LAUNCH GATE

Fixed on the operator ruling the day a live Stripe secret key went on Production, because the mitigation (production holds no statements) was data rather than a control. `chargesBlockedReason()` in `launch.ts` is the one question, and all three functions that reach the payment provider ask it before touching the database: `startCheckout`, `startBatchCheckout`, `startStatementCheckout`. `money-audit` DERIVES that set by reading every function in `src/lib` whose body calls `createCheckout(`, so a fourth charge path without the gate turns it red and names the function. Refunds are asserted NOT to ask it, because money going back must still move.

### As first recorded

Found 2026-09-15 reading the Stripe integration for the operator before the
Production keys were added. `startStatementCheckout` in `src/lib/ops-statements.ts`,
reached from `POST /api/account/statements`, checks that the payment provider is
configured, that the statement exists, is awaiting payment and adds up, and that
the account has a billing email. **It never asks `isPrelaunch()`.** The order
routes and `startCheckout` callers are gated; this one is gated only by whether a
statement exists. Production held zero statements, orders, batches and payments
when read, so nothing can be charged through it today. The first statement issued
while the gate is shut, with live keys present, could be paid. A ruling on whether
a statement is an engagement the gate governs, then one line and a check.

## RESOLVED 2026-09-15: RENDERED SENTENCES SAID THE FIRM REGISTRATION WAS PENDING

Fixed on the operator ruling. Every site renders `registrationStatement()` from the register, the order refusals render `notYetAcceptingEngagements()`, and `compliance-audit` fails any source under `src` stating a registration status the register does not support, in both directions. **The count was not seventeen.** That figure came from one grep; the sweep and then the new check brought it to 43 replacements: 41 sentences a person or a caller reads, on public pages, in APIs, on portal and partner screens, in seal refusals, a report note and a seeded task, plus the demo seed script and one operator script message.

### As first recorded

Found 2026-09-15 while reading the windstorm cluster before writing articles.
TBPELS issued F-29811 to 254 Services LLC on 2026-09-10, active, and
`registrationLine()` has rendered it in the footer since. **These still say the
registration is pending**, as literals, which is the rule in CLAUDE.md section 7
("a compliance sentence hardcoded anywhere is the defect") at sitewide scale:

- public pages: `/waitlist` (twice, one of them its meta description),
  `/terms`, `/corpus-christi`, the offer call to action and the prelaunch notice
  on every gated page, `/careers` via `src/content/careers.ts`, the firm
  registration insight, `/structural-engineer`, and two windstorm cluster
  sections (`appointed-engineers`, `twia-coverage`)
- API refusals a caller reads: `/api/order-flow`, `/api/orders`, `/api/v1/orders`,
  and the job intake rule in `src/lib/job-intake-rules.ts`
- staff and partner screens: `RestrictedMode`, partner materials

`compliance-audit` guards only the portal rail, which is why nothing went red.
Not fixed tonight, for two reasons: what the replacement says is a compliance
statement for the operator to word (the registration is active and the gate is
shut on the operating name, which is a different sentence from "pending"), and
nothing merges or deploys tonight, so production goes on serving these whatever
the branch says. **Ruling needed**, and the fix should route every one through
the gate's own sentences rather than replace seventeen literals with seventeen
new ones.

## THE WPI-8C WINDOW IS DATED THREE WAYS BY TDI AND TWIA, NOT FIXED

**CORRECTED 2026-09-15, same day, and the first version below was too narrow.** It said the cluster disagrees with TDI. Reading TDI again for the lookup page found TDI disagrees with itself: its windstorm index page says the WPI-8-C was "issued by TWIA for construction completed between January 2017 and May 2020", which is the cluster's wording; its completed construction page says TWIA issued the certificates between those dates; and TWIA's own lookup page says TWIA accepted applications from January 1, 2017 to May 31, 2020. Three dates to measure against. The cluster matches one TDI page, so it is not wrong; it is one of three. `/insights/texas-windstorm-certificate-lookup` quotes all three. The live cluster should do the same rather than choose, which is the operator's call.

### As first recorded, now known too narrow

Found 2026-09-15 re-reading TDI's completed construction page for the coastal
posts. TDI says "The Texas Windstorm Insurance Association issued completed
construction certificates (WPI-8C) between January 1, 2017, and May 31, 2020",
which dates the ISSUING. `src/content/windstorm-program.ts` (the
`completed-construction` and `buying-and-selling` pages and the header note)
says the WPI-8-C was for construction COMPLETED between those dates, which dates
the work, and spells it with a second hyphen TDI does not use. The ten coastal
posts use TDI's wording. The same page now states plainly that any TBPELS
licensed engineer can inspect completed construction, which is the question the
cluster's header records as a conflict between two TDI pages; it should be
re-read against both pages before that note is changed. Not edited tonight:
the cluster is reviewed compliance copy and the correction is small enough to
make deliberately rather than in passing.

## STORED FILES: A BACKUP PROPOSAL, AND THE MAP IS NINE PLACES NOT SIX

`docs/storage-backup-proposal.md`, 2026-09-15, proposal only, nothing built or
spent. Answers 2b's open question from Supabase's docs (the `storage.objects`
rows are in a database backup, the bytes are not), corrects 2b's six-table map
to nine places including a JSON path in `eng_applications.payload`, measures a
production object nothing references and 114 disagreements on development, and
prices a copy from published list prices. **Rulings needed**: vendor, retention
of deleted objects at the destination, and the `bucket` migration.

## RESOLVED 2026-09-15: THE SYSTEM PRINCIPAL COULD NOT RAISE A TASK, ITS ID WAS NOT A PROFILE

Operator ruled fix it and let the session choose. The REQUIREMENT changed: a platform task now has `created_by` null, is named by `source_key = system:<key>` under 0005 unique index, and the principal is named in the audit row. A seeded profile was rejected because it needs an `auth.users` sign-in identity for a principal that must never sign in, and a migration that would hold the merge. `scripts/exercises/system-raises-task.mjs` is green, and red against the old function. The LIKE wildcard issue below is gone with it: the key is matched by equality.

### As first recorded

Found 2026-09-15 by the Phase 14 rank 10 exercise,
`scripts/exercises/system-raises-task.mjs`, which is red on purpose.
`raiseSystemTask` inserts `eng_tasks.created_by = 00000000-0000-4000-8000-000000005957`,
`eng_tasks_created_by_fkey` references `eng_profiles(id)`, no such profile exists
on development, and no migration seeds one. The database refused the insert.
Nothing calls `raiseSystemTask` today, so nothing has failed yet; the first
schedule that relies on the principal's `tasks.raise` will. **Ruling needed**:
a seeded profile (which needs an `auth.users` row for a principal that must
never sign in), a null creator for platform work with the principal named in
the trail, or a different key. Also read in the same function and not provable
until it can insert: the idempotency `LIKE` does not escape `_` or `%` in the key.

## RESOLVED 2026-09-15: `customer_account.link_reissued` RECORDED CONTACT THAT MAY NOT HAVE HAPPENED

Fixed on the operator ruling. The row now says a link was ISSUED and nothing more, and the sign up route records the enqueue outcome itself as `customer_account.link_email_queued` or `customer_account.link_email_not_queued`, saying queued and never sent. The rank 9 exercise checks the wording, and failed against the old writer.

**KNOWN FALSE ROWS, PERMANENT, ON DEVELOPMENT ONLY.** `eng_audit_events` ids **17809, 17810, 17811, 17812 and 18206** read that a sign up attempt was made and a link was sent. Neither happened: they were written by the exercise. 18206 was written by the verification run against the old code after the fix, which is how the count reached five. They cannot be deleted and are documented here and in `docs/overnight-2026-09-15.md` so nobody reads them as contact.

Not exercised: the route itself, which is closed while self service sign up is not cleared.

### As first recorded

Found 2026-09-15 by the Phase 14 rank 9 exercise, by reading the trail rows it
wrote. `issueLinkForExistingAccount` in `src/lib/account-creation.ts` writes

    A sign up attempt named an address that already has an account. Nothing was
    created and a fresh set password link was sent to it.

at the moment it issues the TOKEN. The email is queued afterwards, by the
caller, and `queueEmail` returns a failure rather than throwing, so a failed
enqueue leaves a row in the append only trail saying a link was sent. The row
also asserts a sign up attempt, which is true of today's one caller and is a
statement about the caller written inside the callee.

It is the `customer_link.issued` defect in CLAUDE.md section 2c. Not live today:
the only caller, `POST /api/account/sign-up`, is closed until self service sign
up is cleared. Development's trail now carries four such rows written by the
exercise, ids 17809 to 17812, where no sign up happened and nothing was sent;
they cannot be removed. **Ruling needed** on the shape of the fix: word the row
as issued, and have the route record the enqueue result, is the obvious one.

## THE FIRST MEASUREMENT OF EVERY AUTHENTICATED SCREEN, AND WHAT IT FOUND

2026-09-14. `perf-audit` now signs in and derives its subjects from the declared
inventory. **63 subjects, 192 checks, zero over any ceiling.** LCP, CLS and TBT
pass everywhere. What follows is what the numbers show, unfixed, for Phase 14.

**THE FIRST RED LIST WAS WRONG AND THE GATE PRODUCED IT.** Nine checks failed
with a median of `Infinity` on `/portal/review`, `/portal/protocols` and
`/portal/certification`. Those are exactly the three routes the inventory
declares under `roleFor`, and the gate had made one admin probe and measured all
three with it. Reported unexamined, the deliverable would have been "three portal
screens are broken", a claim about the screens produced entirely by the
instrument. Under their declared roles they measure 2357ms, 2333ms and 2258ms.
`mobile-audit` has keyed sessions by role since it was written.

### The byte findings, and a budget proposal to rule

**There is a shell, and it is unmistakable.** Six screens across three
independent surfaces land at **319 to 320KB**: `portal/login`,
`portal/set-password`, `partner/login`, `partner/set-password`,
`account/settings`, `account/home`. That is the Next.js runtime, the fonts and
the chrome that every screen pays before it renders anything of its own.

| Surface | n | Range | Median | Delta over a 320KB shell |
| --- | --- | --- | --- | --- |
| portal | 35 | 319 to 373 | 336 | up to **+53** (`techs`) |
| partner | 7 | 319 to 328 | 327 | up to **+8** |
| account | 6 | 317 to 431 | 320 | **+0**, except `login` |
| order | 2 | 462 to 463 | 463 | **+143** |

**PROPOSED, in the shell plus delta shape, for the operator to rule like a
floor.** Every number is the observed maximum rather than a rounded guess, and
zero headroom is deliberate: this file already records that bytes do not vary
between runs of the same build, so a budget at the observed maximum fails only on
a real increase.

- **Shell: 320KB.** What every screen pays. Nothing may make the shell heavier
  without a recorded reason.
- **Portal delta: 55KB**, so 375KB per portal screen. Observed max 53.
- **Partner delta: 10KB**, so 330KB. Observed max 8.
- **Account delta: 5KB**, so 325KB. Observed max 0, `login` excluded as a finding.
- **Order: its own budget at 465KB.** A different page shape carrying a catalogue
  and a checkout, and it should not be judged against a portal delta.

### Two real outliers, NOT fixed in this pass

**1. RESOLVED 2026-09-15: `/account/login` was 431KB. The other two login screens are 319KB.**
Three screens doing the same job, and the customer one carried **112KB more than
the staff and partner ones**. It imported nothing they did not. It carried one
`<Link href="/">Back to the site</Link>`, and a Link in the viewport prefetches
its target: three RSC requests for `/` and the homepage's scripts, including the
lead form's zod. Proven before fixing, on a fresh build, through the gate and a
recorded request log. With `prefetch={false}` on that one link: **316KB against
its 325KB budget**, script 220KB to 143KB, no prefetch requests, and the link
still navigates to `/` (clicked, landed). `/account/sign-up` carried the same
link and paid the same toll, **433KB to 318KB** signed out; the gate cannot
reach it with a session and that figure is from the gate's settings run without
one. `KNOWN_OVER_BUDGET` is empty.

**1b. RESOLVED 2026-09-15, operator approved: zod now loads on submit.** Gate, one run, fresh builds: every public page 64 to 65KB lighter, script 211KB to 147KB, `/` 502 to 438, `/coverage/coastal-bend` 551 to 486 against 560. `/careers/professional-engineer` unchanged at 471, because its application stepper imports zod itself. Proven in a browser: no zod chunk before submit, the same inline errors after it, and a stated message when the chunk cannot load.

**As first recorded, 1b. THE HOMEPAGE'S WEIGHT IS PAID BY EVERY PUBLIC PAGE, NOT FIXED.** Found
answering which other pages pay the toll. `SiteHeader` puts a Link to `/` and a
Link to `/waitlist` in the viewport of every public page, and both routes render
`LeadForm`, which imports `@/lib/forms` and so ships **the whole of zod to the
browser, a 288KB chunk, 65KB gzipped**, to validate on submit. Sized with the
gate's own Lighthouse settings by blocking that chunk and the prefetch payloads,
changing no source:

| Page | As shipped | Without the prefetch toll | Of which zod |
| --- | --- | --- | --- |
| `/about` | 438KB | 331KB | script 211 to 143KB |
| `/services` | 485KB | 379KB | script 211 to 143KB |
| `/coverage` | 522KB | 416KB | script 211 to 143KB |

So roughly **107KB on every public page: about 68KB of zod and 39KB of RSC
payload** for `/` and `/waitlist`. `/order` pays the zod part through its Link to
`/contact`. The 39KB is what prefetching the header costs and buys instant
navigation; the 68KB buys nothing until somebody presses submit.

**Proposed, not done**, because it changes when validation code arrives:
`LeadForm` validates only inside its submit handler (`safeParse` at line 52), so
`await import("@/lib/forms")` there would take zod off every public page and out
of every prefetch while keeping the same schema and the same messages. The cost
is one fetch of that chunk on the first submit, which on a slow connection is a
pause before an inline error. That trade is the operator's to rule, and it
should be measured on the gate before and after like the login fix was.

**1c. THE OPEN SANS ITALIC IS PRELOADED ON EVERY SCREEN, NOT FIXED.** 34KB on
every public, order, partner and account screen, for the one portal component
`src/app/layout.tsx` loads it for. `next/font` preloads every face in a call.
Proposal: a second call for the italic with `preload: false`. Composition of
the order flow and the portal shell, and the smaller candidates (`favicon.ico`
at 15KB of uncompressed bitmaps, two renditions of the brand mark), are in
`docs/overnight-2026-09-15.md` Part 1.

**1d. `/coverage/coastal-bend` is 550KB against 560KB**, the tightest budget on
the site, with LCP at 93 percent of its ceiling. Four other LCP readings sit
above 90 percent. Warnings, listed in the same report.

**2. The order flow is the heaviest thing on the platform**, 462 and 463KB, and
it is the surface a paying customer meets. It has never had a byte budget and was
never measured until tonight.

### Three screens measured by nothing, recorded as COULD NOT TELL

Operator ruling: these stay could not tell, and `/account/sign-up` is not chased
tonight. Each is a true statement about the instrument rather than a defect
claim.

- **`/portal/mfa`** and **`/portal/mfa/enrol`** bounce to `/portal/login` on all
  three runs. Both are screens for somebody MID SIGN IN holding a pending
  session, and a fully signed in probe has none. **This gate cannot hold that
  session**, which is probably correct application behaviour and is certainly an
  honest thing to say rather than a pass.
- **`/account/sign-up`** bounces to `/account/login`. **Not investigated.**

### The cadence, ruled from a measured figure

The whole gate takes **25 minutes** at 63 subjects and three runs, against the
public set's **1m15 at one run**. Operator ruling: the public templates stay on
every board and **the authenticated set runs on demand and BEFORE ANY MERGE**,
because a forty minute board is a board people stop running, and a gate nobody
runs is the shape this phase is about.

    PERF_SCOPE=all npx tsx scripts/perf-audit.mjs
    npm run perf-audit-auth

**The deferral is never a pass.** A board run reports the 52 deferred screens as
COULD NOT TELL, naming the count and the command, and asserts the deferred set is
non-empty so it cannot quietly become a silence.

## NO PORTAL SCREEN HAS EVER BEEN PERFORMANCE MEASURED, AND A MERGE CONDITION RESTED ON BELIEVING ONE WAS

2026-09-14, found while closing Phase 13. Full account in
`docs/phase-13-section-2-report.md` under the perf gate item; this is the pointer.

`perf-audit` does not derive from `scripts/lib/surfaces.mjs`. It iterates a
hardcoded ten route list in `scripts/perf-budgets.mjs`, **every entry a public
marketing page**, driving Lighthouse with no session. **Portal routes measured:
zero.** The Phase 13 Section 2 report claimed the new pricing screen "is inside
the portal surface and was measured with it", and that sentence was false in both
clauses.

**It is the /portal/queue defect from the other end.** That screen reached 38,744
pixels tall past a green board because nothing measured its height. This is a
GATE whose subject list silently excludes an entire surface, which is the same
blind spot wearing a route list.

**The merge condition cannot be met as written.** "Run the perf gate at both
ceilings for the new pricing screen" assumed one dedicated run remained. The
screen has never been measured once, and could not be by this gate: it is
`/portal/accounts/[id]/pricing`, needing a session and an account id, and an
unauthenticated Lighthouse run would have recorded the LOGIN page's weight under
the pricing screen's name.

**Three honest options, and the choice is the operator's:**

1. **Teach `perf-audit` to sign in.** `mobile-audit`, `native-audit` and
   `mobile-overflow-audit` already reach authenticated portal screens through
   `scripts/lib/portal-probe.mjs`, so the mechanism exists; what is missing is
   Lighthouse being given a session and the dynamic route being given an id.
   Largest, and it closes the gap for every portal screen rather than one.
2. **Measure the pricing screen the way the queue's height is measured**, in a
   Playwright audit that already has a session, against a stated budget. Smaller,
   and it leaves the rest of the portal unmeasured.
3. **Re-rule the merge condition** to something the harness can actually answer,
   and record the portal performance gap as accepted for now.

Nothing is built yet. **Phase 13 does not merge on a condition that cannot be
evaluated**, so this needs a ruling before the merge question is reopened.

## PHASE 14 RANK 1 IS HALF PROVEN: THE SCHEMA REBUILDS, THE DATA RESTORE IS UNTESTED

2026-09-14. Full account in `docs/production-cutover-plan.md` section 1a and
`docs/phase-14-surveys.md` rank 1. This is the pointer.

All 49 migrations were replayed from nothing into `254engineering-rehearsal`
against a real PostgreSQL 17.6 Supabase engine, and the result matches the ledger
and development exactly on both fingerprints and every per-kind figure.

**What is still open: the data half, and it cannot be closed here.** Supabase has
no cross-project restore, so a backup can only be restored into the project that
made it, which is production. Nothing has ever proven that a Supabase restore
produces a working platform, and nothing proves anything about storage buckets or
the `auth` schema. Rank 1 is downgraded from "nothing is proven" to "the schema
rebuild is proven", not closed.

## RANK 2 AND RANK 3 ARE BLOCKED ON THE OPERATOR, BY RULING

2026-09-14. Reasoning in `docs/phase-14-surveys.md` under each rank. Pointer only.

**Rank 2, point in time recovery.** The operator ruled that PITR is not to be
enabled to discover its price, because incurring a cost to learn it is the wrong
shape; they read the figure off the dashboard. No cost is recorded here rather
than a guessed one. The exercise, when it runs, runs against the rehearsal
project and never against production, which is shared with four other
applications.

**Rank 3, the `ALLOW_PRODUCTION_DB` permitted path.** Needs the production
service role key, which does not enter the working tree. **Blocked is its correct
state**, not a gap for a later session to close: a session that found a way to
exercise it unattended would have defeated the control rather than tested it.

**`254engineering-rehearsal` is NOT deleted until rank 1 AND rank 2 are both
finished**, by operator ruling. Rank 1 is finished, rank 2 is blocked, so the
project stays and is declared in `supabase/projects.mjs`.

## AN AUDIT THAT CANNOT OPEN A SCREEN MUST NOT REPORT THAT SCREEN AS PASSING

2026-09-14. `contrast-audit` reported **56 page errors reading "no admin
session" and zero contrast violations in the same run**: a green printed over 56
screens nothing had measured. It did not recur on the next board, and per the
operator's instruction it is recorded as **unexplained** with what was tried,
**not as a flake**. That record is in `docs/phase-14-surveys.md`.

**The durable defect is separate and is not unexplained.** Whatever caused the
sign-in failures, an audit whose page load failed must count that page as
UNMEASURED and say so, rather than contributing a zero to a violation count. It
is the same shape as the vacuous green CLAUDE.md already records for `routesOf`
returning an empty array. Not yet fixed.

## A PROJECT IN THE ORGANISATION THAT NO 254 DOCUMENT ACCOUNTS FOR

2026-09-14, found by the standing check the operator ordered after
`docs/production-cutover-plan.md` was caught recording a project as deleted that
was still alive. The declaration is `supabase/projects.mjs` and the board check
is `scripts/project-accountability-audit.mjs`.

The organisation holds **eight** projects; this firm accounts for four. **None of
the other four holds a single `eng_` table**, checked rather than assumed, so no
254 data lives outside the declared four.

**One needs an operator ruling: `wattsmith-dedicated` (`coihtvhveabnqedrgpqe`).**
Created 2026-09-04, five hours after the cutover project and in the same region,
holding the wattsmith application's own schema. It reads as wattsmith being moved
off `fsaryeciduszuahgjbly`, the shared project this firm calls production, which
is the shared tenancy this repository has always flagged, happening from the
other side and recorded nowhere here. What it means for the cutover plan is the
operator's to say. The other three predate this work and are different
businesses.

## THE PHASE 14 SURVEYS ARE WRITTEN AND NOTHING IN THEM IS FIXED

2026-09-14. `docs/phase-14-surveys.md` carries three sweeps the operator
ordered, all report only. This is the pointer; the reasoning and the rankings
live there.

**Survey 1, status functions returned as user-facing errors.** Nearly empty,
which is the result. Two sites remain in `src/lib/ops-mfa.ts` and both are
CURRENTLY complete because each is guarded by the same predicate its status
function tests. `ops-mfa.ts:341` is the one to fix first: `encryptSecret`
gaining any third failure mode silently recreates the original lockout defect in
the original module. `customerSessionStatus()` has no callers at all.

**Survey 2, boundaries comparing clocks across sources.** One real finding on a
money path: a statement's `issued_at` comes from the database clock and its
`due_at` from the application clock, in one statement, so a net-30 window is not
thirty days from the recorded issue date. The retention cutoff is the same shape
and is the only cross-clock comparison that DESTROYS data. **Fixing the first
one the obvious way creates a third**, because the overdue-days comparison
downstream is consistent only while `due_at` stays on the application clock.

**Survey 3, recovery paths proven by nothing.** The operator's eight are
confirmed, three more are added, and the ranking is Phase 14's order. Ranks 1 to
3 are the restore, point in time recovery, and the `ALLOW_PRODUCTION_DB`
permitted path, and all three share the shape that cost four hours in September:
each is diagnosed from a place you can only reach if the thing already works.

## THE PATHS THAT EXIST ONLY FOR A FAILURE THAT HAS NOT HAPPENED YET

Operator instruction, 2026-09-13, named as the Phase 14 opener. It came out of
the production MFA lockout, and the question underneath it is sharper than the
incident: **which paths in this platform exist only for a failure that has not
happened yet, and are proven by nothing?**

The break glass was one. It was built in Phase 12 Section 1, reviewed,
documented at length, and never once run. When the operator needed it on
2026-09-13 the link did not appear, and every check that touched it was green,
because every one of them read the SOURCE. It is exercised now, by
`scripts/break-glass-audit.mjs`, which starts three servers with three
different values of the variable and walks a real enrolment through all three.

The rest of the list is below, and none of them is exercised today.

| Path | What it is for | What proves it now |
| --- | --- | --- |
| **The restore** | Rebuilding this schema and its data from a backup | Nothing. `migration-audit` replays the migrations into an empty database, which proves the SHAPE can be rebuilt and says nothing about a restore of data, of buckets, or of the auth schema. |
| **The queue resume** | Restarting a queue that has stopped, and draining a dead letter backlog | `queue-audit` covers enqueue, claim, retry and the dead letter write. Nothing has ever stopped a queue and started it again. |
| **The retention resume** | Restarting a retention run that died partway through | Nothing. `retention-audit` covers the floors, the manifest and the dry run. A run interrupted between two tables has never been resumed, and the manifest's behaviour on a half finished run is asserted by no check. |
| **The break glass** | Recovering an account that has lost its second factor and its codes | **Exercised, 2026-09-13.** 32 checks, three servers, three states of the variable. |

**Why this is a phase rather than four items.** Each of them is cheap to assert
badly and expensive to assert well, and the badly version is what already
exists: a check that reads the code and agrees with it. What each needs is a
harness that puts the system into the failed state and then uses the path, which
is what break-glass-audit does and what none of the other three has.

**The pattern to look for while building them**, because it is the one that cost
four hours: the diagnostic for a broken recovery path must not live behind the
door that path exists to open. `breakGlassStatus()` reported a malformed break
glass on the operator observability screen, which needs a full session, which is
exactly what somebody locked out does not have. The same shape is worth checking
for on the other three before anything else is built.

## A LONG PLAYWRIGHT HEAVY BOARD DIES, AND NOTHING KNOWS WHY

Operator instruction, 2026-09-13, after three suite runs in one session ended
mid-suite: "If it dies again, report what the suite says and what was running,
and add to BACKLOG what would make a long Playwright-heavy board survivable."

**What is known.** The server log ended CLEANLY each time, which the runner
itself says means something killed the process rather than it falling over. The
run with nothing else running beside it completed. So the operator's ruling,
that nothing runs beside a board, is the working mitigation and it is a
mitigation rather than a fix.

**What would make it survivable**, in the order they are worth building:

1. **A per audit timeout with its own verdict.** The runner has no ceiling on a
   single audit. A Playwright audit that hangs on a selector holds the whole
   board until somebody looks, and the fifty one minute hang recorded in
   `scripts/lib/portal-probe.mjs` is the precedent. A timeout that reports
   COULD NOT TELL for that audit and carries on would turn a dead board into
   one red row.

2. **Resume from where it stopped.** The suite runs 40 audits and the expensive
   half is the browsers. A run that died at audit 31 costs its whole cost again.
   A results file written after each audit, and a flag that skips what already
   passed, makes a death cheap rather than total.

3. **One browser for the whole phase.** `contrast-audit`, `mobile-audit` and
   `mfa-audit` each launch their own Chromium and each starts its own server.
   Three launches and three boots is three chances to lose a process tree on
   Windows, which is the platform `scripts/lib/dev-server.mjs` already carries
   two recorded defects about.

4. **Say what died.** The runner prints THE SUITE DID NOT RUN TO COMPLETION and
   names the server log. It does not name the audit that was running, its
   elapsed time, or the memory in use. All three are cheap and all three are
   what somebody asks first.

**Why it is not built.** It is harness work, and every hour of it is an hour not
spent on the platform the harness measures. It goes here rather than being done
now because the mitigation works: a board with nothing beside it completes.

### A MILDER RELATIVE, 2026-09-14, AND IT IS RECORDED AS UNEXPLAINED

**Not the same event, and the difference is the useful part.** The board RAN TO
COMPLETION: all 53 audits ran, 52 passed, and `mobile-overflow-audit` reported
**COULD NOT MEASURE** because its live half lost the server mid run. The suite
did not print `THE SUITE DID NOT RUN TO COMPLETION`; it scored the audit it could
not trust, carried on, and exited 1.

**That is item 1 of the list above, working.** A single audit losing the server
became one row rather than a dead board. The graceful degradation this entry asks
to be built already exists for an audit whose live half cannot reach a server,
and it is worth knowing that before building the timeout, because the shape is
proven.

**It did not recur.** The immediate re-run, environment verified clean first,
zero node processes and no held ports, passed all 53.

**What was tried, and what is NOT established.** Recorded as UNEXPLAINED rather
than as a flake, under the operator's standing instruction for `contrast-audit`.

- The environment was confirmed clean before the re-run: `netstat` showed nothing
  on the audit ports, `tasklist` showed zero `node.exe`.
- **A server was killed BY HAND immediately before the failing board.** The kill
  reported terminating PID 23056, "child process of PID 17936", and the parent
  wrapper was never confirmed dead. This file already records that `npx` wraps
  the real server and that killing one of the pair can leave the other. **That is
  a plausible contributor and it is not established**, because the board was
  started only after the port was verified free.
- `mobile-overflow-audit` is one of the audits that GREW on 2026-09-14: it walks
  every sitemap route plus 52 pages from the surface inventory at two widths, so
  it is among the heaviest Playwright consumers on the board. Resource exhaustion
  late in a long run is plausible and is **not established** either.

Two plausible causes, neither demonstrated, and the honest state is that nobody
knows which. It is written down at this length so the next occurrence is
recognised as a third instance rather than investigated from nothing.

## ONE PORTAL GATE IS DECIDED BY A ROLE NAME, NOT BY A GRANT

Found 2026-09-10 by the overnight sweep's Round 3, which opens one screen each
role is NOT offered and reads what happens. Full reasoning in
`docs/overnight-report.md` section 7.2; this is the pointer.

`src/app/portal/(app)/certification/page.tsx:38`

```ts
if (!can(actor, "evidence.capture") && actor?.role !== "admin") notFound();
```

The shell offers an administrator 26 of the 28 destinations in NAV, and
Certification is not one of them, because NAV gates it on `evidence.capture`
and only `field_tech` holds that grant. The page opens for an administrator
anyway, at HTTP 200. It is the one place in the portal where whether a screen
opens is decided by comparing a role KEY to a string; every other role name
comparison in the sweep is display rather than a door.

**Why it is not fixed.** It needs a ruling. Deleting the escape hatch is the
obvious change and it takes the screen away from administrators, which may not
be intended. Granting them `evidence.capture` instead gives them capture as
well as read, so the honest fix may be a new read grant, and inventing a grant
is not a thing to do unattended overnight.

## THREE COMPLIANCE SENTENCES ON THE SIBLING SITES, FOUND OVERNIGHT

Found on 2026-09-10 by the overnight sweep's Round 2, which reads the three live
deployments signed out and matches them against `scripts/lib/regulatory.mjs`,
the declaration both gates are stated in.

**The reasoning lives in two briefs, one per sibling repository, and they are
the first item for those sessions:**

- `docs/brief-sealedengineering.md`
- `docs/brief-stampmyplans.md`

Each quotes its sentences exactly, with the paragraphs around them, says what is
wrong with each one and what this sweep did NOT check on that site. Full quotes
also appear in `docs/overnight-report.md` section 3a. This is the pointer and
not a third copy.

**Why it is not fixed here, and will not be.** Operator ruling, 2026-09-10: the
sibling sites are not touched from this repository, ever. The briefs are carried
across by hand, into those repositories, in those sessions.

| Where | The sentence | The pattern |
| --- | --- | --- |
| sealedengineering.com/ | "Engineering work is performed under the license and registration of 254 Engineering Services LLC." | states the engineering is being carried out now, passive |
| sealedengineering.com/contact | "All engineering work is performed under that entity's license and registration." | the same, but the pending disclosure is on the next line |
| stampmyplans.com/terms | "we decline work outside the competence of our engineers" | plural engineer fiction |

**The decision that would be made, recorded rather than taken.** The third is
the sharpest: "our engineers" states a fact about staffing, and no licensed PE
is on staff. The second is arguably already honest, because "Firm registration
pending with the Texas Board of Professional Engineers and Land Surveyors"
follows it immediately. The first is the same sentence as the second WITHOUT
that adjacent qualifier.

**What this repository can and did do about it.** Round 2 originally carried
seven hand written patterns of its own and found only the third. Replacing them
with the declared twenty two found the other two on the first honest run, which
is the argument for the declared inventory idiom made on a live deployment
rather than in a test.

## SECTION 4'S SECTION 0: FOUR DEBTS, AND THEY ARE ALL THE SAME DEBT

Ruled at the gates of Phase 12 Section 3. All four are taken at the START of
Section 4, before its own work, rather than folded into a merge.

**They are one pattern: the harness saying something ACCIDENTAL instead of
something true.** Each of the four is a check or a record that answered a
narrower question than the person reading it would assume, and in three of the
four the answer was right for reasons nobody had stated.

| # | The debt | What it says accidentally |
| --- | --- | --- |
| 1 | Nothing on the board goes through the queue's door | 148 checks about a queue, none of which claims a job |
| 2 | The schema fingerprint's four blind spots | "the schema matches", meaning only its column shapes match |
| 3 | `mobile-overflow-audit` has no third verdict | "this page overflows", meaning the page did not load |
| 4 | Line endings decide what a source check matches | "the code says this", meaning the file arrived this way |

### THE 35 EMAILS, 2026-09-09, AND THE ONE THING THAT IS STILL OPEN

**What happened.** The first version of `scripts/queue-audit.mjs` enqueued its
probes as the oldest eligible work, which was right, and then called `runBatch`
several times, which was not. `runBatch` claims BATCH_SIZE rows of ANY kind.
Once the probes were consumed every later call took backlog, and 35 `email.send`
jobs that had been sitting pending on development since 2026-09-04 ran for real:
18 `apply.notification` to `ceo@36west.org` and 17 `apply.confirmation` to
`forms.audit@254engineering.com`. **Nobody outside the firm received one, and
that was luck rather than design.**

It is the second time in one day. The retention dry run earlier did the same
thing and sent twenty.

**What is closed.** Three things, and each answers a different question.

- `eng_jobs.effect_mode` (migration 0038) puts on the ROW what a job is
  permitted to do, so it stops being a property of whichever process ran it.
- `ourBatch()` in queue-audit REFUSES to run a batch unless every row the claim
  would take belongs to that run. Section 3 already ruled that a board must
  refuse to drain over a backlog; this file did not carry the rule and now does.
- Development's waiting jobs of every outward-reaching kind were marked
  `no_external_effect`: 347 `email.send`, 54 `notification.deliver`. Nothing was
  deleted and nothing was marked done. queue-audit asserts that none is ever
  `live` again, so the hazard cannot quietly return.

**What is still open, and it is the reason this entry exists.** The backlog
itself, and the fact that **it regenerates on every board run**.

Development is carrying **525 pending jobs** from months of audit runs, 133 of
them `report.export` still marked `live`, and nothing on development ever drains
the queue. Marking the waiting ones suppressed fixed the rows that existed and
not the source: `forms-audit` walks the real application form, the application
enqueues a real `email.send` at `live` because that is exactly what it should do
for a real submission, and four more appeared while this was being written.
queue-audit caught them in the act, which is the check working, and it means the
check goes red on the board after next unless somebody keeps sweeping by hand.

The options, and each has a real cost:

- **Drain it under suppression on a schedule.** Cheapest, and it makes
  development's queue behave like a queue instead of a midden.
- **Let retention sweep `eng_jobs` on development.** The declaration already
  permits deleting from `eng_jobs`; nothing schedules it.
- **Suppress outward-reaching kinds by default when the deployment is
  development.** Tempting and the most dangerous: it makes production and
  development behave differently on the one path where a silent difference
  means a customer never hears from the firm.

**Nothing is done here without a ruling.** Draining is a decision about somebody
else's queued work, even when that somebody is an audit from last Tuesday, and
the third option changes what the platform does depending on where it runs.

### RETENTION: 45 TABLES ARE KEPT BECAUSE NOBODY HAS RULED, NOT BECAUSE SOMEBODY DID

Operator ruling, 2026-09-22. The questions for the engineer of record are in
`docs/retention-questions-for-the-engineer.md` and this is the pointer, not a
second copy of them.

Read from `src/lib/retention-policy.ts` on 2026-09-22: of 81 declared tables, 45
are `kept_pending_counsel`, 26 are `kept_forever`, 8 are not records, and 2 have
a real floor. Only the last two rows are decisions. The 45 include the
responsible charge log, evidence items, payments and the audit trail, and they
are kept indefinitely because the question has never been put to anybody.

**The document is questions and carries no answers on purpose.** Nothing in this
repository states what TBPELS requires or what the liability cover implies, and
the one mention of ten years in this file is a design rationale that cites no
rule and is not evidence of a period.

**It goes to the engineer separately from any protocol approval**, so that his
approval stays a single act about a single document. Not sent; it awaits the
operator's review.

### BULK TABLE ACTIONS: TWO OF THE THREE DRAWN ACTIONS NEED A RULING

Phase 12 Section 4, Section 1. The full reconciliation is in
`docs/bulk-actions-reconciliation.md` and this is the pointer, not a second copy
of it.

The approved prototype draws a selection toolbar on the Files screen with three
buttons: Export, Assign, Dispatch. Read against the code as CLAUDE.md section 2c
requires, they describe three different situations.

- **Export** is a capability the platform does not have and can have. Built in
  Section 1.
- **Assign** is an operation this platform deliberately does not have. Nothing
  gives a file to a person; both `assigned_engineer_id` and `assigned_tech_id`
  are written only when somebody ACCEPTS work. The engineer half is the record
  of responsible charge, which 0039 has just made a RESTRICT foreign key.
  **Refused unless the operator rules otherwise**, and the refusal belongs in
  Section 2 as a thing bulk must not do.
- **Dispatch** is half real. Sending offers exists; sending them for many files
  means choosing technicians without a person looking, which is a decision about
  who gets paid. **Needs a ruling** on the selection rule before it is built.

### B2B CSV IMPORT: THE FILE UPLOAD IS DEFERRED, THE DEFECT IS NOT

Phase 12 Section 4, Section 1. Full reasoning in
`docs/bulk-actions-reconciliation.md` section 5; this is the pointer.

Most of a CSV import has existed since Phase 8: `/account/order` takes pasted
properties, one per line, and `splitBatch` prices and qualifies each. What is
missing is a FILE, a header row and a column mapping.

**The live money defect that parser had is fixed** and is not what is deferred:
it split on commas, so an address with a suite number put a city in the county
column, and the county decides the coastal surcharge and the protocol.

**Deferred because a file brings its own questions**, none of which the defect
should have waited behind: which encodings, what happens to a header row
somebody did or did not include, whether a column mapping screen is needed, and
what a five thousand row file does to one request.

### BULK MESSAGING: REFUSED, AND WHAT IS ACTUALLY WANTED EXISTS

Phase 12 Section 4, Section 1, refused at gate 1's reconciliation. Reasoning in
`docs/bulk-actions-reconciliation.md` section 4.

A thread hangs off a FILE and its messages are the record of what the firm told
a client about that client's job. One sentence posted into fifty of them is a
statement about fifty pieces of work by somebody who read none of them, and it
reads to each recipient as being about their property. Same shape as the Assign
refusal: the bulk action is not the single action many times, it is a different
act that resembles it.

**What is wanted is almost certainly an announcement**, and `ops-announce.ts`
is already that. Nothing is being built here; the entry exists so the next
person asking for bulk messaging finds the reasoning rather than the gap.

### THE MACHINE CLOCK WAS 85 SECONDS AHEAD. RESYNCED 2026-09-11; THE DURATION ARITHMETIC IS STILL OPEN

Found by `queue-audit` on 2026-09-09, measured rather than guessed: a row is
inserted, the database's own `created_at` default is read back, and the gap is
reported with the round trip stated so the figure's precision is honest.

**Why it matters.** Everything about the queue is decided by the DATABASE's
`now()`: which rows are eligible, whether a lease has expired, when a retry may
run. Everything the application stamps is written with THIS machine's. An 85
second gap means a job enqueued to run now is ineligible for 85 seconds, and a
lease that has expired here is still live there.

It has already produced two defects. Phase 8 Section 2 found four jobs enqueued
and claimed a moment later that were claimed by nothing, and `ops-jobs.ts`
carries that lesson: `run_after` is only written when a delay was actually
asked for, so the column default applies and the DATABASE stamps it. Section 4
found the second: a probe lease written at "a minute ago" on this machine had
not expired on the database, and the audit reported that a crashed worker's job
is never reclaimed. It is. The check was measuring the gap between two clocks.

**RESOLVED ON THE MACHINE, 2026-09-11.** W32Time was running and had never once
synchronised: leap indicator 3, stratum 0, no last successful sync, and
`Source: Free-running System Clock`, which is why a bare `w32tm /resync` could
not fix it and why the first attempt did not take. A manual peer was configured
and the service restarted. Verified independently rather than from the service,
three HTTP `Date` headers reading inside one second, and `queue-audit` then
reported 0s ahead of the database against 85s before. The Section 4 merge was
held until that check was green, which is the whole argument for the check.

**The operator resynced the clock.** The code consequence was ruled
separately and is done: `src/lib/db-now.ts`, and 68 observed timestamps across
26 files now carry the string `now`, which Postgres resolves to
`transaction_timestamp()`. No recorded moment comes from a process clock any
more. Proven end to end rather than from documentation: a row written through
PostgREST came back stamped 85 seconds behind what this machine would have
written.

**What is still open is narrower and it is not about this laptop.** A DURATION
computed as (local now minus a database timestamp) still carries whatever gap
exists, and `ops-engineer` computes review `minutes` that way. With a synced
machine that is seconds; on a serverless instance that came up moments ago it
is whatever NTP has managed. Moving it needs the arithmetic to happen in the
database, which is an RPC, and it is a smaller prize than the timestamps were.

### fp-at.mjs MOVED TO scripts/fingerprint-at.mjs. DONE 2026-09-11

Recorded here rather than deleted because the entry above it in git history
explains why a tool at the repository root was a defect, and an item that
vanishes looks like one nobody ever raised. It now lives at
`scripts/fingerprint-at.mjs` with a header saying what it is for, and it was
run from its new home and reproduced the ledger figures for 0041 exactly.

## SIX OF THE SEVEN LAUNCH CONDITIONS ARE UNMET, AND EACH IS SOMEBODY'S TO CLEAR

The compliance gate became seven named conditions on 2026-09-11. Six are
outstanding. **The full reasoning for each is in `docs/launch-readiness.md`** and
is not repeated here; the operator's live view is `/portal/launch`, which renders
the gate's own answer.

What is open, and who clears it:

- **`operating-name`** is the one holding the gate. TBPELS issued F-29811 to 254
  Services LLC and all three sites hold out as 254 Engineering Services. Cleared
  by an assumed name filing plus TBPELS acknowledgement, or by renaming the
  entity. The operator's.
- **`stripe`** the account IS 254's, `acct_1UFmIjA2kbTZN5C3`, confirmed
  2026-09-22 against Production's publishable key. **Corrected: this line said
  "rather than Reyna Pay", copying a 2026-09-11 sentence nothing re-checked.**
  What it still needs is the legal business name VERIFIED, which waits on a
  cropped screenshot, and one real charge and its refund with both recorded.
  Preview did hold live Reyna Pay keys until 2026-09-21; that is separate and
  is in `src/config/credential-inventory.ts`. The operator's.
- **`protocols`** needs one protocol per offered service line, approved by the
  engineer of record. `approvedProtocols` is empty, so all nine lines are a
  waitlist. **Blocked on hiring a PE**, which is the second gate.
- **`phone`** needs a real `FIRM_PHONE`. The operator's, and it is a commitment
  to answer it.
- **`switch`** is the operator's deliberate last act and is correctly last.
- **`recovery`** is CLEARED, 2026-09-10, with its limit recorded: it restores all
  five applications on the shared project or none.

**Nothing here is a defect.** These are conditions on a firm, recorded so that
the answer to "why will the gate not open" is a sentence rather than an
investigation.

### THE LEGAL ENTITY NAME ON THE SITE IS NOT THE NAME THE BOARD REGISTERED

Found 2026-09-11. This is a SECOND name discrepancy and not a restatement of the
operating name one: that is about what the firm trades as, this is about what the
firm IS.

  business.legalName        254 Engineering Services LLC
  F-29811 issued to         254 Services LLC

`business.legalName` renders as **Legal entity** on /government, which is the
capability statement a government buyer reads, and in the footer copyright line
on every page of all three sites.

**Exactly one can be right,** and the answer is in formation documents nothing
here can read. Either business.legalName is wrong and the capability statement
has been naming the wrong company, or there are two entities and the
registration belongs to one while the website describes the other.

**Recorded rather than guessed**, in `legalEntityMatchesRegistrant` in
`src/config/credentials.ts`, with both names written out. compliance-audit
asserts the record names them and stays true of the values as they are today, so
it cannot be resolved by editing one string and assuming the other followed.

**Deliberately not an eighth launch condition.** The gate already will not open
on the operating name, and a second condition for the same underlying fact would
make clearing one look like progress while the other silently holds. The full
reasoning is in `docs/launch-readiness.md`.

**This is the operator's to answer.**

### The sibling repositories do not compile until they answer the protocol question

`orderBlockedReason` in `data/catalog.ts` gained a REQUIRED third parameter,
`hasApprovedProtocol`. That file is synchronized verbatim into sealedengineering
and stampmyplans, so both will fail to compile on the copy until each passes its
own answer.

**That is the intended failure mode and not an oversight.** Either default would
be wrong invisibly: true lets a sibling sell a line it cannot dispatch, false
silently refuses every order on a launched site. A required parameter makes the
question loud and early. The reasoning is written above the function.

## SOC 2 READINESS: 21 GAPS, AND THE FIRM IS NOT COMPLIANT

Phase 12 Section 6 built the evidence pack. **The full register is in
`docs/soc2-exceptions.md` and the controls are in `docs/soc2-readiness.md`,
both GENERATED by `npx tsx scripts/soc2-evidence.mjs`.** Do not edit either by
hand; `soc2-audit` fails the board if you do, and the reasoning is not repeated
here because two accounts of one finding are two accounts that will disagree.

What is open, in the order an auditor asks for it:

- **No observation window, no customers, one engineer.** The firm could be a
  candidate for a Type I report at best, and only once it has a customer.
- **No access review attestation.** The report generates and says Attested by
  NOBODY. The recurring half is blocked on the system actor below.
- **One person holds every credential and approves every change.** No
  segregation of duties is possible at this headcount.
- **The platform cannot raise work for itself**, because no system actor
  exists. Needs the operator's word: a new door in the authorisation model.
- **The restore path has never been exercised**, and nothing this firm owns is
  written outside the provider.
- **No vendor inventory, no risk assessment, no penetration test, no secret
  scanning, and nobody reads the audit trail.**

**0042 is on development only.** The incident table ships empty because no
incident has occurred. It reaches production on the operator's word, like every
other migration.

## 0042 IS ON MAIN AND PRODUCTION DOES NOT HAVE IT

**`schema-ledger-audit` is red on this, and it is right.** 0042 was applied to
development only under Phase 12 Section 6's overnight limits, which forbid
touching production, and its ledger entry says `production: null` as a decision
rather than an omission. Section 6 then merged, and merging is the moment a
pending migration stops being allowed to be pending.

**The operator applies it.** apply_migration against the shared production, read
back both fingerprints, write the date into `supabase/applied.mjs`. Expected:
shape `11a709155214441ec2b7c3b382f6e17f` across 1,030 columns and 824 behaviour
facts. Judge the live read-back on the fact COUNT and the per-kind figures, per
the amended stop condition of 2026-09-12.

**Neither the ledger nor the check was touched.** Editing either would turn a
true red into a quiet lie, which is the failure this check was built for after
0023 diverged the first time. Full context in `docs/phase-13-report.md`.

### 4. Line endings, and the cause as well as the symptom

Operator ruling, 2026-09-09, after the board on main failed on a check that had
passed on the branch with no change to the code.

**The symptom** is fixed: `scripts/lib/read-source.mjs` normalises at the read
and `retention-audit` goes through it. **Every other audit that matches across
lines still uses `readFileSync` directly** and has simply not been unlucky yet.

**The cause is not fixed.** The repository has no `.gitattributes`, so a
checkout materialises CRLF while every patch script in this session writes LF,
and the same file has different bytes depending on how it last arrived.

What Section 4 does, in ONE commit:

- `.gitattributes` declaring `text=auto eol=lf` for the repository, so a
  checkout produces the bytes the session writes;
- the renormalisation, with **what it touched stated** rather than left as a
  diff nobody reads;
- every audit matching across lines moved to `readSource`.

Both halves, because the helper saves the audits that use it and the next reader
who does not is saved by luck. A check whose answer depends on how the file
arrived on disk says nothing about the code.

### The schema fingerprint has four blind spots, and a second one closes them

Operator ruling, 2026-09-09. **At the start of Section 4**, not mid-merge.

The fingerprint in `supabase/applied.mjs` is `md5` over
`table_name.column_name:data_type:is_nullable` for every `eng_` table. It is a
good measure of SHAPE and it cannot see four kinds of change, every one of which
this section shipped:

| Blind to | Shipped by | What was read back instead |
| --- | --- | --- |
| A constraint's delete action | 0030, SET NULL to RESTRICT on both ledgers | `pg_constraint.confdeltype`, and a live refusal |
| Triggers and functions | 0032, seven triggers and two functions | `pg_trigger` and `pg_proc`: 55 to 56, 10 to 12 |
| Indexes | 0037, a unique index on `lower(email)` | `pg_indexes` |
| Seeded reference rows | 0018, and 0030's `retention.execute` grant | a row count on `eng_role_grants` |

Four migrations in one section whose correctness the ledger's own number could
not confirm. The number was right every time and it was answering a narrower
question than anybody reading it would assume.

**What is to be built.** A SECOND fingerprint, derived from the catalogue,
covering constraint delete actions, triggers, indexes and seeded reference rows,
recorded beside the first in every ledger entry from then on. The first is
**kept**, because it already describes the whole history above and replacing it
would make every entry before Section 4 unverifiable.

**Until it exists**, every ledger entry for a migration the first fingerprint
cannot see states what was read back instead. 0030, 0032, 0033 and 0037 already
do; that is the standard the next one meets.

### Every audit matching across lines is sensitive to line endings

Found on the board on MAIN, 2026-09-09, after the merge and after eight
migrations had already gone to production.

`retention-audit` asserts that the one DELETE in `ops-retention.ts` sits inside
the mode check, with a pattern spanning two lines. It passed on the feature
branch and failed on main. Nothing about the code had changed: node had written
the file with LF while working on it, and `git checkout main` materialised the
same bytes with CRLF, so `{
s*const` no longer matched.

**A check whose answer depends on how the file arrived on disk is worse than a
check that is merely wrong.** It passes for one person and fails for the next
with nothing to argue about between them, and it says nothing about the code
either way.

`scripts/lib/read-source.mjs` is the fix and retention-audit uses it. **Every
other audit that matches across lines still uses `readFileSync` directly**, and
a crude count says most of them match multi-line patterns somewhere. None has
failed this way yet, because the files they read have not happened to change
endings; that is luck rather than a property.

What it needs is a sweep: every `readFileSync` in `scripts/` whose result is
matched against a pattern containing a newline moves to `readSource`. It sits
with the other two Section 4 harness items, and like them it is about the
harness saying something true rather than something accidental.

### mobile-overflow-audit reports a page that did not load as an overflow

Recorded 2026-09-09. On board 11 it failed with:

    FAIL: /portal/login @360 (did not load)
    - /portal/login @360: did not load (page.goto: Timeout 45000ms exceeded.)

`mobile-audit` loaded the same screens in the same run and passed 200 checks,
and board 12 was green with no change to that page. It was the server compiling
under load on the first route that audit touches.

**A page that could not be reached is not a page that overflows.** CLAUDE.md
section 6c already rules on this: UNREACHABLE IS NOT FAILED, and an audit whose
subject cannot be reached answers COULD NOT TELL. `sister-intake-audit` carries
that three way verdict; `mobile-overflow-audit` does not, so a load timeout
becomes an overflow finding and a red board that means something else.

Not fixed here, deliberately: the change is to an audit's verdict handling and
this branch was at its merge when it surfaced. What it needs is the same three
way answer, and a retry before it gives up, because one 45 second timeout on a
cold route is not evidence about a layout.

## The queue: nothing on the board goes through its door

Operator ruling, gate 2 of Phase 12 Section 3, and it is the first item of
Section 4 because bulk operations are what put real volume through that door.

**The fixture lesson at the queue level.** `jobs-audit` runs 148 checks over the
queue and never invokes a handler. It reads `runBatch`'s SOURCE TEXT for the
properties it asserts, that the lease is released, that an unregistered kind is
fatal, that a dead job is logged, and it calls `handlerFor(kind)` only to inspect
`idempotency`. Every check calls the function; none goes through the door a real
job goes through.

| Kind | `run` invoked by the board | Through `eng_claim_jobs` |
| --- | --- | --- |
| `email.send` | no | no |
| `notification.deliver` | no | no |
| `evidence.thumbnail` | no | no |
| `document.binder` | no | no |
| `statement.issue` | no | no |
| `orders.reconcile` | no | no |
| `metrics.rollup` | no | no |
| `errors.alert` | no | no |
| `report.export` | no | no |
| `retention.sweep` | yes | see below |

`runBatch` is called in exactly two places in the repository:
`src/app/api/cron/jobs/route.ts`, which is production, and
`scripts/retention-dry-run.mjs`, which is run by hand and is not in the suite.
The claim path, the lease, `nextState` and the dead-letter transition are
exercised on the board by nobody.

**What it already cost.** The handler is what writes the regulatory trail row for
a retention sweep, so the trail row was the one thing no check was reading, and
it was written with `actor_id: null` while the manifest beside it named who
asked. Found by reading the two tables side by side, not by any check.

**Not widened here.** One handler is exercised, and its comment says it is the
only one so nobody reads it as coverage. Nine remain, each declaring an
idempotency key nothing has ever exercised.

## Retention: what Section 2 built, and the four things it deliberately did not

Recorded 2026-09-09. The machinery is complete and nothing starts a run by
itself. The full reasoning for each rule is in `src/lib/retention-policy.ts` and
in the header of `src/lib/ops-retention.ts`; these are pointers.

### Retention has no screen and no schedule, on purpose

A retention pass is planned and enqueued by hand:

```
npm run retention-dry-run
```

There is no cron entry and no operator screen. A pass that ran itself on a timer
before anybody had read one is exactly what the operator's dry-run-first ruling
exists to prevent, and a screen that starts one is a screen somebody clicks.

What closing it needs, in this order: a run somebody has read on development, a
run somebody has read on production, and only then a schedule. The screen is the
smaller half, and it belongs with the customer-side deletion request screens
below rather than on its own.

### The customer side of retention is not built

Phase 12 Section 3's own Section 3. A customer asking to be forgotten produces a
TASK rather than a deletion, and the screens that take that request, under
customer service and using the suppression permission, are not built. Nothing
today records such a request except a suppression, which is a narrower thing: it
stops marketing and does not claim to delete anything.

### Forty one tables are kept with no period, and the question is not with us

`retention-policy.ts` declares 41 of 73 tables `kept_pending_counsel`. That is
not a placeholder for a number somebody forgot: the repository states no Texas
retention period anywhere, and the published privacy policy already promises
that engineering records are kept for as long as Texas requires, so a floor set
here could make a published policy false. Retention treats that state exactly as
kept forever. The question is with counsel and TBPELS, and the declaration says
so per table rather than in one place.

The one "ten years" in this repository is a design rationale about the
responsible charge log outliving an engineer's employment. **It cites no rule and
must not be used as a period.**

### Development's queue holds 399 pending jobs and nothing drains it

Found 2026-09-09 while running the first retention dry run, and it cost twenty
real emails before it was understood.

Nothing schedules the queue on development, so every audit run that queues an
email adds a row that stays pending forever: 307 `email.send`, 54
`report.export` and 38 `notification.deliver`, the oldest from 2026-09-04. The
first version of `retention-dry-run` called `runBatch` to watch its own job
finish, the worker claimed the twenty oldest rows of any kind, and **Resend
accepted every one of them.** Application notifications for probe applicants
went to the firm's own address.

The script now counts what else is waiting and refuses to drain over a backlog,
which fixes the tool and not the queue. The queue itself is still a pile of work
that will all run the first time anything drains it.

**Half of this is closed, 2026-09-09.** The operator refused "development does
not queue email" for the reason that makes it tempting: it would make
production and development behave differently on the one path where a silent
difference means a customer never hears from the firm. What was ruled instead
is suppression BY ACTOR, and it is built: `src/lib/fixture-identity.ts`, read
by `queueEmail` from the message's own `to` and `replyTo`, so work about a
person who does not exist is `no_external_effect` at creation and work about a
real one still sends. It needs nobody to remember, which is the property that
matters, because remembering has now failed twice at a cost of 55 emails.

**What is still open is the pile itself.** 526 rows that predate the rule, and
the question is unchanged: run them or mark them dead. Nothing here decides
that, because it is a decision about somebody else's queued work even when
that somebody is an audit from last Tuesday. `queue-audit` now REFUSES TO
START if any outward reaching job it did not create is claimable, so the pile
cannot hurt anybody while the decision waits, and it says so loudly rather
than working around it.

### What development now carries permanently, and why each row is there

Recorded 2026-09-09, updated after 0032. None of this is a leak. All of it is
the cost of records the database refuses to delete, and it is written down so
the next person counting rows on development knows what they are looking at.

**Retention manifests.** Development holds well over a hundred, every one a dry
run, none deletable. Three are written per `retention-audit` run and one per
table by `retention-dry-run`. Since the gate 2 ruling every plan nobody ran is
`abandoned` rather than left at `planned`, so none of them reads as a deletion
still intended, and every one names its origin in `actor_role`. **They still
accumulate.** What that needs is a decision between exercising the plan path
against a replayed database, the way `eng_partner_entries` has been since 0019,
and accepting the rows on the grounds that a manifest is small and a development
database is not a record of anything.

**Three rollup rows for 2019-03.** `retention-audit`'s fixture. 0032 stopped
`eng_metrics_daily` rows being deleted, so they persist; the upsert is on
`(day, metric)`, so the same three are rewritten rather than added to, and the
audit asserts the count is exactly three.

**One standing demonstration engineer, client, priced file and ledger entry.**
`scripts/lib/standing-demo.mjs`, shared by `dashboards-audit` and `demo-audit`.
Created once, reused, its period moved forward by UPDATE. Both audits assert the
production ledger's row count did not grow.

**Nine production ledger rows that cannot be removed**, and what each is.

Two are orphans from the one board run between 0032 being applied and the audits
being fixed: $888.00 and $777.00, left by the per-run fixtures whose teardown had
stopped working. The second has no file at all, which is the unscopable money row
0030 exists to prevent, arriving through a fixture rather than through a deletion.

Six more are the SAME standing fixture inserted over and over, $888.00 each, by
the runaway described below: `maybeSingle()` answers PGRST116 for a multiple
match, the lookup discarded the error, the failure read as "not found", and every
run after the first duplicate added another.

One is the standing fixture itself, which is meant to be there.

**None of them moves a figure, and that is checked rather than assumed.** Every
one belongs to a profile carrying `is_demo`, and the production report scopes on
`eng_profiles.is_demo` rather than on the file, so the two with no file are
excluded by the same filter as the rest. demo-audit proves it from the standing
row directly: the report names it with demonstrations included and does not name
it without. The margin and revenue figures read the file, and the file carries
`is_demo` too.

What they cost is clutter in a table nobody can tidy, on development only.
Production holds none of this: it has no ledger rows at all.

### A cleanup nobody checks reports success by not speaking

Recorded 2026-09-09 and it is a defect CLASS rather than an instance, which is
why it has its own entry.

`.delete()` on the Supabase client RETURNS an error rather than throwing one.
Three teardowns in this repository called it and never looked: `dashboards-audit`,
`demo-audit` and `seed-field-demo`. When 0032 attached delete refusals to the
money and consent records, all three stopped working and **two of them went on
reporting green**, while development quietly gained an orphaned ledger entry and
its profile and file on every board run.

Nothing in the suite looks for this shape. What closing it needs is a sweep of
every `.delete()` in `scripts/` for a discarded error, and a rule that a teardown
either asserts its own effect or says what it kept. The three above now do.

### An execute run has never happened anywhere

Every run so far, on development and in the audit, has been a dry run. The
prelaunch gate makes that structural rather than a habit: `executeAuthority`
refuses to mint the authority to delete while `isPrelaunch()` is true, whoever
is asking. The first execute run is therefore a thing that happens after launch,
after a dry run somebody has read, by an administrator, and it will be the first
time the delete line in `runRetention` has ever run against a real row.

## A customer link cannot be revoked, and lives 120 days

Recorded 2026-09-08. Accepted by the operator as the code behaves, and not being
fixed now.

Each customer email mints its own status token: `issueCustomerLink` only
INSERTs, and nothing anywhere in the codebase sets `revoked_at` on
`eng_customer_access`. The upside is the one that was asked about and it holds:
every token stays valid to its own expiry, so an older email in a customer inbox
is never silently killed by a newer one.

The cost is the other half of the same fact. **A link that is forwarded, leaked,
posted in a support ticket or left in an inherited mailbox works for 120 days
and there is no way to stop it.** The column exists and is read on every
resolve, so the reader honours a revocation; nothing can write one. The order
status page is deliberately narrow, it shows no file number, no technician and
no internal event, so the exposure is one property address, one price and one
timeline. That is the reason this is a recorded risk rather than an urgent one.

What closing it needs: something that writes `revoked_at`, a reason to write it
from, and a decision about whether issuing a new link should revoke the previous
one, which would reintroduce exactly the silent death that was rejected.

## A phone in job reaches payment with no refund disclosure: THE DISCLOSURE AND THE FEE ARE WRITTEN; NO CATALOG SNAPSHOT

**Confirmed on main `2f06c26`, 2026-11-19** (`docs/master-undone-2026-11-19.md`
section 7): `createOrderForFile` in `src/lib/ops-job-billing.ts` writes
`refund_disclosure` and `inspection_fee_cents` (lines 260 and 261, from
`475a5af`, 2026-09-08), so a phoned-in customer is told the terms and a refund
can be worked out. It still writes no `catalog_snapshot`, which is the one part
of this entry that is open; nothing found today reads that column for a phoned
order.

Found 2026-09-08 while porting the email design, and it is a CHECKOUT defect
rather than an email one. Operator ruling: it belongs at the top.

There are two ways an order is created. `ops-intake.ts` builds one from the
catalog and writes `refund_disclosure` in the same insert that sets
`awaiting_payment`, so a customer ordering online is always told what happens to
their money before they pay. `ops-job-billing.ts` raises one against a file for
a job taken over the telephone, and writes no disclosure at all. It also writes
no `inspection_fee_cents` and no `catalog_snapshot`.

**What that costs, concretely.** The customer is emailed a payment link and pays
without ever being told the refund terms, while the online customer is. And
because the inspection fee is absent, `refundFor` reaches its "refuses to
compute" branch the moment a technician has attended and the engineer declines,
so the refund cannot be worked out at all and has to be settled by hand.

**Why the email does not paper over it.** `order.confirmed` carries the stored
disclosure verbatim and says nothing when there is none, which is correct: an
email must not invent the terms somebody was never given. That correctness is
what makes the gap visible rather than what fixes it.

Not fixed here because the fix is a decision about what a phoned in job
discloses and when, which is the operator's and touches money.

## onboarding-welcome, waiting on self service accounts

Recorded 2026-09-08. One of the thirteen templates in the approved email design,
classified as describing a real event and then found to have no event to hang
off.

The design shows a customer account welcome: track files, download sealed
letters, manage billing. The surface exists at `/account`, `issueCustomerToken`
exists, and `/account/set-password` exists. **Nothing creates a customer user.**
`issueCustomerToken` has zero callers, so there is no moment at which this email
could be sent.

It belongs to Phase 13 self service accounts, which is the work that would make
the event. Building the email first would mean inventing an account creation
flow to justify a template, which is the wrong way round. The reference file
stays in `design-reference/emails/` so the design is not lost.

The customer half of the email port is therefore three templates, not four.

## Audits that still fail red when run standalone with no server

Recorded 2026-09-08. Operator ruling: unreachable is not failed, and an audit
whose live half cannot run reports COULD NOT TELL and exits zero.
sister-intake-audit carries that verdict now. These do not, and each records a
FAIL when nothing is answering on BASE_URL:

  asset-audit, bucket-roundtrip, coverage-audit, cta-audit, forms-audit,
  link-map, messaging-audit, placeholder-audit, preflight-audit,
  preflight-harness, registry-audit, seo-audit, shots, voice-audit

**Re-read 2026-11-27 against main `99103d0`: ten of the fourteen now say COULD
NOT TELL**, each through `scripts/lib/reachable.mjs` or its own verdict:
asset-audit, coverage-audit, cta-audit, link-map, messaging-audit,
placeholder-audit, registry-audit, seo-audit, voice-audit, and forms-audit, the
last of them on `fix/forms-audit-could-not-tell`, which asks before its browser
starts and before anything is submitted. **Four still do not:**
bucket-roundtrip, preflight-audit, preflight-harness and shots. The two
preflights exist to say whether a server is up, so whether they should is a
question rather than a gap.

The reason this is recorded rather than urgent: inside `npm run audit` it does
not arise. The runner starts its own server, re-checks it between phases, and
prints THE SUITE DID NOT RUN TO COMPLETION rather than a list of content
failures, which is the same protection at the suite level. The gap is a
STANDALONE run, which is how any of these is usually run while working on it,
and the cost is a red mark that means nothing and teaches somebody to skim past
reds.

## Two self comparing checks left as recorded

From the audit survey of 2026-09-08, which went through all 47 audit and proof
scripts hunting checks whose expected value is imported from the module under
test. Seven were closed in the email design branch. These two stay, on the
operator ruling that both are mitigated, both are documented where they sit, and
neither is on a money or security path.

**scripts/jobs-audit.mjs:265.** The retry backoff floor is asserted as
`backoffMs(n) >= BASE_DELAY_MS / 2`, both from src/lib/job-rules.ts. It is a
ratio invariant, jitter never eats more than half the base, which is a real
property and holds equally if the base becomes one millisecond. The same file
already gets the ceiling right and explains why: line 243 compares against a
literal ONE_HOUR_MS rather than MAX_DELAY_MS.

**scripts/db-guard-audit.mjs:332.** `PRODUCTION_GUARD_FIX.includes(PRODUCTION_EXPECTED_REF)`,
both from src/lib/db-guard.ts. Mitigated eighteen lines later at 350, which
cross checks PRODUCTION_EXPECTED_REF against scripts/lib/db-target.mjs, an
independent source. Every other use of those constants in that file asserts a
hand written property.

Also from the same survey and NOT a finding, recorded because it looks like one:
`scripts/lib/role-total-functions.mjs` compares roleLabel, homeFor and
actionsFor to fields of DEFAULT_ROLES, and those functions are DEFAULT_ROLES
lookups. It was tested rather than read: breaking the lookup so it always misses
fails the check and names four of the seven roles. DEFAULT_ROLES is a
DECLARATION, agreeing with it is the assertion, and that is the distinction now
recorded in CLAUDE.md.

## The email design port does not merge until support@ is proven to receive

Merge gate, operator ruling 2026-09-08. Every template except four now replies
to support@254engineering.com. The operator has confirmed the mailbox exists and
is monitored; what is NOT yet proven is that a reply to a message this firm
actually sent lands there.

The gate: the operator replies to a preview send from their phone, and that
reply is confirmed to arrive. Until then the port does not merge.

Stated as a gate rather than assumed because a reply-to that does not receive is
silent in exactly one direction. Nothing bounces to the firm, nothing appears in
any log here, and the only symptom is a customer who says they replied and heard
nothing back. It is not a thing an audit can check from this side.

**CLOSED 2026-10-04, AND IT HAD BEEN RIGHT AND IGNORED FOR TWENTY-SIX DAYS.**
This read: "Related and still open: info@254engineering.com is not a confirmed
mailbox and it is the mailto in the footer of every email this firm sends, as
`business.email`. That address is used across the website too, so changing it is
wider than the email port and is not done here."

Every clause was true. The operator ruled on 2026-10-04 that the mailbox does
not exist at all and that he reads `support@254engineering.com`, so
`business.email` moved and the footer now derives from the reply-to through
`footerEmail()`. The reasoning for the fix had been sitting in
`email-identity.ts` since 2026-09-08, this entry named the consequence, and
nothing compared the two values until a customer-facing email was read line by
line. **An entry that correctly describes a defect is not a check either**, and
the mechanism that closes it is the pinned literal in `seo-audit`.

## Where a customer email links, and the ruling that was revised

Recorded 2026-09-08. **Every customer facing email links to
`/order/<reference>?token=`, and nothing else.**

The operator first ruled these at `/account/orders/<reference>`. That was
revised on the evidence rather than on preference: `/account` is the B2B account
surface, `/account/orders/[reference]` renders a bulk BATCH scoped to
`me.accountId` and behind a login, and `eng_service_orders` says in its own
comment that a customer "is not a portal account: they never get one". The
ruled link would have sent one off customers to a login they can never pass.

The right destination already existed and predates both readings. The order
status page has been there since Phase 7 and states its own contract at the top:
the link is signed, emailed to them, and that is the whole authentication story.
Nothing had ever emailed it. `releaseForFulfilment` minted the token, wrote
`customer_link.issued`, and dropped it.

**There is no letter route and there will not be one**, so the sealed email
points at the status page where the uploaded document hangs. That defers to the
standing law in CLAUDE.md rather than restating it.

## Phase 12 Section 1 is on production and enrolled against

### The second factor is offered rather than demanded, and the requirement is still there

Recorded 2026-09-07, hours after the requirement shipped and was enrolled against. **Operator ruling:**
the default is optional, a person with no factor is offered enrolment and can
decline into the portal, and the per role requirement stays in the code and
stays enforceable. Migration 0025 moves `admin` and `engineer` to optional.
The reasoning is in `docs/mfa-design.md` section 5 and in the migration.

**0024 was not edited**, because it had already run against production and a
migration that changes after it has run is a migration nobody can reason about.
0024 keeps saying what it did and carries a pointer to 0025; nothing but that
comment was added to it.

**What is still true after this.** Anybody already enrolled is still challenged
for a code at every sign in, whatever their role now says, because the sign in
path reads enrolment before it reads the requirement. Nobody was un-enrolled.
Setting a role back to `required` is one update and turns on the same
enforcement that shipped in 0024, which `mfa-audit` proves on every run by
creating a role that requires a factor and requiring the portal to refuse it.

**CLOSED, confirmed on main `2f06c26` 2026-11-19:** the profile screen links
to `/portal/mfa/enrol` for anybody not enrolled
(`src/app/portal/(app)/profile/page.tsx:80`, since `46e840a`, 2026-10-06). The
paragraph below is the record. **The open item this leaves.** Voluntary enrolment from the profile screen is
still not built, so somebody who declines is offered again at their next sign in
and has no other way in. The enrolment copy says exactly that rather than
pointing at an account screen that does not exist. It is the natural home for
this and is not urgent while the offer repeats.

**The judgment call, disclosed.** An optional role gets a FULL session and is
merely sent to the enrolment screen, rather than a pending session plus a button
that promotes it. The second shape needs an endpoint whose whole job is
upgrading a half authenticated cookie, which would be the most attackable thing
in this flow and would put every still-required role behind it. Nothing is
withheld from somebody whose role does not require a factor, so nothing has to
be handed back.


### The second factor is live, and the first enrolment was a real one

Recorded 2026-09-07. The design and both operator rulings are in
`docs/mfa-design.md`; this is what actually happened.

**Enrolled on production**, by the operator, with Google Authenticator. The
camera acquired the QR on the first try, the code was accepted, the recovery
codes were saved, and the portal opened. Migration 0024 is applied and verified
against the replay, and the ledger says so.

**What that closes.** Every claim about this flow up to that moment was made by
a proof or an audit. Three of them could not be settled that way and now are:

  that a real authenticator accepts codes from this TOTP implementation, rather
  than only that it agrees with RFC 6238's published vectors;

  that a real camera acquires a QR from this encoder, rather than only that an
  independent decoder reads a clean bitmap of it, which is a different problem
  decided by module size, contrast and quiet zone;

  and that the enrolment ordering behaves for a person rather than a probe.

**What is still only proven by machine**, and is worth knowing: the challenge on
a SECOND sign in, the recovery codes actually working, and the break glass. The
audits exercise all three and no person has. The recovery codes in particular
are the ones nobody finds out about until they need them.

### The three roles with no dashboard, still open

Unchanged by the above and recorded separately under the role sweep: a
dispatcher, a salesperson and a customer service account get an honest empty
state rather than a screen built for a different job. The business question,
what each should see, is the operator's and is written out with each role's
grants beside it.

## The Phase 0 role union: one defect, six instances, swept

### RESOLVED: six total functions over three roles, in a platform that ships seven

Swept 2026-09-07 on operator instruction, after the fourth instance turned up on
its own. The instruction was the useful part: five was enough to call it a
pattern and search for rather than keep discovering.

**All six are the same shape.** A total function over `Role`, the union of the
three roles that shipped in Phase 0, written when three was the whole set.
Migration 0018 made roles rows and seven ship, so each of these silently stopped
being total.

| Where | What it did for the four newer roles |
| --- | --- |
| `ROLE_LABEL` | Rendered blank in the profile menu, the roster and the eyebrow |
| `readOpsSession` | Signed them out on their own next request |
| the account creation route | Refused to create them at all |
| `homeFor` | Returned `undefined`, so they signed in and landed nowhere |
| `portalInvite` | Told a dispatcher, in writing, that they were a Field Technician |
| `dashboardFor` | Served four roles the field technician's dashboard |

**Two of them are worth singling out.**

`portalInvite` is the only one that reached somebody outside the firm. The
route validates the role against `eng_roles`, correctly, all seven, and then
wrote `role as Role` to pass it into a template whose ternary fell through to
"Field Technician". The cast sat three lines below a comment explaining that
this same route used to refuse those roles.

`dashboardFor` had the widest reach and the smallest harm, and the difference
matters: every query in `techDashboard` is scoped to `actor.id`, so what those
four saw was an EMPTY technician dashboard rather than somebody else's data. A
wrong screen, not a leak.

**Why none of it ever surfaced.** The four newer roles could not hold a session
at all, so nobody could reach any of these code paths. **Repairing the session
on the same day is what made all of them reachable at once**, which is the
honest shape of the morning: one stale list was hiding five more, and they only
became findable when the first was fixed.

**The enabling mechanism was the cast.** TypeScript had every one of these
right. Six times somebody wrote `as Role` and switched it off. Every cast in
the tree is now gone, and `role-cast-audit` fails on a new one outside an
allowlist that starts EMPTY, because grandfathering the six that caused the
sweep would have kept the mechanism that produced them.

**And one assertion replaces six.** `roles-audit` now checks a property rather
than a list of functions: every shipped role gets a real answer from every
function that takes one, 5 functions by 7 roles, 35 pairs. The registry is
`scripts/lib/role-total-functions.mjs` and adding a function that takes a role
means adding it there, the same rule the surface inventory carries. Injection
verified on two of the six, each naming the exact roles and expected values.

**Two traps removed alongside them.** `ALLOWED`, a `Map<Role, Set<Action>>`
that nothing read and that looked exactly like the authoritative permission
lookup it used to be; and `navFor`'s unused role parameter, which forced every
caller to hold a value of the narrow union and was one of the pressures
producing casts.

### There is no dashboard for four of the seven roles

Recorded 2026-09-07, and it is the honest remainder of the fix above.

`dashboardFor` used to fall through to the technician's dashboard for anything
that was not an administrator or an engineer. It now routes by CAPABILITY rather
than by role name, so a role an owner creates with review grants gets the
engineer's dashboard without anybody editing that function.

What it returns for a dispatcher, a salesperson or a customer service account is
null, and the screen says plainly that no dashboard has been built for their
role and that showing one built for a different job would be worse. That is
true and it is not finished: those three roles work in this platform and have no
overview of their own work.

Building them is product work rather than a defect fix, so it is recorded here
rather than folded into the sweep. What must not happen is a fourth generic
dashboard that renders empty tiles, which is the same defect with a different
shape.

**Operator ruling, 2026-09-07: the null stays.** A wrong screen is worse than an
honest absence, and the screen saying so is correct.

**RULED 2026-09-08, AND THE QUESTION IS CLOSED.** Phase 12 Section 2 answers
all three, and each answer is a choice between the two screens this entry said
the firm had never had to choose between. They are recorded here beside the
question rather than only in the section brief, because the question is here.

**Dispatcher: both, and the queue leads.** Unassigned jobs by county and age,
technicians available by certification and county, jobs past their capture
window, and offers outstanding with their expiry. The question was whether a
dispatcher is measured on how FAST work is placed or how WELL. The answer is
that the screen carries both and puts the ageing queue first: coverage and
technician load are on it, so placing work well is visible, but what a person
opens the screen to do is place the thing that has been waiting longest.

**Sales: their own pipeline, and no money the firm makes.** Leads by source
and stage, quotes unpaid with age, partner attribution for the period, and B2B
accounts by last order date. The ruling holds the line this entry drew: sales
does not hold `pricing.read` and nothing here needs it. Every figure is about
flow and age, not about margin or value, so the screen is complete without a
grant this role is deliberately denied.

**Customer service: work in progress, not the lead inbox.** Orders awaiting
something from the customer with what is awaited, open message threads by age
of last inbound, refunds in flight with their case, and unsubscribe requests
received by telephone. The grants suggested work in progress and the name
suggested the inbox; the grants win, because they are what the role can
actually act on.

That last item is new and is not a dashboard tile. The marketing suppression
list built in the email port has no operator screen, so somebody who asks to
be removed by telephone cannot be recorded without SQL. It is built here, as a
list with add and remove, audited.

**BUILT 2026-09-09 at `/portal/suppressions`, and "remove" is a CORRECTION
rather than a resubscribe.** 0026 is why, and it is not a technicality:
resubscribing is CONSENT, consent is a new fact with its own date rather than
the absence of an old one, and it gets its own table, its own migration and its
own ruling when somebody asks for it. So a row carrying a `token_hash` can never
be removed, whatever permission the caller holds, because that row exists
because a person clicked the unsubscribe link in their own email. The refusal is
checked against the ROW in `marketing-suppression.ts` rather than trusted to the
screen, and the screen does not render the control at all for such a row.

What can be removed is a row an operator typed wrong: a mistyped address quietly
stops a customer who never asked for anything from hearing from the firm, and
that row records no decision anybody made. Both verbs write an audit event, and
`eng_audit_events` refuses deletes, so the act stays answerable.

`suppressions.manage` is seeded by 0029 to admin and customer service. Sales
holds nothing here: somebody paid to grow a list should not be the one who can
quietly shorten it, and the request does not arrive there anyway.

**If a resubscribe is ever wanted, it is not this screen.** It is a new table
recording who gave consent and when, its own migration, and a ruling. Nothing
here should be widened to do it.

**The constraint this entry named still holds and was not relaxed to make any
of the three complete.** None of these roles holds `ledger.read_all` or
`billing.read`, and no dashboard for them carries a firm level money figure.
Where a dashboard would need a figure the grants do not cover, that is
reported rather than fixed by widening a grant.

**BUILT 2026-09-09, AND A DEFECT THIS ENTRY DENIED WAS FOUND WHILE BUILDING
IT.** All three dashboards exist, and the constraint is now carried by the TYPE:
`DispatcherDashboard`, `SalesDashboard` and `CustomerServiceDashboard` have no
`money` field, so a firm figure on one of them does not compile.

The defect: **a dispatcher was already being served the field technician's
dashboard.** `dashboardFor` routes on capability, a dispatcher holds
`offers.list_own`, and that was the technician's branch. Every tile was scoped
to `actor.id`, so every one read none and every money figure read zero. The
comment directly beneath that ladder asserted a dispatcher gets null and that no
dashboard exists for them, and this entry repeated it. Both had been wrong since
the day they were written. It is exactly the "fourth generic dashboard that
renders empty tiles" named three paragraphs above, except it was a real
dashboard belonging to somebody else. `dashboards-audit` builds an actor from
every entry in `DEFAULT_ROLES` and walks the ladder on every board run.

**Three ruled figures do not exist as facts, and are reported rather than
faked.** The ruling above says a figure the grants do not cover is reported
rather than fixed by widening a grant; the same holds when it is the SCHEMA that
does not carry it, and all three are on the screen in a "What could not be
counted" panel:

- **"Jobs past their capture window"** (dispatcher). There is no capture window
  column. `eng_files` has `evidence_due_at` and `due_at`, and
  `eng_assignments.expires_at` is an OFFER expiry. Evidence past due is counted
  and the tile says which column it counted.
- **"Orders awaiting something from the customer, with what is awaited"**
  (customer service). The only awaiting status in the whole schema is
  `awaiting_payment`, nothing names what is awaited, and outstanding intake
  answers are missing ROWS computed by `missingFor` rather than anything a query
  can count. Orders awaiting payment plus files with a payment link sent are
  shown instead.
- **"Open message threads by age of last inbound"** (customer service).
  `eng_messages` records an author and no direction, and there is no customer
  facing conversation table at all, so every thread is staff to staff and
  nothing in one is inbound. Threads by how long they have been quiet are shown
  instead, from `eng_threads.last_message_at`.

**`read_only` gets the administrator's dashboard, including firm money.** That
follows from its grants rather than from an accident: the role is given
`ledger.read_all` and `billing.read` on purpose, for a buyer's accountant or an
auditor. Recorded because it surprised the session that found it, and it will
surprise the next one.

**AND THE BUSINESS QUESTION, WHICH IS THE OPERATOR'S AND IS NEEDED BEFORE
HIRING ANY OF THE THREE.** What each of these roles should see is not a design
question with a defensible default. It is a question about what the job is, and
getting it wrong produces exactly the empty tiles this entry warns against.

What follows is not a proposal. It is the grants each role actually holds today,
which is the constraint any answer has to fit, plus the question each one raises.

**Dispatcher.** Holds `files.assign`, `files.transition`, `offers.dispatch`,
`offers.list_own`, `clients.list`, `profiles.list`, `tasks.use`,
`time.log_own`. This is the role with the most obvious dashboard of the three:
work that needs assigning, offers nobody has accepted, and technicians who are
free. The open question is the one the platform cannot answer:

  Is a dispatcher measured on how fast work is placed, or on how well it is
  placed? A screen built for the first is a queue with ages on it. A screen
  built for the second is coverage and technician load. They are different
  screens and the firm has never had to choose.

**Sales.** Holds `clients.create`, `clients.update`, `clients.list`,
`files.create`, `files.list`, `tasks.use`, `time.log_own`. Notably it does
NOT hold `pricing.read`, by a deliberate ruling recorded in roles-audit: a
salesperson seeing the fee schedule is negotiating against the firm. So:

  What does a salesperson see about money, given they may not see prices? Their
  own pipeline and their own conversions are answerable from rows the platform
  already has. Anything about margin or value is not, and should not be.

**Customer service.** Holds `clients.list`, `files.list`, `messages.use`,
`tasks.use`, `time.log_own`, and nothing that changes a file. It is the
narrowest of the three and the least obvious:

  Is this role answering questions about work in progress, in which case the
  dashboard is files by status with whatever a customer is likely to ring
  about, or is it handling inbound that has not become work yet, in which case
  it is the lead inbox? The grants suggest the first and the name suggests the
  second.

**One thing that is already decided and constrains all three.** None of them
holds `ledger.read_all` or `billing.read`, so no dashboard for these roles
carries a firm level money figure. That is not a gap to fill later; it is the
permission model working, and a dashboard that needed one would be a sign the
role is wrong rather than the screen.

## Found while starting Phase 12

### RESOLVED: four of the seven roles could sign in and were signed out by the next request

Found 2026-09-07, opening Phase 12 Section 1, because MFA is enforced at the
session boundary and the boundary had to be read before anything was added to
it. Fixed in the same commit that found it.

**What was true.** `readOpsSession` validated the cookie's role against a
literal list of the three roles that shipped in Phase 0. Phase 10 Section 2 made
roles rows and the platform ships seven. So a dispatcher, a salesperson, a
customer service account and a read only account could sign in completely
successfully: the password verified, the audit row written, `last_sign_in_at`
updated, the cookie minted and set. The very next request read that cookie,
failed the membership test, and returned null. They arrived back at the sign in
screen with no error, because nothing had gone wrong from the platform's side.

A success indistinguishable from nothing happening, which is the defect class
this repository exists to hunt, in the authentication path.

**Why nothing caught it.** `roles-audit`'s live half iterated `ROLES`, the
same three, while its pure half iterated `DEFAULT_ROLES`, all seven. Seven
roles were being reasoned about and three were being signed in. The audit was
looking at the right thing in the wrong list, which is now the fourth instance
of that shape found in this repository and the first that was a live product
defect rather than a blind audit.

**Not reachable on production today**, and that is luck rather than design:
production holds two profiles, one admin and one engineer, both in the three
that worked. Any of the four newer roles being granted to a real person would
have made it immediately visible and completely mysterious.

**What replaced it.** A shape test rather than a membership test, because the
shape is the question this layer actually has: the cookie is
`sub.role.exp.signature` split on the dot, so the role segment has to survive
that. Which roles exist is the database's question and `currentActor` asks it
on every request. `ROLE_KEY_PATTERN` and `wellFormedRoleKey` now live in
`role-rules.ts` and are used by both the roles screen and the session layer,
so the two ends cannot drift apart again.

`issueOpsSession` also refuses to mint for a key it could not sign, rather
than issuing a cookie the reader will reject. Failing at sign in is harsher and
is the correct direction: an operator sees a role that cannot be used, instead
of a person who signs in successfully and is not signed in.

**Verified both ways.** The audit fails on exactly those four roles when the
membership test is put back, and the widening was checked against escalation: a
role edited in the cookie is still refused, a tampered signature is still
refused, and a well formed role nobody signed is still refused.

**And the audit blindness is fixed, not just the defect.** The live half now
probes every role in `DEFAULT_ROLES` and makes a second, separate claim per
role: that the session survives the NEXT request. Signing in and being signed in
are different facts, and the sign in check answered 200 with a Set-Cookie for
all seven roles while four of them were already dead.

## The cutover, REOPENED 2026-09-10, and two defects the dry run found

### The database cutover is reopened and moves ahead of Section 6.

Operator ruling, 2026-09-10. The full record is in
`docs/production-cutover-plan.md`, under a notice at the top of the file. This
is the pointer, not a second copy.

**The reason, in the operator's words:** the firm can now take money and has no
restore path. TBPELS issued firm registration F-29811 the same day.

**Nothing has been executed.** Steps 1 and 3 remain done, every step that writes
anything remains unrun, and the next action is the operator's word.

**What the reopening changed, and each is stated in the plan:**

- **Step 2 is no longer done. It is eighteen migrations short.** The new project
  holds 0000 through 0023; the repository is at 0041. Both fingerprints to
  verify after the replay are in the step.
- **DECISION A is open and is the operator's:** whether the OLD production gets
  0038 through 0041 at all, given gate 2's ruling 6 said merge then apply, and
  that ruling predates this one. The plan states what it would do and why it is
  not its decision.
- **Step 8b is confirmation rather than construction.** The intake API is built;
  what is unknown is the state of the two sibling DEPLOYMENTS, and each must be
  in one of two named states before step 9.
- **Step 15 is new: the restore path.** The original sequence ended at step 14
  and never built one, so a cutover run exactly as written would have moved the
  firm onto a new database with the same gap that prompted the move.

**What is at stake, read from production on 2026-09-10:** zero files, zero
orders, zero documents, zero ledger rows. The irreplaceable set is 2 profiles, 2
leads, 1 application, one enrolled second factor and **477 audit events** that
the table refuses to let anyone delete. Everything else is telemetry. This is
the smallest the migration will ever be.

### RESOLVED: copy-project.mjs could not see the objects it was meant to copy, and reported agreement

Found 2026-09-07 in the step 5 dry run. Full reasoning under step 8 of
`docs/production-cutover-plan.md`.

The script enumerates a bucket with `list("")`, which is not recursive, so
production's two objects at `254/<uuid>/resume-*.pdf` appear only as the folder
`254`, arriving with `id: null`, which the script's own filter then drops. It
finds zero files, copies nothing, compares zero against zero and prints
**agree**.

**Fixed 2026-09-07 on the operator's instruction**, rather than deferred with
the cutover: a copy script that reports agreement while copying nothing will be
trusted the day it runs for real.

The walk moved to `scripts/lib/bucket-walk.mjs`, because a function a whole
step depends on, buried in a script that cannot be imported since it exits on
load, is a function nothing can test. The old six lines sit beside it as
`walkBucketTheOldWay` so a test can show the difference rather than describe
it, and both were run over the same development bucket with four objects at
production's exact nesting: the old one found 1 entry and none of the 3 nested
keys, the new one found all 4.

The count comparison is no longer the evidence. Every object is downloaded from
both sides and compared byte for byte, because a count comparison is what
printed agreement when both sides came from the same blind instrument. A walk
that finds nothing in any bucket now says so instead of reading as agreement.

`BUCKETS` names all five now, and the walk paginates.

### RESOLVED: three tables with rows on production were in no copy list

Found 2026-09-07 in the same dry run. Full reasoning under step 5 of
`docs/production-cutover-plan.md`.

`eng_jobs` (853 rows), `eng_cron_runs` (5,101) and `eng_metrics_daily` (39)
all arrived in 0011 and 0012, after `copy-project.mjs`'s table list was written,
and nothing noticed the list had stopped describing the database.

Two are the telemetry class CLAUDE.md already names as prunable, so losing their
history is defensible; what is not defensible is it happening without anybody
deciding it. `eng_jobs` is different while it holds live work, and the plan
gains a stop condition for that: the queue is checked for pending and running
rows immediately before the copy.

**Fixed 2026-09-07, and one thing in the first account of it was wrong.** It
said all three are `bigserial` keyed. `eng_metrics_daily` is not: its primary
key is `(day, metric)`, so it is naturally idempotent and carries no sequence.
Checked against `pg_get_serial_sequence` rather than read off the migration.
Only `eng_jobs` and `eng_cron_runs` have one.

The sequences are the part the script cannot finish, because PostgREST cannot
run `setval`. So `--apply` prints the exact statements and **exits non-zero
with the copy declared unfinished**, rather than returning success and leaving a
destination whose sequence sits at 1 while its table holds 863 rows.

**The queue stop condition is built.** At the first measurement the queue held
nothing pending or running; forty minutes later it held job 863, kind
`errors.alert`, pending.

**That job was reported as an alert about an unsent fault, and that was wrong**,
inferred from its name rather than read from the database. Production holds zero
error types and zero error events; `errors.alert` is a no-op sweep enqueued
every five minutes by health-watch; the job ran 44 seconds after being enqueued
and is `done`; and the worker is healthy, 120 of 120 minutely runs ok in the
surrounding two hours with all 864 jobs done and none dead. The full correction
is under step 5 of `docs/production-cutover-plan.md`.

The stop condition still stands, on a forward looking argument rather than that
false one: the two kinds in the queue today are periodic sweeps that come round
again and are harmless to lose, and the jobs that will be there once the firm is
taking orders, a customer email or a statement close, are not. A stop condition
added once those exist is one added after the window it was for.

**And the generalised fix, which is worth more than the three tables.** The
script reads the table names out of `supabase/migrations/` on disk, asks the
source which hold rows, and requires each to be in the copy list or in a
`NOT_COPIED` map with a stated reason. Today it declares 16 and probes the
other 53, all empty; it stops the run the moment one is not. A table added by a
future migration is a candidate the moment it exists rather than when somebody
remembers that file.

### The copy script has never been executed, against anything

Recorded 2026-09-07. Reasoning under step 8c of
`docs/production-cutover-plan.md`.

`copy-project.mjs` takes two projects explicitly and refuses when they are the
same one. The only service role key in the working tree is development's; both
others live in Vercel by standing law. **No session can run this script end to
end, and none has.**

Its parts are verified, the bucket walk and the completeness check and the row
counts, and the whole is not. The answer is not a key in the tree. It is the
operator running the dry run in an environment that already holds both keys
before the window opens, so the first `--apply` is the second time it has run.

## The performance gate, measured on a deployment

### The 2000ms remote ceiling has never been met and cannot currently be measured

Recorded 2026-09-07. The full numbers are in this file under the perf entry
above; this is the finding they produced.

`perf-budgets.mjs` says of the two ceilings: **"REMOTE is the operator's
specification and is the one that matters."** The suite has only ever measured
localhost against the empirical 3400ms local ceiling. The 2000ms remote ceiling
was set on 2026-08-31 on a day the same file records live LCP ranging from 1555
to 2901ms, so it was a target rather than a measurement, and nothing has ever
run it in anger.

**The three state gate's answer, on the deployment: eight of ten routes COULD
NOT TELL.** Only the homepage, which carries its own 3600ms ceiling, and
`/careers/professional-engineer` produced supportable verdicts. The ceiling
sits inside the run to run range of nearly every route on the site, which is a
fact about where the number was put rather than about the pages.

**The two state gate, on the same deployment an hour earlier, reported three
failures and thirty seven passes with complete confidence.** Five of those
confident passes are among the eight the new gate cannot support. The third
verdict caught false PASSES, not only false failures, and that was not the
outcome anybody predicted for it.

**A limitation of the new rule, stated rather than left to be discovered.** It
uses within run SPREAD as a proxy for whether the median can be trusted, and two
independent runs show the proxy is pessimistic:

| route | run 1 | run 2 | difference | spread |
| --- | --- | --- | --- | --- |
| `/coverage` | 2535ms | 2536ms | 1ms | 455 and 742ms |
| `/structural-engineer` | 1850ms | 1851ms | 1ms | 382 and 235ms |
| `/careers/professional-engineer` | 1851ms | 1850ms | 1ms | 161 and 153ms |
| `/insights/texas-pe-license-lookup` | 2003ms | 2001ms | 2ms | 513 and 588ms |
| `/windstorm` | 1704ms | 1707ms | 3ms | 439 and 437ms |

Five routes whose medians reproduce to within 3ms while individual samples range
over 400 to 750ms. That is a median doing exactly what a median is for, and the
gate calls several of them unmeasurable. The rule is honest and conservative,
and reading eight "could not tell" verdicts as eight problems would be reading
it wrongly.

The homepage ceiling re-derivation of 2026-09-04 did not use spread. It used
eight independent medians of three and looked at their AGREEMENT, which is the
better evidence and is the method the re-derivation below will use.

**Open, in this order, by operator ruling 2026-09-07:** investigate
`/coverage` and `/coverage/coastal-bend`, map first, reporting before
anything changes; then re-derive the global remote ceiling from the seven routes
not under investigation and not carrying their own; then decide whether the
coverage routes need a fix or their own ceiling. Nothing loosens to accommodate
a page nobody has looked at.

## The county map on the coverage routes, investigated and left alone

### RESOLVED: the map is as cheap as it can be while it is server rendered

Investigated 2026-09-07 on operator instruction, map first, reporting before
anything changed. The full reasoning now lives at the top of
`src/components/map/TexasCountyMap.tsx`, beside the code it explains, and this
is the pointer.

**The LCP element is not the map.** Asked of the browser directly through a
`PerformanceObserver` rather than inferred, the largest contentful paint on
both `/coverage` and `/coverage/coastal-bend` is the prelaunch compliance
paragraph. That is the homepage precedent repeating exactly: there it was the
hero paragraph, and the map was merely heavy. **Coordinate precision was not
touched**, for the same reason it was not touched in September, and no pixel
comparison was needed because no geometry change was ever on the table.

**The double carry is real and is not the defect the homepage fix removed.**
That distinction is the useful part. The homepage fix removed a SECOND MAP: two
maps on one page became one geometry and a `use` element. The coverage routes
draw one map, whose geometry sits in the markup once and in the React flight
payload once, and that duplication is inherent to server rendering it. Removing
it means not server rendering the map, and the map is server rendered on purpose:
the firm's claim is that it covers all 254 counties, so the counties have to be
in the HTML for anything that does not run JavaScript.

**Pre serialisation was built, verified byte identical, measured, and dropped.**
It removes only the per element descriptor overhead:

| | before | after | saved |
| --- | --- | --- | --- |
| `/coverage` | 31,167 | 30,324 | 843 brotli bytes |
| `/coverage/coastal-bend` | 26,352 | 25,378 | 974 brotli bytes |

Under 1KB on the wire, roughly 4.5ms of transfer on the gate's profile, against
a measurement whose spread on these routes is 400 to 750ms. **Seventy times
below what the instrument can resolve**, so deploying it would have returned
"could not tell" by construction. Dropped on the operator's rule, and recorded
so nobody tries it again expecting a different answer.

**The estimate that led to trying it was wrong by fifty times**, and that is
recorded rather than smoothed over: 50KB was read off the raw flight payload
size and assumed to be removable, when almost all of it is the geometry that has
to be there.

**The 254 county text list on `/coverage` was not touched.** It is the
authoritative coverage claim, `coverage-audit` checks it against an independent
canonical list, and the change was confined to the map component, which never
renders it.

### RESOLVED: map-markup-audit was cited for three days before it existed

Found 2026-09-07 while extending the treatment above.

`TexasCountyMap.tsx` said, from 2026-09-04, that "map-markup-audit asserts the
rendered bytes still match". **The name appeared nowhere in this repository
except inside that comment.** So the byte identity the homepage optimisation
promised was unguarded from the day it was claimed, and a second optimisation
was very nearly built on top of it.

A comment asserting a guarantee that nothing enforces is this repository's own
defect class, applied to itself. `scripts/map-markup-audit.mjs` exists now and
runs in the suite.

Its fixtures are **the bytes the live site actually served on 2026-09-07**,
captured before the change, which is a stronger baseline than whatever the
component happens to produce today. It compares the standalone and activeRegion
renders byte for byte, asserts the shared pair still emits the geometry once and
references it once, and counts the 254 counties so a wrong fixture cannot agree
with itself forever. Injection verified: one extra attribute per path fails both
fixtures and names the byte offset.

## Disaster recovery

### The firm has no usable restore path, and cannot get one until the cutover

Phase 12 Section 5, recorded 2026-09-07. The report is
`docs/disaster-recovery.md` and this is the pointer, not a second copy of it.

Operator ruling the same day: Section 5 is a report rather than a test until the
cutover happens, because point in time recovery rewinds a whole project and
production is still shared with four other applications. Testing the restore
would mean rewinding them too.

The mechanism exists and the firm must not use it, which is a different fault
from not having one and is stated as one. What makes it urgent rather than
academic is `eng_audit_events`: 468 rows of regulatory memory that cannot be
reconstructed from anywhere, and that a project level rewind does not route
through the append only trigger protecting them.

The volume at risk today is one afternoon of manual reconstruction. That is the
argument for the deferral being affordable, not for the gap being acceptable.

### A scheduled export outside the shared project would close it before the cutover does

Recorded 2026-09-07 alongside the report above, and deliberately not built.

Nothing exports this firm's rows anywhere. There is no backup script in
`scripts/` and no export among the three registered crons, which was checked
rather than assumed. An export to storage outside `fsaryeciduszuahgjbly` would
give the firm something it controls today without touching a neighbour.

It is out of scope of Section 5 as the operator defined it, and it is the one
action that would close the gap while the cutover stays deferred.

## Found while building the closeout

### The build guard reads a command line, so a command that MENTIONS the build directory looks like a server

Recorded 2026-09-06, hit while deleting the legacy admin surface.

`scripts/preflight-build.mjs` refuses to build when a process is holding the
build directory or an audit port, which is right and has saved a torn artifact
before. It identifies those processes by matching their command line.

**What happened.** The build was run as `rm -rf .next/dev && npm run build`.
The shell wrapper's own command line therefore contained the build directory's
name, the guard matched it, and it reported TWO next servers running out of this
repo, both of which were the invoking command itself. The same build had run a
minute earlier without the `rm`, and passed.

**Why it is worth writing down rather than shrugging at.** It is this
repository's own recurring defect inside the guard that exists to prevent a
different instance of it: a check deciding what is true by looking at something
other than the thing it claims to measure. A command line is evidence about a
process; it is not the process.

**The workaround, which is what was used.** Put the command in a script file so
the process's own command line carries none of the markers.

**The fix, when somebody touches that file.** Match on what the process is
actually doing rather than what its arguments say: a listening socket on the
audit ports, or a lock on the build directory, both of which the guard already
has access to. Failing that, exclude the guard's own process tree, which is
narrower and would have been enough here.

**Not fixed now** because it fires in the safe direction. A guard that refuses a
build that should have run costs a minute; the failure it prevents costs a
green suite scoring a stale artifact.

## Recorded elsewhere, and now indexed here

The seven the operator named, plus what the sweep found beside them. Each is
open. Each carries its reasoning in the document named, and the sentence here is
the index entry rather than a second version of it.

### RESOLVED 2026-09-06: messaging, everything addressed to you

Item 5 of `docs/messaging-section-3.md`. Mentions already notify. There was no
one place showing everything addressed to you across every thread, so a person
returning after two days read five threads to find the two that wanted them.

**Not built at the time because** Section 3 built items 1 to 4 and 6 on the
operator's word and stopped there. It was the next thing in that document
rather than a decision against it.

**Built in the closeout.** A switch above the thread list, carrying the count of
mentions written since you last read that conversation, and a list of what was
said with a link into the thread. Unread means "since you last read that
thread" rather than a second read state of its own: a mention you have already
seen in the conversation is not still waiting for you, and a per mention
acknowledgement would be a third thing to clear.

**The load bearing decision** is that it is scoped through `listThreads`, the
one function that asks `canReadThread`, rather than by querying for messages
whose mentions column contains you. That query is the obvious one and it is the
one that leaks: the mention is written into the row when the message is posted,
and what somebody may READ is decided later and elsewhere, so it would carry
message bodies out of a channel for a role they no longer hold, a file thread
for a file that was reassigned, or a direct thread they were removed from.
`searchMessages` is scoped the same way, deliberately: two ways of deciding
what a person may read is one too many, and the second one is the one that
would be wrong.

It inherits that function's cap of 100 conversations, which is recorded here
rather than papered over. Not reachable at this firm's scale; the day it is,
both surfaces need the same fix.

**Asserted** by `messaging-audit`, which reads the screen as three people: the
person named sees the message, a participant who was not named does not, and an
administrator who cannot read the thread does not.

### Messaging: edit and delete, blocked on the table

Item 7 of `docs/messaging-section-3.md`. Operator ruling 2026-09-05: do not
build until `eng_messages` can carry the record of a change.

**Why it is blocked rather than deferred.** An edit that silently rewrites what
somebody already read is worse than no edit at all, and this is the one surface
where the firm's own people coordinate about regulated work. The precondition is
a migration giving the table an edit history, not a feature flag.

### Messaging: export and retention

Item 8 of `docs/messaging-section-3.md`, half built. The binder carries a file
thread's attachments as a labelled section since Phase 11; nothing exports a
conversation and nothing expires one.

**Operator ruling, 2026-09-06: build no retention deletion yet. Keep
everything.** A firm with two staff and no customers deletes nothing at zero
cost, and a retention rule written before there is volume is a rule written from
nothing that can destroy evidence.

**The shape it takes when it is written**, recorded now so the reasoning survives
to the day the periods are chosen:

- **File thread messages and their attachments follow the FILE's retention**,
  because the binder now carries them and they are part of what the firm would
  produce about that file.
- **Direct messages and channels are operational** rather than part of any
  file's record, and take their own period.
- The actual periods are set when there is something to retain.

### RESOLVED 2026-09-06: the scroll position half of native standard point 8

`docs/PORTAL_DESIGN_STANDARDS.md`, point 8. A list that can grow renders a
bounded number of rows, and its scroll position survives navigating away and
back. The bounded half was asserted by `native-audit` through a visible row
count. The scroll position half was asserted by nothing, and it turned out it
was implemented by nothing either: the check and the behaviour were missing
together, which is why no board was ever red about it.

**Built as** `src/components/portal/ScrollMemory.tsx`, in the staff shell and
the partner shell, and asserted by `native-audit` on three properties: the
screen it tests with is actually scrollable, a forward navigation opens at the
top, and a return restores the position. Both halves of the behaviour were
injected and each failed its own check and only its own.

**Worth carrying forward.** The first implementation saved the outgoing
position in the effect that notices the pathname changed, and recorded 24px for
a screen sitting at 400px. Next's own scroll handler runs during commit and
calls scrollIntoView on the incoming segment, whose nearest scrollable ancestor
is that region, so a passive effect always reads a position the router has
already destroyed. It loses every time rather than sometimes. The position is
now read when a navigation is asked for, on a capture phase click and on
popstate. This repository's recurring defect class, one more time, in the
product rather than in a check.

### Sentry is wired and has no DSN

`docs/platform-state.md`. Release tagging, environment tagging and the scrubbing
are in place and exercised. Nothing reaches Sentry until `SENTRY_DSN` is set in
Vercel, and the status page says so plainly rather than letting it be forgotten.

**Waiting on the operator**, and on wanting the grouping and release comparison
Sentry does better than a table in Postgres. Alerting does not wait on it,
because the alert rules read this firm's own fault store.

### RESOLVED 2026-09-06: alerting on queue depth

`docs/platform-state.md`. A queue that was behind was visible on two screens and
emailed nobody. A dead letter was visible and emailed nobody.

**Not built at the time because** a depth threshold picked before there is any
traffic is a threshold picked from nothing. The condition recorded was the first
time somebody found out about a stuck queue from a customer.

**Built in the closeout on the operator's instruction, and the old concern
shaped it.** The rule carrying the weight is not a depth threshold: it is the
AGE of the oldest job that should already have run, fifteen minutes, calibrated
against the worker's cadence of one minute rather than against traffic nobody
has yet. It says the thing that matters, which is that nothing is draining. A
dead job is the second rule and needs no threshold at all. The depth threshold
is the guessy one, is ranked last, is worded as deeper than usual rather than as
an emergency, and is the one to revisit when there is traffic.

**Two things it must not do, and both are structural rather than remembered.**
It cannot run as a queued job, because a check on whether the worker is running
would be waiting in the queue it is checking, so it rides on the outage
watcher's schedule. And its email cannot be queued, for the same reason, which
makes it the second deliberate exception to the rule that all mail goes through
the queue. `jobs-audit` asserts both by name.

Migration 0023 adds `eng_alert_state`, one row per thing that can alert,
holding when it last did, so a backlog that takes an afternoon to clear does not
send an afternoon of email. The three cheaper alternatives are argued and
rejected at the top of that migration.

### Metric charts

`docs/platform-state.md`. `eng_metrics_daily` is populated daily and nothing
draws it. The dashboard shows counts.

**Not built because** a chart of a fortnight of a firm with no customers is
decoration, and a chart is the surface most likely to be mistaken for evidence.

### Uptime as a number

`docs/platform-state.md`. The watcher detects an outage and emails. Nothing
computes availability over a period, and there is no percentage anywhere.

**Not built, and it is the strongest of these decisions.** Computing it from the
watcher's own runs would produce a figure whose denominator is "times we happened
to check", and a number like that on a page invites a promise the firm has not
made.

*The condition:* a customer or an insurer asking for one.

### Retention for eng_error_events and eng_cron_runs

`docs/platform-state.md`. The `eng_jobs` half of this has its own entry below
with the three state rule. The other two telemetry tables grow forever on the
same reasoning and need the same treatment when the queue one is written.

### The prototype surfaces that were never built

`docs/portal-design-port.md` carries the table. Seven things the approved
prototype models and this platform does not have: the command palette search
index, saved views on the files toolbar, bulk table actions, an SLA engine, a
reports module, a settings screen, and per user notification channels.

**Two screens port without an affordance and say so**, which is why this is a
list rather than a set of hidden gaps: the dashboard action list is unranked
because there is no SLA engine, and the files toolbar has no saved views.

**Not built because** each is a system rather than a screen, and a presentation
workstream that built one would have been shipping a feature inside a port. The
403 in that same table is a decision rather than a gap and has its own entry.

**Found by the index sweep on 2026-09-06.** `docs/platform-state.md` said these
were "all recorded in BACKLOG" and not one of them was, which is the same defect
that produced this whole section: a document pointing confidently at an index
that did not carry the thing.

### Quote pipeline surfaces

`docs/platform-state.md`. A quote request can be taken and stored. Nothing in
the portal scopes it, sends it, or converts it to an order, so every quote only
service is a form that produces a row somebody has to find.

**Not built because** quoting is a conversation before it is a screen, and the
firm has not had the conversation yet.



## Cross repo

Items owned by a sibling repo, recorded here because they were found here.
Nothing in this section is actionable in this repository.

**The first item below is not general debt. Operator ruling, 2026-09-05: it is
the FIRST thing a session in either of those repositories should do, before
anything else it was opened for.** Those two sites carry 55 and 9 pages written
under the same regulatory gate as this one, and neither can currently detect the
class of claim that was found live on this site the day the pattern was added.

### RESOLVED 2026-09-07: the sisters have somewhere to post a lead

Closeout, ahead of Section 3 on the operator's ordering. `/api/intake/lead`,
with `docs/sister-intake-api.md` as the reference both briefs now point at.

**What it is for.** sealedengineering and stampmyplans each hold a Supabase
service role key for the shared production project and write `eng_leads`
directly. That is what made the cutover a coordination problem rather than a
deploy: move 254 alone and the sisters keep writing to the old project while the
only screen anybody opens reads the new one, and it surfaces as a customer who
was never called back. This is option three from step 8b of the cutover plan,
chosen by the operator, and it removes the coupling permanently.

**The security model in one sentence.** The brand is read off the key and there
is no field in which a caller could name one. The audit sends a body claiming
`site: "254"` with the sealed key and asserts the row comes back as sealed.

**Keys are environment variables, not rows**, one per sister, at least 24
characters, compared in constant time over a hash. Nothing configured is a 404
rather than a 401, so an unconfigured endpoint and a missing one look the same
to somebody probing. Production and Preview are the operator's to set;
development has its own so the audit can exercise the real write path.

**A retry is not a second lead.** Ten minutes, fingerprinted on brand, form,
address, telephone and message. A person who genuinely writes twice inside ten
minutes is recorded once, which is a smaller harm than the operator ringing them
twice, and it is stated rather than discovered.

**A failed write is answered honestly**, which is the opposite of what this
platform's own forms do for a person, and the reason is that the caller is a
server: a person told "we have it" is reassured, a server told that stops
retrying. The response carries whether the notification email left, so the
sister knows whether to retry or whether a person already has it. That send is
the third deliberate exception to "all mail goes through the queue", after the
outage alert and the queue alert, and for the same reason: the queue is a table
in the same Postgres.

**Injected.** A route that trusted the body over the key was refused by the type
system first, and when forced through with a cast it was caught by the check
that reads the row. The same injection showed the response check being fooled,
because the endpoint answered "sealed" while writing "254", so there is now a
check that what it answers and what it wrote agree.

**What is left for the sisters**, and it is in both briefs: post instead of
writing, then delete their Supabase credentials. Until they do, their two
variables still move in the cutover window.

### The two sibling briefs are written and are the entry point for those repos

Written 2026-09-07, closeout Section 2. `docs/brief-sealedengineering.md` and
`docs/brief-stampmyplans.md`.

Each is written for a session opening cold in that repository, with every file
to copy named by path, every check named by command, and the reasoning included
rather than referenced. Neither repository was read or touched from here, which
is the standing instruction, so where a step depends on what is actually in that
tree the brief says what to verify rather than asserting what is true.

**What each one carries.** The regulatory library sync first, ahead of whatever
the session was opened for, with the four additions explained and an injection
to run before the green is believed. Then, for sealedengineering, the `/order`
307 assertion and the order flow; for stampmyplans, the order flow first because
the brand cannot take an order at all, and then what it would take for nine
indexable pages to become a corpus rather than a brochure.

**Both state the environment variable position plainly**, because both
deployments write `eng_leads` and `eng_orders` in the shared production project
and 254's portal reads that inbox with no site filter. If 254 cuts over alone,
the sisters keep writing to the old project while the only screen anybody opens
reads the new one, and it surfaces as a customer who was never called back.

**Both are wrong the day the intake API ships**, and both say so and point here.
That is the entry that follows.

### FIRST TASK IN sealedengineering AND stampmyplans: copy the regulatory pattern library across

Recorded 2026-09-05, Phase 9 Section 4. Operator ruling the same day: this is
the first thing a session in either repo does, ahead of whatever it was opened
for.

**Why it outranks the work in front of it.** sealedengineering carries 55 pages
and stampmyplans 9, all written under the same gate, and the detector on both
sites is currently blind to a claim that this site was found making live. The
question is not whether they have one. It is that nobody there can see it.

**What to copy.** `scripts/lib/regulatory.mjs` from this repository, verbatim,
which is how that file is meant to travel. Then run that repo's voice audit and
launch audit and read what they say before changing any copy: a page that has
been serving a claim for a month is a page whose fix belongs in a commit that
says so.

**What the three additions are.** CONDITIONAL_GUARD, a pattern for a third
person service claim naming the firm, and a pattern for "performs and seals". `scripts/lib/regulatory.mjs` is a
synchronized file, copied verbatim into sealedengineering and stampmyplans,
because all three brands are Texas engineering firms under the same board with
the same regulated vocabulary and the same pending gates.

**This repository's copy now has three things the other two do not.** A
CONDITIONAL_GUARD, a pattern for a third person service claim naming the firm,
and a pattern for "performs and seals".

**Why they were added.** The library was written from the first person and the
passive voice, and caught neither of the two forms that matter to a partner
programme: a brand writing about itself by name. Phase 9 Section 4 put "254
Engineering Services performs and seals every engagement referred through this
programme" on three partner screens and nothing in the suite saw it.

**And it immediately found a live one.** /government carried "254 Engineering
Services delivers inspections, sealed engineering letters, certifications, and
design", under a heading reading "what this firm is BUILT to deliver". It has
been served that way to procurement officers while the registration is pending.
Fixed here.

**Why it was not done from here.** Standing operator instruction: those repos
are out of scope from this session and are not to be touched. The divergence is
real until a session in each one copies the file across, and that is the first
thing each should do.

### sealedengineering /order must return 307 and never 308, and nothing asserts it

Recorded 2026-09-04 during the three site sitemap audit. Operator ruling the
same day: add the assertion when a session next opens in that repo.

**Why this is here and not there.** `~/projects/sealedengineering` has
uncommitted work on `main` (`BACKLOG.md`, `scripts/registry-audit.mjs`,
`src/data/keyword-registry.ts`) from another session. Appending to a dirty tree
risks this entry being committed with unrelated work, or being lost when that
work is reset. The operator's instruction allowed for exactly this fallback.

**What to add there.** An assertion that `/order` responds **307** and never
**308**, with the reasoning in the check rather than only in a commit message.

**The reasoning, which is the part worth carrying across.** In prelaunch
`/order` calls `redirect("/waitlist")`, because a form that cannot be
submitted is worse than a page that sends you somewhere useful. That redirect is
TEMPORARY and must stay temporary: at launch `/order` stops redirecting and
becomes the order flow. A 308 is cached hard by browsers and by search engines,
so every client that saw one would keep sending itself to `/waitlist` after
launch, and the highest intent page on that site would be unreachable for
exactly the people who had visited before. The server would be serving the right
thing and the client would never ask for it, which is close to undiagnosable
from the outside.

**Why it is at real risk of being "tidied".** A permanent redirect looks more
correct to a reader who does not know the page is gated, and this analysis
nearly made that exact change: the operator's first ruling was to make it
permanent, and it was withdrawn only because the gate was read first. A comment
alone did not stop the near miss. An assertion would have.

**The related trap already recorded in that file.** `/order/page.tsx` carries
`export const dynamic = "force-dynamic"` and a comment explaining that it is
load bearing: when the page was prerendered, `/order` served a build time
redirect to `/waitlist` while `/waitlist` evaluated the launch flag at
runtime and redirected back, producing ERR_TOO_MANY_REDIRECTS and an unreachable
order flow. Found by `forms-audit` running a live server against a prelaunch
build, which is the state a deploy is in between an environment change and the
next build. The 307 assertion belongs beside that one.

**Not a defect today.** `/order` currently returns 307 correctly. This is a
guard against a plausible future edit, not a repair.

## Before a partner can sign in on production

### PARTNER_SESSION_SECRET is the operator's to set, and is set aside for them

Recorded 2026-09-05, Phase 9 Section 4. `partnerSessionConfigured()` returns
false without it, which closes the partner portal completely: the sign in screen
renders, says it is not configured, and refuses every attempt.

That is the correct failure direction and it is not a defect. It is recorded
because the day a first partner is created on production, this is what will make
their link not work, and the symptom will look like a broken account rather than
a missing variable.

**Operator ruling, 2026-09-05: set aside, they will add it in Vercel.** It is
not a blocker for anything being built, and no session should generate a
production session secret and hand it over in a transcript.

**What it needs to be.** At least 24 characters, set for Production and again
for Preview, exactly as OPS_SESSION_SECRET and CUSTOMER_SESSION_SECRET are set. It is its own variable on purpose: rotating one
session secret must not sign out the other two.

Development has one, written to .env.local and never echoed.

### DONE. The corrected /government copy is live and was confirmed on the domain

Recorded 2026-09-05. Operator instruction the same day.

The page said "254 Engineering Services delivers inspections, sealed engineering
letters, certifications, and design" while the firm's registration is pending.
It is corrected on this branch and production is still serving the claim until
this merges and deploys.

**Confirmed 2026-09-06 against https://254engineering.com/government**, not
against the build. The live page now reads "The firm is built to deliver
inspections, sealed engineering letters, certifications, and design", and the
string "delivers inspections" appears zero times in the served HTML.

It took three polls across roughly a minute for the deploy to replace it, and
the first two served the old claim. Recorded because it is the interval in which
a deploy is reported as done and the old page is still being served.

## Left by Phase 9

### Eight probe partners on development cannot be deleted, and should not be

Recorded 2026-09-06, found by building the operator roster in Section 6 and
looking at it. Eight rows reading "ZZ probe, safe to ignore", created on
2026-09-04 by an end to end script for Section 2 that is not in the tree.

**Seven of the eight are held by their own evidence.** eng_partner_touches
refuses DELETE by trigger, and it references the partner with ON DELETE
RESTRICT, so a partner who was ever touched cannot be removed. That is 0014
working exactly as written: a touch is what a dispute is settled from, and
evidence that can be deleted after the decision is not evidence.

**No action, and this entry exists so nobody takes one.** The obvious repair is
to loosen the trigger, and it would be the wrong repair. Same standing as
eng_audit_events. The sweep in probe-ledger.mjs removes what it can, leaves the
rest, and reports the count; the roster puts ended partners behind a disclosure.

Nothing in the committed suite creates them, so this is history rather than a
leak. Production has no partner rows at all.

**CLOSED 2026-09-08 by 0028, without touching the trigger.** Deletion was only
ever a proxy for the thing that actually mattered, which is telling a probe
apart from a partner. `is_demo` does that directly, so all eight are marked and
none of them can reach a figure on any report. They still cannot be deleted and
they still should not be.

They were found again on the way there, which is the part worth keeping. 0027's
backfill matched demonstrations by NAME, so it caught the records whoever wrote
it could remember and missed these plus three "Stripe Probe" clients and one
client written by a script that is not in the tree either. demo-audit's detector
was extended from orders to profiles, partners and clients, named all twelve on
its first run, and 0028 marks them by the address rule in
`src/lib/ops-files.ts` rather than by a name. **0028 is applied to development
and to production**, and on production it marked nothing, because production
holds two profiles, one application and no partners, clients, orders or files.

### Phase 12 Section 3, retention: the inventory is in docs/retention-inventory.md

Recorded 2026-09-09, gate 0. Measured against both live databases rather than
estimated. The floors are the operator's and are not set yet.

The three things a reader needs from it without opening it: **production is
already growing at 51,878 rows a month from `eng_cron_runs` alone, at a rate
that does not depend on the firm**; **ten tables refuse deletes at the database
and a retention job cannot touch them**, proved by attempting one with the
service role; and **this repository states no retention period for any record
anywhere**, while the privacy policy has already promised the public that
engineering records are kept for the periods Texas requires.

The full inventory, the deadline ranking of the twenty two reads, the rollup
coverage and the three decisions it raises are in the document.

### THE SILENT THOUSAND: every unbounded read, ranked by what it corrupts

Recorded 2026-09-09 on the operator's ruling, after `ROW_CEILING` was added to
the reports. **Report only. Nothing here is fixed.**

**A NAMING CORRECTION, KEPT RATHER THAN QUIETLY APPLIED.** This entry and the
export work beside it were reported as "Phase 12 Section 3". They are not.
Exports were **Section 3 of the reporting prompt**, which was Phase 12 Section 2.
**Phase 12 Section 3 is RETENTION**, and this list is its starting point rather
than a note filed near it: retention is the answer to the question this survey
asks, which is how big each table is allowed to get before a read of it silently
lies. Operator correction, 2026-09-09. The mislabel is recorded because a
section number that means two things is a section number nobody can search.

**The fact underneath it.** PostgREST returns at most 1000 rows and says nothing
when it truncates. Measured on development: `eng_audit_events` holds 7,063 rows
and `.select("id")` returns exactly 1000, no error, nothing on the response.
So any read that returns a LIST and is then counted, summed, grouped or written
back is silently wrong once its matching set passes a thousand. Not slow. Wrong,
in the flattering direction for a cost and the unflattering one for revenue.

`src/lib/ops-reports.ts` is the one module that has solved it: `{ count: "exact" }`
paired with `(count ?? 0) > data.length`, returning `tooLarge(...)` instead of a
figure. That pattern is what everything below is missing.

**Retention is where this closes, which is why it is recorded rather than
patched.** How big these tables are ALLOWED to get is a retention decision, and
the operator ruled on 2026-09-06 to build no retention deletion yet, because a
rule written before there is volume is written from imagination. Every entry
below is a consequence of that ruling rather than a defect somebody introduced,
and the order to fix them is the order retention decides. See "Messaging: export
and retention" above for the standing position.

**Nothing here is live today.** Production holds no orders, files or payments.
The ranking is what breaks FIRST on a live firm, not what is broken now.

**ALL TWENTY FOUR ARE CLOSED.** Phase 12 Section 3, Section 1, 2026-09-09. The
table below is kept struck through rather than deleted, because the reasoning
for each is why the fix took the shape it did, and a list that shrinks to
nothing teaches the next reader nothing.

**One helper, `src/lib/bounded-read.ts`, two shapes, and the choice between them
is a judgement about the FIGURE rather than about size.** `readAll` takes one
bounded page and reports the true total, for figures that can honestly say "not
known". `readEvery` pages until the set is exhausted, for answers that cannot be
partial: a statement total written back, a period close that claims entries, a
permission set, a checkout's line items.

**Proved against a real table at real scale, not a fixture.** On
`eng_audit_events`, 7,627 rows on development:

```
old shape  .select() with no bound : 1000 rows, and NO error
readAll    one page + the true size: 1000 rows, total 7627, complete=false
readEvery  pages until short       : 7627 rows, complete=true

old shape lost 6627 rows and said nothing.
```

**Two audits went red while this was done, and both were right to.** jobs-audit
asserted `if (error) return null` by pattern and the pattern moved; it names the
new one exactly now and gained a check that the queue read pages, because a
backed up queue is when its set first exceeds one request. order-audit asserted
the statement header is recomputed from its lines and could not see HOW MANY
lines it read, so a statement over a thousand lines would have had its header
computed from part of itself and written back. That is the disagreement the
recompute exists to prevent, arriving through the door the check was not
watching.

**RANKS 1 AND 2 WERE FIXED FIRST, AHEAD OF THE REST.** Operator ruling,
2026-09-09: the two reads in `ops-engineer.ts` are closed before the branch
merges, because both are regulatory and one was already truncating rather than
waiting to.

- **The monthly export refuses rather than truncating.** It reads with
  `{ count: "exact" }` and, when the true count exceeds what came back, produces
  NO FILE and a sentence saying so. A short responsible charge log is worse than
  none: a regulator reading it has no way to know a row is missing and every
  reason to assume none is. Injection verified by lowering the page to 5 against
  a log of 28, which is the same condition a month of 501 reviews makes against
  a page of 500; it refuses with the count in the sentence.
- **The period picker pages.** It asked for 2000 and received 1000 without an
  error, the only limit in the repository above the cap, so it was already
  losing months on any firm with that much history. Verified at real scale
  rather than with synthetic rows, because this table refuses deletes and a loop
  is not worth permanent fake entries in a regulatory record: the identical loop
  run over `eng_audit_events`, which holds 7,421 rows, sees **1,000 under the
  old `.limit(2000)` shape and all 7,421 paged**.

**Two carry an explicit limit and are therefore invisible to any ceiling guard,
which is why they were at the top.**

| Rank | Where | What breaks | Why it is where it is |
| --- | --- | --- | --- |
| ~~1~~ | ~~`ops-engineer.ts:576`~~ | FIXED 2026-09-09. Refuses rather than truncating. | Below the ceiling, so a ROW_CEILING guard would never have fired. The count is what catches it. |
| ~~2~~ | ~~`ops-engineer.ts:603`~~ | FIXED 2026-09-09. Pages. | Was already truncating, not waiting to. |
| ~~3~~ | ~~`ops-statements.ts:183`~~ | A customer statement's HEADER TOTAL, recomputed from its lines and written back to `eng_statements.total_cents`. | Verified. The comment three lines above says the recompute exists so a header "cannot disagree with what is printed beneath it". Truncation is exactly what makes it disagree, and the number is one a customer is charged. |
| ~~4~~ | ~~`ops-statements.ts:323`~~ | The pre-charge integrity check that compares the line total to the header before taking money. | Verified. Truncation makes a correct statement fail and refuse to charge, or, paired with rank 3, makes a wrong one pass. |
| ~~5~~ | ~~`ops-statements.ts:130`~~ | Orders past row 1000 are never turned into statement lines at all. | Not a wrong figure: unbilled revenue, invisible. |
| ~~6~~ | ~~`ops-partner-comp.ts:613`~~ and `:685` | The period close. Only 1000 entries are claimed into a statement, the rest stay unclaimed, and the issued statement is short. The backlog grows every close. | Verified at `:919` and by reading both. This is money a partner is paid. |
| ~~7~~ | ~~`ops-partner-comp.ts:919`~~ | A partner's own payable balance, `partner_id` only, no period, LIFETIME. | Verified. The highest volume partner breaks first, and the figure is the one they are paid on. |
| ~~8~~ | ~~`ops-partners-admin.ts:69`~~ | The admin partner roster: every entry for up to 200 partners, lifetime, in one query. | Verified. **Certain to break earliest of the money reads**, because it is the only one that multiplies the roster by all of history. Every partner below the cut shows nothing payable. |
| ~~9~~ | ~~`ops-field.ts:1322`~~ | Every technician's pending and paid totals on the roster, lifetime, whole roster. | `sumKnownPay` returns null for an unpriced row and has no way to see a row that never arrived. |
| ~~10~~ | ~~`ops-dashboard.ts:730`~~ | One technician's "Owed to you", `tech_id` only, no period. | The tile whose whole point this section just made is not showing somebody money they will not be paid. This shows them LESS than they are owed. |
| ~~11~~ | ~~`ops-bulk.ts:337`~~ and `:343` | The credit decision: unpaid balance and unbilled exposure both read low, so credit is granted past the limit. | |
| ~~12~~ | ~~`ops-dashboard.ts:533`~~ | An engineer's review count and review minutes for a period. | A licence figure, bounded by one month, so it takes a very high volume engineer. |
| ~~13~~ | ~~`ops-dashboard.ts:573`~~ | An engineer's own production pay for the month. | |
| ~~14~~ | ~~`ops-payments.ts:195`~~, `:296`, `:360` | A bulk submission over 1000 properties is charged for the first 1000 lines, and orders past 1000 stay stuck in `awaiting_payment` after the batch was paid. | |
| ~~15~~ | ~~`ops-docs.ts:197`~~ | A refusal reason missing from an assembled sealed deliverable. | Bounded to one file, so unlikely, but it is a regulatory artefact. |
| ~~16~~ | ~~`ops-jobs.ts:330`~~ | Queue depth, dead letters and the oldest waiting job. | Verified. The comment beside it insists a failed read is not an empty queue. A truncated one is not a small queue either, and it truncates exactly when the queue is deep, which is the moment the number matters. |
| ~~17~~ | ~~`ops-observability.ts:325`~~, `job-handlers.ts:440` | Error rates per fingerprint during an incident, and the alert thresholds that read them. | Truncates precisely during a storm, so the alert never trips. |
| ~~18~~ | ~~`ops-auth.ts:117`~~ | The actor's granted action set. | Small today and latent rather than live, but a truncated grant list silently DENIES actions. Worth knowing it is on this list at all. |
| ~~19~~ | ~~`ops-reconcile.ts:95`~~, `:138`, `:150`, `:151` | The reconciliation worklist, and the payment and event lookups beneath it, which truncate before the order list does so orders wrongly appear unpaid. | The comment asserts "the number waiting on payment is small by definition". That is the assumption at risk. |
| ~~20~~ | ~~`ops-accounts-admin.ts:52`~~–`:69` | The account roster and its per-account order counts, all accounts, all orders ever. | |
| ~~21~~ | ~~`ops-dashboard.ts:1202`~~, `:1217`, `:1476` | Sales and comms tiles reading `eng_leads`, `eng_quote_requests` and `eng_threads` with NO FILTER AT ALL. | Leads and threads unfiltered are near certain to pass a thousand first of anything on a dashboard. |
| ~~22~~ | ~~`ops-partners.ts:130`~~, `:194`, `.limit(50)` | Attribution touch history. | Limited, so not truncating at the ceiling, but a truncated touch list can change WHICH partner an order is attributed to, and attribution decides commission. Worth a second look on its own terms. |
| ~~23~~ | ~~`ops-threads.ts:96`~~–`:195`, `ops-field.ts:430`–`:1324`, `ops-tasks.ts:426`, `ops-crm.ts:249`, `ops-metrics.ts:228`, `ops-dashboard.ts:496`, `:1017`, `:1026`, `:1035`, `:1235`, `:1460`, `:1492`, `:1500` | Participant lists, dispatch scoring, credential tiles, metric series, stale task cleanup. | Operational lists and counts. Wrong rather than dangerous. |
| ~~24~~ | ~~`marketing-suppression.ts:157`~~, `ops-partner-assets.ts:61`, `ops-onboarding.ts`, `onboarding.ts:302`, `ops-roles.ts:52` | Rendered lists that understate themselves. | Cosmetic. The suppression SEND check is a per address lookup at `:116` and is unaffected, so nobody is emailed wrongly. |

**Bounded by a single parent row and effectively safe**, listed so nobody
re-surveys them: `ops-customer.ts:132`, `ops-payments.ts:759`/`:907`/`:935`/`:1077`,
`ops-partner-portal.ts:159`, `ops-partner-comp.ts:505`/`:943`,
`ops-file-inputs.ts:29`, `ops-notify.ts:62`, `ops-account.ts:126`,
`account-api-keys.ts:139`, `ops-field.ts:987`/`:1025`/`:140`/`:199`/`:401`/`:1523`.

**What fixing one looks like**, when retention says it is time: pair
`{ count: "exact" }` with the read, compare `count` to `rows.length`, and return
an absence with a reason rather than a figure. `ops-reports.ts:143` is the
helper and `ops-reports.ts:135` is the ceiling.

### A report export queues the record, not the file, and what the other way needs

Recorded 2026-09-09, on the operator's ruling asking what "through the job
queue" actually means here.

**What it means in one sentence.** The CSV is assembled inside the request and
handed straight back, because the person who clicked Export is standing in front
of the response; what goes on the queue is an audit row saying a report of that
period was assembled with that many figures over that many rows.

**It is naming, not a completion claim, and that was the ruling's condition.**
The enqueue happens after `reportCsv` has produced the body, from the same built
object, so nothing records a file that was never made. It asserts no hash and no
delivery, so there is nothing for a file to fail to match.
`reporting-audit` asserts that ordering rather than trusting it, because
reversing the two lines is all it would take to turn the row into a claim about
a document that may not exist.

**THE CEILING IS 1000 ROWS, AND IT IS NOT ABOUT SPEED.** Operator ruling,
2026-09-09: state a ceiling, refuse above it with a sentence rather than timing
out, and put the ceiling beside this entry so the day it fires the next step is
already written. `ROW_CEILING` in `src/lib/ops-reports.ts` carries the same
reasoning, and the two are meant to be read together.

The ruling expected the number to come from the perf gate's remote limit. It does
not, and the measurement is why. Serialising 50,000 rows takes 43ms and produces
4.19MB against a 2760ms LCP ceiling, so assembly is nowhere near the constraint.

**PostgREST returns at most 1000 rows and says nothing about it.** Measured on
development, 2026-09-09: `eng_audit_events` holds 7,063 rows and `.select("id")`
returns exactly 1000, no error, nothing on the response to say so. A figure whose
query matches more than that is not slow, it is WRONG, and wrong quietly. Worse,
the export's manifest would agree with it, because the row count in the file
comes from the same truncated array.

So above the ceiling a figure is an absence with a reason rather than a total,
every builder refuses to state one, and the export route answers 413 with the
sentence rather than handing over a file that looks complete. Production holds
no orders, files or payments today, so nothing is near it; it is written now
because the failure is invisible when it arrives.

**What making the FILE the queued artefact would need**, none of which exists,
and which is the step to take the day the ceiling fires:

- Somewhere to put it. A private bucket, with a retention rule, because these
  files name properties, people and amounts.
- A way to hand it over afterwards. An email carrying a signed link, or a
  downloads screen somebody comes back to. Without one this is the rule
  `docs/platform-state.md` already states: a queued CSV is a CSV nobody
  receives.
- The record written AFTER the object is stored and keyed on its HASH, so a
  retry cannot record a file that was never written, and so the row and the
  bytes can be checked against each other later.

**No action.** It is worth building the day an export is too large to assemble
in a request, or the day somebody wants a scheduled monthly export sent rather
than fetched. Neither is true, and building storage and delivery to solve
neither would be three new failure modes for no gain.

### One development client was written by a script nobody can name

Recorded 2026-09-08, found by the same sweep. `eng_clients` on development holds
"Demo Solar Installers LLC" at `orders@example.com`. What can be said about it:
the name appears nowhere in this repository, no committed script creates a
client with that name or that address, and it is the same shape as the eight "ZZ
probe" partners and the three "Stripe Probe" clients, all of which came from end
to end scripts written during earlier sections and never committed.

**No action, and none is possible.** There is no script to fix. 0028 marked it,
so it reaches no figure on any report, and demo-audit's detector now sweeps
`eng_profiles`, `eng_partners` and `eng_clients` on every board run, so the next
one is named on the day it is written rather than in the next inventory.
Production holds no client rows at all.

### Orders attributed before 0022 cannot have their link touches shown

Recorded 2026-09-06. Section 6 added the column that joins an order back to the
touch log; orders attributed before it never stored the key.

**No action is possible.** The key was a cookie value that was never written
down, and it cannot be recovered. The dispute screen says so rather than showing
an empty list, because an empty list is the claim that there were no touches.

On production this costs nothing: no partner exists there, so no order has ever
been attributed.

### Phase 9 is complete, and what it deliberately does not do

Recorded 2026-09-06. Sections 3 to 6 are built. What was ruled out along the
way, so nobody reads an absence as an oversight:

- **No white label.** Rejected at gate 0 with the reasoning in
  docs/partner-program-decision.md, and it is not a configuration flag.
- **No self signup.** A partner using the firm name is a decision the firm makes.
- **No partner editing their own payout details.** A referrer who can change
  where money is sent, from a session, is the shape of every payout fraud that
  has ever worked.
- **No dispute button in the partner portal.** A dispute is settled by an
  operator recording a decision and a compensating entry. A button that filed
  into a queue nobody watches would be worse than an email address.
- **No tier uplift at close.** Tiers apply forward, which is the only reading
  compatible with accruing at delivery and never editing an accrual.
- **No partner logo.** eng_partners holds a name and no logo. The asset bucket
  exists now, so this is a column and an upload rather than a design question.

**And the fee splitting question is still unanswered.** Whether a percentage of
an engineering fee may be paid to an unlicensed referrer is for TBPELS or a
licensing attorney. All four models are configuration, so the answer changes a
row rather than a code path, and it should arrive before a partner is paid.

## Suspended by decision

### RESUMED 2026-09-05. Phase 9 was suspended after Section 2, and Section 3 is now built

The entry below stands as written, because it explains a state that lasted a day
short of a week and because the reason it gives for merging early is still the
right reason. What has changed:

**Section 3 is built.** `eng_partner_entries` is the ledger, accrual happens in
`transitionFile` at delivery and in `convertLead` at qualification, reversal
happens in all three paths that record a refund, and `marginOf` carries the
fourth cost as a required property. The rulings are in
`docs/partner-compensation.md`; the ones most likely to be argued with are that
a qualified lead fee is never reversed by a refund, and that volume tiers apply
forward rather than retroactively.

**Sections 4, 5 and 6 remain**, in the order the phase defined them, and the
paragraph below still describes them. Section 4, the partner portal, is now the
one that makes the proxy branch load bearing, and it is to be built to the
native standard from Phase 11 Section 2 rather than the pre standard portal.

**Still true, and still the thing that makes this inert:** production has no
partner rows, so nothing accrues there and nothing is owed to anybody. What is
new is that the machinery to owe somebody something now exists, and the
condition that makes it urgent is unchanged: a real partner agreement being
signed.

### The original entry: Phase 9 suspended after Section 2, with Sections 3 to 6 unbuilt

Recorded 2026-09-04. Operator decision the same day: merge Phase 9 Section 2 and
start Phase 10. This is a deliberate stop, not an abandonment and not an
oversight, and it is written down because the state it leaves on main looks
exactly like an oversight to somebody reading the code cold.

**What is on main.** The partner tables (0013), attribution (0014), the pure
attribution rule in `src/lib/attribution-rules.ts`, the capture path at
`/api/referral` with `ReferralCapture` in the public chrome, a hand entered
referral code on the order flow, partner attribution on orders and on leads, the
partner session module, and the partner branch in the proxy with both prefixes in
the matcher. `partner-audit` gates all of it.

**What is NOT on main, and this is the part that reads as a mistake.** There is
no partner portal. There are no pages under `/partner` and no routes under
`/api/partner`, so the session module and the proxy branch guard a surface that
does not exist yet. A partner today can be attributed business and has no way to
see it, and nothing pays them, because compensation is Section 3.

**Why merging it anyway was right.** Migration numbering. Main was at 0012 and
this branch carried 0013 and 0014. Phase 10 Section 2, roles and permissions,
needs migrations of its own; branching Phase 10 from an unmerged main would have
produced a second 0013 and two orderings of the same number reaching production
depending on which merged first. Merging first makes Phase 10 start at 0015 and
the question never arises.

**Why it is inert in production.** `/api/referral` records a touch only when the
code matches an ACTIVE partner, and production has no partner rows at all. Every
`?ref=` on the live site is a 204 that writes nothing. The firm begins
accumulating attribution the moment a first partner exists and not before.

**What remains, in the order the phase defined them:**

3. Compensation and payout: the four models as configuration, accrual on
   delivery, reversal by counter entry and never by editing an accrual, the
   holdback window, partner statements in their own table, and `marginOf`
   gaining a fourth cost with its own injection test in `money-audit`.
4. The partner portal, mobile first and deliberately narrow. This is the section
   that makes the proxy branch above load bearing rather than latent.
5. Marketing assets, and the compliance of partner copy against the four non
   negotiables the operator set: the performing firm named near the offer, no
   partner surface making a claim the public site could not, no partner name on
   a deliverable or the responsible charge log, and partner branding primary
   only inside the partner portal.
6. The operator's side: the partner roster, approving and suspending, and the
   attribution disputes screen.

**The condition that makes this urgent:** a real partner agreement being signed.
Until then the program earns nothing and owes nothing, and the attribution being
captured now is the thing that makes Section 3 possible to build honestly later,
because it will have real touches to reason about rather than invented ones.


## Blocked on the owner

### DONE. The logo arrived and is integrated

Delivered with the approved v5 design as `logo.png` and `logo-dark.png`, now in
`brand-assets/` and served from `public/brand/`. `Wordmark.tsx` renders the real
lockup, `npm run brand-rasters` regenerates the icon set, the apple icon, the
favicon, and the OG card from the artwork, and the schema Organization logo
points at the mark rather than at the social card.

The icon is the reverse artwork cropped to the numerals on deep navy: the full
lockup at 16 pixels turns the descriptor into a smudge under the part that
matters.

Kept rather than deleted because two notes in it are still live. The artwork navy
is `#012758`, deeper than the UI navy `#14315D`, and the artwork is deliberately
not recoloured to match. And `scripts/brand-rasters.mjs` still restates palette
values that also live in `globals.css`, because the script runs in node and
cannot resolve the Tailwind theme; that duplication is now permanent rather than
time limited, so it is listed under Engineering below.

The original entry follows.

### The logo did not exist

Every mark on this site is a typographic placeholder: the header and footer
wordmark in `src/components/brand/Wordmark.tsx`, the favicon set, and the Open
Graph card. All of them are generated from `scripts/brand-rasters.mjs`.

**Why it is filed rather than worked around.** A commissioned logo is in
progress. Designing a second placeholder to replace the first one would cost the
same work twice.

**What to do when the artwork lands.** Replace the markup in `renderMark()` and
`ogHtml()` in `scripts/brand-rasters.mjs`, update `Wordmark.tsx`, and run
`npm run brand-rasters`. Everything downstream regenerates: `src/app/icon.png`,
`src/app/apple-icon.png`, `src/app/favicon.ico`, and `public/og/default.png`.

**Related.** `scripts/brand-rasters.mjs` restates three hex values and a font
stack that also live in `src/app/globals.css`, because the script runs in node
and cannot resolve the Tailwind theme. That duplication is deliberate and time
limited: the whole file is replaced when the real logo arrives.

### SAM.gov UEI and CAGE are withheld from the page

`/government` renders "withheld until confirmed against the active SAM.gov
record" in place of both identifiers. `samRegistration` in
`src/config/business.ts` holds `uei: null` and `cage: null`.

**Why they are not on the page.** A contracting officer checks a UEI against SAM
in about fifteen seconds. A wrong one reads as a firm that does not know its own
registration, which is worse than no identifier at all.

**Wanted.** Robert confirms both values against the live SAM record, they go into
`samRegistration`, and the page renders them with no other change.

**Also unverified.** `samRegistration.registered` is currently `true` on
instruction and has not been checked against SAM by this build. Setting it to
`false` removes the claim from the credentials strip, the capability statement,
and `/llms-full.txt` at once.

### No phone number is published anywhere

`business.phone` is `null` and the placeholder audit treats ANY ten digit number
in a phone shape as a finding, on every route, in page text, in `tel:` links, in
meta tags, and in JSON-LD.

**Why.** No number has been chosen. A published number is a commitment to answer
it, and a fabricated one on a government capability statement is the exact defect
`scripts/placeholder-audit.mjs` exists to catch.

**What ships when a number exists.** Set `business.phone`, add the digits as
`REAL_PHONE_DIGITS` in `scripts/placeholder-audit.mjs` so the audit enforces that
one number rather than forbidding all of them, and add `telephone` to the
Organization schema in `src/lib/schema.tsx`. `/contact` already carries a sentence
saying a number will appear sitewide when there is one.

### CLOSED 2026-10-04: info@254engineering.com no longer appears anywhere

This read: "info@254engineering.com has to exist before launch. It is the only
public address on the site and it is the point of contact printed on the
capability statement. A bounce there is a lost solicitation."

**The resolution is not that the mailbox was created.** The operator ruled the
address does not exist and will not, and that `support@254engineering.com`, which
he reads, is the one firm address a customer sees. `business.email` moved, so
every public surface followed: the footer, the header, contact, corpus-christi,
government, privacy, terms, onboarding, the careers failure messages, both lead
intake answers, `llms.txt`, `llms-full.txt`, and the JSON-LD `email` property.

**So the capability statement concern is answered rather than dropped**, which
is the half worth keeping: the address a contracting officer reads is now a
mailbox somebody opens. `seo-audit` pins it as an independent literal and
asserts the public value and the email reply-to agree, injection-verified, so
the two cannot drift apart again.

### The capability statement PDF is not written

`/government` says a one page statement in the format contracting officers file
will be published once registration is active and the SAM identifiers are
confirmed, and offers it by email in the meantime. Both of those are true today
and both stop being true the moment either dependency lands.

### Launch mode flip needs authorization

`LAUNCH_MODE=live` is built and audited in both directions by
`scripts/launch-audit.mjs`, which asserts 28 properties across the two modes.
Flipping it is Robert's decision and it requires the TBPELS firm number, which
goes in `TBPELS_FIRM_NUMBER`.

**One operational note.** Almost every page is statically prerendered, so the
gate is resolved at build time. Changing the variable requires a redeploy to take
effect. On Vercel that is already true of any environment variable change, so
nothing extra is needed, but it does mean the firm cannot be moved from pending
to open by restarting a process. See the note in `src/lib/launch.ts`.

## Engineering

### RESOLVED 2026-09-06. A failed database write is no longer answered with success

Operator ruling, 2026-09-06: intake moves onto the queue, because a failed write
answered with success is the exact defect class this repo hunts, sitting in the
two paths a customer touches first.

**Two corrections to the entry below, both found by reading the routes rather
than the entry.**

**It was one route, not two.** `/api/apply` already answered an honest 500 with
the answers still on the page. Only `/api/lead` returned 200 whatever happened.

**And the queue could not have fixed it.** The durable queue is a table in the
same Postgres, so when the database is unreachable the write fails and the
enqueue fails for the same reason. The notification already went onto the queue;
moving the ROW there would have added a step and closed nothing.

**What actually closed it.** `intakeAnswer` in `src/lib/intake.ts`, pure and
exercised by forms-audit across all three cases: written, carried by a direct
send that bypasses the database, and reached nothing. The last answers 503 and
names the address to write to, because a person who believes they made contact
and did not is worse for the firm than an enquiry it knows it lost.

The original entry follows.

### A failed database write is answered with success

`src/lib/intake.ts` returns a result rather than throwing, and both API routes
turn a failed write into a logged warning and a normal 200. On a database outage
the submission is lost and the person is told it was received.

**Why it is built that way.** The alternative loses the enquiry too, and loses
the person as well, because almost nobody types a message into a form twice. The
Resend notification is a second independent path to the same information, which
is exactly why the two are not chained.

**What would close it properly.** A durable queue, or a local write-ahead that
replays on recovery. Two best efforts is the honest description of what is there
now.

**How you would know it happened.** `[lead] write failed` and
`[apply] write failed` in the server logs, with the Supabase error message.

### The forms round trip is unverified on this machine

`scripts/forms-audit.mjs` runs 35 checks and skips 2: the ones that read the row
back out of `eng_leads` and `eng_applications`. They need
`SUPABASE_SERVICE_ROLE_KEY`, which was not available to this build.

**Why the skip is loud rather than silent.** A run that counted skips as passes
is how a broken write path ships. The summary reports them separately.

**Wanted.** Run `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run forms-audit`
once with real credentials. The audit seeds rows under the name `Zzq Formsaudit`
and deletes them at the end, so it is safe against the shared project.

### Resend has not sent anything

`src/lib/notify.ts` sends from `notifications@254engineering.com`, which requires
the domain to be verified in Resend. Until it is, every send returns
`{ sent: false }` with the reason and the row still lands. No email path on this
site has been exercised end to end.

### County pages are a later tier, and are asserted not to exist

`scripts/coverage-audit.mjs` probes `/coverage/harris`, `/coverage/travis-county`,
and `/counties/bexar` and fails if any of them answers 200.

**Why the assertion.** Adding a route is easy and remembering a content policy
three months later is not. 254 near-identical county pages is doorway content and
would cost more than it earns.

**What a real county tier would need.** Genuinely local material per county:
the authority having jurisdiction and its adopted code editions, the soil series
actually present, the design wind speed, and whether it is inside the windstorm
catastrophe area. That is research per county, not a template.

### The waitlist page is a route with a planned death

`/waitlist` carries `noIndex`, a `Disallow` in `robots.ts`, and is absent from the
sitemap, so the three signals agree. In live mode it still resolves and explains
what it became rather than 404ing links and bookmarks.

**Wanted eventually.** A decision on whether it becomes a permanent redirect to
`/contact` some months after launch, once the links have decayed.

## Content

### Region pages are the deepest content and the least reviewed

The wind, soil, and permitting sections on the eight region pages are the most
substantive claims on the site: catastrophe area county lists, soil formations by
name, specific regulatory bodies. They are written from general knowledge of
Texas construction and have not been reviewed by a licensed Texas engineer.

**Why it matters more here than elsewhere.** A wrong service description is
embarrassing. A wrong statement about which counties require a WPI-8 is the kind
of error a coastal builder would notice immediately.

**Wanted.** A review pass by the engineer of record before, or shortly after,
launch. The county lists in `src/content/regions.ts` are audited for completeness
but not for the regulatory claims made about them.

### There are no reviews, and no review schema

Deliberate. No `aggregateRating`, no `Review` nodes, and nothing on any page that
implies a rating exists. Revisit only when real reviews exist.

## Careers system

### The engineer application cannot be completed without storage

`scripts/lib/careers-audit.mjs` drives the technician flow through submit and
stops the engineer flow at the documents step. The engineer seat requires a
resume, uploading one needs Supabase storage, and a checkout without keys cannot
get past it.

**What is covered instead.** That the requirement blocks, which is the property
that matters, plus every upload API guard called directly.

**What to run once production keys exist.** `npm run forms-audit` with
`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set. Three checks turn from SKIP
to real: the engineer submit, and both round trips.

### DONE. Section 1 is no longer blocked

The `/brand-assets/` delivery arrived with the approved v5 design. Colour was not
extracted from the artwork in the end: the approved design specifies the palette
directly and `DESIGN_SPEC.md` records it, which is a better source than sampling
pixels. The original entry follows.

### Section 1 was blocked on the logo files

No `/brand-assets/` directory exists. Colour extraction, the header and footer
mark, the favicon set, the OG card, and the Organization `logo` property all wait
on it. Vector source is worth more than a raster: the header needs the lockup
crisp at 390 and the favicon needs the 254 mark cropped clean.

### RESOLVED 2026-09-06: JobPosting validThrough needs refreshing

Both positions carry `validThrough: 2026-11-30` in `data/positions.ts`. Nothing
renews it automatically, deliberately: an auto extending posting is one that
outlives the job. Refresh it or set `open: false` before it lapses.

**The date is unchanged, and that is the point.** Extending it would have been
the platform deciding the firm is still hiring in December, which is the
operator's decision and exactly what the file says must not be automatic. What
was missing was not a new date, it was anything watching the old one: "OWNER
VERIFICATION: refresh or close before it lapses" is a reminder addressed to
whoever happens to open the file.

**Two mechanisms, neither of which extends anything.** `postingState` and
`schemaPositions` in `data/positions.ts` mean a lapsed posting stops being
emitted as JobPosting at the next build, while the page prose describing the
seat stays, because a page describing a seat is not the same claim as a machine
readable posting with an expiry on it. And `seo-audit` now reads the JSON-LD
actually served from /careers and fails while a posting is within thirty days
of lapsing, which is BEFORE it lapses: the board goes red while the answer is
still "yes, still hiring" or "no, close it".

The window is read out of `data/positions.ts` rather than restated in the
audit, because a second copy of the number is a second thing to change and the
one that gets missed is the audit's, which then passes for a month it should
have failed. As things stand it fails from 2026-10-31.

**And a duplicate was deleted while doing it.** `src/content/openings.ts` held
the same two roles with the same dates and was imported by nothing;
`src/lib/schema.tsx` cited it in a comment as though it were the source. Two
files holding one fact is a drift waiting to happen and the one nobody reads is
the one that gets edited, so it is gone and the comment names the real file.

### OPEN: /careers/professional-engineer is 54ms over its LCP ceiling

Found 2026-09-07 by the full suite, and reproduced twice on a quiet machine.

**The numbers, and the first reading of them was wrong.** Four measurements of
the same page on the same machine on the same day:

| | LCP | spread of three | verdict |
| --- | --- | --- | --- |
| full suite, morning | 3310ms | 76ms | pass |
| alone, after the suite | 3454ms | 1ms | fail |
| alone again | 3454ms | 1ms | fail |
| full suite, evening | 3378ms | 523ms | pass |
| full suite, 2026-09-07 midday | **2934ms** | **3ms** | pass, 466ms under |
| full suite, 2026-09-07 afternoon | 3454ms | 521ms | fail, 54ms over |

The two isolated runs agreed to the millisecond, and that was reported here as
"deterministic, not noise". It was true of those two runs and not of the page.
The ceiling is 3400ms and the page sits within about two percent of it, which is
smaller than the difference between one run and the next.

**The two runs on 2026-09-07 settle it, and they settle it harder than the
first four did.** They are the same page on the same machine about an hour
apart, with nothing touching that route in between: one branch changed a copy
script and some documents, the other a migration and a queue read. The route
measured **2934ms with a spread of 3ms**, which is a tight and confident
reading 466ms under the ceiling, and then **3454ms with a spread of 521ms**.

A 520ms swing on a 3400ms ceiling, where the failing margin is 54ms. **The
instrument's noise is ten times the thing it is being asked to measure.** This
gate is not evidence for this route on this machine, in either direction, which
is the same verdict the operator gave contrast-audit's networkidle timing on
2026-09-06: an audit whose red and green both depend on how busy the machine is
has stopped being evidence.

**Not absorbed, and the budget has not moved.** perf-audit's own doctrine is
written into its header: a route that fails at the median is a real finding and
is never answered by moving the line it crossed. Nothing here widens a ceiling.
What is recorded is that the local measurement cannot resolve this margin.

**What is NOT the cause, checked rather than assumed.** Nothing that renders
that page changed that day. The design token corrections were in portal and
partner components, the card fix was in the portal's shared table, and the
account change was a link on a customer screen. The careers detail page's own
last change was the JobPosting expiry guard, which was in the suite run that
measured 3310ms and passed.

**What it might be, in order of likelihood.** A machine baseline that moved
after a session of continuous building and browser work, which the collapsed
spread is consistent with. A dependency or font that now resolves differently.
Or a real regression from something shared that has not been identified.

**MEASURED ON THE DEPLOYMENT, 2026-09-07, AND THE PAGE IS FINE.**

`254engineering.com`, the gate's own statistic, median of 5, twice:

| | LCP | spread | ceiling | verdict |
| --- | --- | --- | --- | --- |
| run 1 | 1851ms | 161ms | 2000ms | pass |
| run 2 | 1850ms | 153ms | 2000ms | pass, every sample under |

**149ms under the STRICTER ceiling**, since the remote specification is 2000ms
against the local empirical 3400ms. The medians reproduce to 1ms across two
independent runs, and the spread is 153 to 161ms on the deployment against 521ms
locally: the deployment is both the meaningful instrument and the quieter one.

So the page was never the finding. The local profile was, which is what the
operator's ruling of 2026-09-07 predicted, and the local number stays recorded
above rather than deleted because the six measurements are the evidence for why
the instrument changed.

**The preview deployment was not usable and a production deployment was used
instead.** Both the preview and the direct `*.vercel.app` deployment urls sit
behind Vercel deployment protection and answer 302 unauthenticated. The apex is
the reachable deployment, running main at `fae15f2`, and
`/careers/professional-engineer` has not changed in any recent commit, so the
page measured is the page in question. The substitution is recorded rather than
passed off as what was asked for.

**What to do with it. THE TRIGGER FOR THE STANDING RULING IS GONE.** Operator
ruling, 2026-09-07: measure it on a deployment when the cutover lands, because
that is where the number means anything and a laptop that has been running
browser audits for an hour is not a clean room. **The cutover was deferred by
decision later the same day**, so "when the cutover lands" no longer names a
date, and the gate goes on flapping on main in the meantime.

Two things follow, and neither is widening the ceiling.

**A deployment measurement does not actually need the cutover.** A preview
deployment is available at any time and runs the same build on the same
platform; the cutover moves a database and has nothing to do with LCP. Measuring
there is available now and was only ever tied to the cutover by coincidence of
timing.

**And the instrument is the other half.** A median of three with a 520ms spread
is not a median anybody should gate on. More runs, or a percentile that reports
its own confidence, would make the number mean something without touching the
line it is compared against. That is improving the measurement rather than
moving the target, and the two must not be confused: perf-audit's doctrine
forbids the second and says nothing against the first.

Two things to do there rather than here. Take the measurement on the deployed
site, where the ceiling was calibrated to mean something. And decide whether a
ceiling this close to a template's real number is a useful gate at all: a
threshold two percent above the measurement will flip on machine state forever,
which makes it the same shape as the contrast timing defect ruled on the same
day. Do not widen the ceiling to make it green; either the deployment says the
page is over, or the gate needs a margin that reflects what the instrument can
actually resolve.

### RESOLVED 2026-09-07: the harness had no list of what surfaces exist

Operator ruling the same day, after the sweep found the overflow blindness twice
and a third instance in a different form. The generalized fix, and it was worth
more than the eight individual corrections it made possible.

**What was wrong.** Every browser audit carried its own hand written list of
what to measure and nothing carried a list of what EXISTS. So a surface entered
the harness only where somebody remembered. The partner portal shipped in Phase
9 Section 4 and reached two audits out of eight; the customer account surface,
a phase earlier, reached fewer. Nobody decided that.

**What was built.** `scripts/lib/surfaces.mjs` declares every surface with its
prefix, whether opening it needs a session, and which probe makes one. Routes
are DERIVED by walking the directories each surface names, because a route list
in the declaration would be the same memory problem one level down. Every
consumer calls a function that refuses to return an empty list, which is the
canary: an inventory that quietly matched nothing would turn every audit
deriving from it into an audit measuring nothing.

`scripts/surface-audit.mjs` makes it binding. It walks src/app for anything
that renders a page or answers a request and fails when one belongs to no
declared surface, checks that each exemption names an audit that actually
references the path it claims, checks that the probe each surface names exists,
and checks that all seven browser audits still import the inventory. Injected
both ways: an undeclared /vendor surface failed it twice, and an inventory
forced empty took the audit down with an error rather than passing.

**A customer probe had to exist first.** No audit could open the account surface
because nothing could make a customer session. `createCustomerProbe` writes the
four rows the schema actually requires, sets the password through the real
endpoint rather than reimplementing the hashing, and has a verified teardown.

**What entered the audits, and what that found.** Nine findings, every one on a
surface that had never been measured for that property:

- `--muted` (#8A93A0, 3.1:1 on white) was being used as a TEXT colour on the
  absent data chip, a binder key line and two footnotes. It fails AA at every
  size this system uses. contrast-audit had never seen it because none of those
  rendered on a measured screen until the partner portal entered. All four now
  use `--secondary` at 7.0:1; the token stays for inert status dots, which are
  not text, and the standards file says so beside it.
- The partner surface used `shadow-[var(--shadow-panel)]`, a token that DOES
  NOT EXIST. That dropdown had been rendering with no shadow at all.
- The partner surface set its page headings at `text-[20px]`, a size the type
  scale does not have, in six files.
- Thirty five off scale font sizes on the partner admin screens and the
  applications screen, none of which had ever been held to the design system.
- `/portal/applications` overflowed its scrolling region by 11px at 360,
  because a card cell will not shrink below an unbroken string and an email
  address has no spaces in it. Fixed on the shared card rather than that screen:
  every table in the portal renders through it.
- `/portal/partners` had a 20px high link, under WCAG 2.5.8, on the one list a
  partner is opened from on a phone.
- The customer's set password dead link offered NO way onward. The portal and
  the partner surface both offer one. A customer whose invite expired reached a
  sentence and nothing to press.
- security-audit's perimeter did not know the partner or account surfaces
  existed: nine pages and nine route handlers outside the set it reported on.
  Nothing was open, which was verified by removing the proxy's partner prefixes
  and probing signed out, but the check was missing.
- security-audit asserted every guarded page redirects to `/portal/login`,
  which was true while the portal was the only guarded surface. It now asserts
  each surface redirects to ITS OWN sign in screen, which is the stronger claim:
  sending a partner to the staff door invites them to try staff credentials.

**And two defects in the audits themselves, found by using them.**
mobile-overflow-audit had no bounce guard, so a portal page that landed on a
sign in screen read as a pass. It demonstrated itself: two probe using audits
ran at once, one tore down the other's accounts mid run, and the output was a
confident green over a real overflow. Its teardown also deleted its own ids and
then verified by sweeping the domain, so a probe left behind by any other run
was reported as a failure it was never going to fix.

**contrast-audit's networkidle dependency is gone.** Operator ruling: an audit
whose red and green both depend on how busy the machine is has stopped being
evidence in either direction. It waited for the network to go quiet on signed in
screens, which prefetch twenty five dynamic routes, and produced four page
errors on the dashboard and the billing screen on a build where both answer in
half a second. Signed in routes now wait for the DOM and the shell.

### RESOLVED 2026-09-06: both overflow audits were blind on every portal screen

Found by injecting a 2000px wide box into a portal page to verify an unrelated
change to mobile-audit, and watching both audits report pass at every width. The
region measured 2016px inside a 390px viewport.

Point 1 of the native standard, in Phase 11, put `overflow-hidden` on the portal
shell and gave the scrolling to one element between the fixed chrome. Both
audits measured `document.documentElement.scrollWidth` against its client width,
which on a portal screen is a comparison that cannot fail: the document is
pinned to the viewport whatever the content does.

So from Phase 11 until now, every portal row in both tables was green on a
measurement that could not see the thing it claims to measure. Nothing was
found to be actually overflowing once they were fixed, which is the good
outcome and is not the point: the green had stopped meaning anything.

Both now measure whatever is actually scrolling, name which box overflowed, and
were verified by injection in both directions. mobile-overflow-audit's summary
line no longer says "document scroll", because it no longer only means that.

**Worth carrying forward.** The audits were not wrong when they were written.
They were made wrong by a change to the product they were watching, and neither
of them had any way to notice. That is a second order version of the defect
class this repository hunts, and the only defence found so far is the one that
caught it: inject a violation of the property, not of the implementation.

### Two audits that use probe accounts must never run at the same time

Recorded 2026-09-06, after invalidating a mobile-audit run twice in one hour.

`destroyProbes` in `scripts/lib/portal-probe.mjs` deletes EVERY account on the
probe domain rather than the ones its own run created, and that is deliberate
and correct: a run that crashed before teardown used to leave accounts behind
that every later run reported as a failure it was not cleaning up, because the
cleanup and the verification were looking at different sets.

The consequence is that any second script using probes tears down the first
one's sessions mid-run. mobile-audit reported six portal screens as "bounced to
sign in, not measured", which it counts as failures, and the cause was a
screenshot script of mine finishing at the wrong moment. It reads exactly like a
portal auth defect and is not one.

**Not fixed, and the fix is not obvious.** Scoping teardown to a label
reintroduces the stray accounts problem. A lock file would work and is a
mechanism to maintain. The rule for now is the one CLAUDE.md already implies for
sessions and this makes explicit for processes: one probe using script at a
time, and a run that reports bounces should be re-run alone before it is
believed.

## Insights corpus

### DONE. The four registry entries were flipped on deploy

Flipped from `planned` to `live` inside the merge commit that took
`feat/brand-and-careers` to main, which is where this entry said it had to
happen. Kept here rather than deleted because the reasoning is the reusable
part: a registry entry claiming a live URL must not be marked live until that
URL is actually live, or registry-audit fails on four correct 404s.

The original note follows.

### The four registry entries said `planned` until deploy

`data/keyword-registry.ts` carries all four insights posts as `status: "planned"`
with their real paths. They are written and they are on this branch. They are not
on the production domain, and `scripts/registry-audit.mjs` probes
`https://254engineering.com` for every `live` entry.

**Why it is not just set to live now.** Marking them live made the audit fail on
four correct 404s. The audit was right: the registry claims a page exists on the
live brand, and it does not yet. A `planned` entry may carry a path without being
probed, which is exactly the state these are in.

**What to do at deploy. CONFIRMED BY THE OPERATOR 2026-08-24: this happens in the
same commit that merges, not after it.** In that commit,
change `status: "planned"` to `status: "live"` on all four and delete the three
line comment above each one. Then run `npm run registry-audit` against the
deployed site and watch it verify four new URLs rather than assume it will.

**Also.** The same four entries were copied verbatim into both sibling repos with
a note in each `BACKLOG.md`. Those copies are uncommitted in the sibling working
trees on purpose: sealedengineering is on `main`, and one session per repo
directory is the standing rule. Whoever works those repos next commits them.

### A contextual link inside a SectionHeading lede does not count

`scripts/link-map.mjs` treats only `<p>`, `<li>`, and `<dd>` as prose containers.
`SectionHeading` renders its `lede` into a `<div>`, so a link placed there is
counted as template no matter how much prose surrounds it.

This was found the honest way: the linking pass added three links, link-map moved
by two, and the missing one was in a lede on `/government`. The link was moved
into the `PostureBlock` paragraph below it, where the sentence was already
reaching for it, and the count moved to 21.

**Not fixed, deliberately.** Wrapping a string lede in a `<p>` would make ledes
across the whole site countable and would inflate the contextual number without
anybody having written a new link. If that change is ever made, take a fresh
baseline first and say so, because the before and after numbers in this
workstream's report would stop being comparable.

### /insights/engineer-of-record-texas needs a cannibalization check after indexing

`/about` is live on `engineer in responsible charge texas` and the new post owns
`engineer of record texas`. Those are the closest two entries in the registry.
The intents differ, the post explains the concept and `/about` states the firm's
position, and the post links to `/about` rather than competing with it.

**Wanted.** Once both are indexed, check Search Console for the two pages trading
impressions on the same queries. If they are, the post keeps the term and
`/about` loses it, because `/about` has other work to do.

### /insights/texas-pe-license-lookup will not rank this year

KD 55 against a domain with effectively no authority, competing with PDH Pro and
EngineeringID. It was accepted as a tier 2 target with that stated in advance
rather than discovered in six months, and the reasoning is in
`docs/keyword-batch-phase-1.md`.

**Why it shipped anyway.** It is the highest volume term this brand can honestly
own, the page is genuinely more useful than what ranks, and it earns its place as
a link target for the other three posts regardless of where it ranks.

### Three candidate topics were researched and dropped

The windstorm program authority angle, on call contracting, and veteran owned
positioning all measured no search demand at all. Recorded in
`docs/keyword-batch-phase-1.md` with the evidence, so they are not re-proposed.
The windstorm material is still true and belongs inside the TWIA county pages
when the county tier is built.

## Visual layer

### The logo derived texture is not built, and is deferred to Section 1

Section 4 called for four things and three shipped: the diagram system, the 254
county map, and the icon set. The brand texture was deferred on the operator's
instruction because it is derived from the logo, and the logo does not exist yet.

**What it waits on.** The same `/brand-assets/` delivery that blocks Section 1.
A texture derived from a placeholder wordmark would be thrown away with the
placeholder.

### The map restates hex values that also live in globals.css

`src/components/map/TexasCountyMap.tsx` hardcodes five colours as hex strings
rather than reading the Tailwind theme. SVG presentation attributes such as
`stroke` and `fill` do not resolve Tailwind utility classes, and the per element
alternative, a class on every one of 254 paths, costs more than it saves.

This is the same duplication `scripts/brand-rasters.mjs` already carries and it
has the same expiry: when the logo lands and the palette is confirmed against it,
both files are revisited together. If the palette moves before then, these five
values move by hand.

**The values.** County fill, active fill, hairline, boundary, and the two opacity
figures on the boundary strokes.

### The county geometry is generated and can go stale

`src/content/county-geometry.ts` is written by `npm run build-county-map` from
us-atlas, which repackages public domain US Census TIGER boundaries. Part of it,
`REGION_BOUNDARY_PATH`, is derived from the region assignment in
`src/content/regions.ts`.

**The guard.** The generator stamps a fingerprint of the region and county pairs
into the output. `TexasCountyMap` recomputes it at module scope and throws if it
has changed. Every page carrying the map is statically prerendered, so a stale
file fails the build rather than drawing a wrong boundary forever.

**Injection verified.** A county was moved between regions, the build failed with
the fingerprint mismatch and the regenerate instruction, and the change was
reverted. The guard has been watched to fail.

**What to do when regions change.** Run `npm run build-county-map` and commit the
regenerated file in the same commit as the region change.

**Dependencies.** `us-atlas`, `topojson-client`, `d3-geo`, and the two matching
`@types` packages are devDependencies used only by that generator. They are not
in the runtime bundle. The generated file is committed so a deploy never needs
them.

### There are no service line icons, deliberately

`src/components/ui/icons.tsx` holds three marks: external link, seal, and
document. Nine service line glyphs were considered and none was built.

**Why.** An icon earns its place when it is faster to recognise than the word or
carries something the word cannot. "Roof Inspections and Certifications" has no
faster glyph. What a drawn roof beside it would do is move the page toward the
register of a consumer services brand, which is the register this site is
explicitly not in.

**If this is revisited**, the argument to beat is that one, not the absence of a
visual system. The diagram set and the map are the visual system.

### The mobile menu marks stay in CSS

`MobileNav` draws its bars and its close cross with positioned spans. They were
left alone rather than converted to icons: the CSS is fewer bytes, scales with
the type, and works. Replacing it would have been churn dressed as consistency.

## Approved design port: open at the homepage gate

Sections 1 and 2 of the v5 port shipped in 0894461. Five things were decided
rather than deferred silently, and each is listed here so the decision is
reviewable and not buried in a diff.

### v5's two interactive constructs are static here

v5 renders How It Works as a selector: three steps in a rail, one detail panel
beside it, auto cycling on a timer. Coverage is the same construct with an eight
region list and a map. Both are ported as static compositions, three cards and a
list, keeping v5's step eyebrow, ghost numeral, and card chrome.

**Why.** The auto cycle hides two thirds of the content behind a timer, which is
worse for a reader who wants the whole answer and worse for a crawler that reads
the initial HTML. The material is short enough to show at once.

**If revisited**, the thing to build is a click-to-expand that is fully rendered
in the HTML and enhanced by script, never a construct whose content only exists
after a tick.

### The coverage map has no region pins

v5's map is a decorative outline of the state with eight numbered dots that
anchor the numbered region list. The map here is the real one, 254 county paths
with the eight region borders drawn from the same assignment the coverage lists
use, and it carries no numbers. The list is numbered with nothing on the map to
match.

**Cost.** A reader cannot tell which shape "Panhandle" refers to without
clicking. This is the largest single fidelity gap in the port.

### The windstorm band lost v5's coastal strip

v5 pairs the windstorm copy with a cropped map of the coast and a dot per first
tier county. Here it is a two column list on a white card. The counties are
correct and come from `src/content/windstorm.ts`, but the geography is gone.

### The waitlist form has no card

v5 wraps the form in a white card with a gold top rule and a "Reserve your
place" heading, and its submit is a full width gold bar. `LeadForm` renders bare
on the band with a navy submit. The wiring was left alone deliberately, per the
port's rule that forms wiring is untouched, but the chrome is presentation and
could be ported without touching the wiring.

### UTM parameters are still not captured

The gate ruling asked for the waitlist wired to `/api/lead` with UTM capture. The
wiring is done. The capture is not: the lead path records `landingPath` and
`referrer` only, and adding UTM would mean changing the lead schema, the API
route, and the storage column, which is exactly the internals change the port
was told not to make. Flagged rather than done.

## Two surfaces the sitewide propagation could not reach

`feat/onboarding-admin` is unmerged, so the onboarding stepper and the admin
views do not exist on `feat/approved-design`. The master prompt named both as
propagation targets and neither was touched, because there was nothing on this
branch to touch.

**What this costs.** Whichever branch merges second inherits the work. If the
design port merges first, the onboarding and admin surfaces arrive on main still
drawn in the pre-v5 language and need their own pass. If onboarding merges first,
that pass happens inside the design port's merge instead.

**The pass itself is small**, because the propagation went into shared
components. Both surfaces already render inside the root layout, so the header,
footer, mastheads, buttons, form fields, and card chrome all come across for
free. What would need looking at is the stepper's own progress rail and the admin
tables, which are the only two constructs neither branch shares with a page.

## forms-audit was filling the production tables, and reporting green

Found during the post deploy verification of the v5 design merge, not by an
audit. Thirty rows, twenty leads and ten applications, had accumulated in
`eng_leads` and `eng_applications` across one session of audit runs. Every run
had passed.

**The mechanism.** forms-audit drives real forms through a real browser at a
running Next server. That server loads `.env.local`, so every submission wrote a
real row into the production database. The audit process is a plain node script
and does not load `.env.local`, so it saw no Supabase credentials, skipped its
own round trip and teardown block, and printed a skip in green.

Two independent faults, either of which alone would have been caught:

1. The teardown asserted `!error` on the delete. A delete that matches nothing
   does not error, so the assertion and the thing it was meant to assert had no
   relationship to each other. It would have passed even with credentials
   present and a broken filter.
2. The skip was unconditional. If a submission succeeded, the server wrote a
   row, and "this leg was not checked" and "rows were created and cannot be
   removed" are different sentences. Only one of them is safe to print in green.

**Fixed.** The audit loads `.env.local` so its environment matches the server's.
The teardown counts what is left rather than trusting the delete. Missing
credentials after a successful submission is now a finding rather than a skip.
Verified by pointing the delete at a name that matches nothing and watching the
count check fail with `2 lead(s) still present`.

**No customer data was involved.** Every `254` row in both tables was audit
debris; the real count was zero before and after the cleanup.

**This is the third instance of one defect class**, after the `configured` bug in
the careers module and the image contrast audit sampling below the fold: a check
deciding what is true by looking at something other than the thing it claims to
measure. Worth treating as the standing risk in this harness rather than as three
unrelated bugs.

### One SKIP on main is closed on a branch that has not merged

`forms-audit` on main still skips "engineer: review, consent, and submit" with
the reason "Supabase storage is not configured for this run". That reason is no
longer true now that the audit loads the env file, and the skip is hardcoded
rather than gated.

It is already closed in `4b62549` on `feat/onboarding-admin`, which is unmerged.
Left alone rather than reimplemented here, because two divergent fixes to the
same check is worse than one skip. It arrives when that branch merges, which will
also conflict with this file and should be resolved in favour of the branch's
version of the careers checks plus main's teardown fix.

## Mobile app feel pass: what it could not cover

### The onboarding stepper was named as a target and does not exist here

Section 3 of the mobile brief lists the onboarding stepper among the surfaces to
walk. It lives on `feat/onboarding-admin`, which is still unmerged, so there was
nothing on this branch to walk or fix. This is the third workstream in a row to
hit the same wall.

**What it will and will not inherit.** The shared fixes come across for free,
because they are in components that branch already uses: the 16px control floor,
the keyboard attributes, the tap target sizes in the footer and breadcrumbs, the
viewport meta, the manifest, and the overscroll and press feedback rules in
globals.css. What will need its own pass is the stepper's progress rail and its
upload control, which are that branch's own components, and the fact that
`mobile-overflow-audit` reads the sitemap and the onboarding route is
deliberately not in it, so that route will not be covered by the new audit
without being added to it by hand.

### Inline links in prose are exempt from the 44px rule, deliberately

The brief asks for every interactive element at 44 by 44. 34 occurrences are
links inside running sentences: a citation in an insights paragraph, "join the
waitlist" inside the disclosure, a cross reference mid argument. WCAG 2.5.8
exempts them, and forcing them to 44px tall would break the line spacing of the
paragraph they sit in for no gain to anybody.

The sweep classifies inline against standalone rather than counting both, so this
is recorded as a decision rather than showing up as 34 unfixed findings on the
next pass. Every standalone target on the site now clears 44 by 44.

### The 8px separation rule is met by construction, not measured

Adjacent target separation was not audited independently. Every fix that grew a
target grew it to a full 44px row in a stacked flex column, so adjacent targets
are separated by their own height rather than by a margin, and nothing on the
site places two 44px controls closer than that. Worth a real measurement if a
dense control cluster is ever added.

## After the onboarding merge: what is now true, and what is still open

`feat/onboarding-admin` merged at 6e0777f. The five workstreams it had been
blocking are unblocked, and three of the entries above are now resolved rather
than pending:

- Its two email templates are on the shared branded layout and inside
  `email-audit`, which went from 4 templates and 102 checks to 6 and 152.
- The last three `forms-audit` skips are closed on main. The teardown now removes
  both rows and uploaded objects, and verifies both rather than trusting a delete
  not to error.
- The design port and the mobile pass no longer have an unreachable surface.

### The onboarding stepper is still outside two audits

`/onboarding/[token]` is deliberately not in the sitemap and is disallowed in
robots, which is correct for a private per person surface. The cost is that the
two audits which discover their own work by reading the sitemap, so that they
grow when a page is added, cannot see it:

- `mobile-overflow-audit` never checks the stepper at 360 or 390.
- `seo-audit` never checks it, which is fine and intended.

**What closing this would take.** The stepper only renders for a valid token, so
an audit would have to seed a probe onboarding through the service role, walk the
flow, and tear it down, which is what `forms-audit` already does for the careers
applications. The honest place for it is therefore `forms-audit`, extended with a
mobile width pass, rather than a second route list bolted onto the overflow
audit. Not done, and named here rather than left as an assumption that sitemap
coverage means full coverage.

### The admin portal was never built

Section 3 of the original onboarding master prompt is unstarted. `/admin` returns
404 on the live site today, and `onboarding.submitted` sends the operator a button
pointing at `/admin/onboarding/{id}`, which is a link to a page that does not
exist yet. That email is correct about where the record will live and wrong about
whether it is reachable, and it is the one thing in the merge that promises
something absent.

### A correction to an earlier report

`/waitlist` was reported in the metadata audit as indexable but missing from the
sitemap. It is disallowed in `robots.ts` and has been since before that audit, so
it is consistently non indexed rather than half configured. The finding was wrong
and the configuration was right.

## Interior parity: what the workstream found, and what it did not cover

### The dark bands were shipped with light ground text, and only pixel sampling saw it

Recomposing six pages onto navy bands moved the sections but not their colours.
`image-contrast-audit` measured **47 pairings under the 4.5 floor**, as low as
2.00:1, across the government, position, about, and insights surfaces.
`contrast-audit` passed every one of them, because the ground is a gradient and
axe resolves a gradient no better than a photograph. Same blind spot as the
invisible hero heading.

The audit now covers **126 pairings** rather than the 32 it carried into this
workstream, and every recomposed band is targeted by a stable id rather than a
structural selector.

**Two of the findings were the audit's fault, not the pages'.** `color:
transparent` does not clear an explicitly set `text-decoration-color`, so the
source citations kept their gold underline while their glyphs vanished and the
sampler read the underline as the background: 3.3:1 against gold, when the real
pairing is white on navy at 14:1. And four selectors matched nothing after the
recomposition, which the "selector matched nothing" check surfaced rather than
silently skipping. Both are fixed.

### The strip exemption

The homepage credibility strip, the position specification row, and the about
credentials strip carry no heading and are correct. A strip is a row of facts
read at a glance, not a section making an argument. Recorded in DESIGN_SPEC.md
rather than quietly relaxed, because the first measurement flagged all three as
failures and the rule was over strict rather than the pages being wrong.

### Not covered

The waitlist and the application steppers received the padding change and nothing
else. The brief asked to elevate their framing, including completion states, and
what shipped is the section rhythm only: their opening context bands and their
progress and completion treatments are unchanged. Named here rather than counted
as done.

## The admin portal, and the three things driving it found

Section 3 of the onboarding master prompt, built. Passphrase auth on a signed
httpOnly cookie, rate limiting, a proxy gate over every admin path, dashboard,
leads, applications with signed document links, and the onboarding review with
per item accept and reject, the two operator verification checks, invite
creation, and resend. `security-audit` joins the harness at 34 checks and is
injection verified.

### middleware.ts is deprecated in Next 16, and the rename is not cosmetic

Written as `middleware.ts` from memory, it built cleanly and returned 500 on
every admin route: middleware runs on the edge runtime, which has no
`node:crypto`, and the session gate verifies an HMAC. The failure is at module
evaluation in a runtime the build does not exercise, so nothing caught it until
a request arrived.

`proxy.ts` defaults to the Node.js runtime, which is why the same signing code
now serves the gate and the routes. The `runtime` config option is not available
in a proxy file and setting it throws. AGENTS.md says to read the installed docs
before writing; this is what happens when that is skipped.

### The public header and footer were rendering on the admin portal

An internal tool wearing a marketing header with a "Join the Waitlist" button,
and a public compliance footer under a table of applicant records. Same defect
the onboarding flow shipped once, caught the same way both times: by looking at a
screenshot rather than at the code.

A nested layout cannot remove what a parent rendered, so every public route moved
into a `(site)` route group with its own layout and the root layout now holds
only the document. The group is a URL noop: routes, canonicals, and the 33 entry
sitemap are unchanged, and that was verified rather than assumed.

### The verification checkboxes could be toggled off by an impatient operator

Controlled purely by the server value, so a click set the box, React reverted it
because the prop had not changed, and it only appeared checked after the round
trip and the refresh. For about a second nothing visibly happened, and the
obvious response to nothing happening is to click again, which toggles it back
off. Found by Playwright reporting "clicking the checkbox did not change its
state", which is exactly what a person would have experienced.

Optimistic local state leads now and the server value reconciles it, and a failed
call drops the optimistic value rather than leaving the screen claiming something
the record does not say.

### Not covered

The rate limiter is per instance and in memory. On a serverless platform a
determined attacker who can cause new instances can reset their own budget. The
reasoning for accepting that is written in admin-rate-limit.ts: a store on the
login path either fails open, defeating the control, or fails closed, locking the
operator out during an unrelated outage. For one operator and a twelve character
floor it is the better failure shape, and it should be revisited if this portal
ever has a second user.

Applications are a list, not a detail view. Every answer is in the operator's
email and in the payload column, but there is no per application page in the
portal yet.

## registry-audit rewritten to the differentiation model, 2026-08-31

The operator superseded the keyword ownership model. registry-audit no longer
flags topic overlap, which was the whole of what it used to do. It now fetches
all three live sitemaps and scores trigram similarity across titles, H1s,
descriptions, and heading structures, reporting every close pair and failing
above 0.75.

### The audit was reading production while claiming to read localhost

The thirteenth instance of the defect class this backlog names: a check that
passes while looking at the wrong thing.

Sitemap loc values are absolute canonical URLs, so the sitemap served from
localhost:3225 lists https://254engineering.com. pagesFor fetched those URLs
verbatim. Every run printed "read 33 pages from http://localhost:3225" and read
the deployed site instead, which means BASE_URL did nothing and no unshipped
change could ever be scored.

It was caught only because the audit flagged an H1, the H1 was rewritten, the
build was verified by curl to serve the new text, and the score did not move.
Computing the same trigram score by hand off both URLs gave 0.33 against the
audit's 0.81. The audit was measuring the old page.

Fixed by rebasing every loc onto the requested origin. The failure mode is worth
naming for the next audit that reads a sitemap: an absolute URL in fetched data
silently overrides the origin you thought you were testing.

### What the fix found once it could see the local build

/services/manufactured-home-foundation-certifications had the H1 "Manufactured
Home Foundation Certifications in Texas", which is a literal prefix of Sealed's
"Manufactured Home Foundation Certifications in Texas, FHA and VA". 0.81. That is
the find-and-replace test failing in the plainest possible way.

The H1 is now "What Lenders Require on a Manufactured Home Foundation", which is
this brand's angle rather than a reworded sibling. The page TITLE is unchanged,
per the operator's ruling that existing service page titles ship as they are. H1
and title are separate strings and only one of them was ruled on.

### Utility pages are compared but never failed

Privacy, terms, and contact reach 1.00 across all three brands because a privacy
policy is called a privacy policy. They stay in the comparison and stay printed
in the watch list, marked as not failed, because silently dropping a page from a
duplicate check is how a real duplicate later hides behind an exclusion.

### Still in the watch band, deliberately not acted on

title 0.69 on windstorm WPI-8 and title 0.65 on manufactured home foundations,
both against Sealed. Both are below the fail line and both are titles the
operator ruled stay as shipped. They are printed on every run so the decision
stays visible rather than forgotten.

### Injection verified

Set the solar page H1 to Sealed's solar H1 verbatim, rebuilt, ran: FAIL at 1.00
with exit code 1. Reverted, rebuilt, ran: PASS. The exit code was checked without
a pipe, because a script that prints FAIL and exits 0 is the same defect class
again.

## Phase 3, the proximity head term and an honest link count, 2026-08-31

### link-map was counting card navigation as prose

The fourteenth instance of the defect class this backlog names, and the first one
where the audit was inventing findings rather than missing them.

Card grids are marked up as lists, which is correct. That put every card link
inside an li, and the prose heuristic saw a container of about fifteen words with
a three word anchor and scored it as writing. The windstorm sibling cards
produced four inbound "contextual" links to /windstorm/appointed-engineers, all
with the same anchor, and the anchor discipline check then reported a repetition
that nobody had written into a sentence. The measurement manufactured both the
links and the violation, and the linking pass was being judged against it.

Links inside a heading are now stripped from the container before anchors are
read. A card title falls through to the chrome pass and is counted as template.

Measured on the pre-Phase-3 tree with the corrected script, in a worktree, rather
than assumed: baseline reported 35 contextual links, of which 11 were windstorm
card navigation. Genuine prose links at baseline were 24. After this pass, 37.

### What the inflation was hiding

All seven windstorm cluster pages had exactly one "contextual" inbound link,
which was their own sibling card. With the correction they show as what they are:
no prose inbound at all. The hub has two and the cluster has none.

That is a real gap and it is now visible instead of papered over. The cluster
pages need prose inbound from the service pages and the coastal region page in a
later pass. It was not done in this one because no sentence on those pages wanted
the link, and writing one to carry a link is what section 8 forbids.

### Links dropped rather than forced

/services/roof-inspections, /services/forensic-engineering, and
/services/manufactured-home-foundation-certifications were on the target list and
got nothing. No existing sentence on any source page wanted them. Each is still
reachable through template navigation, and each is a candidate for the next
content that legitimately mentions it.

### Contextual links now live in the copy, not the component

Body strings may carry [anchor](/path), rendered by ProseParagraph. The first
version of the proximity hub special cased one section in the page component and
appended a paragraph after it, which works exactly once before the component
fills with conditionals nobody can find copy in. The token pattern requires a
leading slash, so an external URL cannot be smuggled into body copy through it.

### No /roof-certification page, deliberately

"roof certification" measured 500/mo at KD 0 and is the second unqualified head
term worth having. /services/roof-inspections already opens by defining the term
and stating who orders one, so a second page would have restated it in different
words. The reasoning is recorded at the top of src/content/structural-engineer.ts
so the gap is not filled later by someone who reads it as an oversight.

### Still open

The seven windstorm cluster pages, /services/forensic-engineering,
/services/roof-inspections, /services/manufactured-home-foundation-certifications,
the seven non-coastal coverage regions, and /insights all have no contextual
inbound. The coverage regions in particular are a structural problem: nothing in
prose anywhere links to a specific region except the Coastal Bend.

## Performance pass and the perf gate, 2026-08-31

### What the measurement changed about the plan

The workstream anticipated image work: next/image everywhere, sizes attributes,
AVIF and WebP, priority and preload on the LCP image. None of it was done,
because the baseline said not to.

Every Largest Contentful Paint on all eight sampled templates is a TEXT node.
Not one is an image. Lighthouse reported zero recoverable bytes for both
modern-image-formats and uses-responsive-images on every route, and images were
9 to 65KB against 121KB of fonts and 214KB of JavaScript. There was no image
problem to solve, and "optimize the images" would have been work that looked
like performance and moved nothing.

Because the LCP is text on every template, it is gated on font delivery. That is
what made the font finding the important one rather than a tidy-up.

### The unused italic face

Open Sans italic was declared in the root layout and rendered nowhere. The only
occurrences of the word italic in the source tree were the declaration itself and
a single not-italic, which is the address element on the location page turning
OFF a browser default. Four live pages sampled for em, i, and italic utility
classes returned zero.

It cost a 44KB woff2 on every route, on the critical path for the metric it was
hurting. Fonts went from 121KB to 77KB per route.

### The county map was rendered twice on the homepage

Two identical 73.7KB inline SVGs, 256 paths each, in one document: the hero map
and the coverage section map. Because the map is a server component the geometry
was serialized again into the RSC flight payload, and one county's path string
appeared eight times in the homepage HTML. The homepage document was 105KB
against 15 to 18KB for a content page.

The geometry is now emitted once and drawn twice through a use element carrying
its own tone, which is opt in per page rather than automatic: a component cannot
know it is the second map on a page, and a registry that guessed would be a
hydration bug. Homepage HTML fell from 105KB to 73KB and total from 551KB to
455KB.

Screenshots at 390 and 1280 on homepage, coverage hub, and region page are
byte-identical before and after, verified by sha256 rather than by eye.

### What was measured and deliberately not done

**SVG coordinate rounding.** The prompt expected this to halve the map. The
county paths are already at one decimal place: 43KB of path data across 254
counties, 6,680 decimal numbers, all at 1dp. Rounding to integers would save
about 6.7KB uncompressed for real geometry risk. Not done.

**Dynamic import of the lead form.** Tried, measured, reverted. It made things
marginally worse: 756KB to 765KB of JavaScript, because next/dynamic added a
chunk that Next preloads anyway, and the chunk sets on the homepage and a static
content page stayed identical. The application flow at 61KB is already correctly
code split and loads only on the position page.

**Images, third party, caching, static generation.** No image work for the reason
above. Zero third party origins on public pages, so nothing to remove. Static
assets already carry public,max-age=31536000,immutable and documents are
prerendered and served from cache. The only dynamic routes are admin and the
token gated onboarding page, both correctly dynamic.

### The gate, and the two ceilings

perf-audit runs Lighthouse performance on ten templates at a fixed throttled
mobile profile and fails on LCP, CLS, TBT, or a per template byte budget.
Budgets live in scripts/perf-budgets.mjs with the reasoning.

Lighthouse varies. Measured on this site: the same route, same build, same
profile, moved 740ms of LCP between consecutive runs, and one route moved 693ms
across five runs. The gate measures each route three times and judges the BEST
run, so noise raises the ceiling rather than tripping it, and the spread is
printed on every line so a page getting noisier is visible before it fails.

The two ceilings need stating plainly because they look like fudging. The same
commit measured 1555 to 2901ms of LCP on the live host and 2919 to 3183ms served
from next start on this machine. Localhost is faster on TTFB by two orders of
magnitude, so the server is not the cause. What is established is that next start
serves gzip while the edge serves brotli, about 14 percent more wire bytes on the
same document. What is NOT established is the rest of the gap, which is larger
than 14 percent of anything. That is recorded as unexplained rather than given a
confident cause. So the operator's 2.0s specification applies to any real
deployment and an empirical 3.4s applies to localhost, and which one is used is
decided by the host being measured rather than by a flag.

### The injection test found a hole in the route set

Injecting a 250ms blocking task on /windstorm passed green, because /windstorm
was not in the route set. The hub is a different page shape from its cluster
pages, a card grid rather than prose, and nothing measured it. Added, and the
same injection then failed correctly at TBT 827ms against the 200ms ceiling.

The byte injection, a 500KB asset on /structural-engineer, failed at 892KB
against a 540KB budget on exactly that route with no false positives elsewhere.
Both reverted, both re-verified green.

### And the suite placement, which this file had already warned about

perf-audit was first added to the end of phase two and failed its preflight with
nothing answering on 3225. The comment above security-audit in scripts/audit.mjs
describes this exact trap: phase two audits start their own server by killing
whatever holds that port. It is now last in phase one.

### Still open

The suite is materially slower: perf-audit adds roughly ten minutes, thirty
Lighthouse runs. That is the price of the gate and it is worth it, but a future
pass might make the run count configurable per context so a quick local check is
not the full thirty.

/careers/professional-engineer measured 150ms WORSE on LCP after the change while
its bytes fell 64KB. That route's own spread across five runs was 452ms, so the
difference is inside its noise and cannot be called a regression or dismissed as
noise on the evidence available. Reported rather than filtered out.

## Operations platform, Phase 0: foundation, auth, roles, shell, 2026-09-02

### The whole program's schema landed in Phase 0, on purpose

Twenty five tables covering all six phases: identity, clients and files,
protocols and dispatch and evidence, credentials and certification, documents
and ledgers and the responsible charge log, tasks and threads and notifications,
and the fee schedule. Empty tables are cheap; retrofitting a foreign key onto a
populated table across a live portal is not.

Every one has RLS on with zero policies, the same closed door the eng_ tables
already used. Authorization is application code in src/lib/ops-authz.ts, in
front of every query, asserted by scripts/roles-audit.mjs.

### Two defects the schema had, both found by running it rather than reading it

**The audit trail's own foreign keys fought its immutability trigger.**
actor_id was declared "on delete set null", so deleting a profile asked Postgres
to UPDATE the append only table, and the trigger correctly refused. The result
was that a profile referenced by any trail row could not be deleted at all, and
the error named the trigger rather than the constraint. Found when a
demonstration teardown could not remove its own accounts.

The fix is to drop the reference, not weaken the trigger, and it is the better
model anyway: a regulatory trail whose rows depend on a profile still existing
loses its actor the day somebody leaves. That is why actor_email is denormalised
beside it. Same for eng_responsible_charge_log, which was "on delete restrict"
and would have blocked the delete outright, on a record that has to survive the
engineer leaving the firm for ten years.

**signInWithPassword silently turned the shared service role client into that
user.** supabaseAdmin() is a module level singleton. Calling
auth.signInWithPassword() on it succeeds and stores the user's session inside the
client, so every later .from() call travels as that user, RLS applies, and every
eng_ table returns nothing.

The symptom was worse than the cause: the sign in worked, the profile lookup
immediately after it came back empty, and the person was told their credentials
were wrong. It would have shipped as "the portal does not work" with no obvious
lead. Credential checks now use a throwaway client that never touches a table.

Both were found by the end to end demonstration, not by reading the code, and
neither would have been caught by a type checker or a unit test with a mocked
client.

### auth.users is shared with the other applications on this project

Every table this platform owns carries the eng_ prefix because the Supabase
project hosts several unrelated apps. auth.users has no prefix and cannot have
one. The operator's own address already existed there from another application.

So account creation has two outcomes and they are deliberately different. A new
address gets an auth user and a one time link. An EXISTING address is linked and
its password is left completely alone, because it is the same credential another
application uses and resetting it here would lock somebody out of something else
without telling them why. The admin is told which happened, and the invite email
changes its button from "choose your password" to "sign in".

The seed script does the same thing, which is why the first administrator was
linked rather than created.

### roles-audit is written so it cannot be a tautology

The obvious way to test an authorization module is to loop over its own matrix.
That passes forever, including on the day somebody widens a role. So the audit
states who may do what a second time, by hand, and fails when the two disagree.
Injection verified: granting field_tech pricing.read and audit.read produced four
failures across the matrix check and the redaction check.

The second half signs in as each role through the real endpoint and attempts what
each must not do. A pure matrix proves the module is self consistent; it proves
nothing about whether the route handlers call it.

### The passphrase is retired, the screens behind it are not

The shared ADMIN_PASSPHRASE, its session module, and the login, logout, and
session endpoints are deleted. security-audit asserts the old surface no longer
issues a session.

The leads, applications, and onboarding screens still answer under /admin and are
now gated by the same accounts as the portal, admin role only. They are real work
the operator does today and Phase 1 and Phase 3 absorb them properly. Deleting
them now to make the retirement look complete would have removed capability and
given nothing back. That is a deliberate temporary duplication and it is the one
piece of Phase 0 that is not finished architecture.

### Still open, and known

ADMIN_PASSPHRASE can be removed from the Vercel environment; nothing reads it.
OPS_SESSION_SECRET must be SET there before the portal works in production, and
it is not set yet. Without it the sign in screen says so rather than rejecting
correct passwords silently.

The command palette navigates and does not search. Searching clients and files
starts when there are clients and files, and the palette says so rather than
returning nothing.

The dashboard shows live counts and two designed empty states. It does not show a
revenue chart with invented numbers.

## Operations platform, Phase 2: dispatch and the field, 2026-09-02

Protocol authoring, dispatch by coverage and certification, offers with first
acceptance winning, protocol driven capture with the device camera and an
offline queue, the submission gate, and the roster with a coverage map and the
pay ledger. What follows is what it does not do, and why.

### Nothing geocodes, so proximity is half a feature

Dispatch ranks by open workload and then by straight line distance. Distance
needs two points and neither is filled automatically. There is no geocoder in
this stack, and the county geometry in this repo is projected screen coordinates
rather than latitude and longitude, so it cannot be used to derive one. Recorded
because that is the obvious idea and it is wrong.

An administrator enters a technician's base once on the roster, which is a thirty
second job with a map open. A property's coordinates are a column nothing fills.
Until both exist for a given file, the ranking is workload and then name, and the
dispatch panel says which side is missing rather than implying a proximity nobody
measured.

**What would finish it.** Either a geocoding call at intake, which is a paid
dependency and a network round trip on a form submit, or a county centroid table
built from a primary source. The second is the cheaper answer and would give
every file a usable point from the county it already carries.

### The offline queue survives signal loss, not a cold start

Captures are held in IndexedDB and upload when connectivity returns. That covers
the case that actually happens: the tab stays open and the signal comes and goes
across a two hour inspection.

It does not cover a technician who closes the tab in a dead zone. There is no
service worker, so the app cannot boot without a network. Making the whole portal
work from a cold start offline is a real piece of work with its own failure modes
around stale bundles and a signed session that has expired, and half of it would
be worse than none.

**localStorage was tried and is wrong**, recorded so it is not tried again. It
holds strings, so a photograph has to be base64 encoded, which inflates it by a
third against a quota of about five megabytes. One roof photograph from a modern
phone is four. The quota fills on the second frame.

### Certification is set against the record, not earned

Dispatch reads `eng_certifications` and refuses anybody not certified for the
service line. That gate works. The workflow that produces a certification, the
training run and the score, is Phase 3, and until it ships an administrator sets
the row directly.

### Evidence photographs have no thumbnails and no preview after the session

A technician sees local previews of what they captured in the session that
captured it. Coming back later, they see counts and status rather than the
images, because rendering a stored photograph needs a signed download URL per
capture and that endpoint is not built.

It belongs with Phase 4, where an engineer reviewing a package needs to see every
frame anyway, and building a worse version of that viewer for the technician
first would be building it twice.

### Four defects the walkthrough found that reading the code did not

Recorded because the lesson is about method, not about these four. All of them
typechecked, built, and passed the pure audits.

A technician could not accept a job, because reaching dispatched was keyed to an
administrator only permission. The offline queue's idempotency did not work at
all, because the unique index was partial and `ON CONFLICT` cannot infer a
partial index from a column list. Holding an offer was treated as holding the
job, so the technician who lost a race could still write evidence onto it. And a
corrected measurement stayed blocked forever, so an item was unsatisfiable for
the rest of a visit once a bad reading had been entered.

The second one is the one to remember. One check in the walkthrough went green on
the resulting refusal while asserting something else entirely, which is the
recurring defect class in this repo, and this time it caught me writing the check
rather than reading the code.

## Operations platform, Phase 3: the applicant to dispatchable path, 2026-09-02

Onboarding joined to dispatch, credential expiry as a hard gate, and the
protocol certification check. What follows is what it does not do.

### RESOLVED 2026-09-06. The legacy /admin surface is deleted

Operator ruling: duplicate capability behind weaker auth is a liability, and the
portal absorbed all three surfaces.

**Two thirds of that was true, and the third was found by checking rather than
by trusting the ruling.** Leads went to the clients screen and onboarding to the
portal's own. **Applications had never been absorbed.** The portal's onboarding
screen lists applications not yet invited, and `APPLICATION_COLUMNS` in
`ops-onboarding.ts` does not include `payload`, so a candidate's resume,
licence and certifications were visible nowhere in the portal at all. Deleting
`/admin` first would have removed the firm's only view of its hiring pipeline
and nobody would have noticed until somebody went looking for a CV.

**What shipped.** `/portal/applications`, ported rather than rewritten: same
query, same render time signed links, portal chrome, gated on
`profiles.create` because the person who reads an application is the person who
invites the successful one. Then `src/app/admin`, `src/components/admin` and
`src/app/api/admin` were deleted, `admin-data.ts` was trimmed to what the new
screen uses, the proxy redirects the whole `/admin` prefix to the portal sign in
rather than only its login page, and the onboarding email button was repointed
at `/portal/onboarding?id=`.

**The redirect covers the prefix on purpose.** The operator has had onboarding
emails in their inbox pointing at `/admin/onboarding/<id>` since Phase 3, and a
redirect that only covered the login page would have turned every one of them
into a 404 on the day the screens went.

**One capability genuinely went away, and it is the right one.** The deleted
admin route emailed an onboarding invite. The portal's replacement returns the
one time link to the operator to hand over, which is the pattern staff accounts
and partner accounts already use and the one the operator asked for by name.
`jobs-audit` no longer asserts a queued send for it, and says why.

Verified against a running build rather than the source: every `/admin` path
answers 307 to `/portal/login`, `/portal/applications` renders 200 for an
administrator, and the documents column is on it.

The original entry follows.

### The legacy /admin/onboarding screens now overlap this and are not deleted

The operator uses them today, and the invite flow the applicant actually sees
lives at /onboarding/[token] and is unchanged by any of this. Deleting the admin
screens to make the new one look complete would remove capability and give
nothing back, which is the same reasoning Phase 0 recorded about the leads and
applications screens.

Retiring them is its own piece of work: the item decisions, the reject reasons,
and the two operator verification steps all live there and would need to move.

### Nothing reads a document, so every date is typed

The reasoning also lives in `docs/ops-platform-program.md`, Phase 3, and this is
the index entry for it.

Expiry dates come from the person holding the card or the operator verifying it.
There is no OCR in this system and there will not be. The standing rule is that
the firm needs the document and not the data off it, and a date extracted by a
machine from a phone photograph is a date nobody checked, gating whether
somebody is sent to a property.

**The cost is real and is accepted.** An operator who accepts an insurance
certificate and does not type the expiry has an onboarding that will not
activate, and the readiness check names the document rather than saying the form
is incomplete. That is the trade: a refusal somebody can act on, instead of a
silent null that becomes a technician working uninsured eleven months later.

### Credential renewals after activation are an operator action, not a flow

Once somebody is activated, a renewed insurance certificate arrives by email and
the operator records it on the roster. There is no route for a technician to
upload a replacement document themselves, and there should be: the person whose
insurance lapsed is the person most motivated to fix it, and making them wait
for an operator is how a dispatchable technician stays blocked over a weekend.

It is not built because the upload surface a technician would use is the
onboarding flow, which is invite scoped and token authenticated, and reusing it
for a signed in person is a different auth path rather than a new button.

### The certification check is comprehension, not competence

Four multiple choice questions establish that somebody has read the protocol and
understands what the engineer expects. They do not establish that the person can
get onto a roof safely or hold a camera straight. Nothing here claims otherwise,
and the label on the record says certified against a protocol version rather
than qualified.

A field assessment, where an experienced technician reviews somebody's first
package before it counts, is the honest next step and is not built.

### Stale certifications warn rather than block, and that is a judgment call

A technician certified on version one of a protocol stays certified when version
two publishes. Blocking would empty the dispatch pool the moment an engineer
fixes a typo, and the pressure that creates is on the engineer not to improve
the protocol.

**If a version bump ever carries a material change, the honest answer is for the
engineer to revoke the certifications it supersedes**, which is an act they can
already take. The platform deliberately does not do it for them, because it
cannot tell a typo from a new required photograph.

### One forms-audit failure that was never explained

During the Phase 3 verification, forms-audit failed once inside a full suite run
on the check "round trip: the structured answers land in the payload column". It
passed on the immediately preceding run, passed 80/80 in isolation straight
afterwards, and passed again on the next full suite run.

**It is recorded because it is unexplained, not because it is understood.** The
suite run that failed had 81 checks where the isolated run had 80, which says
the environment differed, and the leading theory is leftover state from an
earlier suite run that was killed mid flight before its teardown. That was not
confirmed: by the time it was investigated the marker rows were gone, cleaned up
by the teardown of the run that failed.

If it recurs, the thing to capture BEFORE re-running is the contents of
eng_applications where name = 'Zzq Formsaudit', because the failing assertion is
about the payload column on that row and the evidence disappears at teardown.

### Production pay is more generous than the signed agreement, and needs an amendment

**Operator ruling, 2026-09-02:** engineer production pay attaches to the
completed review, not to the seal. A file the engineer declines to seal writes a
production ledger entry at the same tier a sealed one would have.

**The reasoning.** Paying only on a seal pays for a conclusion rather than for
the work, and creates financial pressure toward a favourable one. The operator
states that Recital E of the engineer's agreement forbids that pressure, and
their earlier refund ruling on the order engine had already rejected the same
incentive one layer out.

**The gap.** The operator states this is more generous than section 3.2 of the
signed agreement as written. The code now behaves the generous way, on their
instruction, which means the platform and the executed contract disagree in the
engineer's favour.

**What is needed: a short written amendment to section 3.2**, so the agreement
says what the platform does. Until it exists, an engineer who declines a file is
paid by the software under a term the contract does not yet contain. That is the
right way round for an ethical rule to fail, and it is still a disagreement
between two records and should not be left standing.

The agreement is not in this repository. The clause numbers above are the
operator's citations, recorded as given rather than paraphrased, because nothing
in this repo can verify them.

## Phase 6: documents, billing, dashboards

### There is no invoicing, and billing is read only

`/portal/billing` shows margin per file and per period from figures already on
the file. Nothing sends a bill, takes a payment, or talks to an accounting
system.

**Why it stops there.** Invoicing belongs with the order engine: what is billed,
when, at what price, and what happens on a refund are all decisions that layer
owns. Building half of it now would leave two billing models to reconcile, and
the second one always wins on a schedule nobody chose.

### The period a file counts toward is a judgment, not a fact from the data

A file counts toward the month it was delivered, and toward the month it was
opened when it has not been delivered. That is written into `fileMargins` with
the reasoning beside it.

**It is a defensible choice rather than a correct one.** An accountant may want
revenue recognised on a different event, and if one ever says so, the change is
one line and the exports move with it. Recorded because a number that looks
factual and is actually a convention is the kind of thing that gets discovered
during an audit rather than before one.

### The evidence binder is a CSV and not a PDF

Every reader a binder has, a client, an insurer, a board, a court, can open a
CSV without being told how, and can still open it in ten years with software
nobody has chosen yet. A PDF would look better and would need a rendering
dependency, a font decision, and a page layout that cannot be diffed.

**If a regulator or a client ever requires a paginated document**, the manifest
is already assembled purely in `ops-binder.ts` and only the rendering changes.

### The document centre does not accept uploads

Documents reach the platform through the surfaces that produce them: onboarding
for credentials, review for deliverables. A general uploader on the document
centre would be a second path into `eng_documents` with none of the checks those
surfaces run.

`recordDocument` exists in `ops-docs.ts` for the surfaces that need it and is not
wired to a form.

### Sixteen charge log rows in development will read oddly forever

The development project carries sixteen `eng_responsible_charge_log` rows from
Phase 4 walkthrough runs, all with a null `decision`, because the column was
added after those rows were written. The engineer's dashboard in development
therefore reports sixteen reviews for the current period against an empty
production ledger.

**They cannot be cleaned up.** The table refuses deletes by design, which is the
point of it. This is development noise and not a defect, and it is written down
so the next person to look at that dashboard does not spend an hour hunting a
ledger bug that is not there. Production is unaffected: those rows were never
written there.

### The dashboard is now on the nav for every role, superseding an earlier rule

`navFor` used to hide `/portal` from engineers and technicians, on the reasoning
that their dashboard was their queue and a generic one would be a third empty
page. Phase 6 built the two that were missing, so the filter is gone and the old
reasoning is recorded in `nav.ts` rather than deleted.

Sign in still lands each role on the surface they work in, through `homeFor`.

## The production outage of 2026-09-03, and the audit that scored it green

### What happened

Production ran for roughly two hours unable to reach its database. Every call
failed with `Invalid API key`, so nobody could sign in, a valid one time password
link reported itself invalid, and the failed sign ins wrote no audit rows because
the write that records them failed too.

`security-audit` was run against that host during the outage and **passed all 126
checks**.

### Why the audit passed, which is the part worth keeping

It was not lying. Every check it makes asks whether a signed out client is
refused, and a deployment that cannot reach a database refuses everybody. A
closed portal and a broken one are indistinguishable from outside, and **the
broken one scores better than a healthy one would**, because nothing can leak
from a system that can read nothing.

That is the recurring defect class in this repository at full size: a check that
passes while looking at the wrong thing.

### What was added

`/api/portal/health` returns exactly `{"ok":true}` with 200 or `{"ok":false}`
with 503 and nothing else. Not the project ref, not a row count, not the error,
not a build id. `security-audit` runs it first and prints
`THE PERIMETER WAS NOT MEASURED` instead of a perimeter result when it fails.

Injection verified three directions: healthy passes 128 checks, a wrong service
role key fails liveness and refuses to score the perimeter, and a probe body
carrying an extra field fails both checks so the endpoint cannot quietly become
a reconnaissance surface.

### The part that is still a hole

**Nothing watches the health probe on a schedule.** It is a check an audit runs
when somebody runs the audit. Production was down for two hours and the way it
was discovered was the operator trying to sign in.

A cron hitting `/api/portal/health` and alerting on a 503 is the obvious next
step and is not built. Until it is, the honest statement is that this platform
has no outage detection, only outage diagnosis.

### The signal I misread, recorded because the misreading is the lesson

Earlier the same day, verifying Phase 6 on the live host, I noticed production's
audit trail was unchanged at 215 rows after running `security-audit` against it,
and reported that as reassurance that the audit writes nothing.

It was the symptom. A failed sign in writes an audit row before it branches, so a
failure that leaves no row anywhere is a client that cannot reach its project at
all. **That exact inference had already been made and written down during the
Phase 5 preview incident, one day earlier, in this same repository.** I had the
diagnosis and did not apply it, because the number I was looking at was the
number I wanted to see.

**If a count that should have moved has not moved, that is a finding, not a
clean bill of health.**

### And a second one: fixing the key while the URL stayed wrong

After the key was corrected, production began writing to the **development**
database. One probe row landed in development at 13:29:29 before the URL was
also corrected. The outage had been replaced by something worse, and it was
caught only because the evidence test checks both databases rather than one.

The row cannot be removed; that table refuses deletes by design. It is
development, so it is noise rather than harm, but it is the second time in two
days that a Vercel environment variable change pointed a deployment at the wrong
project. `previewPointingAtProduction` in `src/lib/db-guard.ts` guards a preview
against production and has no counterpart guarding production against
development, because production legitimately has no fixed expectation the code
can assert from inside.

**A `PRODUCTION_EXPECTED_REF` check, asserting at boot that a production
deployment is pointed at the production ref, would close it.** Not built.

### The production guard, and the signal it is allowed to trust

`productionPointingElsewhere` in `src/lib/db-guard.ts` refuses to open a
database connection when a production deployment is pointed at anything but the
production project. It closes the hole that let production write one row into
development on 2026-09-03.

**Its first version fired on the operator's own laptop.** `.env.local` carries
`VERCEL_ENV="production"`, written there by `vercel env pull`, so any check that
trusts that variable alone treats a local `next start` as production. It refused
every local database connection and would have broken the entire audit harness.
It was caught by running the health probe locally and seeing it answer 503, not
by the predicate tests, which all passed.

So the guard also requires `VERCEL_DEPLOYMENT_ID`, which Vercel sets at runtime
and `vercel env pull` does not write.

**The known fragility.** If Vercel ever stops setting `VERCEL_DEPLOYMENT_ID`,
the guard returns false and silently stops guarding. That is a fail open, and it
is the deliberate direction: a guard that wrongly refuses production is a worse
outage than the one it prevents. It is written down here rather than treated as
a guarantee. `db-guard-audit` carries the laptop case as a permanent regression
test, so the misfire cannot come back quietly.

### The outage watcher's first alert was wrong, and that is why it classifies

`/api/cron/health-watch` runs every five minutes and emails on a fault. The
first version treated anything that was not a healthy 200 as a database outage.
The first time it ran for real it emailed one, because production was answering
403 with a Vercel Security Checkpoint page: a firewall challenging the monitor,
not a database fault.

An alert that names the wrong cause sends somebody to the wrong place, and one
that repeats every five minutes for a reason that is not an outage gets muted,
which loses the alert that matters. `classifyProbe` now separates four outcomes
and each carries its own sentence about where to look.

**What is still not solved: it keeps no state, so it repeats every five minutes
while a fault lasts.** Deduplicating needs somewhere to record "already
alerted", and the only durable store is the database being watched. The email
says it will repeat. For a fault that went unnoticed for two hours, noisy is the
right direction, but it is a tradeoff rather than a solved problem.

### Production served a Vercel Security Checkpoint to everything for a period

On 2026-09-03, for a window of roughly twenty minutes, every request to
production including `/` returned 403 with Vercel's Security Checkpoint page.
It cleared without intervention, which points at automatic DDoS mitigation
rather than a setting somebody changed.

**It matters more here than on most sites.** This firm's entire strategy is
organic search, and a challenge page served to crawlers is a site that cannot be
crawled. Nothing in this repository can see the firewall configuration, and the
watcher can now tell the operator when it is happening, which is the most this
layer can do about it.

Worth checking in the Vercel dashboard whether Attack Challenge Mode is on, and
worth knowing that it is a thing that can happen unattended.

### Phase 7: does anything still write eng_orders?

`eng_orders` is the legacy intake table reconstructed in migration 0000: a form
submission with `plan_type`, `file_paths`, UTM capture and `status` defaulting
to `received`. Phase 7's order lives in `eng_service_orders` instead, and 0006
leaves the legacy table untouched.

**The reason it was not repurposed is a question this repository cannot answer.**
It holds zero rows in production, nothing in `src/` writes it, and no `eng_files`
row references it. But the `eng_` tables are shared across the brand family and
it carries a `site` column, so **sealedengineering or stampmyplans may still
post to it.** Rewriting a shared table's meaning on the strength of what one of
three repositories can see is exactly the assumption that should not be made.

**What is needed: confirmation from the operator, or a look at the other two
repos, on whether either still writes eng_orders.** If neither does, it can be
dropped in a later migration and the name freed. Until then two tables with
similar names is the cost of not guessing, and the header of 0006 explains it so
the next session does not read it as an oversight.

### Migration 0006 is on development only

Applied to `ythzaiqeoijlrdibnieo`, fingerprint `f27078a89edc555283d50476b2be252e`
across 605 columns. Production stays at `1187b16a91c10ff758ce8953e4efb1ca` /
489 until the operator gives the merge word, which is the standing sequence:
migration to production before the code that needs it deploys.

### A payment row can never be deleted, including a demo one

`eng_order_payments` has a delete trigger and `order_id ... on delete restrict`,
so a payment cannot be removed and an order that took one cannot be removed
either. That is right for money and it has a consequence worth knowing before
somebody hits it: **any demo or test order that records a payment is permanent,
in development as well as production.**

A seeding script for the order flow should stop short of payments, or accept
that development accumulates them the way it accumulates audit rows. The
verification of 0006 worked around it by disabling the trigger inside a
transaction, which is available to a migration and deliberately not to the
application.

### The order flow UI and the Stripe leg are not built

Phase 7 has its catalog, its pure core, its schema and its intake API. What a
customer actually touches does not exist yet:

- **The six step flow** the program describes (service, qualification, property,
  requirements, price and terms, payment) as a shared embeddable component
  rendered on all three sites in each brand's own tokens and voice.
- **The Stripe leg.** Test keys are on Preview scope now. `eng_order_payments`
  is designed for it and nothing writes there. An order is created at
  `awaiting_payment` and stays there.
- **Auto dispatch on payment.** `landingStatusFor` says where a paid order
  belongs and nothing moves it, because nothing marks an order paid.
- **The customer portal.** `issueCustomerLink` and `orderForCustomerToken`
  exist and no page reads them, so no customer has anywhere to look.
- **Refund execution.** `refundFor` computes the three cases exactly and no code
  calls Stripe to carry one out.

The intake API is the whole path from a customer's answers to a file in the
portal, minus the till. That is a real milestone and it is not the phase.

### The intake walkthrough passed 24 checks while creating no files

The first run of the Phase 7 walkthrough asserted the HTTP responses and
nothing else. All 24 passed. Every order was recording a `client.failed` event
reading "Could not find the 'landingPath' column of 'eng_clients'", because
`createClient` spreads its `attribution` argument straight into the insert and
the keys have to be real column names, and intake was passing camelCase.

**No client and no file were created, and the API answered 201 either way.** The
defect was found by reading the order's own event trail in the database, not by
the walkthrough.

The walkthrough now asserts what landed: a client, a linked file, the catalog
snapshot, the disclosure text, the event trail, and that nothing in it ends in
`.failed`. That last check is the one that would have caught this on the first
run.

### The intake cannot place a real order today, by design

Every catalog price is null, so `orderBlockedReason` refuses every field and
desk order. The happy path was verified with fixture prices patched in locally
and reverted immediately afterwards; `order-audit` is green on the committed
catalog, which asserts no price is published in the repository.

**Until the operator sets prices, the only thing the intake will accept in a
live gate is a quote request.** That is the honest state and not a defect.

### Two prices in the operator's ruling have nowhere to go

The 2026-09-03 pricing ruling included **beam and header sizing at 750** and
**carport and patio cover plan set at 1500**. Neither is in `data/catalog.ts`
and neither is in `src/content/services.ts`.

They read as products rather than restatements of the nine service lines the
sites publish. A catalog entry naming a service page that does not exist fails
`order-audit`'s rule that every entry names a real service, and inventing two
service pages means inventing copy, titles and descriptions for regulated work,
which is not something to guess at.

**What is needed from the operator: are these two new service lines needing
their own pages, or fixed price variants of an existing one?** Beam and header
sizing plausibly sits under residential and light commercial design; a carport
and patio cover plan set plausibly does too, which would make that service
partly fixed price and partly quoted. That is a catalog structure question, not
a data entry one.

Until then the seven prices that map cleanly are set and those two are absent
rather than approximated.

### The coastal surcharge is applied to desk services, which is an interpretation

The operator gave "coastal surcharge 75 on the first tier counties" without
restricting it to field work, so it is set on all seven orderable entries
including the three desk services.

The reading: it is a property of the location rather than of the service, and a
coastal letter does carry windstorm design criteria an inland one does not.
**If the intent was field only, three entries change and nothing else does.**

Harris County gets no surcharge, because `twiaStatus` returns "check" there
rather than "designated": the designated area is the part east of State Highway
146 and a county name cannot express that. Erring toward not charging is the
right direction for a fee the firm cannot yet prove applies.

### A desk order could never have been sealed, and the fix has a boundary

`checklistState` sets `canSubmit` only when every required protocol item is
satisfied **and there is at least one required item**. That second condition was
right for every file that existed before Phase 7: a technician must not submit a
field job with no protocol, which is gathering nothing and calling it done.

A desk order legitimately has no evidence protocol. Under that rule every desk
order was permanently unsealable, found by trying to seal one.

`deskPackageComplete` now answers the question that applies to a desk order:
did the customer supply the inputs the catalog marked required? A file with no
order behind it, and a field order with no protocol, both still return
incomplete, so the original protection is untouched.

**The boundary worth knowing:** a desk order's completeness is now the presence
of the customer's files, not their adequacy. An engineer can still ask for
revisions or decline, which is the right place for that judgment, but the
platform no longer blocks the seal on a document being useless rather than
absent.

### Stripe is wired and has never spoken to Stripe

Everything is built: checkout sessions, the webhook with signature verification,
the paid transition, auto release to dispatch or review, the customer link, and
all three refund cases.

**It has only ever run against the fake provider.** The Stripe test keys are on
Preview scope, so the real adapter is unexercised: no real session has been
created, no real signature verified, and no real refund issued. The fake refuses
an unsigned webhook and the shapes match, which is not the same as Stripe
agreeing.

What is needed: a preview deployment with the Preview scoped keys, a test card
through a real Checkout session, a real webhook delivery, and a decline to watch
the refund land in the Stripe dashboard. That is the last verification the
program's Phase 7 gate asks for and it has not happened.

### settleDecision used to report a refund it had not recorded

Found by the walkthrough, through a colliding provider ref in the fake. The
first version wrote the customer facing "you have been refunded" event whether
or not the payment row landed, and only skipped the status change. The result
was the worst available shape: the customer told they were refunded, the order
still reading in fulfilment, and no payment row to reconcile against.

It now records `refund.unrecorded` internally, names the provider ref the money
went out under, and returns not-ok. The customer is not told a refund
succeeded, and not told it failed either, because by that point the money may
genuinely have moved.

### Nothing reconciles a started checkout against Stripe

Found on 2026-09-03, at the end of the real Stripe leg. Three probe orders in
development sit at `awaiting_payment` with a recorded `cs_test_` session id and
no payment row, because the webhook never delivered for them. Stripe's side of
those three is not visible from the platform at all.

The gap is not the missing webhook, which is a configuration fault and was
eventually fixed. The gap is that **the platform cannot tell the difference
between a checkout that was abandoned and a checkout that was paid while the
confirmation was lost.** Both look exactly like `awaiting_payment` with no
payment row, forever, and no surface anywhere counts them.

That is the money shaped version of the defect class this repo keeps finding: a
state that looks fine because nothing is looking. A customer in the second case
has been charged and has no order, and would find out by calling.

What is needed, in the order it matters:

1. A read only reconciliation that lists orders left at `awaiting_payment` past
   the Checkout session's own expiry, so the operator can see them at all.
2. Retrieving each session from Stripe and comparing `payment_status`, which is
   the only authority on whether money moved.
3. Only then, a way to complete or refund from that finding, through
   `markPaid` and `settleDecision` rather than around them.

`settleDecision` refuses to refund without a payment row, which is correct and
should stay correct. The answer is to record the charge that exists, not to
loosen the rule.

**Built the same day, on the operator's instruction, and this entry is kept
because the reasoning above is still the reason it exists.** All three steps
shipped in `e759b10`: `src/lib/reconcile-rules.ts` decides, `src/lib/ops-reconcile.ts`
carries it out through `markPaid`, and `POST /api/portal/orders/reconcile`
carries it, admin only, reading unless told to apply.

I had proposed deferring it on the grounds that a reconciler bolted on at the
end of a phase gets trusted before it has been tested against a real
discrepancy. The operator overruled that and was right to: three real
discrepancies were sitting in development waiting to be its first exercise,
which is a better test than anything a later phase would have invented.

**What remains undone here:** nothing surfaces the report in the portal. It is
an API route an admin can call and there is no screen for it, so an operator
learns about a stuck order only by asking. A dashboard count of orders left at
`awaiting_payment` past their session expiry is the piece that would make it
noticed rather than looked for.

### There is no way to refund an order except by declining to seal it

Found on 2026-09-03, immediately after reconciliation recorded three real
payments and the next step was to give the money back.

`settleDecision` is the only path to a refund, and the only caller is
`recordDecision` in `ops-engineer.ts`, on a seal or a refusal. That is right for
the case it was built for: the engineer's decision settles the money, in one
place, so a caller cannot forget it on a refusal.

It leaves no path at all for the cases that are not an engineering judgment:

- an order placed by mistake, or a duplicate;
- a customer who telephones to cancel before anybody starts;
- a probe or test order that has to be unwound;
- an order the firm decides not to take for a reason that is commercial rather
  than technical.

Cancelling the file does nothing to the order or its money. `markAbandoned`
only closes orders that were never paid. So a paid order can currently be
refunded only by routing it to an engineer and recording a refusal to seal.

**Why that workaround must not be used.** `review.refuse` writes to
`eng_audit_events`, which refuses deletes by design, and it records that a
licensed engineer reviewed a file and declined to seal it. Doing that to unwind
a payment would put a false professional judgment into the firm's regulatory
memory permanently. It is the one shortcut here that is worse than the problem.

What is needed: an operator refund that is honestly labelled as one. A fourth
refund case, `cancelled_by_the_firm`, full amount, no inspection fee, recorded
against the operator who authorised it rather than against an engineer. The
existing three cases stay exactly as the operator ruled them, because they are
about an engineering decision and this one is not.

Until it exists, the three reconciled probe orders in development stay paid.
They also can no longer be deleted: `eng_order_payments` is ON DELETE RESTRICT,
so an order that took a payment cannot be removed, which is correct and is the
price of recording the truth about them.

### Three brands write the same tables directly, and only one of them can read

Recorded 2026-09-03 during the production database cutover, where it surfaced as
a blocker and was worked around rather than fixed. Operator ruling the same day:
the fix is the right architecture and is separate work, to be done after launch.

**How it stands.** `sealedengineering` and `stampmyplans` hold a service role key
for the shared project and write `eng_leads` and `eng_orders` into it directly.
254 reads those tables with no site filter, which is deliberate: its portal is
the single inbox for all three brands, and `src/app/portal/(app)/clients/page.tsx`
says so in a comment.

**What that costs.** Three deployments hold a key that can read and write every
`eng_` table, including orders, payments and the audit trail. Two of them need
none of that; they need to record a lead. The coupling is also why the database
migration had to move three projects in one window instead of one, and why a
schema change to `eng_leads` is now a three repository change that nothing
enforces or verifies.

It is the same shape as the finding that started the migration. The `eng_`
prefix and the `site` column are a naming convention standing in for a boundary.

**The fix: the sisters POST to a 254 intake API.**

- One endpoint on this repository, keyed per brand, which is the pattern
  `/api/orders` already uses with `ORDER_INTAKE_KEYS`.
- The sisters hold a brand key that can create a lead and nothing else. No
  service role key, no database credential, no reach into orders or the trail.
- The `site` is taken from the key rather than from the request body, exactly as
  `/api/order-flow` takes it from `SITE_KEY`, so a brand cannot write as another.
- Validation, the compliance gate and the audit row all happen in one place
  instead of three.

**Why it was not done during the cutover.** It is a new public surface with a new
authorization boundary, and bolting it on inside a migration window is how a
thing that touches money and regulatory records gets shipped without being
exercised. The window needed two environment variables per sister; this needs an
endpoint, a key rotation, an audit, and a change to two repositories that would
then need their own verification.

**What has to be true before it ships:** the sisters' service role keys are
revoked afterwards, not merely unused, or the boundary is decorative.

### Evidence thumbnails: a column that has never been written

Recorded 2026-09-04, during Phase 8 Section 2.

`eng_evidence_items.thumb_key` has existed since migration 0001 and nothing has
ever written it. Generating a thumbnail needs an image pipeline this deployment
does not have: the captures are photographs uploaded from a phone, and producing
a small version of one means decoding, resizing and re-encoding it somewhere.

The job queue registers `evidence.thumbnail` and it fails on purpose, with a
sentence saying what is missing. That was a choice between two honest options.
Leaving the kind unregistered would dead letter any future enqueue with "no
handler is registered", which reads like a bug in the queue; failing with the
real reason is the difference between a defect and a decision. Nothing enqueues
the kind today, so the queue screen shows it registered with zero of everything.

**What would make it real:** an image pipeline. `sharp` does not run on the
Vercel Node runtime without care about the binary, and the alternative is a
provider that resizes on delivery, which would change how evidence is served
rather than how it is stored. Neither is a decision to take inside a queue
section.

**The condition to watch:** the first operator who opens a file with forty
captures on a phone and waits for forty full size photographs to load. That is
the day this stops being a nicety.

### eng_jobs grows forever, and nothing prunes it

Recorded 2026-09-04, during Phase 8 Section 2.

Every job that has ever run stays in `eng_jobs`. At the volumes this platform
sees today that is a table with hundreds of rows and it is the right default:
"did that email actually go" is a question worth answering three months later,
and a queue that deletes its own history cannot answer it.

It does not stay right. One email per order plus one notification per status
change puts the table into six figures inside a year of real trading, and
`queueHealth` reads every pending, running and dead row on every load of the
queue screen and on every worker run.

**What is needed:** a retention rule, and it has to distinguish the three states
rather than sweeping by age. A `done` job older than ninety days is a log line.
A `dead` job is a failure nobody has dealt with and must never be pruned by a
timer, because pruning it is exactly the silence this section was built to
remove. A `pending` job older than ninety days is a defect, not a candidate for
deletion.

**Why it was not done now:** a pruning job is a scheduled delete against a table
that records what the platform did, and the first version of one is where the
predicate is wrong. It deserves its own exercise on real data rather than being
written speculatively against a table with a few dozen rows in it.

**The condition to watch:** the queue screen taking a noticeable moment to load,
or `eng_jobs` passing about fifty thousand rows.

`eng_error_events` and `eng_cron_runs` grow forever on the same reasoning and
are indexed separately at the top of this file. When this rule is written, it is
written for all three.

### The responsible charge log has no evidence hash, and should

Recorded 2026-09-04, during the portal design port. Operator ruling the same
day: drop the column from the design, record the real thing here, because the
design was right to want it.

**What the design asked for.** An Evidence hash column on the responsible charge
log, with the footnote "Each entry embeds a hash of the evidence set exactly as
it stood at the moment of the decision."

**What exists.** The log is append only and that half is real:
`eng_rcl_immutable` refuses UPDATE and DELETE by trigger, and `migration-audit`
replays the table and asserts both refusals. There is no hash. Nothing computes
one anywhere in the codebase, and every occurrence of "hash" in the schema is a
credential: `invite_token_hash`, `token_hash`, `key_hash`, and the scrypt
password hash on customer accounts.

**And it is the same shape as the sealed letter ruling**, which is now standing
law in CLAUDE.md section 1: this platform does not render an assurance it did not
compute. The hash differs from the seal in one way that matters, and it is the
reason this entry stays open rather than being closed by that law: the firm COULD
compute a hash honestly, and does not yet.

**Why it was dropped rather than stubbed.** A hash on that screen is a claim that
the evidence behind a sealed document has not changed since a licensed engineer
put their name to it. Rendering a value the platform did not compute would be a
fabricated cryptographic assurance on the firm's regulatory record, which is the
worst place available for one. An empty column would be almost as bad, because a
column implies the thing exists and is merely missing today.

**What it would take, and why the hash is the easy part.**

1. *A canonical serialisation of the evidence set.* The hash has to cover
   something reproducible: for each evidence item, its protocol item key, its
   storage key, its byte length and its captured timestamp, sorted by item key.
   Anything that varies between two reads of an unchanged file, a signed URL for
   instance, must be excluded, or the hash fails to verify for a reason that has
   nothing to do with tampering.
2. *A column*, `evidence_hash text`, written in the same statement that writes
   the log row, so a decision cannot be recorded without one.
3. *A verifier*, and this is the part that makes it worth anything. A stored hash
   nobody can re-check is a string. There has to be a function that reads the
   file's evidence as it stands today, recomputes, and reports match or divergence,
   with a screen that shows the answer. Without it the column is decoration with
   a technical smell.
4. *A decision about what divergence MEANS.* Evidence can legitimately be added
   to a file after a decision, on a revision. So the verifier answers "the set
   this engineer sealed against is intact" rather than "the file has not changed",
   and the difference has to be visible or the first legitimate revision reads as
   tampering.

**The condition that makes it real:** the first time somebody outside the firm, an
insurer, an opposing expert, or a board investigator, asks the firm to
demonstrate that a sealed document's evidence is the evidence that was reviewed.
That question is the entire reason the column was drawn, and it is a good
question.

### An unmatched portal URL renders the public 404, a refused one renders the portal 404

Recorded 2026-09-04, during the portal design port. Operator ruling the same
day: leave it, record it, do not fix it.

**What happens.** `notFound()` called from inside a matched portal route, which
is what every role refusal does, renders `src/app/portal/(app)/not-found.tsx`
inside the portal chrome. A URL under `/portal` that matches no route at all
falls through to `src/app/not-found.tsx`, the public site's, with public site
copy and public site links.

**Why it is not a leak.** Both are only reachable by a signed in user: the proxy
sends a signed out client to `/portal/login` before either can render. A signed
in user learning that `/portal/queue` exists and is not theirs learns nothing,
because the navigation is built from the same permission list and simply does
not draw items their role cannot open. `security-audit`'s rule is about a signed
out client, and that rule is unaffected.

**Why it was not fixed.** Making them identical needs a catch all route under
`/portal`, which is a routing change in a workstream that is presentation only,
for a purely cosmetic gain. The wrong trade.

**The condition that would make it worth doing:** a signed in role that should
not be able to enumerate routes at all, which would be a genuinely different
security posture from the one this platform has, or a catch all arriving anyway
for another reason and this coming along free with it.

### The sealed letter screen is not built, and cannot be honestly

**Answered 2026-09-06.** A sealed document is UPLOADED, never generated, and that
is standing law in CLAUDE.md section 1 rather than a decision belonging to this
entry. What remains here is the reasoning that led to it and the two conditions
that still gate showing one at all: the registration issuing, and a PE in
responsible charge. Point 2 below, generated or uploaded, is decided; the screen
that becomes real is a viewer.

Recorded 2026-09-04, during the portal design port, Section 2 item 6.

**What the design has.** A "Sealed letter" screen: a 760px document sheet with a
letterhead, findings, a PE seal and a signature block.

**Why it was not built.** Nothing in this platform produces a sealed letter.
`eng_documents` can hold a deliverable with `sealed_at` and the sealing facts
beside it, and every deliverable that exists is an uploaded file. There is no
letter generator, no seal image, and no signature block, because there is no
Professional Engineer in responsible charge and `isPrelaunch()` stops a file
reaching `sealed` at all.

A screen rendering one would be a picture of a document that cannot exist,
carrying a seal and a signature for an engineer who has not reviewed anything.
That is the evidence hash finding again, in a worse place: a sealed engineering
letter is the actual regulated artifact.

**What was built instead.** The document sheet, over the evidence binder, which
has been assembled from real rows since Phase 6 and had only ever existed as a
CSV. `/portal/documents/binder/[fileId]` renders it on the sheet the design
specifies, and its limitations note says plainly that it is not an engineering
opinion, that it is not sealed, and that no sealed deliverable exists for the
file. The components the letter would need, `DocumentSheet`, `SheetLetterhead`
and `SheetRecordNote`, are built and in use, so the letter is a page and not a
system when it becomes real.

**What has to be true first, in order:**

1. The TBPELS firm registration issues and a PE is in responsible charge, so
   `LAUNCH_MODE` can go live and a file can reach `sealed`.
2. A decision about what a sealed letter IS: a generated PDF this platform
   composes, or a document the engineer produces elsewhere and uploads. Only the
   first needs this screen; the second needs a viewer.
3. If generated: the seal image, the signature, and where they are stored, which
   is a credential question rather than a design one. A seal that any staff
   account can render onto a document is a seal that has left the engineer's
   control.

### Nobody can decline to seal while no Professional Engineer is on staff

Recorded 2026-09-05, Phase 10 Section 2, found by the suite rather than by
reasoning: review-audit went red on "an administrator seals".

**What changed.** The five licensed capabilities stopped being permissions. All
four review decisions gate on them: sealing on `documents.seal`, and declining,
requesting revisions and sending for a site visit on `review.decide`. Both come
from holding the `engineer` role and are unrepresentable as grants, which is the
operator ruling and is working exactly as specified.

**The consequence, which is real and was not asked for.** Before this, an
administrator could decline to seal. `canReview` refuses sealing under the
compliance gate and says in its own words that "declining to seal is still
available, and deliberately so". That sentence is now only true for an active
engineer. Production holds one profile, an active administrator, so on
production today a file that reached review could not be declined by anybody.

**Why it is recorded rather than fixed.** The fix would be to make
`review.decide` grantable, which is the thing the operator ruled against, or to
special case declining, which is a check somebody can delete. Neither is a
change to make without the operator's word.

**OPERATOR RULING, 2026-09-06: it stays, and no workaround is built.** Aman holds
an invited engineer account on production and the condition resolves when he sets
a password, which is days rather than months. Building a special case for a state
that expires that soon means leaving a check in the codebase forever to cover a
fortnight, and that check is the one somebody deletes later without knowing what
it was for.

**What makes it moot.** A PE on staff, which is also what makes the review queue
reachable at all. Until then nothing reaches `under_review` in the ordinary
course, because nothing can be sealed and no engineer is taking files into
review. The exposure is a file already sitting under review with no engineer
account, and there is none.

### RESOLVED 2026-09-06: the portal version footer says "production" on a machine pointed at development

Recorded 2026-09-05, noticed while looking at the Section 2 screenshots at 1280.

`ENVIRONMENT` in `src/lib/ops-observability.ts` is
`VERCEL_ENV ?? NODE_ENV ?? "development"`, and the sidebar footer renders it
beside the release. `vercel env pull` writes `VERCEL_ENV="production"` into
`.env.local`, so a local server reading the DEVELOPMENT Supabase project
displays "production" to whoever is looking at it.

`src/lib/db-guard.ts` already says, at length and from an incident, that
"VERCEL_ENV is not proof of anything" and that a guard trusting it alone was a
defect. The same untrustworthy value is being shown to the operator as a fact
about which system they are looking at, which is the confusion the preview
pointing at production incident was made of.

**Not fixed when it was found, because it was not that section's work and it
was not free.** `ENVIRONMENT` also tags every fault the error store records, so
changing what it means changes how faults are grouped. The honest label is the
one `db-target.mjs` and `db-guard.ts` already compute: the Supabase project the
process is actually talking to. That is the shape to build, deliberately,
rather than as a side effect of a permissions branch.

**Built that way, in the closeout.** `environmentLabel()` in
`src/lib/db-guard.ts` answers the question a person reading a footer actually
has, which is which records are on the screen: "local on the development
database", "production on the production database", "an unrecognised database
(ref)" when it is a project nobody named, "no database" when there is none.
Where it runs is decided by `onAVercelDeployment`, the same test the production
guard makes and for the same reason, so a laptop holding a deployment's
variables says local. The portal footer and the status page both render it.

`ENVIRONMENT` is untouched and still tags faults, with the reasoning written
beside it. `db-guard-audit` asserts the label on every case including the one
that started this, and asserts by inspection that both screens render the label
rather than the build mode, because the functions being right is worth nothing
if a revert puts `{ENVIRONMENT}` back in the footer.

**And the other half of that line was empty, which nobody had noticed.**
The footer renders `RELEASE · <label>`, and on a local machine it rendered
" · local on the development database" with nothing where the commit belongs.
`vercel env pull` writes `VERCEL_GIT_COMMIT_SHA=` with nothing after it, an
empty string is neither null nor undefined, so `?.slice()` produced "" and the
`??` chain kept it. Every fallback behind it was dead. `sentry-config`'s
`release()` and `environment()` had the same shape, so a fault raised from a
machine in that state would have been tagged with an empty release, which
groups worse than no tag because it looks like a value.

`firstNonEmpty` in `src/lib/env-value.ts` is now what reads them, and
`observability-audit` asserts the fallback behaviour directly and asserts that
both readers go through it. The value checks in that audit are honest about
what they cannot see: on a machine where the variable is unset rather than
empty, the old code and the new code agree, so the coupling check is the one
doing the work.

Found in a screenshot, on the day the label beside it was being fixed. Not by
any check.

### The portal sidebar clips its own navigation with no affordance

Recorded 2026-09-05, seen in the Section 2 screenshot at 1280 by 900.

The rail is `fixed inset-y-0` with `flex-1 overflow-y-auto` around the nav, so
past about fourteen items the rest scroll out of sight with nothing on screen
saying so. At 1280 by 900 the visible list ends at Technicians, and People,
Audit, Roles and the rest are reachable only by scrolling inside the rail.

Verified rather than assumed: the inner container reports `scrollHeight` 1036
against `clientHeight` 684, so the links are reachable and this is not a
navigation failure. It is a discoverability one, and it got worse with every
screen this platform added. Not introduced by Section 2 and not fixed by it.

### RESOLVED 2026-09-06: the invite form still offers three roles, not seven

Recorded 2026-09-05, found while checking how a Professional Engineer would be
given an account after Phase 10 Section 2 shipped.

Roles became data. The invite path did not. `src/app/api/portal/people/route.ts`
validates the submitted role with `ROLES.includes(role)`, and `ROLES` in
`ops-authz.ts` is still the literal `["admin", "engineer", "field_tech"]`. So an
administrator can create an account only in one of the three original roles.

**What still works.** Dispatcher, sales, customer service and read only are
reachable, just not at creation: make the account in one of the three, then move
the person on the roles screen, which reads `eng_roles` and offers all seven.
The grants apply on their next request.

**Why it was not fixed in the same breath.** The role list is not the only thing
that form knows: it branches on the role to decide whether to ask for a licence
number and a TDI appointment, or for coverage counties and a base city, and
those branches are `role === "engineer"` and `role === "field_tech"` rather than
anything data driven. Making the SELECT read `eng_roles` while the fields around
it still key off three hardcoded strings would produce a form that offers a
dispatcher and then silently asks nothing about them, which is worse than the
honest three.

**The shape of the fix.** The per role fields belong on the role row, or in a
declaration beside `DEFAULT_ROLES`, in the same way `data/intake-fields.ts`
holds what a job can be asked. Then the form is generated from the definition
and the select follows for free.

**Built that way.** `inviteFields` is a required member of `DefaultRole`, so a
role cannot be declared without saying what creating one has to ask for, and
`inviteFieldsFor()` answers for a role invented on the roles screen with an
empty list rather than a guess. The form maps the roles the page hands it, read
from `eng_roles`, and names no role anywhere in its code. The endpoint asks the
table whether the key is a role instead of comparing against a literal, and
still refuses a key nobody created.

Asserted in `roles-audit`, including live: an administrator creates a
dispatcher through the real endpoint, the row comes back carrying that role, an
invented key is still refused with a 400, and the account is torn down by the
verified teardown. Injected four ways, each failing its own check and only its
own, plus a fifth against the built server with the three role list put back.

**Two more of the same defect were found while doing it, and both are fixed.**

`ROLE_LABEL` was `Record<Role, string>` with three keys, so a dispatcher, a
salesperson, customer service or a read only account rendered a BLANK where
their role should be: in the profile menu, as the eyebrow on their own
dashboard, in the roster, on the profile screen, and on the page where they set
their password and are told what they are. Nothing failed, because the roster
row was typed as `Role` and that type stopped being true when roles became
rows. It is now `roleLabel(key, nameFromTheRow)`, and `roles-audit` asserts
that no surface indexes a fixed map.

`visibleFiles` switched on the three role names with NO DEFAULT, and TypeScript
accepted it as exhaustive for the same reason. A dispatcher reached the end of
the function and got `undefined`, in a function whose every caller reads
`.kind`. The two identity scopes stay keyed on the role, because an engineer's
queue and a technician's own jobs are facts about who somebody is, and
everything else is answered by `files.list`.

**And one that is NOT fixed, recorded rather than swept.** Several modules still
gate on a role NAME rather than on a grant: `ops-tasks`, `ops-field`,
`ops-engineer`, `ops-dispatch`, `ops-comms` and `ops-dashboard` all compare
`actor.role === "admin"` in places where the question is really a permission.
The four newer roles therefore behave in those places as though they were
nobody: a dispatcher holds `offers.dispatch` and `ops-dispatch` still asks
whether their role is field_tech or admin. Nothing is unsafe, because the
comparisons all fail CLOSED, and none of it is reachable today because nobody
holds those roles yet. It is a day of careful work with real behavioural risk,
each comparison has to be read to decide which grant it meant, and doing it
inside a closeout queue item about a form would be the wrong place. The
platform's own rule is written in `ops-authz`: everything except the two
identity scopes asks the grants.

### A failed portal sign in inside forms-audit breaks careersChecks, and nobody knows why

Recorded 2026-09-05, Phase 11 Section 1, while bringing the portal inside
forms-audit.

**What happens.** `portalAuthFormChecks` submits a deliberately wrong credential
to `/portal/login`, which is the point of the check: a sign in that fails
silently is how somebody decides the software is broken. With that block running
BEFORE the marketing form checks, `careersChecks` then times out waiting for the
application flow submit button.

**Isolated to one line.** With the whole block present and only that single fill
disabled, 89 of 89 pass. With it enabled and the block first, careers fails.
Without the block at all, 80 of 80 pass.

**What it is not.** Not the login rate limiter: that is keyed by address and
identity, `/api/apply` does not consult it, and one attempt against one address
is not a lockout. Not a listener leak: `trackPosts` attaches to the page and
both pages are closed. Not a shared cookie: the sign in failed.

**What was done.** The block runs last, which removes the interference and is
the better order anyway, since the portal pre-session forms have nothing to do
with the public intake forms.

**Why it is still recorded.** Ordering is a mitigation, not an explanation. Two
audits interacting through a mechanism nobody has named is exactly the kind of
thing that comes back as a flake somebody re-runs until it passes. The next
session that touches forms-audit should find this written down rather than
rediscover it.

**OPERATOR RULING, 2026-09-06: the mitigation stands with the note.** Not worth a
session while it is reordered and green. This entry is the whole point of the
ruling: the next person to touch that file reads why the order matters before
they change it.

### Three small defects found by walking the portal at 390

Recorded 2026-09-05, Phase 11 Section 2, from the walk that filled
`docs/portal-screen-verdicts.md`. None was reported by any audit, because none
of them is a property an audit here measures.

1. **Platform status runs a sentence into a timestamp.** The dependency rows
   read "STRIPE_SECRET_KEY is not set, so nothing can be ordered Read 0s ago."
   The reading time is appended with no separator, so two sentences become one
   that says neither thing.

2. **The responsible charge log says "1 minutes".** A review that took a minute
   is pluralised as though it took several.

3. **Files fills a phone screen with filter chips before showing a file.**
   Eleven status chips wrap into six rows at 390. Not a defect in the chrome,
   which is correct on that screen, and not something any check can see: it is
   a content ordering decision. Recorded as the one Weak verdict in the table.
   The Tasks screen shows the pattern that works, three chips on one row.

The first two are copy. The third is a decision about what a phone should show
first on a list screen, and it should be taken deliberately rather than fixed in
passing.

### The eng-messages round trip is verified on development, not on production

Recorded 2026-09-05, Phase 11 Section 3, replacing the entry below which is now
resolved: the production bucket was created 2026-09-05 and is private.

**What IS verified on production**, directly and without credentials:

- The bucket exists, `public = false`, 20MB limit, the five allowed mime types,
  zero objects, and none of the four `eng-` buckets is public. Read from
  `storage.buckets`, which writes nothing.
- An unauthenticated GET on the public url form answers 400, and so does the
  listing endpoint. That is the request an outsider would actually make and it
  needs no key, which is why it is worth more than the column.

**What is NOT verified on production:** the full round trip. Upload, signed
retrieval, byte comparison and expiry all need either the service role key,
which standing law keeps out of the working tree, or a signed in portal session
which this session does not have.

`scripts/bucket-roundtrip.mjs` performs all of it and passes 11 checks against
development, including a one second url answering 200 and then 400 three seconds
later. The mechanism is the same service and the same bucket configuration on
both projects, so the development pass is evidence about production rather than
about a different system, but it is not the same claim and this entry exists so
nobody reads it as one.

**The cheapest way to close it** is the operator opening a file thread on
production, attaching a photograph, and seeing it render. That exercises exactly
the path the script cannot reach from here.

### RESOLVED: the eng-messages bucket exists on development only

Recorded 2026-09-05, Phase 11 Section 3.

Message attachments land in a private `eng-messages` bucket, created on the
development project by a script. Production does not have it, so an attachment
on production would fail at the point a signed upload url is asked for.

`docs/production-cutover-plan.md` step 3 lists three buckets and now needs a
fourth. Creating it is one call and it is not done here, because a bucket on
production is a production change and those happen on the operator's word.

The reasoning for a separate bucket rather than eng-evidence is in
`docs/messaging-section-3.md` section 8.

### Message attachments are not yet in the evidence binder

Recorded 2026-09-05, Phase 11 Section 3, item 8 of that report.

The bucket ruling says a file thread's attachments appear in the binder, so the
firm can produce them and they are honestly described as sent in conversation
rather than captured against a protocol item. The bucket and the attachments are
built; the binder section is not.

Until it is, a photograph on a file thread is visible to anybody who can see the
file and is NOT in the assembled record. That is a smaller gap than it sounds,
because the binder assembles fresh from rows and this is a section rather than a
migration, but it is the half of the ruling that is not yet true.

### RESOLVED: probe residue, and the demo block that was the file sequence

Recorded 2026-09-05, Phase 10 Section 3, operator ruling E.

**The sequence defect, which was worse than reported.** The next file number is
derived from the HIGHEST number in the year, and the demonstration block was
9001 to 9003. So on development the next real file would have been
254-2026-9004: the demo block was not at risk of advancing the sequence, it WAS
the sequence. Demo files now carry `254-DEMO-NNNN`, which the `%-2026-%` filter
cannot see, so the exclusion is structural rather than a rule to remember.

**The cause, not the residue.** `scripts/lib/probe-ledger.mjs` records what a run
creates and removes exactly that, the way `portal-probe.mjs` already did for
accounts. Wired into messaging-audit, which was leaving a thread and several
messages behind on every run.

The residue itself came from throwaway screenshot scripts that held no ledger,
not from the committed suite. That is worth knowing: the suite was mostly clean
and the mess was mine.

**What is deliberately still not swept:** `eng_audit_events`. That table refuses
deletes at the database level and should, so three and a half thousand probe
sign in rows remain on development. Their presence is the price of a guarantee
that a test run cannot erase from the firm's regulatory memory, and it is the
right trade.

### The example data is a described firm, and nothing in it is sealed

Recorded 2026-09-05.

`seed-field-demo` resets every run now, sweeps legacy residue, and produces
three files at three points in the process: one submitted, reviewed and
declined with six evidence items and a conversation; one dispatched, accepted
and mid capture; one waiting for dispatch.

**Nothing is sealed and nothing will be.** `isPrelaunch` refuses it, and a
seeded seal would be a claim that a Professional Engineer certified work at an
address, written into the same tables a real one goes in. The declined decision
is real, available today, and the more interesting thing to show.

`KEEP_EXISTING=1` tops up instead of rebuilding, spelled the way
`ALLOW_PRODUCTION_DB` is, for somebody mid demonstration.

## LAYER TWO OF THE COMMIT GUARD IS NOT BUILT, AND 53 AUDITS RECORD NOTHING

Layer one shipped on the operator's ruling of 2026-09-15 and is committed: a
Claude Code `PreToolUse` hook on Bash, `.claude/settings.json` calling
`scripts/hooks/commit-guard.mjs`, refusing a command that both commits and runs
something, and refusing a board run with anything beside it. The full reasoning,
the five instances behind it, and why layer one rather than layer two is the
answer are in `CLAUDE.md` section 6 under instance five.

**What is NOT built, and what it would need first.** Layer two is a git
`pre-commit` hook under `.githooks/`, switched on by a `prepare` script setting
`core.hooksPath`, refusing a commit while an audit lock holds a live PID and
refusing a commit when the last recorded run of any audit against this exact
working tree exited non-zero. It is the layer that covers any committer and any
terminal, including one Claude Code is not driving.

**It cannot be built as stated today.** It reads a record of how each audit
exited, and **an audit invoked directly with `npx tsx scripts/x-audit.mjs` runs
no npm pre hook and records nothing.** That is the invocation that produced
instance five. Closing it means every audit recording its own exit against the
tree it read, which is a small change repeated across 53 files, and that is the
work this entry is holding. Until it exists, layer two would answer "no failing
run recorded" for exactly the runs most likely to be failing.

## RULED AND BUILT 2026-09-16: THE TWO STRIPE CREDENTIALS ARE COMPARED, AND THE DURABLE HALF OF THE BLOCK IS NOT

Built on the operator's ruling the day the webhook was registered on the live
account. Nothing had ever compared the account behind `STRIPE_SECRET_KEY` with
the account behind `STRIPE_WEBHOOK_SECRET`, and a mismatch presents as a
customer paying, Stripe showing the charge, and the order never leaving
`awaiting_payment`.

| Layer | Where | Cost | What it catches |
| --- | --- | --- | --- |
| **One** | `scripts/stripe-webhook-audit.mjs`, on the board | 0 calls without a key, 2 with | The webhook registered in the wrong account, which sends NOTHING |
| **Two** | `modeDisagreement`, in the adapter | 0 calls | The key and the endpoint in different modes. Loud, never blocks |
| **Three** | `confirmStripeAccount`, in the route | 1 call per process | A definitive `resource_missing`, which blocks charges |

A proven mismatch is wired into `chargesBlockedReason`, ahead of the launch
gate, and blocks **only** on `resource_missing`. An outage, a timeout or any
other error reads as could not tell and blocks nothing, because taking money the
platform cannot record is worse than not trading for an hour, and a check that
shuts the firm on a network blip costs the second thing for no reason. Proven
both ways by `scripts/proofs/a-mismatched-stripe-account-stops-charges.mjs`,
including injecting the widened catch that is the natural drift.

**WHAT IS NOT BUILT, AND IT IS THE DURABLE HALF OF THE BLOCK.** The layer three
verdict lives in module state, so it is per process. A mismatch proven in the
WEBHOOK process is not visible to a CHECKOUT process, which means the block is
per instance rather than platform wide. The durable signals are the system task
and the alert, which are raised once and stay raised, so nothing is silent; what
is missing is the automatic refusal in every other instance.

Closing it properly needs a row keyed by the account id and a hash of the
signing secret, which needs a migration. **A migration on a branch that cannot
be applied to production is pending, and a pending migration holds a merge**, so
it is recorded here rather than half built. It wants a session with the operator
at a keyboard to run the production half.

**Layer one is deliberately NOT a launch condition**, by the same ruling. The
gate's `stripeAccount` condition is proven by a charge and its refund, which
proves the whole path end to end including the webhook arriving; layer one
proves something weaker and is continuous rather than a one time proof. Two
conditions for one fact is how clearing one starts to look like progress while
the other quietly holds.

## /portal/accounts RENDERS IN 50 SECONDS, AND THREE BOARDS CALLED IT A DEAD SERVER

Found 2026-09-16 by reading the dev server's own log after two audits reported
COULD NOT TELL. **It is a product defect, not board flakiness, and it has been
invisible behind an infrastructure verdict for at least three runs.**

**The evidence, from the server rather than from the harness.** Six requests
across two ports, every one of them:

    GET /portal/accounts 200 in 50s (next.js: 7ms, proxy.ts: 5ms, application-code: 50s)

It answers **200**. It is not a compile, not the proxy, not Next. It is fifty
seconds of application code, consistently, and a person opening that screen sits
in front of it for the whole minute.

**THE HARNESS'S OWN EXPLANATION IS WRONG, AND THAT IS THE WORSE HALF.** When an
audit cannot navigate, the suite prints that the server "went away mid run" and
that its log "ends cleanly when something killed it". On this board there were
**zero** connection refusals and the server was serving other routes throughout.
A reader following that sentence goes looking for a dead server that never died,
which is an explanation covering the observation without being true.

**Two different failures have been filed as one.** The existing entry, A LONG
PLAYWRIGHT HEAVY BOARD DIES, is real: `contrast-audit` on an earlier board today
did die, with `ERR_CONNECTION_REFUSED` and an orphan left holding port 3224 that
then blocked a build. This is NOT that. Conflating them is why nobody has looked
for this one.

| | Symptom | Server |
| --- | --- | --- |
| The dying board | `ERR_CONNECTION_REFUSED`, orphan holds the port | Dead |
| **This** | `page.goto: Timeout` on one named screen | Alive, answering 200 in 50s |

**The likely cause, stated as a HYPOTHESIS because nothing has re-checked it.**
`accountRows()` in `src/lib/ops-accounts-admin.ts` is four `readEvery` reads:
every customer account, every client named by one, **every service order
belonging to any of them**, and every active customer user. Each pages until the
exact count is satisfied, by design, because a partial count is a wrong count and
these figures are billed on. On a database with real order volume that is a lot
of round trips to render a list. Nobody has profiled it; the 50 seconds is
measured, the cause is not.

**What it is NOT.** It is not the 1000-row cap and it is not an absent-versus-zero
defect. The reads are correct. The screen is slow because it is correct in an
expensive way, which is the honest version and the reason the fix needs thought
rather than a `.limit()`.

**Also unmeasured because of it:** `mobile-overflow-audit` (225 combinations
clean, 1 never loaded) and `native-audit` (500 checks clean, 1 screen never
loaded). Both are otherwise green. `/portal/techs` timed out at 90s on an
earlier board the same day and is probably the same shape, unverified.

Not fixed: it is a portal screen on the money path's edge, outside the roof
protocol scope this branch is for, and it wants a ruling on whether the list
may be paged or the counts derived differently.

**IT IS INTERMITTENT, AND THE COUNT IS FOUR. Operator ruling, 2026-09-17.**

| Board | Tree | `/portal/accounts` |
| --- | --- | --- |
| `feat/roof-protocol`, first | before the rebase | **stall**, 45s timeout, 0 refusals |
| `main`, after the overnight merge | `62a1b63` | **clean**, measured at every width |
| `feat/roof-protocol`, rebased | onto `62a1b63` | **stall** at 360 and 390, 0 refusals |
| `main`, after the roof merge | `6e7df88` | **stall** at 360 and 390, 0 refusals |

**One clean run in four, and nothing was changed between any of them.** It is
worth saying which way round that is, because "it fails sometimes" and "it works
sometimes" are the same observation with different implications for a customer:
three of four boards could not load the screen at all inside 45 seconds. The
fifty seconds in the
evidence above was read off the server's own log and is real; what is now known
is that it does not happen every run. A count of three is recorded here and **no
theory is attached to it**, because the `accountRows()` hypothesis above is still
a hypothesis and a second unverified explanation would only make the first harder
to dislodge.

**AND `/portal/clients` IS THE SAME FAMILY, FOUND 2026-09-17 BY `native-audit`.**
Operator ruling: record it here rather than fix it tonight.

    FAIL: /portal/clients: the list is bounded (255 row(s))

### THE ROW COUNT IS THE REAL FINDING, AND THE UNBOUNDED LIST ONLY MADE IT VISIBLE

Three consecutive boards reported **255, then 262, then 269**. Exactly seven per
board run, which is not a growing business.

**2026-09-19: 292, and the arithmetic still holds.** 269 to 292 is 23, which is
not a multiple of seven, and that is worth writing down rather than rounding
off: the seven a board leaves is the figure for a board that RUNS TO COMPLETION,
and several runs since have been standalone audits or boards that stopped part
way. The rate is unchanged as far as anything here can tell, and nobody should
read 23 as a change in behaviour without counting the runs that produced it.
The screen is still unpaged and this is still recorded rather than fixed.

**And the very next board confirmed it: 299, which is exactly seven more.** The
paragraph above was written between two board runs and predicted nothing
explicitly, but it did make a claim, that the rate was unchanged and that 23 was
an artefact of counting runs rather than a change in behaviour. One completed
board later the count moved by precisely seven. That is the claim tested rather
than repeated, which is the only reason it is worth writing down twice.

Read off development rather than inferred, by grouping the most recent rows:
**every board leaves seven client rows behind.** Three `probe-customer`, one
`probe-door-checkout`, one `probe-pricing`, and **two named "Audit Probe Company"
with `is_demo` FALSE and no email at all**.

**THE TWO UNMARKED ONES ARE THE DEFECT. The other five are litter.**
`doors-audit` drives the product's REAL doors, `/api/account/sign-up` and
`/api/portal/accounts/create`, which is what that audit is for and is the only
honest way to test a door. Those routes create a client the way a real customer
does, so the row is not marked as a demonstration, because from the product's
point of view it is not one. The teardown then deletes the two clients the audit
inserted DIRECTLY and cannot delete the two the product made for it.

So development carries a growing population of client rows that are
**indistinguishable from real clients by the one flag everything filters on**.
`demo-audit` asserts nothing seeded is counted in a figure, and these rows are
not seeded in a way it can see. That is the Phase 12 defect, where a sales tile
counted a seeded client and was found in a screenshot.

274 rows today, 212 marked demonstration, so 62 are not, and an unknown number of
those 62 are probes.

**THE FIX IS TEARDOWN, NOT MARKING.** The product must not know an audit is
driving it; making sign up accept an `is_demo` flag would be a hole in the real
door for the convenience of a test. `destroyProbes` is the model already here:
sweep the whole probe domain rather than the ids one run made, so a crashed
earlier run is cleaned up too. The sweep key is the name "Audit Probe Company",
which no real client will carry.

**Not fixed in the pass that found it**, because the delete has to be verified
against the foreign keys hanging off a client and `doors-audit` needs a running
server to exercise. Recorded with the evidence so nobody rediscovers the
arithmetic.

### THE FOREIGN KEYS WERE CHECKED, AND THE PROPOSED FIX IS IMPOSSIBLE

Operator instruction, 2026-09-18: check what cascades before writing the
teardown. Read off development. Six foreign keys point at `eng_clients`:

| Child | On delete |
| --- | --- |
| `eng_contacts` | CASCADE |
| `eng_tasks` | CASCADE |
| `eng_documents` | SET NULL, plus a no-delete trigger on sealed work |
| `eng_service_orders` | SET NULL, plus the attribution freeze |
| `eng_files` | RESTRICT |
| **`eng_customer_accounts`** | **RESTRICT, plus `eng_forbid_account_delete`** |

**Deleting a probe client is not merely blocked, it is blocked BY DESIGN and
the design is right.** Migration 0048 made an account superseded and never
removed. So a client with a customer account cannot be deleted, and the account
cannot be deleted either, and that is the guarantee the platform is supposed to
have.

**The scale makes it decisive rather than a corner case.** Development holds 274
clients and **268 customer accounts**. Close to every client has an undeletable
account attached, so the teardown I proposed would fail on almost all of them
rather than on two per run.

**And the SET NULL pair is worse than the failure.** If a delete did succeed,
`eng_service_orders` and `eng_documents` do not go with it: they survive with a
null `client_id`. A probe order that becomes an order belonging to NOBODY is a
row in the money path with no owner, which is a worse artefact than the client
row it was cleaning up.

**SO THE ANSWER IS SUPERSESSION AND MARKING, NOT DELETION**, and both mechanisms
already exist:

1. After driving a real door, the audit **updates the client it caused to
   `is_demo: true`**. It knows the email it used, so it can find the row. This
   puts no flag in the product's door: the route behaved exactly as it does in
   production, and the audit marks its own leavings afterwards.
2. The customer account is **superseded** through `superseded_at`, which is what
   0048 built for an account that goes away.

That is better than what was proposed yesterday, and the foreign key check is
what produced it.

### THE GENERAL CASE, WHICH IS THE PART WORTH KEEPING

Operator ruling, 2026-09-18:

**An audit that drives a real product route creates real records. Every such
audit owes a teardown that knows what the ROUTE created, not only what the audit
inserted.**

The distinction is invisible from inside the audit. `doors-audit` tears down
carefully and completely for the rows it wrote with its own client, and those
are not the rows that survive. What survives is what the product made on its
behalf, which the audit never held an id for.

**The survey, and it corrected itself.** Six audits drive real routes with POST:
`doors-audit`, `mfa-audit`, `sister-intake-audit`, `forms-audit`,
`security-audit` and `careers-audit`. Counting deletes against posts suggested
`careers-audit` was the worst offender: four posts and no deletes at all.

**Then the row counts were read, and they said otherwise.** Development holds 2
applications and 0 leads. `careers-audit` and `forms-audit` leak nothing. The
grep was a proxy for the thing rather than the thing, which is the defect this
repository keeps finding, and the correction is the reason the survey is worth
more than the count.

**What actually accumulates is clients and customer accounts, and only
`doors-audit` creates those.** 274 and 268 against 6 service orders, 1 customer
user, 2 applications and 0 leads.

**255 rows rendered into one screen, unbounded.** It is not the same symptom as
its neighbour, which times out rather than returning, and it is the same
underlying shape: a portal list that renders everything the database has because
nobody decided what it should render instead. The queue screen already cost this
repository a 38,744 pixel page for the same reason, and that one was found by
opening a screenshot rather than by a check.

**Not fixed tonight, and the reason is the operator's.** A screen nobody has
profiled does not get a `.limit()` bolted onto it at two in the morning, because
the figures on these screens are billed on and a bounded read reported as a
total is the defect this file already records twice. It wants the same treatment
as its neighbour: a measurement first, then a ruling on whether the list pages
or the counts are derived differently.

**WHAT THE INTERMITTENCY CHANGES IS THE PROFILE, WHICH IS WHY IT IS WORTH
RECORDING RATHER THAN SHRUGGING AT.** A deterministic stall can be instrumented
after somebody sees it. An intermittent one cannot, because the run that stalls
is not the run anybody chose. **A profile of a healthy render is not evidence
about a stall, and it reads exactly like one.** So the instrument has to be
running before the stall arrives, and the ruling is to profile a stall in hand
rather than to go looking for one.

## THE DEMO SEEDER MINTS A PUBLISHED PROTOCOL NOBODY APPROVED, AND IT BLOCKS 0049

Found 2026-09-16 applying 0049 to development, which refused:

    check constraint "eng_protocol_templates_published_is_approved_ck"
    is violated by some row

**One row, and it is a fixture.** `eng_protocol_templates` holds
`windstorm-wpi-8`, "Windstorm evidence, coastal", **status published**,
`authored_by` null, `published_at` set, created 2026-09-02 by
`scripts/seed-field-demo.mjs` at its protocol block, which inserts
`status: "published"` with no approver and no author.

**Published means in force.** A protocol in force is one an engineer of record
approved, and no engineer approved this. Anything reading the database for the
current published protocol of a service would have used it. That is the exact
state 0049 was written to make impossible, and the migration found it on its
first contact with a real database, which is the argument for the constraint.

**It is not obviously fake, which is the part that matters.** Standing law says
everything `seed-field-demo` writes is obviously fake by design: Demo names,
example.com addresses, streets that do not exist. This row carries a real
service slug, a plausible name, and a status that asserts something about the
firm's regulatory posture. Nothing marks it as a demonstration.

**A second falseness on top.** Appendix D of 254-RC-001 lists 254-WP-001, the
windstorm protocol, as a **Draft**. So development claims a published windstorm
protocol while the firm's own signed reference list says no such protocol is in
force.

### Why it is not fixed here

The row was created by an earlier run of another script, not by this one, and
the standing permission covers rows a run created itself. Editing or deleting
somebody else's row is outside it, so nothing was touched.

**0049 is therefore NOT applied to development.** It replays clean, it is
declared pending in the ledger, and development is unchanged.

### What would fix it, for a ruling

The operator ruled that a demonstration approval is allowed if it is MARKED as
a demonstration. So `seed-field-demo` should approve its protocol with the
`demo.engineer@example.com` profile it already looks up, name the row as a
demonstration, and repair an existing unapproved published row inside its own
fixture domain, which is the `destroyProbes` precedent: a fixture owner may
sweep its own domain including what a crashed earlier run left.

That was not built tonight because it is a shared fixture several audits depend
on, the demo engineer profile is looked up rather than created and may not
exist, and changing it late in a long session risks turning green audits red for
something off the critical path.

### What is blocked by it

`scripts/seed-roof-protocol.mjs` is written, dry-run clean, and cannot insert
254-RC-001 until development has 0049. So no protocol row exists yet, nothing
is in `awaiting_engineer`, and the approval screen has nothing to show.

## THE MASTER UNDONE LIST OF 2026-11-19 IS IN `docs/master-undone-2026-11-19.md`

Robert's all-day prompt of 2026-11-19, job one. Pointer entry, not a second copy, placed last so the line
numbers that document cites for this file at `428fb36` stay true. It places every open entry here (160 of 218
at `428fb36`) beside what issue #1, `CLAUDE.md`, `docs/` and the standing list hold: 63 rows, plus 57 older
entries here whose open residue was not re-checked against the code that day. It carries the numbered rulings
only Robert can make, and those already answered with their comment ids. Five entries read open and were
confirmed done on main that day (at `428fb36`, lines 1997, 2084, 5244, 6616 and 6761); their headings are
corrected separately.

## THE SIGN-UP AND RESET LIMITERS DID NOT DO WHAT THEIR COMMENT SAID: RULED 18 AND BUILT ON `fix/limiter-ruling-18`, STAGED FOR ROBERT'S SITTING

**Ruled and built, 2026-11-19 into 2026-11-20.** Robert's ruling 18, yes: refuse
on the connection, keep a much higher ceiling on the address, and count in the
database. Built on `fix/limiter-ruling-18`: a connection is refused past 5 sign
ups or 3 resets an hour, an address past 20 sign ups or 10 resets from every
connection together (`SIGN_UP_ADDRESS_CEILING_PER_HOUR`,
`RESET_ADDRESS_CEILING_PER_HOUR` in `src/lib/account-doors.ts`, pinned in
`accounts-audit`), and an attempt a connection was refused for never counts
against the address. The count goes through the existing
`eng_take_sign_in_attempt` under `signup:` and `reset:` keys, with the address
as a sha256 and never as text, so **no migration was needed**; the instance's
own count answers only when the database cannot be asked. All three routes
await the limiter; a Promise is truthy, so an unawaited call refuses nobody
and the type checker does not say so. Proof
`nobody-can-lock-another-person-out-of-signing-up.mjs`. Staged, not merged, by
Robert's word; the numbers 20 and 10 are the session's, for him to move in the
sitting. The account below is the record of the finding.

Found 2026-11-19 while working row N6 of `docs/master-undone-2026-11-19.md`
(the limiters count in each server's memory; `APPLIED: 0071` above). Read in
the source, not inferred: `takeSignUpAttempt` and `takeResetAttempt` in
`src/lib/ops-rate-limit.ts`.

**The comment says** the second bucket, keyed on the email address AND the
connection, "is what stops a limit keyed on an address alone from being a
denial of service anybody can aim": an attacker burns their own connection's
allowance rather than the victim's.

**The code refuses on the address bucket first.** The address count rises on
every call from every connection, and `if (existing.count >
SIGN_UP_ATTEMPTS_PER_HOUR) return false` returns before the connection bucket
is read. And because the connection count can never exceed the address count
under the same ceiling, the connection bucket can never refuse anything. So
five requests naming somebody's address, from anywhere, and that person's own
sign up is refused for the rest of the hour (three for a password reset). The
route answers the same sentence either way, so they are not told. **Confirmed
by calling the limiters themselves**, not only by reading them: five calls from
one connection naming an address, then that address's first call from a
second connection, answered `[true, true, true, true, true]` then `false`;
three reset calls then a second connection answered `[true, true, true]` then
`false`; and 61 minutes later the second connection answered `true`.

**Why it is not fixed here.** The two fixes trade one protection for the other.
Keying the refusal on the connection alone restores the stated protection
against a lockout and loosens the limit on walking an address list from many
connections; keeping the address bucket keeps that limit and accepts the
lockout. That is a ruling, and moving the count into the database (N6) is
built on whichever answer is given, because a shared count would spread the
lockout across every server. Put to Robert as a numbered question on
2026-11-19.
