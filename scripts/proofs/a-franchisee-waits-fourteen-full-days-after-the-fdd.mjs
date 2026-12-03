/**
 * A FRANCHISEE WAITS FOURTEEN FULL DAYS AFTER IT RECEIVES THE FDD (0140).
 * Robert's add-on of 2026-11-29, item 1, and his ruling Fq3 of that evening
 * (issue #1, 7265982865): "The 'Agreement signed' step cannot be met until 14
 * full days after the receipt date, and the onboarding screen says plainly how
 * many days are left. Record the FDD issue date in configuration as not yet
 * given."
 *
 *   A  the rule, pure, against literal days: received 2026-12-01, the first
 *      day an agreement may be signed is 2026-12-16; 2026-12-15 is refused;
 *      the step says how many days are left in those words, counts down to
 *      one day, and is met only by an agreement on or after the first day;
 *      with no receipt it is never met
 *   B  the code: the agreement writer asks the rule before it audits or
 *      writes; the receipt is written once, audited first, never for a day to
 *      come; the route carries it; the page shows the agreement form only once
 *      a receipt is on record, and the issue date sentence from configuration
 *   C  the configuration: the FDD issue date is NOT GIVEN, as a literal here
 *   D  the database, replayed through 0140: an agreement with no receipt is
 *      refused; one inside the fourteen days is refused; the first allowed day
 *      is taken; the receipt cannot change once recorded; half a receipt is
 *      refused; and a row whose agreement predates 0140 can still have its
 *      status changed, because the trigger asks only when the agreement or the
 *      receipt is written
 *
 * The expected days are literals, never derived from the rule under test.
 *
 *   node node_modules/tsx/dist/cli.mjs scripts/proofs/a-franchisee-waits-fourteen-full-days-after-the-fdd.mjs
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { readSource } from "../lib/read-source.mjs";

const rules = await import("../../src/lib/franchisee-onboarding-rules.ts");
const fdd = await import("../../src/config/franchise-fdd.ts");
const { SUPABASE_REPLAY_STUBS } = await import("../lib/replay-stubs.mjs");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};

/* --------------------------------------------------------------------- A, the rule */
const RECEIVED = "2026-12-01";
check("A: the wait is fourteen full days", rules.FDD_WAIT_FULL_DAYS === 14, String(rules.FDD_WAIT_FULL_DAYS));
check("A: received 2026-12-01, the first day to sign is 2026-12-16", rules.earliestAgreementDay(RECEIVED) === "2026-12-16", rules.earliestAgreementDay(RECEIVED));
check("A: across a month end, received 2026-12-20, the first day is 2027-01-04", rules.earliestAgreementDay("2026-12-20") === "2027-01-04", rules.earliestAgreementDay("2026-12-20"));
check("A: an agreement on 2026-12-15 is refused, naming the first day", /cannot be signed before 2026-12-16/.test(rules.agreementRefusal(RECEIVED, "2026-12-15") ?? ""), rules.agreementRefusal(RECEIVED, "2026-12-15") ?? "null");
check("A: an agreement on 2026-12-16 is allowed", rules.agreementRefusal(RECEIVED, "2026-12-16") === null);
check("A: an agreement the same day as the receipt is refused", rules.agreementRefusal(RECEIVED, RECEIVED) !== null);
check("A: with no receipt on record, any agreement is refused", /No FDD receipt is on record/.test(rules.agreementRefusal(null, "2027-06-01") ?? ""));

