import { business } from "@/config/business";
import { roleLabel as roleLabelFor, type RoleKey } from "./ops-authz";
import { firmName } from "./launch";
import { REFUND_ISSUED_SENTENCE, refundRowLabel } from "./refund-update";
import { catalogFor, SCOPE_PENDING } from "@data/catalog";
import { emailIdentity, footerEmail, fromHeader, type SenderPurpose } from "@/config/email-identity";
import { firmItemLabels } from "@/content/onboarding-checklists";
import { displayPhone } from "@/config/contact";
import { CRM_VERTICALS } from "./crm-rules";
import { renderSequenceEmail } from "./crm-email-rules";
import {
  OUTCOME_HEADLINE,
  OUTCOME_MEANING,
  type ProbeOutcome,
} from "./health-watch";
import {
  renderEmailHtml,
  renderEmailText,
  type EmailBlock,
  type LayoutInput,
} from "./email-layout";

/**
 * Every outbound email this site sends, as pure functions.
 *
 * WHY THE TEMPLATES ARE NOT INSIDE THE ROUTES
 * -------------------------------------------
 * They used to be. Each API route assembled its own subject line and its own
 * list of label and value pairs, which meant the outbound copy lived in the same
 * file as the request handling and could only be read by sending an email.
 * scripts/email-audit.mjs could not reach it, so the one surface with no audit
 * on it was the one a customer receives.
 *
 * These functions take plain data and return a rendered message. No network, no
 * credentials, no server-only import, so the audit can render every template and
 * check it the way the site's own copy is checked.
 *
 * PLAIN TEXT ONLY IS SUPERSEDED, AND THE REASONING IS KEPT
 * --------------------------------------------------------
 * These were text only, and the argument was good: an operator reads a
 * notification from a lock screen preview, and image blocking hides half of an
 * HTML email. That argument was for plain text OR html.
 *
 * Every template is multipart now, so the preview stays readable, a blocked
 * image costs nothing, and what a candidate opens looks like it came from a
 * firm. The text part is still required by the audit and is generated from the
 * same blocks as the HTML, so the two cannot drift.
 *
 * The layout itself is src/lib/email-layout.ts. Templates below assemble blocks
 * and never write markup, which is what keeps one change to the header or the
 * footer reaching every message this firm sends.
 */

/**
 * WHICH EMAILS CARRY AN UNSUBSCRIBE, DECLARED IN ONE PLACE.
 *
 * Operator ruling: a one click unsubscribe is honoured by every marketing
 * shaped send, and a receipt is not marketing. The split is standing law rather
 * than a preference, so it is written down once and asserted rather than
 * remembered per template.
 *
 * The line is not "does the reader like it". It is whether the message is about
 * a transaction that reader entered into. Somebody who paid for a sealed
 * document is owed the confirmation, the outcome and the refund arithmetic
 * whatever their marketing preference says, and a footer inviting them to
 * switch those off would be offering something this firm must not honour.
 *
 * MARKETING is the short list, and it stays short. Anything not named here is
 * transactional, so a template added without thinking about this lands on the
 * safe side: it carries no unsubscribe, and email-audit fails if it does.
 */
export const MARKETING_TEMPLATES: readonly string[] = [
  /*
   * The launch announcement, and for now the only entry. It is the one send
   * this firm has that goes to a LIST rather than to a person about their own
   * record. The waitlist welcome would join it if it is ever built; it is
   * recorded in BACKLOG rather than assumed.
   */
  "marketing.launch",
  /*
   * The Google review request (run item 25, 2026-10-10). Not order
   * correspondence, by the operator's ruling, so it carries an unsubscribe and
   * respects the suppression list.
   */
  "marketing.review_request",
  /*
   * The sales sequence email (Robert's sales CRM ruling of 2026-11-02, item
   * R7: "email templates per vertical with the unsubscribe link, From and
   * Reply-To rules, suppression consulted"). Written to a prospect who has
   * entered into nothing with the firm, so it is marketing by any reading: it
   * carries the one click unsubscribe and its send path consults the
   * suppression list (src/lib/crm-email.ts).
   */
  "marketing.crm_sequence",
  /*
   * "Email me the price" from /start (Robert's add-on of 2026-11-15, item 14):
   * three emails to somebody who asked for a price and has not ordered. Each
   * carries the one click unsubscribe, and src/lib/price-emails.ts consults the
   * suppression list before every send.
   */
  "marketing.price_email",
];

/** Whether a template id is marketing shaped, and therefore carries an unsubscribe. */
export function isMarketing(id: string): boolean {
  return MARKETING_TEMPLATES.includes(id);
}

export type RenderedEmail = {
  /** A stable identifier, used by the audit to name a failure. */
  id: string;
  subject: string;
  /** The plain text part. Generated from the same blocks as the HTML. */
  text: string;
  /**
   * Which sender identity this goes out as.
   *
   * "operator" is machine to operator and is not signed. "human" is anything a
   * person outside the firm reads: named From, reply-to a mailbox somebody
   * actually reads, and a signature block. The audit asserts the signature
   * matches src/config/email-identity.ts.
   */
  purpose: SenderPurpose;
  /** The From header, derived from the purpose. */
  from: string;
  replyTo?: string;
  /**
   * Who receives it. Defaults to the operator when absent.
   *
   * Present because the applicant confirmation is the first template on this
   * site addressed to somebody other than the operator. Without it, notify()
   * would have sent every confirmation to the operator's inbox and the applicant
   * nothing at all, and the only symptom would have been silence on the side
   * nobody is watching.
   */
  to?: string;
  html?: string;
};

type Line = [string, string | null | undefined];

/**
 * Assemble a template from blocks.
 *
 * Every template goes through here, so no template can render its own markup,
 * forget the plaintext part, or pick a From header that disagrees with its
 * signature.
 */
function compose(
  id: string,
  purpose: SenderPurpose,
  subject: string,
  layout: LayoutInput,
  extra: { to?: string; replyTo?: string } = {},
): RenderedEmail {
  /*
   * Reply-to defaults from the sender identity, and that is not a nicety.
   *
   * The human templates went out with no reply-to at all after the layout
   * landed, because the value used to be written into each template by hand and
   * the rewrite dropped it. A candidate hitting reply on a confirmation would
   * have replied to the send-only notifications address.
   *
   * An operator template overrides it with the enquirer's address, which is what
   * makes replying from a phone the whole workflow. A human template that says
   * nothing gets the mailbox somebody actually reads.
   */
  const sender = emailIdentity.senders[purpose];
  const replyTo =
    extra.replyTo ?? ("replyTo" in sender ? (sender.replyTo as string) : undefined);

  return {
    id,
    purpose,
    from: fromHeader(purpose),
    subject,
    html: renderEmailHtml(layout),
    text: renderEmailText(layout),
    ...extra,
    replyTo,
  };
}

/** Label and value pairs with the empty ones dropped, as layout rows. */
function rows(lines: Line[]): [string, string][] {
  return lines
    .filter(([, v]) => v != null && String(v).trim() !== "")
    .map(([k, v]) => [k, String(v).trim()] as [string, string]);
}

export type LeadEmailInput = {
  form: "contact" | "waitlist";
  /**
   * WHICH BRAND THE ENQUIRY CAME FROM.
   *
   * The operator's inbox is shared by all three sites and the portal reads all
   * three brands' leads with no site filter, so an enquiry that does not say
   * whose it is arrives looking like this firm's. It has always been that way
   * for the sisters' own mail; this endpoint is where the answer became
   * available, so it is carried.
   *
   * Optional, and absent means this site: every existing caller is 254's own
   * form and adding a required field would have made the omission a type error
   * rather than a decision.
   */
  brand?: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  service?: string;
  message?: string;
  landingPath?: string;
  referrer?: string;
};

const BRAND_NAME: Record<string, string> = {
  "254": "254 Engineering",
  sealed: "Sealed Engineering",
  stamp: "StampMyPlans",
};

export function leadNotification(input: LeadEmailInput): RenderedEmail {
  const isWaitlist = input.form === "waitlist";
  const where = input.service ? ` (${input.service})` : "";
  const brand = BRAND_NAME[input.brand ?? "254"] ?? input.brand ?? BRAND_NAME["254"];
  const elsewhere = (input.brand ?? "254") !== "254";

  return compose(
    isWaitlist ? "lead.waitlist" : "lead.contact",
    "operator",
    `${elsewhere ? `${brand}, ` : ""}${isWaitlist ? "Waitlist" : "Contact"}: ${input.name}${where}`,
    {
      preheader: `${isWaitlist ? "Waitlist" : "Contact"} enquiry from ${input.name}${input.city ? " in " + input.city : ""}, on ${brand}.`,
      blocks: [
        {
          kind: "p",
          text: `${input.name} submitted the ${isWaitlist ? "waitlist" : "contact"} form on ${brand}.`,
        },
        {
          kind: "details",
          title: isWaitlist ? "Waitlist enquiry" : "Contact enquiry",
          rows: rows([
            ["Brand", brand],
            ["Name", input.name],
            ["Email", input.email],
            ["Phone", input.phone],
            ["City", input.city],
            ["Service of interest", input.service],
            ["Message", input.message],
          ]),
        },
        {
          kind: "details",
          title: "Where they came from",
          rows: rows([
            ["Page", input.landingPath],
            ["Referrer", input.referrer],
          ]),
        },
      ],
    },
    // Replying to this email replies to the person who submitted it, which is
    // the whole workflow for an operator reading it on a phone.
    { replyTo: input.email },
  );
}





/**
 * The operator's application notification, which is the onboarding package.
 *
 * WHY THIS EMAIL CARRIES EVERYTHING
 * ---------------------------------
 * There is no admin portal on this site and there should not be one yet. So this
 * email is the record: it has to contain every answer the applicant gave,
 * organized the way they gave it, with working links to their documents, so that
 * evaluating somebody and starting to onboard them needs nothing but the inbox.
 * An email that says "a new application was received, log in to view it" would
 * be a notification about a thing rather than the thing.
 *
 * Sections mirror the application steps, so reading the email and reading the
 * form are the same experience in the same order.
 */
export type ApplicationEmailInput = {
  /** Short role name. It has to fit a phone notification with a name and a city. */
  roleLabel: string;
  /** The full position title, for the body. */
  positionTitle: string;
  applicationId: string;
  name: string;
  email: string;
  city: string;
  /** Ordered sections of label and value pairs, already formatted. */
  sections: { heading: string; rows: Line[] }[];
  /** Signed, time limited links to whatever was uploaded. */
  documents: { label: string; filename: string; url: string | null }[];
};

export function applicationNotification(input: ApplicationEmailInput): RenderedEmail {
  const blocks: EmailBlock[] = [
    {
      kind: "p",
      text: `${input.name} applied for ${input.positionTitle}, from ${input.city}.`,
    },
  ];

  for (const section of input.sections) {
    const r = rows(section.rows);
    if (r.length > 0) blocks.push({ kind: "details", title: section.heading, rows: r });
  }

  if (input.documents.length > 0) {
    blocks.push({
      kind: "details",
      title: "Documents",
      rows: input.documents.map(
        (d) =>
          [
            d.label,
            d.url
              ? `${d.filename} ${d.url}`
              : `${d.filename}. Link unavailable. The file is in the eng-uploads bucket under ${input.applicationId}.`,
          ] as [string, string],
      ),
    });
    blocks.push({ kind: "note", text: "Document links expire in seven days." });
  } else {
    blocks.push({ kind: "details", title: "Documents", rows: [["Attached", "None"]] });
  }

  blocks.push({
    kind: "details",
    title: "Reference",
    rows: [["Application id", input.applicationId]],
  });

  return compose(
    "apply.notification",
    "operator",
    `New application: ${input.roleLabel} | ${input.name} | ${input.city}`,
    {
      preheader: `${input.name} applied for ${input.roleLabel}. Everything they submitted is in this message.`,
      blocks,
    },
    { replyTo: input.email },
  );
}

/**
 * The applicant's confirmation.
 *
 * Short, in the firm's voice, and it makes exactly one promise: that a person
 * will read it and reply either way. It does not thank them for their interest
 * in joining a team, because there is no team yet, and it does not imply a
 * timeline the firm has not committed to.
 */
export function applicantConfirmation(input: {
  roleLabel: string;
  name: string;
  /** The applicant. This is the one template not addressed to the operator. */
  email: string;
  applicationId: string;
  nextStep: string;
}): RenderedEmail {
  const firstName = input.name.trim().split(/\s+/)[0] || input.name;

  return compose(
    "apply.confirmation",
    // The one template a person outside the firm reads, so it is named and
    // signed rather than arriving from a brand with nobody behind it.
    "human",
    `We have your application, ${firstName}`,
    {
      preheader: `Your application for ${input.roleLabel} reached us and a person will read it.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${firstName},` },
        {
          kind: "p",
          text: `Your application for ${input.roleLabel} reached us and it is on the list to be read.`,
        },
        {
          kind: "p",
          text: "A person reads every one of these, not a filter. You will get a reply either way, including when the reply is that the firm is not in a position to bring you on yet. That is a real outcome here and it is said plainly rather than left as silence.",
        },
        { kind: "p", text: input.nextStep },
        {
          kind: "note",
          text: `Your reference is ${input.applicationId.slice(0, 8)}. Quote it if you need to get in touch about this application.`,
        },
      ],
    },
    { to: input.email },
  );
}

/**
 * Every template, rendered with representative data, for the audit.
 *
 * The sample values are deliberately obvious placeholders in the audit's own
 * namespace. They never reach a real send, and the credential shaped ones are
 * exactly the kind of string the placeholder audit is built to reject, which is
 * why they live here and not in any module the site imports at runtime.
 */

/**
 * The operator's notification that an onboarding has been submitted.
 *
 * WHAT IS DELIBERATELY NOT IN IT
 * ------------------------------
 * No invite token, no signed URL, and no document. An email is the least
 * controlled place a credential can end up: it sits in an inbox indefinitely, it
 * is forwarded, and it is indexed by whatever the operator's mail provider does.
 * Putting a working link to somebody's passport in one would undo the ten minute
 * signed URL ceiling in src/lib/onboarding-uploads.ts.
 *
 * So this says what happened and where to go. The operator follows a plain admin
 * URL, signs in, and mints a signed URL there when they actually need to look at
 * a document. That is one more click and it is the difference between a link
 * that lives for ten minutes and one that lives forever.
 */
export function onboardingSubmitted(input: {
  personName: string;
  personEmail: string;
  role: "engineer" | "field_tech";
  onboardingId: string;
  itemCount: number;
}): RenderedEmail {
  /* The role record's own name (2026-09-22), never a label typed here. */
  const roleLabel = roleLabelFor(input.role);
  /*
   * What still needs the firm, read off the role's checklist (P1, 2026-11-01).
   * This said identity and I-9 for everybody, and a field technician is a
   * contractor with no I-9 and three operator items, none of them that.
   */
  const firmItems = firmItemLabels(input.role);

  return compose(
    "onboarding.submitted",
    "operator",
    `Onboarding submitted: ${input.personName}`,
    {
      preheader: `${input.personName} finished their onboarding checklist and it is ready to review.`,
      blocks: [
        { kind: "p", text: `${input.personName} has submitted their onboarding.` },
        {
          kind: "details",
          title: "Who",
          rows: [
            ["Name", input.personName],
            ["Email", input.personEmail],
            ["Role", roleLabel],
          ],
        },
        {
          kind: "details",
          title: "What is waiting",
          rows: [
            ["Checklist items complete", String(input.itemCount)],
            ["Still needs you", `${firmItems.join("; ")}.`],
          ],
        },
        {
          kind: "note",
          text: "Documents are not attached and no link in this message opens one. Sign in to the portal and open them there, where each link lasts ten minutes.",
        },
      ],
      /*
       * The button goes to the portal, not to a document. See the note above on
       * why a signed URL never travels in an email.
       *
       * The path changed on 2026-09-06 when /admin was deleted. The portal's
       * onboarding screen selects a record with ?id= rather than a path
       * segment, and the proxy redirects the old prefix, so emails already sent
       * still land somewhere sensible rather than on a 404.
       */
      button: {
        label: "Open in the portal",
        url: `${business.url}/portal/onboarding?id=${input.onboardingId}`,
      },
    },
    { replyTo: input.personEmail },
  );
}

