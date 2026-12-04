/**
 * THE 254 FRANCHISE DISCLOSURE DOCUMENT, WHAT IS ON RECORD ABOUT IT. Robert's
 * add-on of 2026-11-29, item 1 (rulings on issue #1, 7265982865, Fq1 and Fq3):
 *
 *   "Record the FDD issue date in configuration as not yet given. I will give
 *    it to the chat, and nothing reads it as set until I do."
 *
 * THIS FILE IS THAT ONE HOME. The issue date is NOT GIVEN, which is a state of
 * its own rather than a null or a placeholder date: a date typed here before
 * Robert gives it would be a fact about the franchise system nobody stated,
 * and FR13 holds that nothing offers a franchise before the FDD issues.
 *
 * WHAT READS IT. Only the franchisee record's onboarding panel, which prints
 * "The FDD issue date is not yet given" while the state is `not-given`. No
 * gate, no date arithmetic and no rendered sentence treats it as set. When
 * Robert gives the date, this becomes `given` with his name and the day he
 * gave it, and the literal in
 * scripts/proofs/a-franchisee-waits-fourteen-full-days-after-the-fdd.mjs moves
 * with it: two edits, on purpose, the section 6c mechanism.
 *
 * THE FOURTEEN DAYS ARE A DIFFERENT FACT. They run from the day a franchisee
 * RECEIVED its copy, which is recorded on the franchisee (migration 0140), not
 * from the issue date. Fq3 of 7265982865.
 */
export type FddIssue =
  | {
      state: "not-given";
      /** What the date waits on, as a sentence. */
      waitsOn: string;
      by: string;
      on: string;
    }
  | {
      state: "given";
      /** YYYY-MM-DD, the day the FDD issued, as Robert gave it. */
      issuedOn: string;
      by: string;
      on: string;
    };

export const FDD_ISSUE: FddIssue = {
  state: "not-given",
  waitsOn: "Robert gives the 254 FDD issue date to the chat (Fq1 of issue #1, 7265982865). It is needed before FR13 lifts and before any inquiry page is built.",
  by: "Robert Reyna",
  on: "2026-11-29",
};

/** The sentence a staff screen prints about the issue date. */
export function fddIssueSentence(issue: FddIssue = FDD_ISSUE): string {
  return issue.state === "given" ? `The 254 FDD issued ${issue.issuedOn}.` : "The 254 FDD issue date is not yet given.";
}