const step = (today, agreementSignedOn = null, fddReceivedOn = RECEIVED) => rules.agreementStep({ today, fddReceivedOn, agreementSignedOn });
const s1 = step("2026-12-01");
check("A: on the receipt day it says 15 days left, and the first day", !s1.met && /15 days left: the agreement can be signed from 2026-12-16\./.test(s1.says), s1.says);
const s2 = step("2026-12-15");
check("A: the day before, it says 1 day left, singular", !s2.met && /\b1 day left\b/.test(s2.says), s2.says);
const s3 = step("2026-12-16");
check("A: on the first day, not yet met, and it says the days have passed", !s3.met && /full days have passed/.test(s3.says), s3.says);
const s4 = step("2026-12-20", "2026-12-16");
check("A: an agreement on the first day meets the step", s4.met === true, s4.says);
const s5 = step("2026-12-20", "2026-12-10");
check("A: an agreement recorded inside the wait does not meet it, and says so", s5.met === false && /inside the 14 full days/.test(s5.says), s5.says);
const s6 = step("2026-12-20", "2026-12-16", null);
check("A: an agreement with no receipt on record does not meet it, and says why", s6.met === false && /no FDD receipt is on record/.test(s6.says), s6.says);
const s7 = step("2026-12-20", null, null);
check("A: no receipt, no agreement: it asks for the receipt first", s7.met === false && /Record the day the franchisee received the FDD first/.test(s7.says), s7.says);
const steps = rules.onboardingSteps({ today: "2026-12-01", fddReceivedOn: RECEIVED, agreementSignedOn: null, certificates: [], owners: [], technicians: [] });
check("A: onboardingSteps carries the same agreement step", steps[0].key === "agreement" && steps[0].says === s1.says);