/**
 * The invite, sent to the person being onboarded.
 *
 * This one DOES carry a token, because the token is the entire point of it and
 * there is no other way to reach the flow. That is a considered trade rather
 * than an oversight: the link is single purpose, it expires in fourteen days, it
 * is regenerable, and generating a new one invalidates the old.
 *
 * Sent by the operator from the admin portal rather than automatically on
 * creation, so a link is never in flight before the operator meant it to be.
 */
export function onboardingInvite(input: {
  personName: string;
  personEmail: string;
  role: "engineer" | "field_tech";
  inviteUrl: string;
  expiresAt: string;
}): RenderedEmail {
  const roleLabel = roleLabelFor(input.role);

  return compose(
    "onboarding.invite",
    // A person outside the firm reads this one, so it is named and signed.
    "human",
    `Your onboarding for ${business.shortName}`,
    {
      preheader: `Your onboarding link for the ${roleLabel} role, and what to have ready.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.personName},` },
        {
          kind: "p",
          text: `Welcome to ${business.shortName}. Before your first assignment there are a few documents to collect for the ${roleLabel} role.`,
        },
        {
          kind: "p",
          text: `The link below works until ${input.expiresAt} and it is yours alone. Your progress saves as you go, so you can stop and come back to the same link.`,
        },
        { kind: "heading", text: "What you will need" },
        /*
         * P1, 2026-11-01: this said a photo ID and uploaded tax forms. No ID is
         * uploaded (identity is confirmed on a video call and recorded as a
         * fact), and the tax and pay paperwork is completed in Gusto (ruling of
         * 2026-10-02).
         */
        {
          kind: "p",
          text: "The documents each step names, such as an insurance card or a signed agreement. Each step says what it wants. No photo ID is uploaded: the firm confirms who you are on a short video call.",
        },
        {
          kind: "note",
          text: "Tax and pay paperwork is completed in Gusto, not here. You are never asked to type a social security, account, or routing number into this site, and no copy of an ID or an I-9 is kept on it.",
        },
        {
          kind: "p",
          text: `If something is wrong, reply to this message or write to ${footerEmail()} and a new link will be issued.`,
        },
      ],
      button: { label: "Open your onboarding", url: input.inviteUrl },
    },
    { to: input.personEmail },
  );
}

/**
 * ONE CHECKLIST ITEM DECIDED, TOLD TO THE PERSON. Robert's ruling P1,
 * 2026-11-01: "an administrator screen to accept or reject each onboarding
 * item, with a required reason on reject, an audit row, and the person told by
 * email."
 *
 * NO LINK TO THE FLOW. The invite token is stored only as a hash, so this
 * message cannot carry it, and a fresh one would silently kill the link the
 * person already holds. It points them back to the invite they were sent and
 * says how to get a new one, which is the same sentence the invite ends on.
 * A rejection carries the reason as the operator typed it, because the reason
 * is the whole message; an acceptance carries nothing else.
 */
export function onboardingItemDecision(input: {
  personName: string;
  personEmail: string;
  itemLabel: string;
  decision: "accepted" | "rejected";
  reason?: string | null;
  /**
   * THE PERSON'S OWN ONBOARDING LINK, ISSUED FRESH FOR A REJECTION. Robert's
   * Q47, 17:41 Central 2026-11-15 (6903338587). Issuing it voids the link the
   * person already held, which he ruled for. Null when it could not be issued,
   * and then the email says how to get one, as it did before.
   */
  inviteUrl?: string | null;
}): RenderedEmail {
  const rejected = input.decision === "rejected";
  return compose(
    "onboarding.item_decision",
    "human",
    rejected ? `One onboarding item needs redoing: ${input.itemLabel}` : `Onboarding item accepted: ${input.itemLabel}`,
    {
      preheader: rejected
        ? `${input.itemLabel} needs redoing, and why.`
        : `${input.itemLabel} is accepted. Nothing more is needed for it.`,
      signed: true,
      blocks: rejected
        ? [
            { kind: "p", text: `${input.personName},` },
            { kind: "p", text: `${input.itemLabel} on your onboarding checklist needs redoing. The reason given:` },
            { kind: "note", text: (input.reason ?? "").trim() || "No reason was recorded." },
            ...(input.inviteUrl
              ? [
                  {
                    kind: "p" as const,
                    text: "Open your onboarding with the button below. This item has reopened there, and the rest of your checklist is as you left it. The link in your earlier invitation no longer works; this one replaces it.",
                  },
                ]
              : [
                  {
                    kind: "p" as const,
                    text: "Open the onboarding link from your invitation email. This item has reopened there, and the rest of your checklist is as you left it.",
                  },
                  {
                    kind: "p" as const,
                    text: `If that link has expired or you cannot find it, reply to this message or write to ${footerEmail()} and a new link will be issued.`,
                  },
                ]),
          ]
        : [
            { kind: "p", text: `${input.personName},` },
            { kind: "p", text: `${input.itemLabel} on your onboarding checklist is accepted. Nothing more is needed for it.` },
            { kind: "p", text: `Questions about anything else on the checklist can go to ${footerEmail()}.` },
          ],
      ...(rejected && input.inviteUrl ? { button: { label: "Open your onboarding", url: input.inviteUrl } } : {}),
    },
    { to: input.personEmail },
  );
}

/**
 * The portal invitation.
 *
 * NO PASSWORD IN THIS EMAIL, AND THAT IS THE POINT
 * ------------------------------------------------
 * The admin does not choose a password and the platform does not generate one to
 * send. A temporary password in an email is a working credential sitting in two
 * mailboxes for as long as either of them exists, and it is still valid after
 * the person has changed it if they never actually did.
 *
 * What goes out is a one time link. The person chooses their own password behind
 * it, the link dies on use, and it expires on its own if they never open it.
 */
export function portalInvite(input: {
  personName: string;
  personEmail: string;
  /**
   * The role KEY, and the label is looked up rather than branched on.
   *
   * This was the union of the three roles that shipped in Phase 0, and the
   * label below was a ternary that FELL THROUGH to "Field Technician". So an
   * invitation to a dispatcher, a salesperson, a customer service account or a
   * read only account told them, in writing, that they were a field technician.
   *
   * The route that sends this validates the role against the database and then
   * wrote `role as Role` to get past the type. The cast is the whole mechanism:
   * TypeScript had this right until somebody switched it off, three lines below
   * a comment explaining that this same route used to refuse those roles.
   *
   * Found 2026-09-07 in a sweep for this shape. It is the only one of the six
   * that reached a person outside the firm.
   */
  role: RoleKey;
  /** The role's own name, when the caller has the row. roleLabel prefers it. */
  roleName?: string | null;
  /** Absent when the address already had credentials on this project. */
  setPasswordUrl: string | null;
  expiresAt: string | null;
  invitedBy: string;
  signInUrl: string;
}): RenderedEmail {
  /*
   * Looked up rather than branched on. See the note on the role field above:
   * this was a ternary that fell through to "Field Technician" for four of the
   * seven roles the platform ships, in an email sent to a new hire.
   */
  const roleLabel = roleLabelFor(input.role, input.roleName);

  return compose(
    "portal.invite",
    "human",
    `Your ${business.shortName} portal account`,
    {
      preheader: `Set your password and sign in as ${roleLabel}.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.personName},` },
        {
          kind: "p",
          text: `An account has been created for you on the ${business.shortName} portal with the ${roleLabel} role. ${input.invitedBy} set it up.`,
        },
        {
          kind: "p",
          text: input.setPasswordUrl
            ? `Your sign in address is ${input.personEmail}. Use the button below to choose a password, and you are in.`
            : `Your sign in address is ${input.personEmail}, and you already have a password for it. Use the button below and sign in with the password you already use.`,
        },
        {
          kind: "note",
          text: input.setPasswordUrl
            ? `The link works once and expires ${input.expiresAt}. Nobody at the firm knows or can see your password, including whoever created the account.`
            : "Your existing password was not changed and nobody at the firm can see it. If you have forgotten it, ask an administrator to send a reset link.",
        },
        {
          kind: "p",
          text: `If you were not expecting this, write to ${footerEmail()} and it will be canceled.`,
        },
      ],
      button: input.setPasswordUrl
        ? { label: "Choose your password", url: input.setPasswordUrl }
        : { label: "Sign in to the portal", url: input.signInUrl },
    },
    { to: input.personEmail },
  );
}

/**
 * The payment link for a job the customer did not place themselves.
 *
 * Phase 10 Section 1 item 4. Somebody telephoned, the firm wrote the job down,
 * and this is how they pay for it.
 *
 * UNEXERCISED UNTIL LAUNCH, and deliberately so: the compliance gate refuses
 * every payment while registration is pending, so this template is composed,
 * audited for voice and layout like every other, and has never been sent.
 *
 * The tone assumes a conversation already happened. Somebody agreed to this on
 * a call, so the email confirms rather than sells, and the price is stated as
 * the figure they were told rather than introduced as news.
 */
