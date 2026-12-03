/**
 * FRANCHISEE ONBOARDING, THE PURE HALF (0128). Robert's overnight orders of
 * 2026-11-10, platform item X4: "agreement signed, insurance certificates on
 * file (Item 7 coverages), owner through the academy, technicians certified by
 * the engineer before dispatch."
 *
 * A franchisee moves from onboarding to operating only when every step below
 * is met. Each step is decided here from facts the server reads, so the proof
 * exercises the same function the status change asks.
 *
 * THE COVERAGES ARE ROBERT'S ANSWER 12 OF 2026-11-11 ON ISSUE #1, "yes those
 * three": general liability, auto, and workers compensation or a
 * non-subscriber filing, FR6's list. The limits, the additional insured
 * wording and the certificate process are counsel's, and none of them is
 * checked here.
 *
 * THE AGREEMENT STEP WAITS ON THE FDD SINCE 0140 (Robert's add-on of
 * 2026-11-29, item 1): it is met only by an agreement signed fourteen full
 * days or more after the recorded FDD receipt, and until then it says how many
 * days are left. See agreementStep below.
 */

export const CERTIFICATE_KINDS = ["general_liability", "auto", "workers_compensation", "non_subscriber_filing"] as const;
export type CertificateKind = (typeof CERTIFICATE_KINDS)[number];

export const CERTIFICATE_KIND_LABEL: Record<CertificateKind, string> = {
  general_liability: "General liability",
  auto: "Auto",
  workers_compensation: "Workers compensation",
  non_subscriber_filing: "Non-subscriber filing",
};

/** Each requirement is met by a certificate of any one of its kinds. Robert's answer 12 of 2026-11-11: see above. */
export const REQUIRED_COVERAGES: readonly { label: string; anyOf: readonly CertificateKind[] }[] = [
  { label: "general liability", anyOf: ["general_liability"] },
  { label: "auto", anyOf: ["auto"] },
  { label: "workers compensation or a non-subscriber filing", anyOf: ["workers_compensation", "non_subscriber_filing"] },
];

/*
 * THE FOURTEEN FULL DAYS. Robert's add-on of 2026-11-29, item 1 (Fq3 of
 * 7265982865): "The 'Agreement signed' step cannot be met until 14 full days
 * after the receipt date, and the onboarding screen says plainly how many days
 * are left."
 *
 * Read literally: the receipt day itself is not a full day after it, so the
 * fourteen full days are the receipt day plus one through plus fourteen, and
 * the first day an agreement may be signed is the receipt day plus FIFTEEN.
 * An FDD received on 2026-12-01 allows an agreement signed on 2026-12-16 and
 * refuses one signed on 2026-12-15. Migration 0140 refuses the same day in the
 * database, so a write that skips this code meets the same rule.
 */
export const FDD_WAIT_FULL_DAYS = 14;

const DAY_MS = 86_400_000;
const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / DAY_MS);
const dayOf = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);