/* ---------------------------------------------------------------------- B, the code */
const lib = readSource("src/lib/franchisee-onboarding.ts");
const agreement = lib.slice(lib.indexOf("export async function recordAgreement("), lib.indexOf("export async function recordFddReceipt("));
const askAt = agreement.indexOf("const waiting = agreementRefusal(");
check("B: recordAgreement asks the rule with the recorded receipt", askAt > 0 && /if \(waiting\) return refuse\(waiting\);/.test(agreement) && /\.select\("legal_name, agreement_signed_on, fdd_received_on"\)/.test(agreement));
check("B: and asks before it audits or writes", askAt > 0 && askAt < agreement.indexOf("writeAuditOrRefuse(") && askAt < agreement.indexOf(".update("));
const receipt = lib.slice(lib.indexOf("export async function recordFddReceipt("), lib.indexOf("export type CertificateInput"));
check("B: the receipt asks franchise.manage first", /if \(!a\) return refuse\(NOT_ALLOWED\);/.test(receipt.split("\n").slice(1, 4).join("\n")));
check("B: the receipt refuses a day to come and an empty version", /if \(day > todayInFirmCalendar\(\)\) return refuse\(/.test(receipt) && /if \(!version\) return refuse\(/.test(receipt));
check("B: the receipt is audited before it is written, and written only while none is", receipt.indexOf("writeAuditOrRefuse(") > 0 && receipt.indexOf("writeAuditOrRefuse(") < receipt.indexOf(".update(") && /\.is\("fdd_received_on", null\)/.test(receipt));
check("B: the onboarding read selects the receipt and hands it to the steps", /\.select\("agreement_signed_on, fdd_received_on, fdd_version"\)/.test(lib) && /onboardingSteps\(\{\s*today: todayInFirmCalendar\(\),\s*fddReceivedOn,/.test(lib));
const route = readSource("src/app/api/portal/franchisees/route.ts");
check("B: the route records a receipt through recordFddReceipt", /if \(action === "fdd"\) \{\s*const result = await recordFddReceipt\(actor,/.test(route));
const page = readSource("src/app/portal/(app)/franchisees/page.tsx");
check("B: the page shows the agreement form only once a receipt is on record", /\{onboarding\.onboarding\.agreementSignedOn \|\| !onboarding\.onboarding\.fddReceivedOn \|\| ended \? null : \(/.test(page));
check("B: and prints the issue date sentence from configuration", /\{fddIssueSentence\(\)\}/.test(page));

/* -------------------------------------------------------------- C, the configuration */
check("C: the FDD issue date is not yet given", fdd.FDD_ISSUE.state === "not-given", JSON.stringify(fdd.FDD_ISSUE));
check("C: recorded by Robert on 2026-11-29", fdd.FDD_ISSUE.by === "Robert Reyna" && fdd.FDD_ISSUE.on === "2026-11-29");
check("C: and the screen says so in those words", fdd.fddIssueSentence() === "The 254 FDD issue date is not yet given.", fdd.fddIssueSentence());
const fddConfig = readSource("src/config/franchise-fdd.ts");
check("C: the file can hold an issue date, and none is typed in it", fddConfig.includes("issuedOn: string;") && !/issuedOn: "\d/.test(fddConfig));

/* ---------------------------------------------------------------- D, the database */
const DIR = "supabase/migrations";
const files = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const at = files.indexOf("0140_a_franchisee_waits_fourteen_full_days_after_the_fdd.sql");
check("D: 0140 is in the chain", at >= 0);
const db = new PGlite();
await db.exec(SUPABASE_REPLAY_STUBS);
const before0140 = files.slice(0, at);
for (const f of before0140) await db.exec(readSource(join(DIR, f)));

const P = "00000000-0000-4000-8000-0000000000b1";
await db.exec(`insert into auth.users (id) values ('${P}');
  insert into eng_profiles (id, email, display_name, role, status) values ('${P}', 'fdd-proof@audit-probe.invalid', 'Proof Admin', 'admin', 'active')`);
const one = async (sql) => (await db.query(sql)).rows[0];
/* A franchisee whose agreement was recorded BEFORE 0140, the way development holds its seed. */
const LEGACY = (await one(`insert into eng_franchisees (legal_name, agreement_signed_on, agreement_recorded_by, agreement_recorded_at)
  values ('Proof Legacy Franchise LLC', '2026-11-02', '${P}', now()) returning id`)).id;

await db.exec(readSource(join(DIR, files[at])));
const refused = (sql) => db.exec(sql).then(() => "").catch((e) => String(e.message));
const agree = (id, day) => `update eng_franchisees set agreement_signed_on = '${day}', agreement_recorded_by = '${P}', agreement_recorded_at = now() where id = '${id}'`;
const receive = (id, day, version = "Proof FDD 2027") => `update eng_franchisees set fdd_received_on = '${day}', fdd_version = '${version}', fdd_recorded_by = '${P}', fdd_recorded_at = now() where id = '${id}'`;

const F = (await one(`insert into eng_franchisees (legal_name) values ('Proof FDD Franchise LLC') returning id`)).id;
check("D: an agreement with no receipt on record is refused", (await refused(agree(F, "2027-01-01"))).includes("No FDD receipt is on record"));
check("D: half a receipt is refused", (await refused(`update eng_franchisees set fdd_received_on = '2026-12-01' where id = '${F}'`)).includes("eng_franchisees_fdd_whole"));
check("D: a receipt with an empty version is refused", (await refused(receive(F, "2026-12-01", "  "))).includes("eng_franchisees_fdd_whole"));
check("D: a whole receipt is taken", (await refused(receive(F, "2026-12-01"))) === "");
const inside = await refused(agree(F, "2026-12-15"));
check("D: an agreement on 2026-12-15 is refused, naming 2026-12-16", inside.includes("cannot be signed before 2026-12-16"), inside);
check("D: an agreement on 2026-12-16 is taken", (await refused(agree(F, "2026-12-16"))) === "");
check("D: the receipt cannot change once recorded", (await refused(receive(F, "2026-11-01"))).includes("recorded once"));
check("D: nor its version alone", (await refused(`update eng_franchisees set fdd_version = 'Another' where id = '${F}'`)).includes("recorded once"));
check("D: an agreement inserted with its row is asked too", (await refused(`insert into eng_franchisees (legal_name, agreement_signed_on, agreement_recorded_by, agreement_recorded_at) values ('Proof Insert LLC', '2027-01-01', '${P}', now())`)).includes("No FDD receipt is on record"));
check("D: a row whose agreement predates 0140 can still change its status", (await refused(`update eng_franchisees set status = 'operating' where id = '${LEGACY}'`)) === "");
check("D: but a receipt that would put its agreement inside the wait is refused", (await refused(receive(LEGACY, "2026-10-25"))).includes("cannot be signed before"));
check("D: and one fourteen full days before it is taken", (await refused(receive(LEGACY, "2026-10-18"))) === "");
const fn = await one(`select proconfig from pg_proc where proname = 'eng_franchisee_fdd_wait_guard'`);
check("D: the trigger function pins its search_path", JSON.stringify(fn?.proconfig ?? []).includes("search_path="), JSON.stringify(fn?.proconfig));
await db.close();

console.log(wrong === 0 ? "PASS: a franchisee waits fourteen full days after it receives the FDD, and the screen says how many are left." : `FAIL: ${wrong} check(s).`);
process.exit(wrong === 0 ? 0 : 1);