export function jobPaymentLink(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  deliverableName: string;
  amount: string;
  payUrl: string;
  /** Who took the call, so the customer knows who to reply to. */
  takenBy: string;
}): RenderedEmail {
  return compose(
    "job.payment_link",
    "human",
    `Your ${input.deliverableName} for ${input.propertyAddress}`,
    {
      preheader: `Reference ${input.reference}. Nothing is charged until you complete the payment page.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `This is the ${input.deliverableName} for ${input.propertyAddress} that you arranged with ${input.takenBy}. The reference is ${input.reference}.`,
        },
        { kind: "p", text: `The agreed price is ${input.amount}.` },
        {
          kind: "note",
          text: "Card details are entered on the payment provider's page and never reach this firm. Nothing is charged until you complete it.",
        },
        {
          kind: "p",
          text: `If anything here is wrong, reply to this email before paying and it will be corrected.`,
        },
      ],
      button: { label: "Pay for this job", url: input.payUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * THE PAYMENT LINK FOR AN ONLINE ORDER THAT WAITED FOR TRAVEL. Robert's add-on
 * of 2026-11-16 and his answer 12 (6931421644): one payment link for the letter
 * plus travel, and nothing the customer typed is asked again. Laid out as the
 * job payment link is, without its "arranged with" line, which is untrue of an
 * order the customer placed themselves. Sentences sent for his approval with
 * the board.
 */
export function orderTravelPaymentLink(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  deliverableName: string;
  county: string;
  /** The order before travel: the letter and any coastal line. */
  letterAmount: string;
  travelAmount: string;
  totalAmount: string;
  payUrl: string;
}): RenderedEmail {
  return compose(
    "order.travel_payment_link",
    "human",
    `Your payment link, with travel to ${input.county} County`,
    {
      preheader: `Reference ${input.reference}. Travel to ${input.county} County is included. Nothing is charged until you complete the payment page.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `The office has set travel to ${input.county} County for your ${input.deliverableName} at ${input.propertyAddress}. The reference is ${input.reference}.`,
        },
        {
          kind: "details",
          title: "What the payment covers",
          rows: [
            [input.deliverableName, input.letterAmount],
            [`Travel to ${input.county} County`, input.travelAmount],
            ["Total", input.totalAmount],
          ],
        },
        {
          kind: "p",
          text: "Everything you sent with your order is already on file, so there is nothing to fill in again. Travel is refunded in full if the job is declined before the visit, and kept once the technician has made the trip.",
        },
        {
          kind: "note",
          text: "Card details are entered on the payment provider's page and never reach this firm. Nothing is charged until you complete it.",
        },
        { kind: "p", text: "If anything here is wrong, reply to this email before paying and it will be corrected." },
      ],
      button: { label: "Pay for this order", url: input.payUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * THE TRIP FEE LINK, for a visit the technician could not get into. Robert's
 * answers 7 to 10 of 2026-11-14 (E5). The disclosure sentence is his approved
 * wording; the rest is the draft he approved as his answer 16 of 2026-11-14.
 * Laid out as the job payment link is, because it
 * is the same kind of message about the same job.
 */
export function tripFeeLink(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  amount: string;
  payUrl: string;
}): RenderedEmail {
  return compose(
    "job.trip_fee_link",
    "human",
    `Trip fee for ${input.propertyAddress}`,
    {
      preheader: `Reference ${input.reference}. Nothing is charged until you complete the payment page.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `Our technician could not get in at ${input.propertyAddress} at the agreed time. As stated when you ordered, a trip fee of ${input.amount} is charged before the visit is booked again. The reference is ${input.reference}.`,
        },
        {
          kind: "note",
          text: "Card details are entered on the payment provider's page and never reach this firm. Nothing is charged until you complete it.",
        },
        {
          kind: "p",
          text: "Once it is paid, we will contact you to book the visit again. If anything here is wrong, reply to this email before paying and it will be corrected.",
        },
      ],
      button: { label: "Pay the trip fee", url: input.payUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * The firm's written quote, with the link that accepts it. Robert's addendum
 * of 2026-10-25, item 3: the office prices a quote request and sends it, and
 * the customer accepts by a tokened link and pays.
 *
 * It states the price, the scope in the office's words, and the date it
 * lapses, and nothing about when the work will be done: turnaround stays
 * qualitative while the gate governs what the firm may say about sealed work.
 */
export function quoteSent(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  deliverableName: string;
  amount: string;
  scope: string;
  expiresOn: string;
  quoteUrl: string;
}): RenderedEmail {
  return compose(
    "quote.sent",
    "human",
    `Your quote for the ${input.deliverableName}, ${input.reference}`,
    {
      preheader: `The quoted price is ${input.amount}. It holds until ${input.expiresOn}.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `Here is the firm's quote for the ${input.deliverableName} you asked about. The reference is ${input.reference}.`,
        },
        { kind: "p", text: `The quoted price is ${input.amount}. It covers this scope:` },
        { kind: "p", text: input.scope },
        {
          kind: "p",
          text: `The quote holds until ${input.expiresOn}. To accept it, open the quote and pay from there; the work is not taken on until you do.`,
        },
        {
          kind: "note",
          text: "Card details are entered on the payment provider's page and never reach this firm. Nothing is charged until you complete it.",
        },
        { kind: "p", text: "If the scope is not what you meant, reply to this email before accepting and it will be corrected." },
      ],
      button: { label: "Open the quote", url: input.quoteUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * Asking a customer for the things the job is still missing.
 *
 * Phase 10 Section 1.5 Section C item 4. Chasing by hand is the thing that
 * exercise exists to prevent, and a chase that lists everything the firm will
 * ever want is a chase nobody answers. This names exactly what is outstanding
 * at the stage that is blocked, in the customer's own words from the
 * definition, and says what it is holding up.
 */
export function outstandingInformation(input: {
  customerName: string;
  customerEmail: string;
  /**
   * THE ORDER REFERENCE ONLY, NEVER THE FILE NUMBER. Robert's Q48, 17:41
   * Central 2026-11-15 (6903338587): the email named the internal file number
   * while its link carried the order reference, two references for one job.
   * Null for a job with no order yet (taken by telephone, not yet paid), which
   * is then named by its address alone.
   */
  orderReference: string | null;
  propertyAddress: string;
  /**
   * What is outstanding, each with when it is needed.
   *
   * The labels come from data/intake-fields.ts so the email and the screen say
   * the same words, and the "when" is what turns a list into something a person
   * can prioritise: a gate code before a visit is more urgent than an addressee
   * before sealing, and a chase that flattens the two gets answered late.
   */
  items: { label: string; when: string }[];
  /** What it is holding up, in a customer's terms. */
  holdingUp: string;
  /**
   * The customer's tokened status page, where documents can be uploaded, or
   * null when the job has no order to open one for (a job taken by telephone
   * and not yet paid). Addendum item 4: this was the bare order page with no
   * token, which opens nothing, so the button led to a page saying the link
   * does not open an order. Null sends no button and asks for a reply instead,
   * rather than a link that cannot work.
   */
  supplyUrl: string | null;
}): RenderedEmail {
  return compose(
    "job.outstanding_information",
    "human",
    `A few things needed for ${input.propertyAddress}`,
    {
      preheader: `${input.items.length} item${input.items.length === 1 ? "" : "s"} outstanding on ${input.orderReference ? `order ${input.orderReference}` : input.propertyAddress}.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: input.orderReference
            ? `The firm has order ${input.orderReference} for ${input.propertyAddress} open and needs a few things before ${input.holdingUp}.`
            : `The firm has your job for ${input.propertyAddress} open and needs a few things before ${input.holdingUp}.`,
        },
        { kind: "details", title: "What is outstanding", rows: input.items.map((i) => [i.label, i.when]) },
        {
          kind: "note",
          text: "Nothing here is a delay on your side alone. The work carries on where it can, and this is what it needs from you to finish.",
        },
        ...(input.supplyUrl
          ? []
          : [{ kind: "p" as const, text: "Reply to this email with them, and attach any document the list asks for." }]),
      ],
      ...(input.supplyUrl ? { button: { label: "Send these to the firm", url: input.supplyUrl } } : {}),
    },
    { to: input.customerEmail },
  );
}

/* ===================================================================== */
/* THE THREE A PAYING CUSTOMER GETS, AND UNTIL NOW DID NOT.              */
/*                                                                       */
/* The order status page at /order/<reference>?token= has existed since   */
/* Phase 7 and says of itself that the link "is signed, emailed to them,  */
/* and that is the whole authentication story". Nothing emailed it.       */
/* releaseForFulfilment minted the token, wrote customer_link.issued into */
/* the order's timeline, and dropped it on the floor. A customer paid and */
/* then heard nothing until they rang to ask, which is the support cost   */
/* that page was built to prevent.                                        */
/*                                                                       */
/* All three carry that link and no other, because it is the only route   */
/* a one off customer can open: they have no account and, by the order    */
/* table's own comment, they never get one.                               */
/* ===================================================================== */

/**
 * Payment received, work released.
 *
 * WHY THE REFUND SENTENCE IS PASSED IN RATHER THAN WRITTEN HERE
 * -------------------------------------------------------------
 * The approved design writes it as a constant: "everything except the disclosed
 * $175 inspection fee is refunded". That is wrong three ways. A decline where
 * nobody attended the property is a FULL refund; the retained figure is the fee
 * disclosed for that service, which seven of the eleven services do not have at
 * all; and $175 is four of eleven rather than a rule.
 *
 * eng_service_orders.refund_disclosure holds what this customer was actually
 * told before they paid, which is the only sentence this firm can stand behind
 * afterwards. It is passed through verbatim, and when it is absent the email
 * says nothing about refunds rather than inventing the common case.
 */
export function orderConfirmed(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  serviceName: string;
  propertyAddress: string;
  placedAt: string;
  /** Priced lines as the customer agreed them. A null amount is not on record. */
  lines: { label: string; amount: string | null }[];
  total: string | null;
  /** Verbatim from the order. Null when none was captured. */
  refundDisclosure: string | null;
  /** What they receive at the end, from the catalog they bought from. */
  receives: string[];
  /** What the firm does not provide, from the same entry. Limits only. */
  notes: string[];
  statusUrl: string;
}): RenderedEmail {
  const blocks: EmailBlock[] = [
    { kind: "p", text: `${input.customerName},` },
    {
      kind: "p",
      text: `Your payment has gone through and the firm is arranging the work. Nothing else is needed from you now.`,
    },
    {
      kind: "details",
      rows: [
        ["Property", input.propertyAddress],
        ["Service", input.serviceName],
        ["Placed", input.placedAt],
      ],
    },
    /*
     * `lines` arrives in customerView's shape, which names the figure `amount`,
     * and is mapped here rather than the caller reshaping it. The order page and
     * this email then read the same rows from the same place, which is the only
     * way the two can be relied on to agree.
     */
    {
      kind: "money",
      rows: input.lines.map((l) => ({ label: l.label, value: l.amount })),
      total: { label: "Total", value: input.total },
    },
  ];

  /*
   * A list rather than a sentence. The catalog's entries are full sentences of
   * their own, and joining two with a comma produced copy that read as a typo.
   */
  /*
   * A LINE STILL WAITING ON ITS PROTOCOL SAYS NOTHING HERE. Operator ruling of
   * the overnight of 2026-10-08: the pending sentence promises the scope will
   * be "published here", and in an email "here" is the email. The order page
   * keeps the heading and the sentence; the email omits both.
   */
  const receives = input.receives.filter((r) => r !== SCOPE_PENDING);
  if (receives.length > 0) {
    blocks.push({ kind: "list", title: "What you receive", items: receives });
  }

  /*
   * Its own line, never an item of the list above. Operator ruling of
   * 2026-10-08: a limit of what the firm provides is not part of what the
   * customer receives, and the windstorm lines' statement that the Department
   * issues the certificate moved here word for word.
   */
  if (input.notes.length > 0) {
    blocks.push({ kind: "list", title: "Notes", items: input.notes });
  }

  if (input.refundDisclosure) {
    blocks.push({ kind: "note", text: input.refundDisclosure });
  }

  blocks.push({
    kind: "p",
    text: "The link below shows where the work has got to. It is yours alone, so treat it like a receipt rather than something to forward.",
  });

  return compose(
    "order.confirmed",
    "human",
    `Order confirmed: ${input.reference}`,
    {
      preheader: `${input.serviceName} for ${input.propertyAddress}. The firm is arranging the work.`,
      status: { reference: `Order ${input.reference}`, state: "Confirmed" },
      signed: true,
      blocks,
      button: { label: "Track this order", url: input.statusUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * ONE REMINDER FOR AN ORDER STARTED AND NOT PAID. Robert's add-on of
 * 2026-11-15, item 16: an order started with an email and not paid within 24
 * hours gets one reminder, and nothing more. It is about the customer's own
 * order, so it is order correspondence and carries no unsubscribe; the order
 * row's unpaid_reminder_sent_at (0137) is what makes it once.
 */
export function orderUnpaidReminder(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  serviceName: string;
  /** The order's total, formatted by the caller from the order row. */
  totalLine: string;
  /** The order's own status page, where the customer finishes paying. */
  statusUrl: string;
}): RenderedEmail {
  const phone = displayPhone();
  return compose(
    "order.unpaid_reminder",
    "human",
    `Your order is not paid yet: ${input.reference}`,
    {
      preheader: `${input.serviceName} for ${input.propertyAddress}, ${input.totalLine}.`,
      signed: true,
      status: { reference: `Order ${input.reference}`, state: "Not paid yet" },
      button: { label: "Finish your order", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `You started an order for a ${inSentenceCase(input.serviceName)} at ${input.propertyAddress}, and it has not been paid, so the work has not been booked.`,
        },
        { kind: "p", text: `The total is ${input.totalLine}. Nothing has been charged.` },
        {
          kind: "p",
          text: phone
            ? `If something stopped you, reply to this email or call ${phone}, 8 AM to 8 PM Central, every day. This is the only reminder the firm will send about it.`
            : "If something stopped you, reply to this email. This is the only reminder the firm will send about it.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/**
 * The engineer sealed it.
 *
 * THERE IS NO LETTER ROUTE, AND AS OF 2026-10-03 NO DOWNLOAD EITHER.
 *
 * The approved design points this at /files/<ref>/letter. No such screen exists
 * and none will: a sealed document is uploaded, never generated, and a platform
 * that renders one is a platform where the seal has left the engineer's
 * control. Operator ruling, and it is standing law rather than a preference.
 *
 * THE SENTENCE THAT USED TO END THIS HEADER WAS FALSE, AND IT IS QUOTED HERE
 * RATHER THAN DELETED BECAUSE IT IS THE WHOLE REASON THIS HEADER IS LONG. It
 * read:
 *
 *     "So this says the document is ready and where to get it, and the status
 *      page hands over the artefact the engineer actually uploaded."
 *
 * The status page has never hung an artefact. There is no document section on
 * it, nothing in this repository files a document row, nothing anywhere writes
 * sealed_at, and no customer facing route can read one. So this email carried a
 * button labelled "Download the document" pointing at a page with no document
 * on it, and the comment explaining the button asserted a property of a screen
 * nobody had read.
 *
 * Section 2c of CLAUDE.md is about a DESIGN being unverified until somebody
 * reads it against the code. This was the code saying it about itself, in good
 * faith, by a session that had just correctly refused to build a letter
 * generator. A claim written to round off an argument is not an observation.
 *
 * SO UNTIL THE DELIVERY PATH EXISTS: the engineer has sealed it, and the firm
 * emails it to the address on the order. No button, no link, and no timeframe,
 * because the firm has not measured one and a sentence inventing it would be a
 * promise about work nobody has watched happen. The download comes back when
 * there is a link that answers.
 *
 * WHY IT ASKS FOR A REPLY. The reply-to is the firm's support mailbox, pinned
 * in email-audit as an independent literal, so a customer whose document should
 * go somewhere else has somewhere to say so. That is the whole of the
 * correction path while delivery is by hand.
 */
export function orderSealed(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  sealedAt: string;
  /**
   * THE DOWNLOAD CAME BACK ON 2026-10-07, with sealing piece two. The button
   * was removed on 2026-10-03 because there was no link that answered; the
   * order page now lists the sealed letter, served by /api/order-document,
   * which re-hashes it on every read. The link is to the order page rather
   * than to the PDF, so the email carries the same signed link every other
   * order email does and never a document id.
   */
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "order.sealed",
    "human",
    `Sealed: ${input.reference}`,
    {
      preheader: `The engineer has sealed the letter for ${input.propertyAddress}.`,
      status: { reference: `Order ${input.reference}`, state: "Sealed" },
      signed: true,
      button: { label: "Download the sealed letter", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `The engineer has sealed the letter for ${input.propertyAddress}. It is on your order page, ready to download.`,
        },
        {
          kind: "details",
          rows: [
            ["Property", input.propertyAddress],
            ["Sealed", input.sealedAt],
          ],
        },
        {
          kind: "p",
          text: "If it should go to a different address, reply to this message and say where.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/**
 * THE LETTER WAS REPLACED. Robert's addendum of 2026-10-25, item 2: "The
 * customer gets an email that the letter was replaced, with the new one on the
 * status page."
 *
 * The engineer voided the earlier seal with a reason and sealed a new letter,
 * which records the act it replaces (0097). The earlier letter is no longer
 * served anywhere, because a void seal is refused on every read, so the email
 * says so plainly: the copy they hold should not be relied on, and the new one
 * is on the order page. It does not repeat the engineer's reason, which is a
 * regulatory record written for the file rather than a sentence composed for a
 * customer; a customer who wants it can reply.
 */
export function orderLetterReplaced(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  sealedAt: string;
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "order.letter_replaced",
    "human",
    `Replaced: ${input.reference}`,
    {
      preheader: `The engineer has sealed a replacement letter for ${input.propertyAddress}.`,
      status: { reference: `Order ${input.reference}`, state: "Letter replaced" },
      signed: true,
      button: { label: "Download the replacement letter", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `The engineer has withdrawn the earlier sealed letter for ${input.propertyAddress} and sealed a replacement. The replacement is on your order page, ready to download.`,
        },
        {
          kind: "p",
          text: "Please use the replacement from now on. The earlier letter's seal is void, so it should not be relied on or passed to anybody else.",
        },
        {
          kind: "details",
          rows: [
            ["Property", input.propertyAddress],
            ["Replacement sealed", input.sealedAt],
          ],
        },
        {
          kind: "p",
          text: "If you sent the earlier letter to anybody, or have a question about the change, reply to this message.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/**
 * A COPY OF THE SEALED LETTER, TO SOMEBODY THE CUSTOMER NAMED. The Killeen call,
 * item 7, in Robert's approved words (his answer 3 of 2026-11-14, 6878458673
 * draft 3). The link opens the sealed letter alone (eng_letter_links, 0133),
 * never the customer's order page: no amount, no refund, no timeline, no
 * upload. Signed, because it is the firm writing to a third party on the
 * customer's behalf.
 */
export function orderLetterCopy(input: {
  customerName: string;
  recipientEmail: string;
  propertyAddress: string;
  letterUrl: string;
}): RenderedEmail {
  return compose(
    "order.letter_copy",
    "human",
    `Sealed letter for ${input.propertyAddress}`,
    {
      preheader: `A copy of the sealed letter for ${input.propertyAddress}.`,
      signed: true,
      button: { label: "Download the sealed letter", url: input.letterUrl },
      blocks: [
        {
          kind: "p",
          text: `${input.customerName} asked us to send you a copy of the sealed letter for ${input.propertyAddress}. It is ready to download.`,
        },
        {
          kind: "p",
          text: `You received this because ${input.customerName} named you as a recipient. Reply to this message if it reached you in error.`,
        },
      ],
    },
    { to: input.recipientEmail },
  );
}

/**
 * THE GOOGLE REVIEW REQUEST. Operator ruling, 2026-10-10 (run item 25).
 *
 * Sent to every customer alike, a set number of days after delivery: it does
 * not ask first whether they were happy and offers nothing for a review. It is
 * marketing shaped, on MARKETING_TEMPLATES, so it carries an unsubscribe, and
 * the send path refuses an address on the suppression list.
 */
export function reviewRequest(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  /** The firm's own /review, which redirects to the configured Business Profile URL. */
  reviewUrl: string;
  unsubscribeUrl: string;
}): RenderedEmail {
  return compose(
    "marketing.review_request",
    "human",
    `A review of ${business.shortName}`,
    {
      preheader: `Order ${input.reference}, for ${input.propertyAddress}.`,
      signed: true,
      button: { label: "Write a review on Google", url: input.reviewUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `Order ${input.reference}, for ${input.propertyAddress}, is complete. If you are willing, a review on Google tells the next property owner what working with the firm was like.`,
        },
        {
          kind: "p",
          text: "Whatever you thought of it is welcome, and this is the only time the firm will ask about this order.",
        },
        {
          kind: "p",
          text: "The link at the bottom stops emails like this one. It does not affect your order or your documents.",
        },
      ],
      unsubscribeUrl: input.unsubscribeUrl,
    },
    { to: input.customerEmail },
  );
}

/**
 * "EMAIL ME THE PRICE", THREE EMAILS. Robert's add-on of 2026-11-15, item 14,
 * and his answer 1 of 13:11 Central: the price and the order link at once, a
 * reminder two days later, and a final note on day five. Each stops the moment
 * that person orders, and none goes to an address on the marketing
 * suppression list: src/lib/price-emails.ts consults it before every send,
 * failing closed.
 *
 * Marketing, on MARKETING_TEMPLATES, so every one carries the one click
 * unsubscribe, and the layout's footer carries the office address. Plain words
 * from the office. The words are Robert's to approve before merge.
 *
 * The price is passed in already formatted by the caller from the price book,
 * never typed here.
 */
export function priceEmail(input: {
  step: 1 | 2 | 3;
  to: string;
  letterName: string;
  /** "$709", or "$784", formatted by the caller from the price book. */
  priceLine: string;
  /** Present when the person was not sure about the county: the other figure, said once. */
  coastalNote: string | null;
  orderUrl: string;
  /** The date they asked, as the office would write it, for the last note. */
  askedOn: string;
  unsubscribeUrl: string;
}): RenderedEmail {
  const phone = displayPhone();
  const call = phone ? ` or call ${phone}, 8 AM to 8 PM Central, every day` : "";
  const letter = inSentenceCase(input.letterName);
  const subjects = {
    1: `Your price for a ${letter}`,
    2: `Still need the ${letter}?`,
    3: `Last note about your ${letter}`,
  } as const;
  const opening = {
    1: `You asked for the price of a ${letter}. It is ${input.priceLine}.`,
    2: `Two days ago you asked for the price of a ${letter}: ${input.priceLine}. If you still need it, the order link is below, and ordering takes a few minutes.`,
    3: `This is the last email about the ${letter} you priced on ${input.askedOn}: ${input.priceLine}. The order link stays open whenever you need it, and nothing more will be sent about it.`,
  } as const;
  const blocks: { kind: "p"; text: string }[] = [{ kind: "p", text: "Hello," }, { kind: "p", text: opening[input.step] }];
  if (input.step === 1 && input.coastalNote) blocks.push({ kind: "p", text: input.coastalNote });
  if (input.step === 1) {
    blocks.push({
      kind: "p",
      text: "You see the full terms before you pay, including what happens if the engineer declines.",
    });
  }
  blocks.push({
    kind: "p",
    text: `If something about the letter or the property is unclear, reply to this email${call}, and the office will tell you which letter you need.`,
  });
  blocks.push({
    kind: "p",
    /* Counted from the step: after the first two follow, after the second one does (found reading the three as a customer would, 2026-11-16). */
    text:
      input.step === 3
        ? "The link at the bottom stops emails like this one."
        : input.step === 2
          ? "One more email follows in a few days unless you order first. The link at the bottom stops it."
          : "Two more emails follow over the next few days unless you order first. The link at the bottom stops them.",
  });
  return compose(
    "marketing.price_email",
    "human",
    subjects[input.step],
    {
      preheader: opening[input.step],
      signed: true,
      button: { label: "Order online", url: input.orderUrl },
      blocks,
      unsubscribeUrl: input.unsubscribeUrl,
    },
    { to: input.to },
  );
}

/** A catalogue name inside a sentence: the first letter lower case, the rest as written ("WPI-8E" stays). */
function inSentenceCase(name: string): string {
  return /^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name;
}

/**
 * A CALLBACK REQUEST, TO THE OFFICE, THE MOMENT IT ARRIVES. Robert's add-on of
 * 2026-11-15, item 15. A request after 8 PM Central is due at 8 AM, and the
 * alert says when it is due rather than pretending it is now.
 */
export function callbackRequested(input: {
  name: string;
  phone: string;
  letterName: string | null;
  priceLine: string | null;
  dueLine: string;
  fromAd: boolean;
  callListUrl: string;
}): RenderedEmail {
  return compose(
    "lead.callback",
    "operator",
    `Call back: ${input.name}${input.letterName ? ` (${input.letterName})` : ""}`,
    {
      preheader: `${input.name} asked for a call. ${input.dueLine}`,
      blocks: [
        { kind: "p", text: `${input.name} asked the office to call them back. ${input.dueLine}` },
        {
          kind: "details",
          title: "THE REQUEST",
          rows: rows([
            ["Name", input.name],
            ["Phone", input.phone],
            ["Letter", input.letterName],
            ["Price shown", input.priceLine],
            ["From an ad", input.fromAd ? "Yes" : "No"],
          ]),
        },
      ],
      button: { label: "Open the call list", url: input.callListUrl },
    },
  );
}

/**
 * THE SALES SEQUENCE EMAIL. Robert's sales CRM ruling of 2026-11-02, item R7,
 * with the per vertical templates he approved as drafted (issue #1 comment
 * 6587551356). The words come from src/content/crm-emails.ts, filled and
 * chosen open or prelaunch by src/lib/crm-email-rules.ts; this assembles them
 * in the firm's layout like every other template.
 *
 * Marketing, on MARKETING_TEMPLATES: it carries the one click unsubscribe, and
 * nothing sends it to an address on the suppression list. Human purpose, so
 * From is the firm and Reply-To is the support mailbox until the reply
 * subdomain exists (Robert's answer 1), unless the caller passes the company's
 * reply tag address. The rep's own sign off line is the last paragraph of the
 * body, as the approved draft has it, above the firm's signature block.
 */
export function crmSequenceEmail(input: {
  to: string;
  subject: string;
  paragraphs: string[];
  signOff: string;
  unsubscribeUrl: string;
  replyTo?: string;
}): RenderedEmail {
  return compose(
    "marketing.crm_sequence",
    "human",
    input.subject,
    {
      preheader: input.paragraphs[0]?.slice(0, 110) ?? input.subject,
      /* Signed by the rep, one line above the firm footer, not the signer's block: email identity ruling, 2026-11-02 (REP_SIGNED_TEMPLATES). */
      signed: false,
      repSignature: input.signOff,
      blocks: [
        ...input.paragraphs.map((text) => ({ kind: "p" as const, text })),
        { kind: "p", text: "The link at the bottom stops emails like this one." },
      ],
      unsubscribeUrl: input.unsubscribeUrl,
    },
    { to: input.to, ...(input.replyTo ? { replyTo: input.replyTo } : {}) },
  );
}

/** Every vertical in both variants, for the audit, filled the way the send path fills them. */
function crmSequenceSamples(): RenderedEmail[] {
  const out: RenderedEmail[] = [];
  for (const vertical of CRM_VERTICALS) {
    for (const sellable of [false, true]) {
      const r = renderSequenceEmail(
        /* The firm's published number when it is set; a word otherwise, so the audit never carries a typed number. */
        { vertical, rep: "Sample", contact: "Sample Person", company: "Sample Company", city: null, siteUrl: business.url, phone: displayPhone() ?? "the firm's number" },
        sellable,
      );
      if (!r.ok) throw new Error(`The ${vertical} sequence email does not render: ${r.error}`);
      out.push(
        crmSequenceEmail({
          to: "sample@example.com",
          subject: r.subject,
          paragraphs: r.paragraphs,
          signOff: r.signOff,
          unsubscribeUrl: "https://254engineering.com/unsubscribe?e=sample%40example.com&t=sample",
        }),
      );
    }
  }
  return out;
}

/**
 * THE ACCOUNT EXISTS. Verify the address, then it can do anything.
 *
 * Phase 13, Section 0, debt three. The thirteenth template of the approved
 * email design, classified during the port as describing a real event and then
 * found to have no event to hang off: `issueCustomerToken` had zero callers, so
 * there was no moment at which this could be sent. BACKLOG recorded it as
 * waiting on self service accounts rather than building it anyway, because
 * inventing an account creation flow to justify a template is the wrong way
 * round. Phase 13 is that work.
 *
 * IT IS TRANSACTIONAL AND CARRIES NO UNSUBSCRIBE. Somebody who just asked for
 * an account is owed the link that finishes making it, whatever their marketing
 * preference says, and a footer offering to switch that off would be offering
 * something this firm must not honour. `MARKETING_TEMPLATES` is the short list
 * and this is not on it, so email-audit fails if an unsubscribe ever appears.
 *
 * THE BUTTON IS THE WHOLE MESSAGE, WHICH IS WHY THE COPY IS SHORT. Everything
 * this email could say about what the account does is better said by the
 * account. What it has to do is get one person to click one link before it
 * expires, and every additional sentence is a reason to read it later.
 *
 * WHY IT NAMES THE EXPIRY IN WORDS. A signed link with an unstated lifetime is
 * a link somebody opens on Monday having read it on Friday, and the failure is
 * silent: it looks like the platform is broken rather than like the link is
 * old. The order status link learned this the hard way, and the reasoning is in
 * CLAUDE.md section 6 under the trap about a 200 that says the link does not
 * open an order.
 *
 * WHY THERE IS NO PASSWORD IN IT, EVER. Two of the three doors set a password
 * and one does not, and neither variant sends one: the operator never sets or
 * sees a customer's password, and an emailed password is a credential sitting
 * in a mailbox forever. The link sets it.
 */
export function accountWelcome(input: {
  customerName: string;
  customerEmail: string;
  /**
   * How the account came to exist. The three doors produce the same record with
   * a different origin, and the sentence differs because the reader's situation
   * differs: one of them asked for this thirty seconds ago and one of them was
   * on the telephone.
   */
  origin: "self_service" | "operator_created" | "order_checkout";
  /** The signed link. Verifies the address, and sets a password where there is none. */
  link: string;
  /** In words, as a person reads them: "7 days", not an ISO timestamp. */
  expiresIn: string;
}): RenderedEmail {
  const selfService = input.origin === "self_service";
  const fromCheckout = input.origin === "order_checkout";

  return compose(
    "account.welcome",
    "human",
    selfService
      ? "Confirm your email address"
      : fromCheckout
        ? "Your account, and everything you have ordered"
        : `Your account with ${firmName()}`,
    {
      preheader: selfService
        ? `One link to confirm the address, and the account is ready. It lasts ${input.expiresIn}.`
        : fromCheckout
          ? `Your order is in hand. This link sets a password so you can see everything in one place. It lasts ${input.expiresIn}.`
          : `An account has been opened for you. The link sets your password and lasts ${input.expiresIn}.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: selfService
            ? "Your account exists. Confirming this address is the last step, and until it is done the account cannot place an order or see anything."
            : fromCheckout
              ? /*
                 * IT DOES NOT ASK THEM TO DO ANYTHING TO GET THEIR ORDER.
                 *
                 * They have already paid and the status link is in the
                 * confirmation they received separately. This is an offer of
                 * somewhere to see everything at once, and a person who ignores
                 * it loses nothing, which is what the sentence has to make
                 * plain. An email that reads like a required step after a
                 * payment is one people telephone about.
                 */
                "Your order is in hand and the confirmation has the link to follow it. We have also opened an account in your name, so that everything you order is in one place. Choosing a password below is the only step, and nothing is waiting on it."
              : `An account has been opened for you at ${firmName()}, following your call. Nobody here has set a password for it and nobody can see one: the link below is how you choose your own.`,
        },
        {
          kind: "note",
          /*
           * The expiry, and what to do when it has passed, in the same
           * sentence. Telling somebody a link expired without telling them how
           * to get another is where they telephone.
           */
          text: `This link lasts ${input.expiresIn}. If it has expired by the time you open it, the sign in page will send you a fresh one.`,
        },
      ],
      button: {
        label: selfService ? "Confirm this address" : "Set your password",
        url: input.link,
      },
    },
    { to: input.customerEmail },
  );
}

/**
 * A PASSWORD RESET LINK.
 *
 * IT IS A SEPARATE TEMPLATE FROM accountWelcome AND NOT A FOURTH `origin`.
 * The welcome email's whole job is to tell somebody an account now exists and
 * what to do about it. This one goes to a person who knows perfectly well that
 * their account exists and cannot get into it. Folding them together would put
 * a fourth branch through three sentences that already carry three, and the
 * reader of this one needs a fact none of those three needs: that nothing has
 * changed yet, and that ignoring the message is safe.
 *
 * THE "YOU DID NOT ASK FOR THIS" SENTENCE IS NOT BOILERPLATE, IT IS THE POINT.
 * This is the one email at this firm that an attacker can cause to be sent to
 * somebody else's mailbox, by typing their address into a public form. The
 * person receiving it may have done nothing at all. So it says plainly that no
 * password has been changed and that doing nothing leaves the account exactly
 * as it was, which is both true and the only thing that makes the message
 * harmless to a stranger.
 *
 * IT NAMES NO ACCOUNT DETAIL beyond the person's own name, which is already
 * their address's to know. No company, no order, no account number: the
 * recipient of an unrequested reset email should learn nothing from it.
 *
 * WHO ASKED IS STATED, because the two cases differ for the reader. Somebody
 * who clicked a link a minute ago wants confirmation; somebody whose reset was
 * sent by the firm after a telephone call wants to know why an email about
 * their password arrived unprompted.
 */
export function passwordReset(input: {
  customerName: string;
  customerEmail: string;
  /** Who caused this to be sent. The reader's situation differs. */
  requestedBy: "customer" | "firm";
  /** The signed link. Sets a password; does not sign anybody in. */
  link: string;
  /** In words, as a person reads them: "3 days", not an ISO timestamp. */
  expiresIn: string;
}): RenderedEmail {
  const byFirm = input.requestedBy === "firm";

  return compose(
    "account.password_reset",
    "human",
    "Reset your password",
    {
      preheader: byFirm
        ? `We have sent you a link to set a new password. It lasts ${input.expiresIn}.`
        : `A link to set a new password. It lasts ${input.expiresIn}, and nothing has changed yet.`,
      signed: true,
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: byFirm
            ? `Somebody at ${firmName()} sent you this link so you can set a new password on your account. Your current password still works until you use it.`
            : "Somebody asked for a link to set a new password on your account. If that was you, the button below is the way in.",
        },
        {
          kind: "p",
          /*
           * THE HARMLESSNESS SENTENCE, and it is written as a fact rather than
           * as reassurance. "Your account is safe" is a claim about a state
           * nobody here can see. "No password has been changed" is a fact about
           * what this email did, which is nothing, and it is the fact a person
           * who did not ask for this needs.
           */
          text: "No password has been changed. If you did not ask for this, you do not need to do anything: ignore this message and the account stays exactly as it is.",
        },
        {
          kind: "note",
          text: `This link lasts ${input.expiresIn} and works once. If it has expired by the time you open it, ask for another from the sign in page.`,
        },
      ],
      button: { label: "Set a new password", url: input.link },
    },
    { to: input.customerEmail },
  );
}