/** The first day an agreement may be signed: FDD_WAIT_FULL_DAYS full days after the receipt day, so receipt plus fifteen. */
export function earliestAgreementDay(fddReceivedOn: string): string {
  return dayOf(dayNumber(fddReceivedOn) + FDD_WAIT_FULL_DAYS + 1);
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysFrom(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export type OnboardingFacts = {
  /** The firm day today, YYYY-MM-DD. */
  today: string;
  /** The day this franchisee received the FDD, as recorded (0140). Null when no receipt is recorded. */
  fddReceivedOn: string | null;
  agreementSignedOn: string | null;
  certificates: readonly { kind: string; effectiveOn: string; expiresOn: string; withdrawn: boolean }[];
  owners: readonly { name: string; graduated: boolean }[];
  technicians: readonly { name: string; certifiedLines: number }[];
};

export type OnboardingStep = { key: "agreement" | "certificates" | "owner" | "technicians"; label: string; met: boolean; says: string };

/** A certificate is on file today when it is not withdrawn and today lies inside its dates. */
export function onFileToday(c: OnboardingFacts["certificates"][number], today: string): boolean {
  return !c.withdrawn && c.effectiveOn <= today && today <= c.expiresOn;
}

/**
 * The agreement step. Met only when an FDD receipt is on record AND the
 * agreement is recorded as signed on or after the first allowed day. Before
 * that, it says how many days are left, in those words.
 */
export function agreementStep(f: Pick<OnboardingFacts, "today" | "fddReceivedOn" | "agreementSignedOn">): OnboardingStep {
  const step = (met: boolean, says: string): OnboardingStep => ({ key: "agreement", label: "Agreement signed", met, says });
  if (f.fddReceivedOn === null) {
    return step(
      false,
      f.agreementSignedOn
        ? `Recorded as signed ${f.agreementSignedOn}, but no FDD receipt is on record, so the ${FDD_WAIT_FULL_DAYS} full days cannot be counted. Record the day the FDD was received.`
        : `Record the day the franchisee received the FDD first. The agreement cannot be signed until ${FDD_WAIT_FULL_DAYS} full days after it.`,
    );
  }
  const earliest = earliestAgreementDay(f.fddReceivedOn);
  if (f.agreementSignedOn !== null) {
    return f.agreementSignedOn >= earliest
      ? step(true, `Signed ${f.agreementSignedOn}, after the ${FDD_WAIT_FULL_DAYS} full days from the FDD received ${f.fddReceivedOn}.`)
      : step(
          false,
          `Recorded as signed ${f.agreementSignedOn}, inside the ${FDD_WAIT_FULL_DAYS} full days after the FDD received ${f.fddReceivedOn}. The first day it could be signed is ${earliest}.`,
        );
  }
  const left = daysFrom(f.today, earliest);
  return left > 0
    ? step(false, `FDD received ${f.fddReceivedOn}. ${days(left)} left: the agreement can be signed from ${earliest}.`)
    : step(false, `FDD received ${f.fddReceivedOn}, and the ${FDD_WAIT_FULL_DAYS} full days have passed. Record the day the agreement was signed, ${earliest} or later.`);
}

export function onboardingSteps(f: OnboardingFacts): OnboardingStep[] {
  const live = f.certificates.filter((c) => onFileToday(c, f.today));
  const missing = REQUIRED_COVERAGES.filter((r) => !live.some((c) => (r.anyOf as readonly string[]).includes(c.kind))).map((r) => r.label);
  const ungraduated = f.owners.filter((o) => !o.graduated).map((o) => o.name);
  const uncertified = f.technicians.filter((t) => t.certifiedLines < 1).map((t) => t.name);
  return [
    agreementStep(f),
    {
      key: "certificates",
      label: "Insurance certificates on file",
      met: missing.length === 0,
      says: missing.length === 0 ? "Every coverage has a certificate in force today." : `No certificate in force today for ${missing.join(", ")}.`,
    },
    {
      key: "owner",
      label: "Owner through the academy",
      met: f.owners.length > 0 && ungraduated.length === 0,
      says:
        f.owners.length === 0
          ? "No owner is one of its people yet. Add the owner's account to it."
          : ungraduated.length === 0
            ? "Every owner has graduated from the academy."
            : `Not yet graduated: ${ungraduated.join(", ")}.`,
    },
    {
      key: "technicians",
      label: "Technicians certified by the engineer",
      met: f.technicians.length > 0 && uncertified.length === 0,
      says:
        f.technicians.length === 0
          ? "No technician is one of its people yet."
          : uncertified.length === 0
            ? "Every technician is certified on at least one service line."
            : `Not yet certified on any line: ${uncertified.join(", ")}.`,
    },
  ];
}

/**
 * Null when an agreement may be recorded as signed on `signedOn`; otherwise the
 * sentence that says why not. The writer asks this before anything is written,
 * and 0140's trigger asks the same question of the row.
 */
export function agreementRefusal(fddReceivedOn: string | null, signedOn: string): string | null {
  if (fddReceivedOn === null) {
    return `No FDD receipt is on record. Record the day the franchisee received the FDD first; the agreement cannot be signed until ${FDD_WAIT_FULL_DAYS} full days after it.`;
  }
  const earliest = earliestAgreementDay(fddReceivedOn);
  if (signedOn < earliest) {
    return `The FDD was received ${fddReceivedOn}, so the agreement cannot be signed before ${earliest}, ${FDD_WAIT_FULL_DAYS} full days after it. ${signedOn} is inside that wait.`;
  }
  return null;
}

/** Null when the franchisee may begin operating; otherwise the sentence that says why not. */
export function operatingRefusal(steps: readonly OnboardingStep[]): string | null {
  const unmet = steps.filter((s) => !s.met);
  if (unmet.length === 0) return null;
  return `It cannot start operating until onboarding is complete: ${unmet.map((s) => `${s.label.toLowerCase()} (${s.says.replace(/\.$/, "")})`).join("; ")}.`;
}