/**
 * The engineer could not seal it, and what happens to the money.
 *
 * EVERY FIGURE COMES FROM refundFor, WHICH IS THE ONLY THING THAT KNOWS.
 *
 * There are four outcomes and the email must not flatten them: a refusal with
 * no site visit is refunded in full; after a visit the firm keeps exactly the
 * fee that was disclosed; and where that fee is not on record refundFor refuses
 * to compute rather than guessing, so this says the amount is being worked out
 * rather than printing a number nobody can stand behind.
 *
 * The explanation sentence is refundFor's own, for the same reason the
 * confirmation uses the stored disclosure: one place decides what the customer
 * is told about their money.
 */
export function orderDeclined(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  /** refundFor's own sentence. Never rewritten here. */
  explanation: string;
  refunded: string | null;
  retained: string | null;
  /**
   * Stripe answered the refund as pending (ruling 2026-10-13): the money row
   * says issued rather than refunded, and the issued sentence follows the
   * explanation. When it later succeeds, refundSucceeded says so (addition b,
   * 2026-10-20).
   */
  refundPending?: boolean;
  statusUrl: string;
}): RenderedEmail {
  const blocks: EmailBlock[] = [
    { kind: "p", text: `${input.customerName},` },
    {
      kind: "p",
      text: `The engineer could not seal the document for ${input.propertyAddress}. The reasoning is on your order page, and you receive what they found either way.`,
    },
    { kind: "p", text: input.explanation },
  ];
  if (input.refundPending && input.refunded !== null) blocks.push({ kind: "p", text: REFUND_ISSUED_SENTENCE });

  /*
   * Shown only when there is something to show. A refund that has not been
   * worked out yet gets the sentence above and no table, because a money block
   * of two "not recorded" rows reads as a system that has lost the money.
   */
  if (input.refunded !== null || input.retained !== null) {
    blocks.push({
      kind: "money",
      rows: [
        { label: refundRowLabel(Boolean(input.refundPending)), value: input.refunded },
        { label: "Retained for the inspection", value: input.retained },
      ],
    });
  }

  return compose(
    "order.declined",
    "human",
    `Not sealed: ${input.reference}`,
    {
      preheader: `The engineer could not seal ${input.propertyAddress}. What happens to the money is inside.`,
      status: { reference: `Order ${input.reference}`, state: "Not sealed" },
      signed: true,
      blocks,
      button: { label: "See the findings", url: input.statusUrl },
    },
    { to: input.customerEmail },
  );
}

/**
 * A TECHNICIAN HAS TAKEN THE JOB. Operator ruling Q1, 2026-10-19.
 *
 * The plan found the buyer heard nothing between payment and the visit. What
 * this may say is limited to what the platform and the signed protocol do:
 * acceptOffer records a certified technician taking the job, and RC-001
 * section 7 says "The coordinator schedules an accepted job." So it says who
 * schedules the visit and gives no date and no interval, because the two
 * business days in that clause are not enforced anywhere in the app and the
 * owner's rule is that an unenforced timeframe is not printed.
 */
export function orderTechnicianAccepted(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "order.technician_accepted",
    "human",
    `A technician has your order: ${input.reference}`,
    {
      preheader: `A certified technician has accepted the site visit for ${input.propertyAddress}.`,
      status: { reference: `Order ${input.reference}`, state: "Technician assigned" },
      signed: true,
      button: { label: "Follow the order", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `A technician certified on this service has accepted the site visit for ${input.propertyAddress}.`,
        },
        {
          kind: "p",
          text: "The firm's coordinator schedules the visit next. If your telephone number or access arrangements have changed since you ordered, reply to this message with the new details.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/**
 * REPAIRS ARE NEEDED BEFORE A CERTIFICATION. Operator ruling Q3, 2026-10-19.
 *
 * The engineer's "repairs" decision moved the file and told nobody outside the
 * firm, and the order page went on reading "Underway". Sent from the review
 * decision's own queued job, never from the sealing step: what it states is
 * RC-001's rule that no certification issues while a repair item is open, and
 * that the engineer's letter listing the repairs reaches the order page when
 * it is sealed. Whether a return visit is charged has not been ruled, so it
 * says nothing about one.
 */
export function orderRepairsRequired(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "order.repairs_required",
    "human",
    `Repairs needed: ${input.reference}`,
    {
      preheader: `The engineer found repairs needed at ${input.propertyAddress} before a certification can be issued.`,
      status: { reference: `Order ${input.reference}`, state: "Repairs needed" },
      signed: true,
      button: { label: "Open the order", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `The engineer has reviewed the evidence from ${input.propertyAddress} and found repairs that are needed before a certification can be issued. No certification letter is issued with an open repair item.`,
        },
        {
          kind: "p",
          text: "The engineer's letter listing the repairs is posted to your order page when it is sealed. If you have questions about it, reply to this message.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/**
 * THE FIRM CANCELED THE ORDER AND REFUNDED IT. Operator ruling, 2026-10-20,
 * addition a.
 *
 * cancelAndRefund wrote a customer visible event and sent nothing, so the
 * first a buyer learned of it was their card statement. The figure is the
 * amount the provider accepted, and a refund still pending at Stripe is
 * worded as issued rather than landed, the same rule as the decline notice
 * (ruling 2026-10-13). The firm's internal reason is not quoted.
 */
export function orderCancelled(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  propertyAddress: string;
  refunded: string;
  refundPending: boolean;
  statusUrl: string;
}): RenderedEmail {
  const blocks: EmailBlock[] = [
    { kind: "p", text: `${input.customerName},` },
    {
      kind: "p",
      text: `The firm has canceled order ${input.reference} for ${input.propertyAddress} and refunded the payment.`,
    },
    { kind: "money", rows: [{ label: refundRowLabel(input.refundPending), value: input.refunded }] },
  ];
  if (input.refundPending) blocks.push({ kind: "p", text: REFUND_ISSUED_SENTENCE });
  blocks.push({ kind: "p", text: "If you did not expect this, reply to this message and the firm will explain." });

  return compose(
    "order.cancelled",
    "human",
    `Canceled and refunded: ${input.reference}`,
    {
      preheader: `Order ${input.reference} has been canceled and the payment refunded.`,
      status: { reference: `Order ${input.reference}`, state: input.refundPending ? "Refund issued" : "Refunded" },
      signed: true,
      button: { label: "Open the order", url: input.statusUrl },
      blocks,
    },
    { to: input.customerEmail },
  );
}

/**
 * A REFUND THAT WAS PENDING HAS NOW LANDED. Operator ruling, 2026-10-20,
 * addition b.
 *
 * The decline and cancel notices say "issued" while Stripe holds a refund as
 * pending. When charge.refund.updated reports it succeeded, this closes the
 * loop. Sent only for a row that moved from pending to succeeded, so a refund
 * that succeeded at once never produces a second message.
 */
export function refundSucceeded(input: {
  customerName: string;
  customerEmail: string;
  reference: string;
  amount: string;
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "order.refund_succeeded",
    "human",
    `Refund complete: ${input.reference}`,
    {
      preheader: `The refund on order ${input.reference} has been completed.`,
      status: { reference: `Order ${input.reference}`, state: "Refunded" },
      signed: true,
      button: { label: "Open the order", url: input.statusUrl },
      blocks: [
        { kind: "p", text: `${input.customerName},` },
        {
          kind: "p",
          text: `The refund on order ${input.reference} has been completed by the card processor.`,
        },
        { kind: "money", rows: [{ label: refundRowLabel(false), value: input.amount }] },
        {
          kind: "p",
          text: "When it appears on your statement is up to your card issuer. Nothing more is needed from you.",
        },
      ],
    },
    { to: input.customerEmail },
  );
}

/** The four public forms that now acknowledge a submission. */
export type InquiryKind = "contact" | "waitlist" | "design" | "windstorm";

const INQUIRY_NOUN: Record<InquiryKind, string> = {
  contact: "message",
  waitlist: "waitlist request",
  design: "design inquiry",
  windstorm: "windstorm inquiry",
};

/**
 * THE ACKNOWLEDGEMENT TO WHOEVER FILLED IN A PUBLIC FORM. Operator rulings Q5
 * and Q6, 2026-10-19, and addition d, 2026-10-20.
 *
 * Nothing acknowledged a contact, waitlist, design or windstorm submission, and
 * the forms promised a reply "within one business day" that nothing enforced.
 * This makes exactly one promise, that a person reads it and replies to the
 * address given, and states no time. The waitlist's old promise, that the
 * firm writes when a service opens, had no sender behind it and is not
 * repeated here.
 */
/*
 * AND IT ECHOES NOTHING THE FORM COLLECTED, NOT EVEN THE NAME. The address is
 * whatever was typed, so anything repeated back is text a stranger can have
 * this firm send to somebody else. The noun is the firm's own.
 */
export function inquiryAcknowledged(input: { kind: InquiryKind; email: string }): RenderedEmail {
  const noun = INQUIRY_NOUN[input.kind];

  return compose(
    "inquiry.acknowledged",
    "human",
    `We have your ${noun}`,
    {
      preheader: `Your ${noun} reached the firm and a person will read it.`,
      signed: true,
      blocks: [
        { kind: "p", text: "Hello," },
        { kind: "p", text: `Your ${noun} reached the firm.` },
        {
          kind: "p",
          text: "A person reads each one and replies to this address. If you need to add anything, reply to this message.",
        },
      ],
    },
    { to: input.email },
  );
}

/**
 * THE FIRM'S COPY OF A DESIGN OR WINDSTORM INQUIRY. Operator ruling Q6,
 * 2026-10-19.
 *
 * Both forms stored a row and told nobody, so "the firm reviews it and
 * replies" depended on somebody opening /portal/inquiries. This is the same
 * shape as the contact form's notification: the answers, and a reply-to of the
 * person who asked, so replying is the whole workflow.
 */
export function inquiryNotification(input: {
  kind: "design" | "windstorm";
  name: string;
  email: string;
  rows: Line[];
  portalUrl: string;
}): RenderedEmail {
  const title = input.kind === "design" ? "Design inquiry" : "Windstorm inquiry";
  return compose(
    input.kind === "design" ? "inquiry.design" : "inquiry.windstorm",
    "operator",
    `${title}: ${input.name}`,
    {
      preheader: `${title} from ${input.name}.`,
      button: { label: "Open the inquiries", url: input.portalUrl },
      blocks: [
        { kind: "p", text: `${input.name} submitted the ${title.toLowerCase()} form.` },
        { kind: "details", title, rows: rows([["Name", input.name], ["Email", input.email], ...input.rows]) },
      ],
    },
    { replyTo: input.email },
  );
}

/**
 * ===========================================================================
 * THE ROOFER PARTNER APPLICATION'S FOUR EMAILS. Robert's rulings of 2026-11-05.
 * ===========================================================================
 *
 * The acknowledgement echoes nothing the form collected, for the reason
 * inquiryAcknowledged gives: the address is whatever was typed. It says what
 * happens next and promises no time, because a person reads each application
 * and how long that takes is not something a template can know.
 *
 * The firm's notice carries the answers and a link to the review screen, and
 * no reply-to of the applicant: the review happens on the screen, and the
 * reply-to exceptions are pinned for the two inquiry notices alone.
 *
 * The approval is its own template rather than accountWelcome's door 2
 * wording, which says the account followed a call. This one followed an
 * application, and saying otherwise would be false in the first line.
 *
 * The decline is plain and polite, says no more than that the firm is not
 * taking the application forward, and carries none of the reviewer's reason:
 * that reason is the firm's record, written for the firm.
 *
 * NONE OF THEM OFFERS A FEE, A COMMISSION, A REBATE OR A CREDIT for sending
 * work, 22 TAC 137.63(c)(4), and none gives the roofer a mark to use.
 */
export function rooferApplicationReceived(input: {
  ownerName: string;
  email: string;
  link: string;
  expiresIn: string;
  /* 0142: set for a partner other than a roofer, whose account has no roofer profile to finish. */
  otherKind?: boolean;
}): RenderedEmail {
  const other = input.otherKind === true;
  return compose(
    "roofer.received",
    "human",
    other ? `Your partner account with ${firmName()}` : `Your roofing partner account with ${firmName()}`,
    {
      preheader: `Your partner account is open. The link sets your password and lasts ${input.expiresIn}.`,
      signed: true,
      /*
       * ACCOUNT FIRST (Robert's rework of 2026-11-06): the account opened at
       * step one, and this link both proves the address and sets the password
       * (0043), then lands them signed in on the status card. No hiring
       * language: a supplier opening an account.
       */
      blocks: [
        { kind: "p", text: `Hi ${firstName(input.ownerName)},` },
        {
          kind: "p",
          text: other
            ? "Your partner account is open. The button below sets your password; then sign in with it."
            : "Your roofing partner account is open. The button below sets your password; then sign in with it.",
        },
        {
          kind: "p",
          text: other
            ? "Your account is being reviewed. A person at the firm approves every partner, which is what keeps the program selective, and may call you about what you told the firm."
            : "Your account is being reviewed. A person at the firm approves every partner, which is what keeps the program selective. Finishing your profile, your work, your insurance and two references speeds the review up.",
        },
        {
          kind: "note",
          text: `This link lasts ${input.expiresIn}. If it has expired by the time you open it, the sign in page will send you a fresh one.`,
        },
      ],
      button: { label: "Set your password", url: input.link },
    },
    { to: input.email },
  );
}

export function rooferApplicationNotice(input: {
  legalName: string;
  ownerName: string;
  rows: Line[];
  reviewUrl: string;
  /* 0142: the kind of partner in words, for a partner other than a roofer. */
  kindLabel?: string;
}): RenderedEmail {
  const what = input.kindLabel ? `partner account (${input.kindLabel.toLowerCase()})` : "roofing partner account";
  return compose(
    "roofer.notice",
    "operator",
    input.kindLabel ? `Partner account to review: ${input.legalName}` : `Roofing partner account to review: ${input.legalName}`,
    {
      preheader: `${input.legalName} opened a ${what}. It waits for a decision.`,
      button: { label: "Review the account", url: input.reviewUrl },
      blocks: [
        {
          kind: "p",
          text: input.kindLabel
            ? `${input.ownerName} opened a ${what} for ${input.legalName}. It waits on the review screen for a decision.`
            : `${input.ownerName} opened a roofing partner account for ${input.legalName}. It waits on the review screen for a decision; the profile fills in as they finish it.`,
        },
        { kind: "details", title: "What they gave", rows: rows(input.rows) },
      ],
    },
  );
}

/** The first word of a name as the roofer typed it, for a greeting. Falls back to the whole name. */
function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name.trim();
}

export function rooferApplicationApproved(input: {
  ownerName: string;
  email: string;
  /** Present only for an application from before 0117, whose account opens at approval. */
  link?: string;
  expiresIn?: string;
}): RenderedEmail {
  const opensNow = Boolean(input.link);
  return compose(
    "roofer.approved",
    "human",
    `Your partner account with ${firmName()}`,
    {
      preheader: opensNow
        ? `Your partner account was approved. The link sets your password and lasts ${input.expiresIn}.`
        : "Your partner account was approved.",
      signed: true,
      /*
       * IN ROBERT'S VOICE (his polish of 2026-11-05): "Hi" and the first name,
       * a one sentence welcome, and what happens next, which is him getting in
       * touch about partner pricing and ordering. No time is promised. Since
       * 0117 the account is already open, so there is no password link unless
       * the application predates it.
       */
      blocks: [
        { kind: "p", text: `Hi ${firstName(input.ownerName)},` },
        { kind: "p", text: "Welcome to the roofing partner program: your partner account is approved." },
        ...(opensNow
          ? [{ kind: "p" as const, text: "Your company's account is open, and the button below sets your password." }]
          : []),
        {
          kind: "p",
          text: "I'll be in touch to set up your partner pricing and walk you through ordering your first job.",
        },
        ...(opensNow
          ? [
              {
                kind: "note" as const,
                text: `This link lasts ${input.expiresIn}. If it has expired by the time you open it, the sign in page will send you a fresh one.`,
              },
            ]
          : []),
      ],
      ...(opensNow ? { button: { label: "Set your password", url: input.link as string } } : {}),
    },
    { to: input.email },
  );
}

export function rooferApplicationDeclined(input: { ownerName: string; legalName: string; email: string }): RenderedEmail {
  return compose(
    "roofer.declined",
    "human",
    "Your partner account",
    {
      preheader: `About the partner account for ${input.legalName}.`,
      signed: true,
      blocks: [
        { kind: "p", text: `Hi ${firstName(input.ownerName)},` },
        {
          kind: "p",
          text: `Thank you for opening a roofing partner account with ${firmName()}. After reviewing it, the firm is not taking ${input.legalName} on as a partner at this time.`,
        },
        {
          kind: "p",
          text: "Your account stays open, and your company is welcome to order from the firm like any customer. If anything about the company changes, reply to this message.",
        },
      ],
    },
    { to: input.email },
  );
}

/**
 * A refund the provider would not carry out.
 *
 * THIS GOES TO THE FIRM AND NEVER TO THE CUSTOMER, AND THAT IS A RULING RATHER
 * THAN A DEFAULT.
 *
 * The approved design drew this addressed to the customer: "Your $450 refund
 * failed at the card network. Update your payment method to receive it." It is
 * wrong twice. ops-payments already argued the first half, at the point it
 * writes the event: the money may well have moved at the provider by then, and
 * telling somebody a refund failed when it has already reached them is its own
 * wrong answer. The second half is mechanical, a card refund returns to the card
 * that was charged, so there is no payment method for a customer to update and
 * the instruction could not be followed if they tried.
 *
 * So the event stays internal and this is the email for it. A failed refund is
 * the firm's to chase with the provider, and what the firm needs is the
 * reference, the case that produced the refund, what the provider said, and a
 * way into the payment record. The customer needs nothing until it is fixed.
 *
 * THE LINK IS AN OPS LINK. Never a customer status link: this is not something
 * to hand a customer a view of, and the one screen that matters is the order in
 * the portal where somebody can see the payments against it.
 */
export function refundFailed(input: {
  reference: string;
  propertyAddress: string;
  /** refundFor's case name, so the alert says which rule produced the refund. */
  refundCase: string;
  amount: string;
  /** Verbatim from the provider. Not rewritten, because it is the evidence. */
  because: string;
  provider: string;
  /** Where the payments against this order can be seen. */
  opsUrl: string;
}): RenderedEmail {
  return compose(
    "ops.refund_failed",
    "operator",
    `Refund failed: ${input.reference}`,
    {
      preheader: `${input.amount} could not be refunded on ${input.reference}. It has to be done by hand.`,
      status: { reference: `Order ${input.reference}`, state: "Action required" },
      blocks: [
        {
          kind: "p",
          text: `A refund of ${input.amount} on ${input.reference} was refused by ${input.provider}. The customer has not been told, and should not be until this is settled.`,
        },
        {
          kind: "details",
          rows: [
            ["Order", input.reference],
            ["Property", input.propertyAddress],
            ["Refund case", input.refundCase],
            ["Amount", input.amount],
            ["Provider", input.provider],
            ["What it said", input.because],
          ],
        },
        {
          kind: "note",
          text: "Check the provider before doing anything else. A refund can fail here and still have moved there, and issuing a second one is the expensive mistake.",
        },
      ],
      button: { label: "Open the order", url: input.opsUrl },
    },
    /* No `to`: this falls to the firm's own notification address, like every
     * other operator alert. There is deliberately no customer address anywhere
     * in this template's inputs, so it cannot be sent to one by mistake. */
  );
}

/**
 * A job offered to a technician.
 *
 * WHY THIS IS ITS OWN TEMPLATE AND NOT A RESTYLED ops.notification.
 *
 * Operator ruling, 2026-09-08. The generic notification carries a title, a
 * sentence and a link, which is the right shape for the other nine kinds and
 * cannot render this one: an offer is a county, a protocol, a window that
 * closes, and a rate. Squeezing those into one sentence is what produced
 * "1400 Sample Street, flat rate $185.00" and left the expiry out of the email
 * entirely, so the one fact that decides whether a technician acts today was
 * only visible by opening the portal.
 *
 * ops.notification keeps the other nine. This is not a better generic; it is
 * specific to the thing it was drawn for, and the design's value is that
 * specificity.
 *
 * NOTHING HERE STATES A FIGURE THE DISPATCH RECORD DOES NOT HOLD.
 *
 * `rate` is null when eng_job_offers.offer_amount_cents is null, which happens
 * whenever no scheduled rate covers the work, and it says the offer cannot be
 * accepted until the office sets one (2026-10-09: acceptOffer refuses a null
 * rate, and a bare "not set" is never printed). A technician who accepts on a rate this email
 * invented would be owed it, and the record would not agree. Same for the
 * window: no expiry on the offer means the email says the offer does not expire,
 * because inventing a deadline to create urgency is how a firm loses people.
 */
export function techOffer(input: {
  techName: string;
  techEmail: string;
  fileNumber: string;
  propertyAddress: string;
  county: string;
  /** The deliverable, in the catalog's words. */
  work: string;
  /** The protocol version the capture is governed by, or null if none attached. */
  protocol: string | null;
  /** Formatted money, or null when the offer carries no scheduled rate. */
  rate: string | null;
  /** When the offer closes, already formatted, or null when it does not. */
  closesAt: string | null;
  /** Miles from the technician's base, or null when it could not be worked out. */
  distance: string | null;
  jobUrl: string;
}): RenderedEmail {
  return compose(
    "field.offer",
    "operator",
    `Job offered: ${input.county} County, ${input.propertyAddress}`,
    {
      preheader: `${input.work} in ${input.county} County${input.closesAt ? `, offer closes ${input.closesAt}` : ""}.`,
      status: { reference: `Job ${input.fileNumber}`, state: "Offered" },
      blocks: [
        { kind: "p", text: `${input.techName},` },
        {
          kind: "p",
          text: `A job in ${input.county} County is offered to you. It goes to the first technician who accepts it.`,
        },
        {
          kind: "details",
          rows: [
            ["Property", input.propertyAddress],
            ["County", input.county],
            ["Work", input.work],
            ["Protocol", input.protocol ?? "none attached"],
            ["Distance", input.distance ?? "not worked out"],
          ],
        },
        {
          kind: "money",
          rows: [
            {
              label: "Flat rate on submission",
              value: input.rate ?? "None yet. This offer cannot be accepted until the office sets its rate.",
            },
          ],
        },
        {
          kind: "note",
          text: input.closesAt
            ? `This offer closes ${input.closesAt}. After that it goes to somebody else, and accepting it is how you hold it.`
            : "This offer does not expire, and it is still first come. Somebody else accepting it closes it.",
        },
        {
          kind: "p",
          text: "You are paid the flat rate when the evidence is submitted, whatever the engineer decides afterwards.",
        },
      ],
      button: { label: "Open the job", url: input.jobUrl },
    },
    { to: input.techEmail },
  );
}

/**
 * The opening email to the waitlist, on the day the firm can take orders.
 *
 * THE ONLY SEND IN THIS BUILD THAT GOES TO A LIST, AND THE ONLY ONE THAT
 * CARRIES AN UNSUBSCRIBE.
 *
 * Everything else this firm sends is about one person's own record. This is
 * addressed to people who put their name down and have no order, no account and
 * no relationship beyond that, which is exactly what makes it marketing and what
 * makes the one click link non negotiable.
 *
 * IT CANNOT BE SENT IN PRELAUNCH, AND THE REFUSAL IS IN THE SEND PATH RATHER
 * THAN HERE.
 *
 * This function composes the message. `sendLaunchAnnouncement` refuses to
 * enqueue it while LAUNCH_MODE is prelaunch, and launch-audit proves the
 * refusal by attempting it. The split matters: a template that refused to
 * RENDER could not be checked for voice, layout or regulated copy under the
 * gate, which is precisely when somebody would be writing it.
 *
 * THE COPY IS HELD TO THE PARTNER ASSET LIBRARY'S REGULATED CHECKS.
 * Same copyVerdict the partner assets pass through, so an announcement cannot
 * say something a partner would be refused for saying. Under the gate that
 * includes the present tense service claims; on the day this actually sends the
 * gate is off, and the NEVER and voice checks still apply.
 */
export function launchAnnouncement(input: {
  /** The person on the waitlist. */
  name: string;
  email: string;
  /** Their one click link. Never null: the send path refuses without one. */
  unsubscribeUrl: string;
  orderUrl: string;
}): RenderedEmail {
  return compose(
    "marketing.launch",
    "human",
    "254 Engineering is open for orders",
    {
      preheader: "The firm's registration is active and the order desk is open.",
      signed: true,
      blocks: [
        { kind: "p", text: `${input.name},` },
        {
          kind: "p",
          text: "You asked to be told when 254 Engineering could take work. The firm's registration with the Texas Board of Professional Engineers and Land Surveyors is now active, and the order desk is open.",
        },
        {
          kind: "p",
          text: "Nothing else about the firm has changed. The same counties, the same services, and a licensed Professional Engineer reviewing every file.",
        },
        {
          kind: "note",
          text: "Paying does not buy a seal. It buys the review, and the engineer's conclusion is theirs. If they cannot seal it, what happens to your money is stated before you pay.",
        },
        {
          kind: "p",
          text: "If you no longer want to hear from the firm, the link at the bottom takes you off this list. It does not affect anything you order.",
        },
      ],
      button: { label: "See what the firm can do", url: input.orderUrl },
      unsubscribeUrl: input.unsubscribeUrl,
    },
    { to: input.email },
  );
}

/** An administrator forcing a reset, or a person who has lost their password. */
export function portalPasswordReset(input: {
  personName: string;
  personEmail: string;
  setPasswordUrl: string;
  expiresAt: string;
  forcedByAdmin: boolean;
}): RenderedEmail {
  return compose(
    "portal.password_reset",
    "human",
    `Reset your ${business.shortName} portal password`,
    {
      preheader: "A one time link to choose a new password.",
      signed: true,
      blocks: [
        { kind: "p", text: `${input.personName},` },
        {
          kind: "p",
          text: input.forcedByAdmin
            ? "An administrator has reset your portal password. Your previous password no longer works and any open sessions have ended."
            : "A password reset was requested for your portal account.",
        },
        {
          kind: "note",
          text: `The link works once and expires ${input.expiresAt}.`,
        },
        {
          kind: "p",
          text: `If you did not expect this, write to ${footerEmail()} straight away.`,
        },
      ],
      button: { label: "Choose a new password", url: input.setPasswordUrl },
    },
    { to: input.personEmail },
  );
}

/**
 * The one email every portal notification goes out as.
 *
 * WHY ONE TEMPLATE AND NOT ONE PER KIND
 * -------------------------------------
 * Thirteen notification kinds would be thirteen templates, thirteen entries in
 * the email audit, and thirteen places for the voice to drift. They all say the
 * same shape of thing: something happened, here is what, here is where to look.
 * The kind decides the words, which are composed where the event happens and
 * where the context actually is; this decides how they are dressed.
 *
 * It is "human" rather than "operator" because a field technician reading that
 * a job was offered to them is a person outside the office, not a machine to
 * machine log line, and the audit holds human mail to a named sender and a real
 * reply address.
 */
export function opsNotification(input: {
  to: string;
  title: string;
  body: string | null;
  href: string | null;
}): RenderedEmail {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://254engineering.com").replace(/\/$/, "");
  const url = input.href ? (input.href.startsWith("http") ? input.href : `${base}${input.href}`) : null;

  return compose(
    "ops.notification",
    "human",
    input.title,
    {
      preheader: input.body ?? input.title,
      signed: true,
      blocks: [
        { kind: "p", text: input.title },
        ...(input.body ? [{ kind: "p" as const, text: input.body }] : []),
        {
          kind: "note",
          text: "You can change which of these reach you by email, on your profile in the portal. A few cannot be turned off: a document of yours expiring, and a certification being withdrawn. Both stop you being offered work, so you are told even if you have muted everything else.",
        },
      ],
      button: url ? { label: "Open it in the portal", url } : undefined,
    },
    { to: input.to },
  );
}


/**
 * THE RETENTION ALERT, TO THE OPERATOR, AS ITS OWN EMAIL.
 *
 * It went out as opsNotification until 2026-10-07, which is the technician's
 * notification template, and the staff walk of 2026-10-03 read the result: one
 * wall of text, because the body was lines joined with newlines inside one
 * paragraph; a footer about notification preferences, a document expiring and a
 * certification being withdrawn, which is about a technician's own profile and
 * means nothing on a machine alert to the operator; and a generic "Open it in
 * the portal" button. So the alert has its own shape, the way the outage alert
 * does: the headline, each stalled table on its own line with its own sentence,
 * what is and is not at risk, and a button that says where it goes.
 */
export function retentionAlert(input: {
  to: string;
  headline: string;
  because: string;
  stalled: { table: string; because: string | null }[];
  reassurance: string;
  statusUrl: string;
}): RenderedEmail {
  return compose(
    "ops.retention",
    "operator",
    input.headline,
    {
      preheader: input.because,
      blocks: [
        { kind: "p", text: input.because },
        {
          kind: "list",
          title: input.stalled.length === 1 ? "The table that stalled" : "The tables that stalled",
          items: input.stalled.map((t) => `${t.table}: ${t.because ?? "no reason was given"}`),
        },
        { kind: "p", text: input.reassurance },
      ],
      button: { label: "Open the status screen", url: input.statusUrl },
    },
    { to: input.to },
  );
}

export type OutageAlertInput = {
  /**
   * Which fault this is. Three of the four outcomes send the operator to three
   * different places, and one generic "the site is down" would send them to the
   * wrong one two times out of three.
   */
  outcome: Exclude<ProbeOutcome, "healthy">;
  /** The host that was probed, as a customer would reach it. */
  host: string;
  /** What the probe answered. */
  status: number | null;
  /** Its body, or the fetch error. Truncated by the caller. */
  detail: string;
  checkedAt: string;
  /** How often this will arrive again while it stays down. */
  everyMinutes: number;
};

/**
 * The portal is not answering.
 *
 * WHY THIS EMAIL EXISTS
 * ---------------------
 * On 2026-09-03 production ran for about two hours unable to reach its
 * database, and the way it was discovered was the operator trying to sign in
 * and failing. The platform had no way to tell anybody it was broken.
 *
 * WHY IT REPEATS RATHER THAN SENDING ONCE
 * ---------------------------------------
 * Alerting once would need the watcher to remember it had already alerted, and
 * the only durable place to remember anything is the database that is down. A
 * flag that lives in the thing being watched is not a flag.
 *
 * So it repeats on every check, and the email says so, and the operator can
 * infer the duration from the number of these in the thread. Noisy while
 * broken is the right failure direction for an outage nobody noticed for two
 * hours.
 */
export function outageAlert(input: OutageAlertInput): RenderedEmail {
  return compose(
    "ops.outage",
    "operator",
    `${OUTCOME_HEADLINE[input.outcome]} at ${input.host}`,
    {
      preheader: `${OUTCOME_HEADLINE[input.outcome]}. Checked at ${input.checkedAt}.`,
      blocks: [
        { kind: "p", text: OUTCOME_MEANING[input.outcome] },
        {
          kind: "details",
          title: "What the check saw",
          rows: rows([
            ["Host", input.host],
            ["Health check", `${input.host}/api/portal/health`],
            ["What this is", OUTCOME_HEADLINE[input.outcome]],
            ["Answered", input.status === null ? "nothing, the request itself failed" : String(input.status)],
            ["Detail", input.detail],
            ["Checked at", input.checkedAt],
          ]),
        },
        {
          kind: "p",
          text: "The probe itself is deliberately not told what went wrong, so it can say one bit and nothing more. The cause is in the deployment's runtime log rather than in this email.",
        },
        {
          kind: "note",
          text: `This will arrive again every ${input.everyMinutes} minutes until the check passes. There is no reminder to switch off and no state to reset: the watcher keeps nothing, because the only place it could keep anything is the database it is watching.`,
        },
      ],
    },
    // A reply reaches the firm mailbox rather than the send-only notifications
    // address. Replying to a machine alert is unlikely and a dead end is worse.
    /* No reply-to override: the three machine alerts reply to the firm address
     * like everything else. Operator ruling, 2026-09-08. info@ is not a
     * confirmed mailbox and an alert that invites a reply nobody reads is worse
     * than one that invites none. */
  );
}


export type ErrorAlertInput = {
  /**
   * Which piece of news this is.
   *
   * "new" and "rate" are genuinely different messages and they get different
   * subjects. A fault appearing for the first time asks "what changed"; a fault
   * suddenly firing eleven times in fifteen minutes asks "what is happening
   * right now". A single generic subject would send the operator to the wrong
   * question half the time, which is the same reasoning the outage alert's four
   * outcomes are built on.
   */
  kind: "new" | "rate";
  /** The readable fingerprint, so it can be searched for on the status page. */
  fingerprint: string;
  /** The message, already scrubbed. */
  title: string;
  /** Total occurrences ever recorded for this fault. */
  occurrences: number;
  /** How many landed inside the rate window. */
  inWindow: number;
  windowMinutes: number;
  firstSeenAt: string;
  lastSeenAt: string;
  /** How many other faults were eligible and cut by the per sweep cap. */
  suppressed: number;
  release: string;
  environment: string;
  statusUrl: string;
  cooldownMinutes: number;
};

/**
 * A fault is new, or a fault has become frequent.
 *
 * WHY THE BODY SAYS WHAT WILL HAPPEN NEXT
 * ---------------------------------------
 * The same reason the outage alert says it will arrive every five minutes. An
 * alert that does not tell you its own cadence leaves the reader unable to tell
 * silence from "it is fixed", and this one is quieter than the outage watcher:
 * one email per fault per hour, with a cap of three per sweep. Somebody who does
 * not know about the cap will read three alerts as three faults.
 */
export function errorAlert(input: ErrorAlertInput): RenderedEmail {
  const headline =
    input.kind === "rate"
      ? `A fault is repeating: ${input.inWindow} times in ${input.windowMinutes} minutes`
      : "A fault that has not happened before";

  return compose(
    "ops.error_alert",
    "operator",
    `${headline} on ${input.environment}`,
    {
      preheader: `${input.title.slice(0, 90)} (last seen ${input.lastSeenAt})`,
      blocks: [
        {
          kind: "p",
          text:
            input.kind === "rate"
              ? "This fault has crossed the rate threshold, which means it is happening often enough to be affecting somebody rather than being a one off. The release and route below are where to start."
              : "This is the first time this particular fault has been recorded. It may be harmless and it may be the first symptom of a deploy that went wrong; either way it was not happening before, which is the only thing this email claims.",
        },
        {
          kind: "details",
          title: "The fault",
          rows: rows([
            ["What it says", input.title],
            ["Fingerprint", input.fingerprint],
            ["In the last " + input.windowMinutes + " minutes", String(input.inWindow)],
            ["Recorded in total", String(input.occurrences)],
            ["First seen", input.firstSeenAt],
            ["Last seen", input.lastSeenAt],
            ["Release", input.release],
            ["Environment", input.environment],
          ]),
        },
        {
          kind: "p",
          text: `The status page has the full list, the queue depth and the last run of every scheduled job: ${input.statusUrl}`,
        },
        {
          kind: "note",
          text:
            `One email per fault per ${input.cooldownMinutes} minutes, and at most three faults per sweep` +
            (input.suppressed > 0
              ? `. ${input.suppressed} other fault${input.suppressed === 1 ? " was" : "s were"} eligible and held back by that cap, so this is not the whole picture. The status page is.`
              : ". A fault that keeps firing will send again after the cooldown rather than going quiet."),
        },
      ],
    },
    /* No reply-to override: the three machine alerts reply to the firm address
     * like everything else. Operator ruling, 2026-09-08. info@ is not a
     * confirmed mailbox and an alert that invites a reply nobody reads is worse
     * than one that invites none. */
  );
}

export type QueueAlertInput = {
  /** Which of the three things is wrong. They are looked into differently. */
  reason: "stalled" | "dead" | "deep";
  /** The one line version, decided by the rule rather than written here. */
  headline: string;
  /** Why the rule fired, in the rule's own words. */
  because: string;
  pending: number;
  overdue: number;
  dead: number;
  oldestOverdueMinutes: number;
  /** The kinds carrying the backlog, largest first, already trimmed by the caller. */
  worst: { kind: string; pending: number; dead: number }[];
  checkedAt: string;
  cooldownMinutes: number;
  statusUrl: string;
  environment: string;
};

const QUEUE_MEANING: Record<QueueAlertInput["reason"], string> = {
  stalled:
    "Jobs that should have run are sitting unclaimed, which means the worker is not draining the queue. Everything this platform sends goes through it: a customer who paid twenty minutes ago has had no receipt, an invited technician has had no link, and a fault sweep has not run. The first thing to check is whether the scheduled job is firing at all.",
  dead:
    "A job has been retried until the platform gave up on it. The queue itself is moving, so this is one piece of work that is never going to happen unless somebody looks at it. What it was and what it failed with are on the status page.",
  deep:
    "A large number of jobs are overdue but none of them is old, which usually means a burst the worker is still working through rather than a worker that has stopped. It is worth knowing about and it is not an emergency.",
};

/**
 * The queue is behind.
 *
 * WHY THIS IS NOT A FAULT ALERT
 * -----------------------------
 * A fault is an event with a fingerprint and a stack. A queue is a state, and
 * the state that matters is "nothing has run for a quarter of an hour", which
 * no exception was ever thrown about. The error store had nothing to say about
 * it because nothing went wrong; work simply stopped happening.
 *
 * WHY IT IS SENT DIRECTLY RATHER THAN QUEUED
 * ------------------------------------------
 * Every other outbound email on this platform is enqueued, and the outage alert
 * is the one deliberate exception. This is the second, for the same class of
 * reason and a sharper version of it: an alert about a queue that is not
 * draining, placed in that queue, is an alert that goes out when the problem
 * fixes itself.
 */
export function queueAlert(input: QueueAlertInput): RenderedEmail {
  return compose(
    "ops.queue_alert",
    "operator",
    `${input.headline} on ${input.environment}`,
    {
      preheader: `${input.because}. Checked at ${input.checkedAt}.`,
      blocks: [
        { kind: "p", text: QUEUE_MEANING[input.reason] },
        {
          kind: "details",
          title: "What the check saw",
          rows: rows([
            ["Why this was sent", input.because],
            ["Overdue", String(input.overdue)],
            ["Waiting in total", String(input.pending)],
            ["Given up on", String(input.dead)],
            [
              "Oldest overdue job",
              input.oldestOverdueMinutes > 0
                ? `${input.oldestOverdueMinutes} minutes`
                : "under a minute",
            ],
            ...input.worst.map(
              (w) =>
                [`Kind: ${w.kind}`, `${w.pending} waiting, ${w.dead} given up on`] as [string, string],
            ),
            ["Checked at", input.checkedAt],
            ["Environment", input.environment],
          ]),
        },
        {
          kind: "p",
          text: `The status page carries the queue, the last run of every scheduled job and the recent faults: ${input.statusUrl}`,
        },
        {
          kind: "note",
          text: `One email about the queue every ${input.cooldownMinutes} minutes at most, so a backlog that takes an afternoon to clear does not send an afternoon of email. Silence after this one means either the queue recovered or the hour has not passed, and the status page tells you which.`,
        },
      ],
    },
    /* No reply-to override: the three machine alerts reply to the firm address
     * like everything else. Operator ruling, 2026-09-08. info@ is not a
     * confirmed mailbox and an alert that invites a reply nobody reads is worse
     * than one that invites none. */
  );
}

export type UnreleasedPaymentsAlertInput = {
  /** The oldest first, already trimmed by the caller. */
  payments: { reference: string; minutes: number; attempts: number; lastError: string | null }[];
  total: number;
  afterMinutes: number;
  cooldownMinutes: number;
  checkedAt: string;
  dashboardUrl: string;
  environment: string;
};

/**
 * Paid, work not released. Operator ruling, 2026-10-12, on 0075.
 *
 * A payment's money is written in one transaction and the work it pays for is
 * released after commit. When that release has not finished well after the
 * payment, a customer has been charged and nothing has started: no file moved,
 * no link, possibly no confirmation. Stripe's resends normally finish it; this
 * is sent when they have not.
 */
export function unreleasedPaymentsAlert(input: UnreleasedPaymentsAlertInput): RenderedEmail {
  return compose(
    "ops.payments_unreleased",
    "operator",
    `Paid, work not released: ${input.total} order${input.total === 1 ? "" : "s"} on ${input.environment}`,
    {
      preheader: `${input.total} paid order${input.total === 1 ? " has" : "s have"} waited more than ${input.afterMinutes} minutes for the work to start. Checked at ${input.checkedAt}.`,
      blocks: [
        {
          kind: "p",
          text: `The payment is recorded and the work it pays for has not been released more than ${input.afterMinutes} minutes later. The customer has been charged. Until the release finishes, the file may not have moved, the customer may have no status link, and the confirmation may not have gone. Each delivery of the payment from Stripe tries the release again, so this usually clears; if it has not, the reason the last attempt gave is below.`,
        },
        {
          kind: "details",
          title: "Waiting, oldest first",
          rows: rows(
            input.payments.map(
              (p) =>
                [
                  p.reference,
                  `${p.minutes} minutes, ${p.attempts} release attempt${p.attempts === 1 ? "" : "s"}${p.lastError ? `. ${p.lastError}` : ""}`,
                ] as [string, string],
            ),
          ),
        },
        {
          kind: "p",
          text: `The same list is on the admin dashboard as "Paid, work not released": ${input.dashboardUrl}`,
        },
        {
          kind: "note",
          text: `One email about this every ${input.cooldownMinutes} minutes at most. The dashboard shows the list whenever it is not empty.`,
        },
      ],
    },
  );
}

export type FilesOverdueAlertInput = {
  files: { fileNumber: string; service: string; dueOn: string; status: string }[];
  total: number;
  cooldownHours: number;
  checkedAt: string;
  filesUrl: string;
  environment: string;
};

/**
 * FILES PAST THEIR TARGET DATE. Robert's addendum of 2026-10-25, item 6:
 * "Overdue files alert the office." Sent by the overdue watch on the health
 * watch's schedule, at most once per cooldown, to the alert list (0099).
 */
export function filesOverdueAlert(input: FilesOverdueAlertInput): RenderedEmail {
  return compose(
    "ops.files_overdue",
    "operator",
    `Past the target date: ${input.total} file${input.total === 1 ? "" : "s"} on ${input.environment}`,
    {
      preheader: `${input.total} file${input.total === 1 ? " is" : "s are"} past the target date for its line and not yet sealed. Checked at ${input.checkedAt}.`,
      blocks: [
        {
          kind: "p",
          text: "These files are past the target date their line sets, counted in business days from the order, and the firm still owes the customer the work. A file waiting on the owner's repairs is not counted, because that wait is not the firm's.",
        },
        {
          kind: "details",
          title: "Past the target, oldest first",
          rows: rows(
            input.files.map((f) => [f.fileNumber, `${f.service}, due ${f.dueOn}, now ${f.status.toLowerCase()}`] as [string, string]),
          ),
        },
        {
          kind: "p",
          text: `The files list sorts by due date: ${input.filesUrl}`,
        },
        {
          kind: "note",
          text: `One email about this every ${input.cooldownHours} hours at most, while any file is past its target.`,
        },
      ],
    },
  );
}

export type ScopeReadFailedAlertInput = {
  /** The page that rendered, by path. */
  page: string;
  documentNumber: string;
  /** What the read said, or why it could not be made. */
  why: string;
  pageUrl: string;
  environment: string;
};

/**
 * A SERVICE PAGE COULD NOT READ ITS PROTOCOL'S SIGNATURE. Robert, 18:04
 * Central 2026-10-31: on a failed read the page keeps the code's in-force
 * scope, and the office is told which page. Sent from scope-live.ts when a
 * page renders, at build or on revalidation, to the alert list (0099).
 */
export function scopeReadFailedAlert(input: ScopeReadFailedAlertInput): RenderedEmail {
  return compose(
    "ops.scope_read_failed",
    "operator",
    `Signature read failed for ${input.page} on ${input.environment}`,
    {
      preheader: `${input.page} could not read the signature on ${input.documentNumber}, so it shows the scope the code records.`,
      blocks: [
        {
          kind: "p",
          text: "A service page reads its protocol's signature when it is built or refreshed. This read failed, so the page kept the scope the code records as in force. Nobody was shown the pending sentence, and nothing about ordering changed: ordering reads the signature itself and stays closed while it cannot.",
        },
        {
          kind: "details",
          title: "The read",
          rows: rows([
            ["Page", input.page],
            ["Protocol", input.documentNumber],
            ["What failed", input.why],
            ["Environment", input.environment],
          ]),
        },
        {
          kind: "p",
          text: `Check whether the signature is still live in the portal, then look at the page: ${input.pageUrl}`,
        },
        {
          kind: "note",
          text: "One email each time a page fails this read. The error is also recorded on the status page.",
        },
      ],
    },
  );
}

export type UnattachedPaymentAlertInput = {
  /** The Stripe checkout session, cs_... */
  sessionRef: string;
  /** The payment it carried, pi_..., which is what the Stripe dashboard searches by. */
  chargeRef: string;
  /** The amount, already formatted, such as "$884.00". */
  amount: string;
  /* No "received at": db-guard-audit forbids an observed time from this process's clock, and the email carries its own. */
  tasksUrl: string;
  environment: string;
};

/**
 * A PAYMENT ARRIVED WITH NOTHING TO ATTACH IT TO. Robert's answer 7 to the
 * evening report of 2026-11-17 (6963018405): a completed checkout carrying no
 * order, batch or statement id is recorded as a fault and the administrator is
 * alerted. Until then the webhook answered 200 and wrote nothing, so money had
 * moved and only a log line said so. Sent once per checkout session, to the
 * alert list (0099), beside a task that stays until somebody settles it.
 */
export function unattachedPaymentAlert(input: UnattachedPaymentAlertInput): RenderedEmail {
  return compose(
    "ops.payment_unattached",
    "operator",
    `Payment with nothing to attach it to: ${input.amount} on ${input.environment}`,
    {
      preheader: `Stripe reported a paid checkout for ${input.amount} that names no order, batch or statement. Nothing on the platform records it.`,
      blocks: [
        {
          kind: "p",
          text: "Stripe reported a completed, paid checkout that names no order, no batch and no statement. The money has moved, and nothing on the platform is attached to it: no order is marked paid, no work is released, and no refund terms are on record for it. It is recorded as a fault and as a task.",
        },
        {
          kind: "details",
          title: "The payment",
          rows: rows([
            ["Amount", input.amount],
            ["Payment in Stripe", input.chargeRef],
            ["Checkout session", input.sessionRef],
            ["Environment", input.environment],
          ]),
        },
        {
          kind: "p",
          text: `Find the payment in the Stripe dashboard by its payment reference, work out who paid and for what, and settle it there or refund it. The task stays open until somebody closes it: ${input.tasksUrl}`,
        },
        {
          kind: "note",
          text: "One email per checkout session. A second delivery of the same event from Stripe sends nothing more.",
        },
      ],
    },
  );
}

export function allTemplatesForAudit(): RenderedEmail[] {

  return [
    quoteSent({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "Q-SAMPLE-0001",
      deliverableName: "custom foundation and framing package",
      amount: "$2,400.00",
      scope: "Foundation plan and framing plan for a single story addition, with the calculations they rest on.",
      expiresOn: "November 26, 2026",
      quoteUrl: "https://254engineering.com/order/quote/Q-SAMPLE-0001?token=SAMPLE",
    }),
    /*
     * ALL THREE VARIANTS OF THE WELCOME, because the three doors say different
     * things and a registry carrying two of them would leave the third
     * unrendered, unscreenshotted, and unchecked for voice.
     *
     * The checkout one is the variant most easily got wrong, and the sample is
     * here so that a person reads it: somebody who has just paid must not be
     * sent an email that reads like a required step, or they telephone to ask
     * whether their order is stuck.
     */
    accountWelcome({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      origin: "self_service",
      link: "https://254engineering.com/account/set-password?token=SAMPLE",
      expiresIn: "7 days",
    }),
    accountWelcome({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      origin: "operator_created",
      link: "https://254engineering.com/account/set-password?token=SAMPLE",
      expiresIn: "7 days",
    }),
    accountWelcome({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      origin: "order_checkout",
      link: "https://254engineering.com/account/set-password?token=SAMPLE",
      expiresIn: "7 days",
    }),
    /*
     * BOTH WAYS A RESET CAN BE ASKED FOR, because they render different
     * sentences and a fixture that only built one would leave the other
     * unmeasured. That is the coverage question this list exists to answer, and
     * it went red naming account.password_reset the first time this template
     * shipped without an entry here, which is the inventory working.
     */
    passwordReset({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      requestedBy: "customer",
      link: "https://254engineering.com/account/set-password?token=SAMPLE",
      expiresIn: "3 days",
    }),
    passwordReset({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      requestedBy: "firm",
      link: "https://254engineering.com/account/set-password?token=SAMPLE",
      expiresIn: "3 days",
    }),
    /*
     * The three a paying customer gets. The sample figures are deliberately
     * obvious, like every other fixture here, and the null lines are not
     * decoration: they exercise the money block's absent value, which is the
     * one path where a bug prints $0.00 to somebody who paid.
     */
    orderConfirmed({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      serviceName: "Sample windstorm evaluation",
      propertyAddress: "100 Sample Street, Corpus Christi",
      placedAt: "3 September 2026 at 11:42 CT",
      lines: [
        { label: "Sample windstorm evaluation", amount: "$925.00" },
        { label: "Coastal county", amount: null },
      ],
      total: "$925.00",
      refundDisclosure:
        "If the engineer cannot seal this and nobody has attended the property, the full amount is refunded.",
      /*
       * The windstorm entry as it stands, read from the catalogue rather than
       * typed, so the sample cannot describe a deliverable the firm does not.
       */
      receives: catalogFor("windstorm-wpi-8", "completed")?.receives ?? [],
      notes: catalogFor("windstorm-wpi-8", "completed")?.notes ?? [],
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderSealed({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      sealedAt: "5 September 2026 at 16:20 CT",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderLetterReplaced({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      sealedAt: "6 September 2026 at 10:05 CT",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderLetterCopy({
      customerName: "Sample Customer",
      recipientEmail: "lender@example.com",
      propertyAddress: "100 Sample Street, Corpus Christi",
      letterUrl: "https://254engineering.com/letter/00000000-0000-4000-8000-000000000001?token=sample",
    }),
    refundFailed({
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      refundCase: "Declined after a site visit",
      amount: "$750.00",
      because: "the card issuer declined the refund",
      provider: "sample-provider",
      opsUrl: "https://254engineering.com/portal/orders?id=sample",
    }),
    techOffer({
      techName: "Sample Technician",
      techEmail: "sample.tech@254engineering.com",
      fileNumber: "254-F2026-SAMPLE",
      propertyAddress: "100 Sample Street, Corpus Christi",
      county: "Nueces",
      work: "Sample windstorm evidence capture",
      protocol: "Sample windstorm protocol v3",
      rate: "$185.00",
      closesAt: "today at 15:42 CT",
      distance: "12 miles",
      jobUrl: "https://254engineering.com/portal/jobs/sample",
    }),
    /*
     * The announcement renders under the gate even though it cannot be SENT
     * under it, which is the whole reason the refusal lives in the send path.
     * A template that refused to render could not be held to the voice, layout
     * and regulated copy checks at exactly the time somebody would be writing
     * it.
     */
    launchAnnouncement({
      name: "Sample Person",
      email: "sample@example.com",
      unsubscribeUrl: "https://254engineering.com/unsubscribe?e=sample%40example.com&t=sample",
      orderUrl: "https://254engineering.com/services",
    }),
    reviewRequest({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-B2026-000000",
      propertyAddress: "100 Sample Street, Corpus Christi",
      reviewUrl: "https://254engineering.com/review",
      unsubscribeUrl: "https://254engineering.com/unsubscribe?e=sample%40example.com&t=sample",
    }),
    /* "Email me the price" from /start, all three steps (Robert's add-on of 2026-11-15, item 14). */
    ...([1, 2, 3] as const).map((step) =>
      priceEmail({
        step,
        to: "sample@example.com",
        letterName: "Roof certification letter",
        priceLine: "$709",
        coastalNote: step === 1 ? "If the property is in one of the 14 first tier coastal counties, it is $784." : null,
        orderUrl: "https://254engineering.com/order/start/roof-inspections",
        askedOn: "November 15",
        unsubscribeUrl: "https://254engineering.com/unsubscribe?e=sample%40example.com&t=sample",
      }),
    ),
    /* A callback request, to the office (item 15), one in hours and one held for the morning. */
    callbackRequested({
      name: "Sample Person",
      phone: "(361) 555-0100",
      letterName: "Roof certification letter",
      priceLine: "$709",
      dueLine: "Due now.",
      fromAd: true,
      callListUrl: "https://254engineering.com/portal",
    }),
    callbackRequested({
      name: "Sample Person",
      phone: "(361) 555-0100",
      letterName: null,
      priceLine: null,
      dueLine: "Asked after 8 PM Central, so it is due at 8 AM.",
      fromAd: false,
      callListUrl: "https://254engineering.com/portal",
    }),
    /* The one reminder for an order started and not paid (item 16). */
    orderUnpaidReminder({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      serviceName: "Roof certification letter",
      totalLine: "$709.00",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    /*
     * The sales sequence email, every vertical in both variants, rendered by
     * the same filler the send path uses, so the audit holds the words a
     * prospect would read to the voice, layout and unsubscribe checks.
     */
    ...crmSequenceSamples(),
    orderDeclined({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      explanation:
        "The engineer could not seal this and nobody attended the property, so the full amount is refunded. You keep what the engineer found.",
      refunded: "$925.00",
      retained: null,
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    /*
     * The ordering build's customer notices (rulings Q1 to Q3, additions a and
     * b). Both money states of the cancellation render, because the pending one
     * carries a sentence the settled one does not.
     */
    orderTechnicianAccepted({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderRepairsRequired({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderCancelled({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      refunded: "$549.00",
      refundPending: false,
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    orderCancelled({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      refunded: "$549.00",
      refundPending: true,
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    refundSucceeded({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      amount: "$549.00",
      statusUrl: "https://254engineering.com/order/254-O2026-ABCDEF?token=sample",
    }),
    /* Every kind of acknowledgement, since each renders its own noun. */
    ...(["contact", "waitlist", "design", "windstorm"] as const).map((kind) =>
      inquiryAcknowledged({ kind, email: "sample@example.com" }),
    ),
    inquiryNotification({
      kind: "design",
      name: "Sample Person",
      email: "sample@example.com",
      rows: [["Deliverable", "Sample framing plan"], ["Address", "100 Sample Street, Corpus Christi"]],
      portalUrl: "https://254engineering.com/portal/inquiries",
    }),
    inquiryNotification({
      kind: "windstorm",
      name: "Sample Person",
      email: "sample@example.com",
      rows: [["County", "Nueces"], ["Address", "100 Sample Street, Corpus Christi"]],
      portalUrl: "https://254engineering.com/portal/inquiries",
    }),
    /* The roofer partner account's four (Robert, 2026-11-05; account first since his rework of 2026-11-06, 0117). */
    rooferApplicationReceived({
      ownerName: "Sample Owner",
      email: "sample@example.com",
      link: "https://254engineering.com/account/set-password?token=sample",
      expiresIn: "7 days",
    }),
    rooferApplicationNotice({
      legalName: "Sample Roofing LLC",
      ownerName: "Sample Owner",
      rows: [["Owner", "Sample Owner"], ["Phone", "361 555 0100"]],
      reviewUrl: "https://254engineering.com/portal/roofer-applications?id=00000000-0000-4000-8000-000000000000",
    }),
    rooferApplicationApproved({ ownerName: "Sample Owner", email: "sample@example.com" }),
    /* An application from before 0117, whose account opens at approval. */
    rooferApplicationApproved({
      ownerName: "Sample Owner",
      email: "sample@example.com",
      link: "https://254engineering.com/account/set-password?token=sample",
      expiresIn: "7 days",
    }),
    rooferApplicationDeclined({ ownerName: "Sample Owner", legalName: "Sample Roofing LLC", email: "sample@example.com" }),
    outstandingInformation({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      orderReference: "254-O2026-000001",
      propertyAddress: "100 Sample Street, Corpus Christi",
      items: [
        { label: "Who should the document be addressed to", when: "Before it can be sealed" },
        { label: "Gate or lockbox code", when: "Before a technician is sent" },
      ],
      holdingUp: "a technician can be sent",
      supplyUrl: "https://254engineering.com/order/254-ORD-SAMPLE?token=SAMPLE",
    }),
    /* The same request for a job with no order yet: no button, a reply instead (addendum item 4). */
    outstandingInformation({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      orderReference: null,
      propertyAddress: "102 Sample Street, Corpus Christi",
      items: [{ label: "Who should the document be addressed to", when: "Before it can be sealed" }],
      holdingUp: "it can be sealed",
      supplyUrl: null,
    }),
    jobPaymentLink({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEF",
      propertyAddress: "100 Sample Street, Corpus Christi",
      deliverableName: "WPI-8E windstorm evaluation",
      amount: "$925.00",
      payUrl: "https://254engineering.com/pay/sample",
      takenBy: "the firm",
    }),
    /* An online order that waited for travel (Robert's answer 12, 2026-11-16). */
    orderTravelPaymentLink({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEG",
      propertyAddress: "100 Sample Street, Killeen",
      deliverableName: "Foundation certification letter",
      county: "Bell",
      letterAmount: "$709.00",
      travelAmount: "$175.00",
      totalAmount: "$884.00",
      payUrl: "https://254engineering.com/pay/sample-travel",
    }),
    tripFeeLink({
      customerName: "Sample Customer",
      customerEmail: "sample@example.com",
      reference: "254-O2026-ABCDEG",
      propertyAddress: "100 Sample Street, Corpus Christi",
      amount: "$125.00",
      payUrl: "https://254engineering.com/pay/sample",
    }),
    queueAlert({
      reason: "stalled",
      headline: "The job queue is not draining",
      because: "the oldest overdue job has been waiting 22 minutes",
      pending: 34,
      overdue: 31,
      dead: 1,
      oldestOverdueMinutes: 22,
      worst: [{ kind: "email.send", pending: 28, dead: 1 }],
      checkedAt: "2026-09-06T21:00:00.000Z",
      cooldownMinutes: 60,
      statusUrl: "https://254engineering.com/portal/status",
      environment: "production",
    }),
    unreleasedPaymentsAlert({
      payments: [
        { reference: "254-ORD-0042", minutes: 31, attempts: 2, lastError: "the order confirmation could not be queued" },
        { reference: "254-ORD-0043", minutes: 18, attempts: 1, lastError: null },
      ],
      total: 2,
      afterMinutes: 15,
      cooldownMinutes: 60,
      checkedAt: "2026-10-13T05:00:00.000Z",
      dashboardUrl: "https://254engineering.com/portal",
      environment: "production",
    }),
    scopeReadFailedAlert({
      page: "/services/windstorm-wpi-8",
      documentNumber: "254-WS-001",
      why: "The signature record could not be read: canceling statement due to statement timeout",
      pageUrl: "https://254engineering.com/services/windstorm-wpi-8",
      environment: "production",
    }),
    unattachedPaymentAlert({
      sessionRef: "cs_live_a1SampleSessionReference",
      chargeRef: "pi_3SampleChargeReference",
      amount: "$884.00",
      tasksUrl: "https://254engineering.com/portal/tasks",
      environment: "production",
    }),
    filesOverdueAlert({
      files: [
        { fileNumber: "254-2026-0042", service: "Roof certification letter", dueOn: "Nov 10, 2026", status: "Under review" },
        { fileNumber: "254-2026-0047", service: "Foundation certification", dueOn: "Nov 12, 2026", status: "Dispatched" },
      ],
      total: 2,
      cooldownHours: 24,
      checkedAt: "2026-11-13T15:00:00.000Z",
      filesUrl: "https://254engineering.com/portal/files",
      environment: "production",
    }),
    errorAlert({
      kind: "rate",
      fingerprint: "/api/order-flow | route | the payment provider refused the session",
      title: "The payment provider refused the session",
      occurrences: 41,
      inWindow: 14,
      windowMinutes: 15,
      firstSeenAt: "4 September 2026 at 09:12 UTC",
      lastSeenAt: "4 September 2026 at 10:31 UTC",
      suppressed: 2,
      release: "1ca47ffb21c0",
      environment: "production",
      statusUrl: "https://254engineering.com/portal/status",
      cooldownMinutes: 60,
    }),
    outageAlert({
      outcome: "unhealthy",
      host: "https://254engineering.com",
      status: 503,
      detail: '{"ok":false}',
      checkedAt: "3 September 2026 at 13:29 UTC",
      everyMinutes: 5,
    }),
    retentionAlert({
      to: "operator@254engineering.com",
      headline: "Retention has stalled on one table",
      because: "The nightly retention run refused to delete anything from one table, because its own checks did not pass.",
      stalled: [{ table: "eng_cron_runs", because: "the rollup for 2026-09-30 counts 1,402 runs and the rows hold 1,398" }],
      reassurance: "Nothing has been deleted and nothing is at risk. The next check is in a day at the earliest.",
      statusUrl: "https://254engineering.com/portal/status",
    }),
    /*
     * Every portal notification goes out as this one template, so the audit
     * holds one thing rather than thirteen near copies of it.
     */
    opsNotification({
      to: "sample.tech@254engineering.com",
      title: "A job in Nueces County is offered to you",
      body: "1400 Sample Street, Corpus Christi. Windstorm evidence, flat rate $185.00.",
      href: "/portal/jobs",
    }),
    portalInvite({
      personName: "Sample Engineer",
      personEmail: "sample.engineer@254engineering.com",
      role: "engineer",
      setPasswordUrl: "https://254engineering.com/portal/set-password?token=sample",
      expiresAt: "in three days",
      invitedBy: "Sample Administrator",
      signInUrl: "https://254engineering.com/portal/login",
    }),
    portalPasswordReset({
      personName: "Sample Technician",
      personEmail: "sample.tech@254engineering.com",
      setPasswordUrl: "https://254engineering.com/portal/set-password?token=sample",
      expiresAt: "in three days",
      forcedByAdmin: true,
    }),
    onboardingSubmitted({
      personName: "Sample Engineer",
      personEmail: "sample.engineer@254engineering.com",
      role: "engineer",
      onboardingId: "00000000-0000-4000-8000-000000000000",
      itemCount: 8,
    }),
    onboardingInvite({
      personName: "Sample Engineer",
      personEmail: "sample.engineer@254engineering.com",
      role: "engineer",
      inviteUrl: "https://254engineering.com/onboarding/sample-token-not-a-real-invite-abcdefghij",
      expiresAt: "7 September 2026",
    }),
    onboardingItemDecision({
      personName: "Sample Technician",
      personEmail: "sample.technician@254engineering.com",
      itemLabel: "Vehicle insurance card",
      decision: "rejected",
      reason: "The card shown expired last month. Upload the current one.",
    }),
    /* Q47: the rejection with the person's fresh link, as it is sent when one could be issued. */
    onboardingItemDecision({
      personName: "Sample Technician",
      personEmail: "sample.technician@254engineering.com",
      itemLabel: "Vehicle insurance card",
      decision: "rejected",
      reason: "The card shown expired last month. Upload the current one.",
      inviteUrl: "https://254engineering.com/onboarding/sample-token-not-a-real-invite-abcdefghij",
    }),
    leadNotification({
      form: "contact",
      name: "Sample Enquirer",
      email: "sample.enquirer@254engineering.com",
      phone: "Not given",
      city: "Victoria",
      service: "Windstorm WPI-8 Certifications",
      message: "A short description of what the project needs and when.",
      landingPath: "/contact",
      referrer: "https://www.google.com/",
    }),
    leadNotification({
      form: "waitlist",
      name: "Sample Enquirer",
      email: "sample.enquirer@254engineering.com",
      city: "Rockport",
      service: "Roof Inspections and Certifications",
      landingPath: "/waitlist",
    }),
    applicationNotification({
      roleLabel: "Field Technician",
      positionTitle: "Field Inspection Technician",
      applicationId: "00000000-0000-4000-8000-000000000000",
      name: "Sample Applicant",
      email: "sample.applicant@254engineering.com",
      city: "Corpus Christi",
      sections: [
        {
          heading: "Contact",
          rows: [
            ["Full name", "Sample Applicant"],
            ["Email", "sample.applicant@254engineering.com"],
            ["Phone", "Not given"],
            ["City", "Corpus Christi"],
            ["County of residence", "Nueces"],
          ],
        },
        {
          heading: "Coverage",
          rows: [
            ["Counties willing to serve", "Nueces, San Patricio, Aransas, Refugio"],
            ["Reliable vehicle", "Yes"],
            ["Willing to climb roofs", "Yes"],
          ],
        },
        {
          heading: "Experience",
          rows: [
            ["Background", "Roofing, Insurance adjusting"],
            ["Years of relevant experience", "5 to 10 years"],
            ["FAA Part 107 drone license", "Yes"],
            ["General liability insurance", "No"],
          ],
        },
      ],
      documents: [
        {
          label: "Resume",
          filename: "resume.pdf",
          url: "https://254engineering.com/sample-signed-link",
        },
      ],
    }),
    applicantConfirmation({
      roleLabel: "Field Inspection Technician",
      name: "Sample Applicant",
      email: "sample.applicant@254engineering.com",
      applicationId: "00000000-0000-4000-8000-000000000000",
      nextStep:
        "If the fit looks right, the next step is a short call about the counties you would genuinely drive to and what you have inspected before.",
    }),
  ];
}
