import "server-only";
import { STATUS_LABEL, type FileStatus } from "./ops-files";
import { DB_NOW } from "./db-now";
import { todayInFirmCalendar } from "./firm-calendar";
import { DAY_PACK_STATUSES, inDayPack, nextCalendarDay, type DayPack, type DayPackJob } from "./field-day-rules";
import { checklistPropsFrom } from "./job-checklist-props";
import { captureHashMismatch } from "./capture-hash";
import { services } from "../content/services";
import { clockReading } from "./clock-skew";
import { CAPTURE_CLOSED_STATUSES, captureKeyProblem, evidenceWriteRefusal } from "./evidence-capture-rules";
import {
  latestRevision,
  replyRefusal,
  resubmitRefusal,
  REVISION_REPLY,
  REVISIONS_REQUESTED,
  type RevisionRound,
} from "./revision-rules";
import { VISIT_KIND_FOR, VISIT_KINDS, visitRefusal, visitState, type VisitAction, type VisitState } from "./visit-clock-rules";
import { sha256Hex } from "./evidence-fingerprint";
import { IN_FILTER_CHUNK, readEvery, readEveryIn } from "./bounded-read";
import { pushOfferTo } from "./ops-push";
import { supabaseAdmin } from "./supabase";
import type { Cents } from "./ops-money";
import { notifyTechnicianAccepted, recordTechnicianVisit } from "./ops-payments";
import { credentialBlockersFor, ownerOverrideKindsReliedOn } from "./ops-onboarding";
import { CREDENTIAL_LABEL } from "./ops-credentials";
import { isOwnerFieldTech, OWNER_OVERRIDE, OWNER_OVERRIDE_ACTION } from "./owner-override";
import { raise } from "./ops-notify";
import {
  canAttempt,
  forTechnician,
  gradeAttempt,
  type Answer,
  type CertificationRecord,
  type CheckQuestion,
  type PublicQuestion,
} from "./ops-certification";
import { writeAudit, writeAuditOrRefuse, diffOf, safeDiff } from "./ops-audit";
import { can, type Actor, holdsLicence, licenceRefusal } from "./ops-authz";
import { SYSTEM_AUTHOR, transitionFile } from "./ops-crm";
import { raiseSystemTask } from "./system-work";
import {
  canRespondToOffer,
  planDispatch,
  type DispatchPlan,
  type OfferState,
  type TechCandidate,
} from "./ops-dispatch";
import {
  captureDeleteRefusal,
  checklistState,
  type CapturedItem,
  type ChecklistState,
  type EvidenceKind,
  type ProtocolItem,
} from "./ops-evidence";
import { photoAnswerRefusal, photoAnswersFor, protocolItemRowsFor } from "./protocol-run";
import { verifiedEngineers } from "@/config/credentials";
import { licenceIsCurrentToday } from "./launch";
import { signatureStatus } from "./protocol-sign";
import { holdFor, holdRefusal } from "./dispatch-hold";
import { noAccessRefusal, noAccessState } from "./no-access";
import { orderForFileRead } from "./order-for-file";
import { headlineEntry } from "./ordering";

/**
 * The field layer: protocols, offers, evidence, and what a technician is owed.
 *
 * WHAT THIS MODULE IS AND IS NOT
 * ------------------------------
 * It is the part that touches the database. Every rule it enforces is imported
 * from ops-dispatch, ops-evidence, ops-files or ops-authz, all of which are pure
 * and all of which dispatch-audit, files-audit and roles-audit assert directly.
 *
 * A rule invented here would be a rule the suite cannot see, which is how the
 * gate loop in files-audit came to be a tautology. So the shape below is always
 * the same: load, ask the pure module, persist the answer, write the audit row.
 *
 * THE ONE THING THAT IS GENUINELY DECIDED HERE
 * --------------------------------------------
 * Concurrency. "First acceptance wins" is a rule ops-dispatch states and cannot
 * enforce, because two phones can both read "not yet assigned" in the same
 * millisecond and both be told yes. The conditional update in acceptOffer, and
 * the partial unique index behind it, are what actually decide it. That is a
 * database question and it is answered with the database.
 */

/** Request facts every audit row carries, threaded through unchanged. */
type Context = { ip?: string | null; userAgent?: string | null };

// ------------------------------------------------------------------ protocols

export type ProtocolTemplateRow = {
  id: string;
  created_at: string;
  service_slug: string;
  name: string;
  version: number;
  /*
   * 0049 added awaiting_engineer, and this union did not learn it until the
   * approval path was built. A status the database can hold and the type cannot
   * name is the same defect as `role` being typed as the three-role union while
   * the comment above it said it was not one: the type is the thing being
   * believed, and the code branches on it.
   */
  status: "draft" | "awaiting_engineer" | "published" | "retired";
  summary: string | null;
  published_at: string | null;
  authored_by: string | null;
  /** 0049. The protocol as the signed paper numbers it, or null. */
  document_number: string | null;
  /** 0049. Declared by the engineer, never inferred from the service line name. */
  requires_discipline: string | null;
  approved_by: string | null;
  approved_at: string | null;
  approved_by_license: string | null;
};

/*
 * `itemsUnreadable` is set when the template was read and its items were not.
 * Audit sweep A5, 2026-10-25: the items read used to ignore its error and hand
 * back an empty checklist, which reads as a protocol with nothing to capture.
 * Every reader that acts on the items refuses when it is set.
 */
export type ProtocolWithItems = ProtocolTemplateRow & { items: ProtocolItem[]; itemsUnreadable?: string };

/*
 * ONE STRING LITERAL, NOT A CONCATENATION, AND THAT IS LOAD BEARING RATHER
 * THAN A FORMATTING CHOICE. supabase-js reads this list as a TEMPLATE LITERAL
 * TYPE to work out the row shape. Splitting it across two lines with a `+`
 * makes it a plain string, the inference collapses to GenericStringError, and
 * every cast on a template read starts failing to compile. Found by doing it.
 */
// prettier-ignore
const TEMPLATE_COLUMNS = "id, created_at, service_slug, name, version, status, summary, published_at, authored_by, document_number, requires_discipline, approved_by, approved_at, approved_by_license";

const ITEM_COLUMNS =
  "id, template_id, sort_order, item_key, kind, label, instructions, required, unit, min_value, max_value, min_count";

/** The database row shape, mapped to what the pure module expects. */
type ProtocolItemRow = {
  id: string;
  template_id: string;
  sort_order: number;
  item_key: string;
  kind: EvidenceKind;
  label: string;
  instructions: string | null;
  required: boolean;
  unit: string | null;
  min_value: number | string | null;
  max_value: number | string | null;
  min_count: number | null;
};

/*
 * Numeric columns come back from PostgREST as strings, because a Postgres
 * numeric does not fit a JavaScript number without losing precision and the
 * driver refuses to make that choice for you. Every comparison in ops-evidence
 * is arithmetic, so the conversion happens once, here, at the boundary. A
 * string "24" compared against a number 40 with < is a comparison that quietly
 * does the wrong thing.
 */
const num = (v: number | string | null | undefined): number | null =>
  v === null || v === undefined || v === "" ? null : Number(v);

function toProtocolItem(row: ProtocolItemRow): ProtocolItem {
  return {
    id: row.id,
    itemKey: row.item_key,
    kind: row.kind,
    label: row.label,
    instructions: row.instructions,
    required: row.required,
    unit: row.unit,
    minValue: num(row.min_value),
    maxValue: num(row.max_value),
    minCount: row.min_count,
  };
}

export async function listProtocols(actor: Actor | null): Promise<ProtocolTemplateRow[]> {
  const db = supabaseAdmin();
  if (!db || !holdsLicence(actor, "protocols.author")) return [];
  const { data } = await db
    .from("eng_protocol_templates")
    .select(TEMPLATE_COLUMNS)
    .order("service_slug")
    .order("version", { ascending: false });
  return (data ?? []) as ProtocolTemplateRow[];
}

export async function getProtocol(actor: Actor | null, id: string): Promise<ProtocolWithItems | null> {
  const db = supabaseAdmin();
  if (!db || !holdsLicence(actor, "protocols.author")) return null;
  const { data } = await db.from("eng_protocol_templates").select(TEMPLATE_COLUMNS).eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: items } = await db
    .from("eng_protocol_items")
    .select(ITEM_COLUMNS)
    .eq("template_id", id)
    .order("sort_order");
  return {
    ...(data as ProtocolTemplateRow),
    items: ((items ?? []) as ProtocolItemRow[]).map(toProtocolItem),
  };
}

/**
 * Start a protocol, or start the next version of one.
 *
 * A published protocol is never edited. Files in flight are being worked to it,
 * and changing the checklist under a technician standing on a roof produces a
 * submission gate that moves while they are trying to clear it. So authoring
 * always writes a new draft, and the version number is the highest that service
 * line has seen plus one.
 */
export async function createProtocol(
  actor: Actor & { email: string },
  input: { serviceSlug: string; name: string; summary?: string | null; copyFromId?: string | null },
  context: Context = {},
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.author")) return { ok: false, error: licenceRefusal("Authoring a protocol") };

  const serviceSlug = input.serviceSlug.trim();
  const name = input.name.trim();
  if (!serviceSlug || !name) return { ok: false, error: "A protocol needs a service line and a name." };

  const { data: existing } = await db
    .from("eng_protocol_templates")
    .select("version")
    .eq("service_slug", serviceSlug)
    .order("version", { ascending: false })
    .limit(1);
  const version = ((existing?.[0]?.version as number) ?? 0) + 1;

  const { data, error } = await db
    .from("eng_protocol_templates")
    .insert({
      service_slug: serviceSlug,
      name,
      summary: input.summary?.trim() || null,
      version,
      status: "draft",
      authored_by: actor.id,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not create the protocol." };

  // Copying an earlier version is the normal way a version two begins: an
  // engineer changes two items out of fifteen, and retyping the other thirteen
  // is how the other thirteen acquire typos.
  if (input.copyFromId) {
    const { data: source } = await db
      .from("eng_protocol_items")
      .select(ITEM_COLUMNS)
      .eq("template_id", input.copyFromId)
      .order("sort_order");
    const rows = ((source ?? []) as ProtocolItemRow[]).map((r) => ({
      template_id: data.id,
      sort_order: r.sort_order,
      item_key: r.item_key,
      kind: r.kind,
      label: r.label,
      instructions: r.instructions,
      required: r.required,
      unit: r.unit,
      min_value: r.min_value,
      max_value: r.max_value,
      min_count: r.min_count,
    }));
    if (rows.length) await db.from("eng_protocol_items").insert(rows);
  }

  await writeAudit({
    actor,
    action: "protocol.create",
    entityType: "protocol",
    entityId: data.id,
    summary: `Drafted ${name} v${version} for ${serviceSlug}`,
    ...context,
  });
  return { ok: true, id: data.id };
}

export type ProtocolItemInput = {
  itemKey: string;
  kind: EvidenceKind;
  label: string;
  instructions?: string | null;
  required: boolean;
  unit?: string | null;
  minValue?: number | null;
  maxValue?: number | null;
  minCount?: number | null;
};

export async function addProtocolItem(
  actor: Actor & { email: string },
  templateId: string,
  input: ProtocolItemInput,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.author")) return { ok: false, error: licenceRefusal("Authoring a protocol") };

  const template = await getProtocol(actor, templateId);
  if (!template) return { ok: false, error: "That protocol does not exist." };
  if (template.status !== "draft") {
    return { ok: false, error: "A published protocol cannot be edited. Start the next version instead." };
  }

  const itemKey = input.itemKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  if (!itemKey) return { ok: false, error: "That item needs a key." };
  if (!input.label.trim()) return { ok: false, error: "That item needs a label a technician can read." };

  if (input.minValue != null && input.maxValue != null && input.minValue > input.maxValue) {
    return { ok: false, error: "The minimum is above the maximum, so nothing could ever satisfy it." };
  }

  const { error } = await db.from("eng_protocol_items").insert({
    template_id: templateId,
    sort_order: template.items.length,
    item_key: itemKey,
    kind: input.kind,
    label: input.label.trim(),
    instructions: input.instructions?.trim() || null,
    required: input.required,
    unit: input.unit?.trim() || null,
    min_value: input.minValue ?? null,
    max_value: input.maxValue ?? null,
    min_count: input.kind === "photo" ? (input.minCount ?? null) : null,
  });
  if (error) {
    return {
      ok: false,
      error: /duplicate key/i.test(error.message)
        ? `This protocol already has an item keyed ${itemKey}.`
        : error.message,
    };
  }

  await writeAudit({
    actor,
    action: "protocol.item_add",
    entityType: "protocol",
    entityId: templateId,
    summary: `Added ${input.label.trim()} to ${template.name} v${template.version}`,
    ...context,
  });
  return { ok: true };
}

export async function removeProtocolItem(
  actor: Actor & { email: string },
  templateId: string,
  itemId: string,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.author")) return { ok: false, error: licenceRefusal("Authoring a protocol") };

  const template = await getProtocol(actor, templateId);
  if (!template) return { ok: false, error: "That protocol does not exist." };
  if (template.status !== "draft") {
    return { ok: false, error: "A published protocol cannot be edited. Start the next version instead." };
  }

  const { error } = await db.from("eng_protocol_items").delete().eq("id", itemId).eq("template_id", templateId);
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actor,
    action: "protocol.item_remove",
    entityType: "protocol",
    entityId: templateId,
    summary: `Removed an item from ${template.name} v${template.version}`,
    ...context,
  });
  return { ok: true };
}

/**
 * ===========================================================================
 * APPROVING A PROTOCOL, WHICH IS THE MOMENT IT BECOMES USABLE BY DISPATCH.
 * ===========================================================================
 *
 * THIS REPLACES `publishProtocol`, WHICH HAD BEEN UNABLE TO SUCCEED SINCE 0049
 * REACHED PRODUCTION ON 2026-09-17, and that is worth writing down rather than
 * quietly fixing.
 *
 * It updated status to 'published' and set `published_at`, and it set no
 * approver. 0049 added `eng_protocol_templates_published_is_approved_ck`, which
 * requires a published row to name who approved it and when. Every call was
 * refused by the database. `seed-field-demo` was taught the approval columns in
 * the same week and this path was not: one fact with two homes, and the one
 * nobody looked at is the one that drifted.
 *
 * Nothing on the board could see it, and nothing should have been able to.
 * Approving a protocol is an act by a named engineer in his own session, so
 * there is no live fixture that performs one and the operator's limits say
 * outright there must not be. It was found by reading this file against the
 * migration.
 *
 * WHAT THIS FUNCTION IS. Operator ruling, 2026-09-19: "Seed the 51 items on
 * approval. That is not approving on his behalf; it is his approval taking
 * effect. A protocol that is approved and whose items do not exist is approved
 * in name only."
 *
 * So the approval and the seeding are one call into one transaction, and 0052's
 * `eng_approve_protocol` is that transaction. The checks below are NOT the
 * enforcement. Every one of them is also enforced in the database, and this
 * function exists to give a person a sentence rather than a constraint name.
 * If these two ever disagree, the database wins and the screen is wrong.
 *
 * THE ITEMS ARE NEVER A PARAMETER, which is the operator's second condition
 * made structural rather than trusted. A caller cannot supply a checklist. The
 * rows are derived here from the registry, which is verified verbatim against
 * the signed PDF by `protocol-registry-audit`, and the mapping is asserted in
 * both directions by `protocol-run-audit`.
 */
export async function approveProtocol(
  actor: Actor & { email: string },
  id: string,
  context: Context = {},
): Promise<{ ok: true; items: number } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.publish")) return { ok: false, error: licenceRefusal("Approving a protocol") };

  const template = await getProtocol(actor, id);
  if (!template) return { ok: false, error: "That protocol does not exist." };
  if (template.status === "published") return { ok: false, error: "That protocol is already in force." };
  if (template.status === "draft") {
    return {
      ok: false,
      error:
        "That protocol is a draft, which means the engineer has not signed the document. " +
        "Record the signature date first.",
    };
  }
  if (template.status !== "awaiting_engineer") {
    return { ok: false, error: `A protocol is approved from awaiting_engineer, and this one is ${template.status}.` };
  }

  /*
   * THE APPROVER IS THE ENGINEER ON THE REGISTER, READ OFF HIS OWN PROFILE.
   *
   * Holding `protocols.publish` is not enough and never was. That grant says
   * the platform lets this account approve; the register says Texas lets this
   * person be answerable for it. An administrator holding the grant approving a
   * service line for sale is exactly the thing launch-readiness.ts refuses in
   * writing, and until now nothing enforced it.
   *
   * The licence is read from the PROFILE rather than taken from the actor,
   * because the actor carries a role and a grant set and no licence, and a
   * licence number typed into a form would be the second home this repository
   * keeps finding.
   */
  const { data: profile } = await db
    .from("eng_profiles")
    .select("license_number, display_name")
    .eq("id", actor.id)
    .maybeSingle();
  const licence = ((profile?.license_number as string | null) ?? "").trim();
  const onRegister = licence ? verifiedEngineers.find((e) => e.licenseNumber === licence) ?? null : null;
  if (!onRegister) {
    return {
      ok: false,
      error:
        "Only an engineer on the firm's register may approve a protocol, and this account carries no " +
        "license number that the register holds. Approving a service line for sale is an act somebody " +
        "is answerable for by name.",
    };
  }
  /* Today on the firm's calendar, through launch.ts, the one file declared to read it (audit finding F6, 2026-10-24). */
  if (!licenceIsCurrentToday(onRegister.expires)) {
    return {
      ok: false,
      error: `The register has no current expiry for license ${licence}, and an unrecorded expiry is not a current license.`,
    };
  }

  /*
   * AND HIS DECLARED COMPETENCE COVERS WHAT THE PROTOCOL REQUIRES. The rule is
   * protocol-gate's, called rather than restated, because a second copy of it
   * here is a second answer to one question.
   */
  const required = template.requires_discipline;
  if (required === null) {
    return {
      ok: false,
      error:
        "This protocol has not declared the discipline it requires, so nothing can check that the " +
        "approving engineer covers it. Whether this is structural work is the engineer's answer rather " +
        "than a reading of the service line's name.",
    };
  }
  if (!onRegister.sealsOnly.includes(required)) {
    return {
      ok: false,
      error:
        `This protocol requires competence in ${required}, and the register records that ` +
        `${onRegister.name} seals ${onRegister.sealsOnly.join(", ") || "nothing"}.`,
    };
  }

  /*
   * THE ITEMS, DERIVED. A protocol row whose document number this repository
   * does not hold has no signed checklist to derive from, and seeding it with
   * something plausible is the forgery the whole gate exists to prevent.
   */
  const documentNumber = template.document_number;
  const items = protocolItemRowsFor(documentNumber);
  if (items === null || items.length === 0) {
    return {
      ok: false,
      error:
        documentNumber === null
          ? "This protocol row names no document number, so its items cannot be derived from a signed document."
          : `${documentNumber} is not in this platform's protocol registry, so its items cannot be derived ` +
            "from the signed document. Nothing will be invented for it.",
    };
  }

  const { error } = await db.rpc("eng_approve_protocol", {
    p_template_id: id,
    p_approved_by: actor.id,
    p_license: licence,
    p_items: items,
  });
  if (error) return { ok: false, error: error.message };

  /*
   * THE AUDIT ROW IS WRITTEN AFTER THE TRANSACTION RATHER THAN INSIDE IT, and
   * that is a known asymmetry rather than an oversight. eng_audit_events is
   * append only and a failed approval writes nothing, so the risk is a
   * successful approval whose audit row fails to write, which leaves the
   * approval real and unlogged. Moving the audit into the function would fix
   * that and would put the audit trail's shape inside a migration, where the
   * writeAudit helper's redaction rules cannot reach it. Recorded in BACKLOG.md
   * rather than decided here.
   */
  await writeAudit({
    actor,
    action: "protocol.approve",
    entityType: "protocol",
    entityId: id,
    summary:
      `Approved ${template.name} v${template.version} for ${template.service_slug}, ` +
      `${documentNumber}, and seeded its ${items.length} items`,
    diff: safeDiff(diffOf({ status: template.status }, { status: "published" })),
    ...context,
  });
  return { ok: true, items: items.length };
}

/**
 * The tier a job was ordered at, from its newest order, or null when it has no
 * order (a job taken over the telephone) or the read failed. Null is not a
 * tier: on a line with one protocol it changes nothing, and on a line with two
 * publishedProtocolFor refuses rather than guess (0096).
 */
export async function tierForFile(fileId: string): Promise<string | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data, error } = await db
    .from("eng_service_orders")
    .select("tier")
    .eq("file_id", fileId)
    .eq("kind", "job")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) return null;
  return (data?.[0]?.tier as string | null | undefined) ?? null;
}

/**
 * The published protocol for a service line and tier, or nothing.
 *
 * BY TIER SINCE 0096. Robert's answer 12 of 2026-10-26: windstorm-wpi-8 keeps
 * 254-WS-001 in force for completed construction and puts 254-WP-001 in force
 * for ongoing, so the line can hold two published protocols. With one published
 * record the answer is that record, exactly as before (unless a tier is asked
 * for and the record names another). With two, the job's tier decides, and no
 * tier is no answer: dispatch refuses rather than guessing which protocol a
 * job runs under.
 */
export async function publishedProtocolFor(serviceSlug: string, tier: string | null = null): Promise<ProtocolWithItems | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data: published } = await db
    .from("eng_protocol_templates")
    .select(`${TEMPLATE_COLUMNS}, service_tier`)
    .eq("service_slug", serviceSlug)
    .eq("status", "published")
    .order("version", { ascending: false })
    .limit(10);
  const inForce = (published ?? []) as unknown as (ProtocolTemplateRow & { service_tier: string | null })[];
  const data =
    inForce.length <= 1
      ? inForce[0] && (tier === null || inForce[0].service_tier === null || inForce[0].service_tier === tier)
        ? inForce[0]
        : null
      : tier === null
        ? null
        : (inForce.find((r) => r.service_tier === tier) ?? null);
  if (!data) return null;
  /*
   * A RECORD PUT IN FORCE BY A PORTAL SIGNATURE (0081) IS IN FORCE ONLY WHILE
   * THAT SIGNATURE COVERS THE TEXT IN CODE. Voiding it moves the record to
   * `voided` at the database; a transcription changed after signing cannot,
   * because the database cannot read the code, so the signature is asked here,
   * as every money door asks it (src/lib/line-gate.ts). Ruling 11's closing
   * direction: no deploy needed to close. A failed read is not a signature.
   */
  const { data: signedBy, error: signedByError } = await db
    .from("eng_protocol_templates")
    .select("signed_by_seal_act_id, version_label")
    .eq("id", (data as ProtocolTemplateRow).id)
    .maybeSingle();
  if (signedByError) return null;
  if (signedBy?.signed_by_seal_act_id) {
    const documentNumber = (data as ProtocolTemplateRow).document_number;
    const status = documentNumber
      ? await signatureStatus(documentNumber, signedBy.version_label as string)
      : ({ state: "unknown" } as const);
    if (status.state !== "signed") return null;
  }
  const { data: items, error: itemsError } = await db
    .from("eng_protocol_items")
    .select(ITEM_COLUMNS)
    .eq("template_id", (data as ProtocolTemplateRow).id)
    .order("sort_order");
  return {
    ...(data as ProtocolTemplateRow),
    items: ((items ?? []) as ProtocolItemRow[]).map(toProtocolItem),
    ...(itemsError ? { itemsUnreadable: `the protocol's checklist items could not be read (${itemsError.message})` } : {}),
  };
}

// ------------------------------------------------------------------- dispatch

export type DispatchContext = {
  plan: DispatchPlan;
  protocol: ProtocolWithItems | null;
  /** Null when there is no rate OR when this actor is not shown it: read rateSet and rateVisible. */
  feeCents: number | null;
  /** Whether the schedule holds a rate for this line, which an offer needs. */
  rateSet: boolean;
  /** pricing.read_tech_rate. Without it every figure in this context is null. */
  rateVisible: boolean;
  /** True when no candidate has coordinates, so the ranking is load and name only. */
  proximityUnavailable: boolean;
  /** Whether the PROPERTY has coordinates, so the screen can say which side is missing. */
  propertyLocated: boolean;
  alreadyOffered: { techId: string; state: OfferState }[];
  /*
   * What could not be read, in a sentence, or null. Section 6 of Robert's audit
   * of 2026-10-24 (class A, severity 2): the technicians, their certifications,
   * their open jobs and the offers already sent were read with their errors
   * ignored. A failed open-jobs read made every technician look free, so a busy
   * one ranked first, and a failed offers read showed nobody offered. When set,
   * the plan offers nobody and sending refuses.
   */
  unreadable: string | null;
};

/** The technicians the platform could consider, with their live open job counts, and what could not be read. */
async function candidateTechs(): Promise<{ candidates: TechCandidate[]; unreadable: string[] }> {
  const db = supabaseAdmin();
  if (!db) return { candidates: [], unreadable: ["the database is not configured"] };
  const unreadable: string[] = [];

  const { data: profiles, error: profilesError } = await db
    .from("eng_profiles")
    .select("id, display_name, status, coverage_counties, base_lat, base_lng")
    .eq("role", "field_tech");
  if (profilesError) return { candidates: [], unreadable: ["the technicians could not be read"] };
  if (!profiles?.length) return { candidates: [], unreadable };

  const ids = profiles.map((p) => p.id as string);

  const { data: certs, error: certsError } = await db
    .from("eng_certifications")
    .select("profile_id, service_slug")
    .in("profile_id", ids)
    .eq("status", "certified");
  if (certsError) unreadable.push("their certifications could not be read");

  /*
   * Phase 3's fourth gate. Computed here rather than inside planDispatch so that
   * module never has to know what today is: every expiry rule in
   * ops-credentials is tested at a date of the caller's choosing, and a pure
   * function that reads the clock cannot be.
   */
  const blockersBy = await credentialBlockersFor(ids);

  /*
   * Open jobs means assigned and not finished. Delivered, closed and cancelled
   * files are not load; a technician holding four delivered files is holding
   * nothing.
   */
  const { data: open, error: openError } = await db
    .from("eng_files")
    .select("assigned_tech_id")
    .in("assigned_tech_id", ids)
    .in("status", ["dispatched", "evidence_in_progress", "revisions_requested"]);
  if (openError) unreadable.push("their open jobs could not be read, so nobody's load is known");

  const loadBy = new Map<string, number>();
  for (const row of open ?? []) {
    const id = row.assigned_tech_id as string;
    loadBy.set(id, (loadBy.get(id) ?? 0) + 1);
  }
  const certBy = new Map<string, string[]>();
  for (const row of certs ?? []) {
    const id = row.profile_id as string;
    certBy.set(id, [...(certBy.get(id) ?? []), row.service_slug as string]);
  }

  const candidates = profiles.map((p) => ({
    id: p.id as string,
    displayName: p.display_name as string,
    status: p.status as TechCandidate["status"],
    coverageCounties: (p.coverage_counties as string[]) ?? [],
    certifiedFor: certBy.get(p.id as string) ?? [],
    credentialBlockers: blockersBy.get(p.id as string) ?? [],
    openJobs: loadBy.get(p.id as string) ?? 0,
    baseLat: num(p.base_lat as number | string | null),
    baseLng: num(p.base_lng as number | string | null),
  }));
  return { candidates, unreadable };
}

/**
 * ===========================================================================
 * WHO COULD TAKE THIS JOB, ASKED BEFORE IT IS TAKEN. The Killeen call, item 1
 * (Robert, 2026-11-14): "when no certified technician covers the property's
 * county, say so on the intake screen before the job is taken".
 * ===========================================================================
 *
 * The same candidates and the same plan dispatch uses (candidateTechs and
 * planDispatch), for a county and a line rather than a file, so the intake and
 * dispatch cannot disagree about who is eligible. No property is located yet,
 * so there is no distance here, and none is invented: the nearest technician
 * by miles is the dispatch screen's, once the file exists.
 *
 * What it answers: how many could be offered the job, and when none can, the
 * technicians certified for the line who would be eligible if they covered the
 * county, with the counties they do cover, which is what an administrator
 * needs to add the county in one step. Names are for offers.dispatch alone,
 * the grant that decides who is offered work; anybody else gets the sentence.
 */
export type CoveragePreview =
  | { known: false; why: string }
  | {
      known: true;
      county: string;
      eligible: number;
      /** Certified for the line and otherwise clear, but not covering this county. Empty without offers.dispatch. */
      couldCover: { id: string; displayName: string; covers: string[] }[];
      /** Certified for the line and covering it, held back by something else (credentials, account). */
      blocked: { displayName: string; reason: string }[];
    };

export async function coveragePreview(actor: Actor | null, serviceSlug: string, county: string): Promise<CoveragePreview> {
  if (!actor || !(can(actor, "files.create") || can(actor, "offers.dispatch"))) return { known: false, why: "Your role does not take jobs." };
  if (!county.trim()) return { known: false, why: "Choose the county first." };
  const { candidates, unreadable } = await candidateTechs();
  if (unreadable.length) return { known: false, why: `Who covers ${county} County could not be read: ${unreadable.join("; ")}.` };
  const plan = planDispatch({ county, serviceSlug, lat: null, lng: null }, candidates, null);
  const names = can(actor, "offers.dispatch");
  const certified = candidates.filter((c) => c.status === "active" && c.certifiedFor.includes(serviceSlug));
  const coversIt = (c: TechCandidate) => c.coverageCounties.some((x) => x.trim().toLowerCase() === county.trim().toLowerCase());
  return {
    known: true,
    county,
    eligible: plan.offers.length,
    couldCover: names
      ? certified.filter((c) => !coversIt(c) && !(c.credentialBlockers?.length)).map((c) => ({ id: c.id, displayName: c.displayName, covers: c.coverageCounties }))
      : [],
    blocked: names
      ? plan.ineligible.filter((i) => certified.some((c) => c.id === i.id && coversIt(c))).map((i) => ({ displayName: i.displayName, reason: i.reason }))
      : [],
  };
}

/** What a technician is paid for this service line, from the effective dated schedule. */
async function techFeeFor(serviceSlug: string): Promise<number | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  /* The firm's day, not UTC's (field audit F17, 2026-11-02): a rate effective tomorrow does not apply from 7 PM Central today. */
  const today = todayInFirmCalendar();
  const { data } = await db
    .from("eng_fee_schedule")
    .select("amount_cents, effective_from, effective_to")
    .eq("kind", "tech_pay")
    .eq("service_slug", serviceSlug)
    .lte("effective_from", today)
    .order("effective_from", { ascending: false })
    .limit(5);
  const live = (data ?? []).find((r) => !r.effective_to || (r.effective_to as string) >= today);
  return live ? Number(live.amount_cents) : null;
}

/**
 * Everything the dispatch screen needs to show, without deciding anything.
 *
 * The plan comes from planDispatch, which is pure and audited. This function's
 * only judgment is which candidates to load and what the fee is.
 */
export async function dispatchContext(
  actor: Actor | null,
  file: { id: string; county: string; service_slug: string; latitude: number | string | null; longitude: number | string | null },
): Promise<DispatchContext | null> {
  const db = supabaseAdmin();
  if (!db || !can(actor, "offers.dispatch")) return null;

  const { candidates, unreadable } = await candidateTechs();
  const { data: offers, error: offersError } = await db
    .from("eng_assignments")
    .select("tech_id, state")
    .eq("file_id", file.id);
  if (offersError) unreadable.push("the offers already sent for this file could not be read");
  const feeCents = await techFeeFor(file.service_slug);
  /* Over nobody when anything could not be read: a plan on part of the facts is not offered. */
  const plan = planDispatch(
    {
      county: file.county,
      serviceSlug: file.service_slug,
      lat: num(file.latitude),
      lng: num(file.longitude),
    },
    unreadable.length ? [] : candidates,
    feeCents,
  );

  /*
   * THE RATE IS SHOWN TO pricing.read_tech_rate ALONE. Operator ruling,
   * 2026-10-20: neither staff level sees technician pay. Redacted here, at the
   * one place the panel and the intake read it from, rather than in the panel,
   * so no response carries the figure to a screen that merely declines to draw
   * it. rateSet still says whether one exists, because "no rate in the
   * schedule" and "a rate you are not shown" are different facts and the
   * first one stops the offer.
   */
  const rateVisible = can(actor, "pricing.read_tech_rate");
  return {
    plan: rateVisible ? plan : { ...plan, offers: plan.offers.map((o) => ({ ...o, amountCents: null })) },
    protocol: await publishedProtocolFor(file.service_slug, await tierForFile(file.id)),
    feeCents: rateVisible ? feeCents : null,
    rateSet: offerRateRefusal(feeCents) === null,
    rateVisible,
    proximityUnavailable: plan.offers.length > 0 && plan.offers.every((o) => o.distanceMiles === null),
    propertyLocated: num(file.latitude) !== null && num(file.longitude) !== null,
    alreadyOffered: (offers ?? []).map((o) => ({ techId: o.tech_id as string, state: o.state as OfferState })),
    unreadable: unreadable.length ? `Nothing can be offered right now: ${unreadable.join("; ")}. Try again in a minute.` : null,
  };
}

/*
 * NO OFFER WITHOUT A RATE. Operator ruling, 2026-10-10 (decision 3). An offer
 * with no rate could already not be ACCEPTED (acceptOffer, 2026-10-10), but it
 * could still be SENT: a technician was shown a job with "None yet" for pay and
 * could do nothing with it. The rate is the technician fee for the line from the
 * effective-dated schedule; with none in force, nothing is sent. A pure rule so
 * the proof can ask it directly; sendOffers asks it before any offer is written.
 */
export function offerRateRefusal(feeCents: number | null): string | null {
  return feeCents === null || !Number.isFinite(feeCents) || feeCents <= 0
    ? "No technician rate is set for this service line, so no offer was sent. An offer has to say what " +
        "the job pays. Set the line's technician fee, then dispatch."
    : null;
}

/**
 * Send offers.
 *
 * The file is NOT moved to dispatched here. It moves when somebody accepts,
 * because a file marked dispatched with nobody on it is the exact lie the status
 * column exists to prevent.
 */
export async function sendOffers(
  actor: Actor & { email: string },
  fileId: string,
  techIds: string[],
  options: { expiresInHours?: number } = {},
  context: Context = {},
): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!can(actor, "offers.dispatch")) return { ok: false, error: "Your role cannot dispatch." };
  if (techIds.length === 0) return { ok: false, error: "Choose at least one technician." };

  const { data: file } = await db
    .from("eng_files")
    .select("id, file_number, property_address, county, service_slug, latitude, longitude, status, assigned_tech_id")
    .eq("id", fileId)
    .maybeSingle();
  if (!file) return { ok: false, error: "That file does not exist." };
  if (file.assigned_tech_id) return { ok: false, error: "That file already has a technician." };

  /*
   * THE STATUS RULE LIVED IN THE SCREEN, WHICH IS NOT THE PLATFORM.
   *
   * Phase 12 Section 4, Section 2. This function selected `status` and never
   * read it. The Files page only rendered the dispatch panel when a file was
   * in needs_dispatch, and that was the entire rule: a UI condition, in one
   * component, guarding a function anybody could call.
   *
   * So sendOffers would happily offer a SEALED file to technicians. Sealed
   * means a Professional Engineer has already put their seal on the work.
   * Dispatching it sends field technicians out to inspect a job that is
   * finished, against a protocol whose evidence has already been reviewed,
   * and it does it in the firm's name. The same hole accepted delivered,
   * closed, cancelled and refused.
   *
   * It was found by BUILDING THE BULK PATH. Bulk dispatch calls this
   * function directly, as it must, and the moment it did the screen's rule
   * stopped applying. That is what Section 2 is about: a bulk operation does
   * not introduce the danger, it REMOVES the accident that was containing
   * it, and a rule kept in a component is a rule that was always one caller
   * away from not existing.
   *
   * The refusal is here, once, so every caller inherits it: the panel, the
   * bulk review, and whatever calls it next.
   */
  if (file.status !== "needs_dispatch") {
    return {
      ok: false,
      error:
        `That file is ${STATUS_LABEL[file.status as FileStatus] ?? file.status}, not waiting for dispatch. ` +
        "Offers are only sent for a file in Needs dispatch.",
    };
  }

  /*
   * HELD FOR THE ENGINEER, operator ruling 1 of 2026-10-07: a yes to RC-001's
   * questions 8 to 12 holds the job here until the engineer records accept or
   * decline. A failed read of the hold refuses too. See dispatch-hold.ts.
   */
  const heldBy = holdRefusal(await holdFor(fileId));
  if (heldBy) return { ok: false, error: heldBy };

  /*
   * HELD FOR AN UNPAID TRIP FEE (0134, Robert's answers 7 to 10 of
   * 2026-11-14): a visit the technician could not get into is booked again
   * only once its trip fee is paid. A failed read refuses too. See no-access.ts.
   */
  const tripHeld = noAccessRefusal(await noAccessState(fileId));
  if (tripHeld) return { ok: false, error: tripHeld };

  const protocol = await publishedProtocolFor(file.service_slug as string, await tierForFile(fileId));
  if (!protocol) {
    return {
      ok: false,
      error:
        "No published protocol exists for this service line. A technician accepting this job would " +
        "open an empty checklist, so dispatch is blocked until an engineer publishes one.",
    };
  }
  if (protocol.itemsUnreadable) {
    return { ok: false, error: `Nothing was dispatched: ${protocol.itemsUnreadable}, and a technician would open an empty checklist. Try again in a minute.` };
  }

  /*
   * The plan is recomputed rather than trusted from the form. The screen that
   * offered these technicians was rendered at some earlier moment, and a
   * certification revoked in between is exactly the case this check exists for.
   */
  const ctx = await dispatchContext(actor, file as never);
  if (!ctx) return { ok: false, error: "Could not plan this dispatch." };
  if (ctx.unreadable) return { ok: false, error: ctx.unreadable };

  /*
   * NO OFFER WITHOUT A RATE. Operator ruling, 2026-10-10 (decision 3). An offer
   * with no rate could already not be ACCEPTED (acceptOffer, 2026-10-10), but it
   * could still be SENT: a technician was shown a job with "None yet" for pay
   * and could do nothing with it. The rate is the technician fee for this line
   * from the effective-dated schedule; with none in force, nothing is sent.
   */
  const noRate = offerRateRefusal(ctx.feeCents);
  if (noRate) return { ok: false, error: noRate };
  const eligible = new Map(ctx.plan.offers.map((o) => [o.techId, o]));

  const rejected = techIds.filter((id) => !eligible.has(id));
  if (rejected.length) {
    const why = ctx.plan.ineligible.find((i) => rejected.includes(i.id));
    return {
      ok: false,
      error: why
        ? `${why.displayName} is no longer eligible: ${why.reason}`
        : "One of those technicians is no longer eligible for this job.",
    };
  }

  /*
   * THE OWNER OVERRIDE AT DISPATCH, operator ruling 2026-10-19
   * (src/lib/owner-override.ts). The owner's field technician profile is not
   * held to the driver licence and vehicle insurance. When an offer to him is
   * eligible ONLY because of that, the use is recorded here, BEFORE any offer is
   * written, through writeAuditOrRefuse: an override that could not be recorded
   * is a dispatch that does not happen. An offer he would have been eligible
   * for anyway writes nothing, because the override was not used.
   */
  for (const id of techIds.filter((t) => isOwnerFieldTech(t))) {
    const reliedOn = await ownerOverrideKindsReliedOn(id);
    if (reliedOn === null) return { ok: false, error: "The owner override could not be checked, so no offer was sent." };
    if (reliedOn.length === 0) continue;
    const used = await writeAuditOrRefuse({
      actor,
      action: OWNER_OVERRIDE_ACTION,
      entityType: "file",
      entityId: fileId,
      summary: `Owner override used: offered ${file.file_number} without ${reliedOn.map((k) => CREDENTIAL_LABEL[k]).join(" or ")} on file`,
      diff: { override: "dispatch_credentials", act: "offers.send", tech_id: id, kinds: reliedOn, ruled_on: OWNER_OVERRIDE.ruledOn },
      ...context,
    });
    if (!used.ok) return { ok: false, error: used.error };
  }

  const expiresAt = options.expiresInHours
    ? new Date(Date.now() + options.expiresInHours * 3600_000).toISOString()
    : null;

  const rows = techIds.map((id) => {
    const offer = eligible.get(id)!;
    return {
      file_id: fileId,
      tech_id: id,
      state: "offered",
      rank: offer.rank,
      distance_miles: offer.distanceMiles,
      offer_amount_cents: offer.amountCents,
      expires_at: expiresAt,
      offered_by: actor.id,
    };
  });

  /*
   * THE PROTOCOL THE FILE RUNS UNDER IS PINNED FIRST, AND A FAILED PIN SENDS
   * NOTHING. Robert's ruling Q6, 2026-11-02 (audit field F13). The pin's
   * result was discarded after the offers were written, so a failed write
   * left a dispatched file naming no protocol: the technician saw a checklist
   * by fallback, and the letter later refused "This file records no protocol
   * it was run under". The version a file ran under is the one its letter
   * prints, so it is written before anybody is offered the job.
   */
  const { data: pinned, error: pinError } = await db
    .from("eng_files")
    .update({ protocol_template_id: protocol.id })
    .eq("id", fileId)
    .select("id");
  if (pinError) return { ok: false, error: `The protocol this file runs under could not be recorded, so nobody was offered it: ${pinError.message}` };
  if (!pinned?.length) return { ok: false, error: "The file could not be found to record its protocol, so nobody was offered it." };

  // upsert rather than insert: re-offering a job to somebody who declined it
  // earlier is a normal thing an operator does after a phone call.
  const { error } = await db.from("eng_assignments").upsert(rows, { onConflict: "file_id,tech_id" });
  if (error) return { ok: false, error: error.message };

  await db.from("eng_file_events").insert({
    file_id: fileId,
    actor_id: actor.id,
    kind: "dispatch",
    body: `Offered to ${techIds.length} technician${techIds.length === 1 ? "" : "s"} at ${
      ctx.feeCents === null ? "no scheduled rate" : `$${(ctx.feeCents / 100).toFixed(2)}`
    }.`,
  });

  /*
   * Everybody offered the job is told. This is the notification the whole field
   * half of the platform exists to deliver: without it a technician has to keep
   * the portal open to find out there is work.
   */
  for (const id of techIds) {
    const offer = eligible.get(id)!;
    await raise({
      profileId: id,
      role: "field_tech",
      kind: "offer.received",
      title: `A job in ${file.county} County is offered to you`,
      body: `${file.property_address}${
        offer.amountCents === null ? "" : `, flat rate $${(offer.amountCents / 100).toFixed(2)}`
      }.`,
      /*
       * The job itself, not the list (walk 2, 2026-11-15). The job's page has
       * carried the offer's own controls since Robert's answer 3 of 2026-11-12,
       * "opened from a notification or a link", and this is that notification.
       * Proved by scripts/proofs/an-offer-notification-opens-the-job.mjs.
       */
      href: `/portal/jobs/${fileId}`,
      entityType: "file",
      entityId: fileId,
    });
    /*
     * And a push to his phone, beside the notification above and never in its
     * place (Robert's T9, answers 6 and 7 of 2026-11-07). The push carries no
     * payload; the phone asks what to show and is told county and service
     * only. Best effort: a push service that is down changes nothing here.
     */
    await pushOfferTo(id, {
      county: (file.county as string | null) ?? null,
      serviceName: services.find((s) => s.slug === file.service_slug)?.name ?? null,
    }).catch(() => null);
  }

  await writeAudit({
    actor,
    action: "offers.send",
    entityType: "file",
    entityId: fileId,
    summary: `${file.file_number}: offered to ${techIds.length} technician${techIds.length === 1 ? "" : "s"}`,
    ...context,
  });

  return { ok: true, sent: rows.length };
}

// --------------------------------------------------------------------- offers

export type OfferRow = {
  id: string;
  file_id: string;
  tech_id: string;
  state: OfferState;
  rank: number | null;
  distance_miles: number | string | null;
  offer_amount_cents: number | null;
  offered_at: string;
  expires_at: string | null;
  file: {
    file_number: string;
    property_address: string;
    city: string | null;
    county: string;
    service_slug: string;
    status: string;
    twia_county: boolean;
    evidence_due_at: string | null;
    assigned_tech_id: string | null;
  } | null;
};

const OFFER_COLUMNS = `
  id, file_id, tech_id, state, rank, distance_miles, offer_amount_cents, offered_at, expires_at,
  file:eng_files!eng_assignments_file_id_fkey (
    file_number, property_address, city, county, service_slug, status, twia_county,
    evidence_due_at, assigned_tech_id
  )
`;

/**
 * A technician's own offers and jobs.
 *
 * An admin passing a techId reads somebody else's, which is what the roster
 * needs. A technician can only ever read their own, and passing another id is
 * ignored rather than refused, because the only way to reach this with somebody
 * else's id as a tech is a hand written request.
 */
export async function listOffers(
  actor: Actor | null,
  techId?: string,
): Promise<OfferRow[]> {
  const db = supabaseAdmin();
  if (!db || !actor) return [];
  if (!can(actor, "offers.list_own")) return [];

  const read = await listOffersRead(actor, techId);
  return read.ok ? read.rows : [];
}

/**
 * EVERY OFFER, AND A FAILED READ SAID. Office-ready table, 2026-11-13. This
 * read stopped at the newest 100 assignments with `.limit(100)`, so a
 * technician's older work fell off the screen without a word, and a failed read
 * came back as no offers, which /portal/jobs drew as "No offers right now". It
 * now reads every assignment through readEvery and returns the error, so the
 * screen can say it.
 */
export async function listOffersRead(
  actor: Actor | null,
  techId?: string,
): Promise<{ ok: true; rows: OfferRow[] } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!actor || !can(actor, "offers.list_own")) return { ok: true, rows: [] };

  const subject = actor.role === "admin" && techId ? techId : actor.id;
  const read = await readEvery((from, to) =>
    db
      .from("eng_assignments")
      .select(OFFER_COLUMNS)
      .eq("tech_id", subject)
      .order("offered_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, to),
  );
  if (!read.ok) return { ok: false, error: read.error };
  /* The same cast the capped read made: the joined file is one row, typed by the client as an array. */
  return { ok: true, rows: (read.rows as unknown as OfferRow[]).filter((o) => o.file !== null) };
}

/**
 * Whether the technician an offer names may take it now: certified for the
 * line, and no credential blocking dispatch, read the way candidateTechs reads
 * them (credentialBlockersFor carries the owner's named exemption unchanged).
 * Robert's ruling Q6, 2026-11-02 (audit field F6). A failed read refuses.
 */
export async function eligibleToAccept(
  techId: string,
  serviceSlug: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  const { data: cert, error: certError } = await db
    .from("eng_certifications")
    .select("status")
    .eq("profile_id", techId)
    .eq("service_slug", serviceSlug)
    .maybeSingle();
  if (certError) return { ok: false, error: "Whether you are still certified for this work could not be read, so the offer was not accepted. Try again." };
  if (cert?.status !== "certified") {
    return { ok: false, error: "You are no longer certified for this line of work, so the offer cannot be accepted. Ask the office if you think this is wrong." };
  }
  const blockers = (await credentialBlockersFor([techId])).get(techId) ?? [];
  if (blockers.length) return { ok: false, error: `This offer cannot be accepted until a credential is in order: ${blockers.join(" ")}` };
  return { ok: true };
}

/**
 * Accept an offer, and be the only one who does.
 *
 * THE RACE, AND WHERE IT IS ACTUALLY DECIDED
 * ------------------------------------------
 * Two technicians tap accept at once. Both read a file with no assigned tech.
 * Both would win a check written in JavaScript. The claim below is a single
 * conditional update, `set assigned_tech_id where assigned_tech_id is null`,
 * and Postgres serialises it: exactly one row is returned to exactly one
 * caller. The other gets zero rows and is told, in the same sentence the pure
 * module uses, that somebody accepted first.
 *
 * The partial unique index on accepted assignments in migration 0002 is the
 * second layer, for the case where a future edit reorders these statements.
 */
export async function acceptOffer(
  actor: Actor & { email: string },
  offerId: string,
  context: Context = {},
): Promise<{ ok: true; fileId: string } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const { data: offer } = await db
    .from("eng_assignments")
    .select("id, file_id, tech_id, state, expires_at, offer_amount_cents")
    .eq("id", offerId)
    .maybeSingle();
  if (!offer) return { ok: false, error: "That offer does not exist." };

  const { data: file } = await db
    .from("eng_files")
    .select("id, file_number, status, assigned_tech_id, service_slug")
    .eq("id", offer.file_id)
    .maybeSingle();
  if (!file) return { ok: false, error: "That file does not exist." };

  const verdict = canRespondToOffer(
    actor,
    {
      techId: offer.tech_id as string,
      state: offer.state as OfferState,
      expiresAt: offer.expires_at as string | null,
    },
    Boolean(file.assigned_tech_id),
  );
  if (!verdict.ok) return { ok: false, error: verdict.reason };

  /*
   * NO RATE, NO ACCEPTANCE. Operator ruling, 2026-10-09, a money defect found by
   * the product audit: an offer is made with a null rate whenever no scheduled
   * rate covers the work, this function accepted it anyway, and submitEvidence
   * writes the pay entry only when a rate exists. So a technician could accept,
   * drive out, submit, and be owed nothing on any record, on a screen that
   * promises "you will see the flat rate before you accept". Refused here, on the
   * server, before the claim, so no client can get past it.
   */
  if (offer.offer_amount_cents === null || offer.offer_amount_cents === undefined) {
    return {
      ok: false,
      error: "This offer has no rate on it yet, so it cannot be accepted. Ask the office to set the rate first.",
    };
  }

  /*
   * ONLY A FILE STILL WAITING FOR A TECHNICIAN CAN BE ACCEPTED. Robert's ruling
   * Q3 of 2026-11-02 (audit field F7). A file cancelled or declined while its
   * offers were out kept them live, the claim asked only that nobody was
   * assigned, and a technician accepting a stale offer was told the job was
   * his and drove to a cancelled property. Said here for the sentence, and
   * required again in the claim itself, which is the decision.
   */
  if (file.status !== "needs_dispatch") {
    return { ok: false, error: "This job is no longer waiting for a technician, so the offer cannot be accepted." };
  }

  /*
   * STILL ELIGIBLE NOW, NOT ONLY WHEN THE OFFER WAS SENT. Robert's ruling Q6,
   * 2026-11-02 (audit field F6). Eligibility was judged once, at sendOffers,
   * so a technician whose certification was withdrawn, or whose credential
   * lapsed, between the offer and the acceptance could still take the job.
   * The same two questions dispatch asks are asked again for the technician
   * the offer names; a failed read refuses.
   */
  const stillEligible = await eligibleToAccept(offer.tech_id as string, file.service_slug as string);
  if (!stillEligible.ok) return { ok: false, error: stillEligible.error };

  // The claim. Everything above this line is a courtesy; this is the decision.
  const { data: claimed } = await db
    .from("eng_files")
    .update({ assigned_tech_id: offer.tech_id })
    .eq("id", offer.file_id)
    .eq("status", "needs_dispatch")
    .is("assigned_tech_id", null)
    .select("id");

  if (!claimed?.length) return { ok: false, error: "Another technician accepted this job first, or it is no longer waiting for one." };

  await db
    .from("eng_assignments")
    .update({ state: "accepted", responded_at: DB_NOW })
    .eq("id", offerId);

  await db
    .from("eng_assignments")
    .update({ state: "withdrawn", responded_at: DB_NOW })
    .eq("file_id", offer.file_id)
    .eq("state", "offered")
    .neq("id", offerId);

  /*
   * The status move goes through transitionFile, so the state machine and the
   * timeline see it. An accepted offer that set the column directly would be a
   * second path into the same state with none of the checks on it.
   */
  if (file.status === "needs_dispatch") {
    const moved = await transitionFile(actor, offer.file_id as string, "dispatched", "Offer accepted.", context);
    if (!moved.ok) return { ok: false, error: moved.error };
  }

  /*
   * The technicians who did not get it are told, once, and it is off by default
   * in the preferences. Somebody who loses three offers in a week does not need
   * three emails about it, and a notification people resent is one that makes
   * them ignore the ones that matter.
   */
  const { data: lost } = await db
    .from("eng_assignments")
    .select("tech_id")
    .eq("file_id", offer.file_id)
    .eq("state", "withdrawn");
  for (const row of lost ?? []) {
    if (row.tech_id === offer.tech_id) continue;
    await raise({
      profileId: row.tech_id as string,
      role: "field_tech",
      kind: "offer.lost",
      title: "A job you were offered was taken",
      body: `${file.file_number} went to another technician.`,
      href: "/portal/jobs",
      entityType: "file",
      entityId: offer.file_id as string,
    });
  }

  await writeAudit({
    actor,
    action: "offer.accept",
    entityType: "file",
    entityId: offer.file_id as string,
    summary: `${file.file_number}: offer accepted`,
    ...context,
  });

  /* The buyer is told a technician has the job (ruling Q1, 2026-10-19). Its failure is on the order and never undoes this. */
  await notifyTechnicianAccepted(offer.file_id as string).catch((e: unknown) => {
    console.error(`[field] ${file.file_number}: the technician notice could not be sent: ${e instanceof Error ? e.message : String(e)}`);
  });

  return { ok: true, fileId: offer.file_id as string };
}

/**
 * REASSIGNING A JOB: RELEASE THE TECHNICIAN, THEN OFFER IT AGAIN. Operator
 * ruling, 2026-10-20: the rep dispatches by offer, reassign, and logging the
 * visit-time call.
 *
 * Release only, and only before evidence has started. Once a technician has
 * begun capturing, the evidence is theirs and the engineer reviews it as
 * theirs, so handing the job to somebody else mid-capture would mix two
 * people's records in one package. That is refused rather than allowed with a
 * warning.
 *
 * After release the file is back at needs dispatch and the ordinary dispatch
 * panel offers it again, through sendOffers, with every check that already
 * carries: coverage, credentials, holds, the rate. A reassign that skipped any
 * of those would be a second dispatch path with fewer rules.
 */
export async function releaseAssignment(
  actor: Actor & { email: string },
  fileId: string,
  reason: string,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!can(actor, "offers.dispatch")) return { ok: false, error: "Your role cannot reassign a job." };
  const why = reason.trim();
  if (why.length < 10) return { ok: false, error: "Say why in at least 10 characters. The technician is told the job was moved." };
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const { data: file, error: fileError } = await db
    .from("eng_files")
    .select("id, file_number, status, assigned_tech_id")
    .eq("id", fileId)
    .maybeSingle();
  if (fileError) return { ok: false, error: `The job could not be read: ${fileError.message}` };
  if (!file) return { ok: false, error: "That job does not exist." };
  if (file.status !== "dispatched" || !file.assigned_tech_id) {
    return {
      ok: false,
      error:
        file.status === "evidence_in_progress"
          ? `${file.file_number} is already being captured, so it stays with the technician who started it.`
          : `${file.file_number} has nobody on it to release. Offer it from the dispatch panel.`,
    };
  }

  const recorded = await writeAuditOrRefuse({
    actor,
    action: "offers.released",
    entityType: "file",
    entityId: fileId,
    summary: `${file.file_number}: technician released for reassignment. ${why}`,
    diff: { released_tech_id: file.assigned_tech_id },
    ...context,
  });
  if (!recorded.ok) return recorded;

  /*
   * THE STATUS MOVES FIRST, AND THROUGH transitionFile, because only ops-crm
   * writes eng_files.status (files-audit). Its update is conditional on the
   * status it read, so a capture that started since the read above is refused
   * there rather than here, and nothing below runs.
   */
  const released = file.assigned_tech_id as string;
  const moved = await transitionFile(actor, fileId, "needs_dispatch", `Reassigning. ${why}`, context);
  if (!moved.ok) return { ok: false, error: `The job could not be moved back to dispatch: ${moved.error}` };

  const { data: cleared, error: clearError } = await db
    .from("eng_files")
    .update({ assigned_tech_id: null })
    .eq("id", fileId)
    .eq("assigned_tech_id", released)
    .select("id");
  if (clearError) {
    return { ok: false, error: `The job is back at dispatch and the technician could not be taken off it: ${clearError.message}` };
  }
  if (!cleared?.length) {
    return { ok: false, error: `${file.file_number} is back at dispatch and its technician changed while this was being done. Open it again.` };
  }

  const { error: assignmentError } = await db
    .from("eng_assignments")
    .update({ state: "withdrawn", responded_at: DB_NOW })
    .eq("file_id", fileId)
    .eq("tech_id", released)
    .eq("state", "accepted");
  if (assignmentError) {
    return { ok: false, error: `The technician was released and their assignment could not be closed: ${assignmentError.message}` };
  }

  await raise({
    profileId: released,
    role: "field_tech",
    kind: "offer.lost",
    title: "A job you accepted was taken off your schedule",
    body: `${file.file_number} was taken off your schedule by the office. You do not need to attend.`,
    href: "/portal/jobs",
    entityType: "file",
    entityId: fileId,
  });

  return { ok: true };
}

/** Half his rate for that job, the no-access pay (Robert's answer 8 of 2026-11-14). Whole cents, rounded. */
export function noAccessPayCents(offerAmountCents: number): number {
  return Math.round(offerAmountCents / 2);
}

/**
 * COULD NOT GET IN. Robert's answers 7 to 10 of 2026-11-14 (E5), migration 0134.
 *
 * The assigned technician, on a job he has not started capturing, records that
 * he could not get in at the agreed time, in his own words. In this order:
 *
 *   1. the visit, append only, naming him and his note;
 *   2. half his rate for that job to his pay ledger, pending like any job pay,
 *      once per visit (a unique index), so a second press pays nothing more;
 *   3. the file back to needs dispatch and the job off his schedule, as
 *      releaseAssignment does, by the platform because a technician may not
 *      move a file himself; dispatch then refuses an offer until the visit's
 *      trip fee is paid (no-access.ts);
 *   4. one task to the person who took the job: send the trip fee, then rebook.
 *
 * A capture already made means he got in, so a file in evidence in progress is
 * refused rather than recorded. The optional photograph in the design is not
 * built: a photo goes through capture, which would move the file the other
 * way. The note is the record.
 */
export async function recordNoAccess(
  actor: Actor & { email: string },
  fileId: string,
  note: string,
  context: Context = {},
): Promise<{ ok: true; payCents: number | null } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };
  if (view.file.status !== "dispatched") {
    return {
      ok: false,
      error:
        view.file.status === "evidence_in_progress"
          ? "You have started capturing on this job, so it is recorded as visited. Call the office."
          : "This job is not waiting for your visit.",
    };
  }
  const why = note.trim();
  if (why.length < 3) return { ok: false, error: "Say what happened, in a few words: who you called, what was locked." };

  const { data: visit, error: visitError } = await db
    .from("eng_no_access_visits")
    .insert({ file_id: fileId, tech_id: actor.id, note: why })
    .select("id")
    .single();
  if (visitError || !visit) return { ok: false, error: `The visit could not be recorded: ${visitError?.message ?? "no row came back"}. Nothing else was changed.` };
  const visitId = visit.id as string;

  await writeAudit({
    actor,
    action: "visit.no_access",
    entityType: "file",
    entityId: fileId,
    summary: `${view.file.file_number}: the technician could not get in. ${why}`,
    diff: { no_access_visit_id: visitId },
    ...context,
  });

  /* His pay for the visit: half his rate for this job, from the offer he accepted. */
  const { data: offer, error: offerError } = await db
    .from("eng_assignments")
    .select("offer_amount_cents")
    .eq("file_id", fileId)
    .eq("tech_id", actor.id)
    .eq("state", "accepted")
    .maybeSingle();
  let payCents: number | null = null;
  const problems: string[] = [];
  if (offerError) {
    problems.push(`his rate for this job could not be read (${offerError.message}), so no pay was written for the visit`);
  } else if (!offer?.offer_amount_cents) {
    problems.push("the job carries no rate, so no pay was written for the visit");
  } else {
    payCents = noAccessPayCents(Number(offer.offer_amount_cents));
    const { error: payError } = await db.from("eng_tech_pay_ledger").insert({
      tech_id: actor.id,
      file_id: fileId,
      amount_cents: payCents,
      kind: "no_access",
      no_access_visit_id: visitId,
      status: "pending",
      period: todayInFirmCalendar().slice(0, 7),
      note: `${view.file.file_number}, could not get in: half the rate for the job`,
    });
    if (payError && !/duplicate key/i.test(payError.message)) {
      payCents = null;
      problems.push(`the pay for the visit could not be written (${payError.message})`);
    }
  }

  /* Off his schedule and back to dispatch, by the platform, naming him in the note. */
  const moved = await transitionFile(SYSTEM_AUTHOR, fileId, "needs_dispatch", `Could not get in (${actor.email}). ${why}`, context);
  if (!moved.ok) return { ok: false, error: `The visit is recorded and the job could not be moved back to dispatch: ${moved.error}. Call the office.` };
  const { error: clearError } = await db.from("eng_files").update({ assigned_tech_id: null }).eq("id", fileId).eq("assigned_tech_id", actor.id);
  if (clearError) problems.push(`the job could not be taken off his schedule (${clearError.message})`);
  const { error: assignmentError } = await db
    .from("eng_assignments")
    .update({ state: "withdrawn", responded_at: DB_NOW })
    .eq("file_id", fileId)
    .eq("tech_id", actor.id)
    .eq("state", "accepted");
  if (assignmentError) problems.push(`his assignment could not be closed (${assignmentError.message})`);

  /* The person who took the job sends the trip fee, then rebooks. */
  const { data: fileRow } = await db.from("eng_files").select("created_by").eq("id", fileId).maybeSingle();
  const task = await raiseSystemTask({
    key: `no-access:${visitId}`,
    title: `No access at ${view.file.property_address}: send the trip fee, then rebook`,
    description:
      `The technician could not get in on ${view.file.file_number}: ${why}` +
      (problems.length ? ` Also: ${problems.join("; ")}.` : ""),
    assigneeId: (fileRow?.created_by as string | null) ?? null,
    fileId,
  });
  if (!task.ok) problems.push(`the office could not be given a task (${task.error})`);

  if (problems.length) {
    console.error(`[field] ${view.file.file_number} no access: ${problems.join("; ")}`);
  }
  return { ok: true, payCents };
}

export async function declineOffer(
  actor: Actor & { email: string },
  offerId: string,
  reason: string | null,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const { data: offer } = await db
    .from("eng_assignments")
    .select("id, file_id, tech_id, state, expires_at")
    .eq("id", offerId)
    .maybeSingle();
  if (!offer) return { ok: false, error: "That offer does not exist." };

  const { data: file } = await db
    .from("eng_files")
    .select("id, file_number, assigned_tech_id")
    .eq("id", offer.file_id)
    .maybeSingle();

  const verdict = canRespondToOffer(
    actor,
    {
      techId: offer.tech_id as string,
      state: offer.state as OfferState,
      expiresAt: offer.expires_at as string | null,
    },
    Boolean(file?.assigned_tech_id),
  );
  if (!verdict.ok) return { ok: false, error: verdict.reason };

  const { error } = await db
    .from("eng_assignments")
    .update({
      state: "declined",
      responded_at: DB_NOW,
      decline_reason: reason?.trim() || null,
    })
    .eq("id", offerId)
    .eq("state", "offered");
  if (error) return { ok: false, error: error.message };

  /*
   * A decline is recorded on the file, with the reason. Dispatch is a person
   * deciding who to call next, and "three people turned this down because it is
   * a four hour drive" is the fact that decision needs.
   */
  await db.from("eng_file_events").insert({
    file_id: offer.file_id,
    actor_id: actor.id,
    kind: "dispatch",
    body: reason?.trim() ? `Offer declined: ${reason.trim()}` : "Offer declined.",
  });

  await writeAudit({
    actor,
    action: "offer.decline",
    entityType: "file",
    entityId: offer.file_id as string,
    summary: `${file?.file_number ?? "File"}: offer declined`,
    ...context,
  });
  return { ok: true };
}

// ------------------------------------------------------------------- evidence

export type EvidenceRow = {
  id: string;
  item_key: string;
  kind: EvidenceKind;
  value_text: string | null;
  value_number: number | string | null;
  unit: string | null;
  storage_key: string | null;
  captured_at: string | null;
  captured_lat: number | string | null;
  captured_lng: number | string | null;
  /* The third time value and its verdict. See src/lib/clock-skew.ts. */
  clock_skew_seconds: number | string | null;
  clock_disagrees: boolean | null;
  client_capture_id: string | null;
  status: "submitted" | "accepted" | "revision_requested";
};

export type JobView = {
  file: {
    id: string;
    assigned_tech_id: string | null;
    file_number: string;
    property_address: string;
    city: string | null;
    county: string;
    postal_code: string | null;
    service_slug: string;
    status: string;
    twia_county: boolean;
    evidence_due_at: string | null;
    notes: string | null;
  };
  protocol: ProtocolWithItems | null;
  captures: EvidenceRow[];
  /*
   * The items the technician recorded as unobservable or inapplicable, with
   * their reasons. CARRIED SEPARATELY FROM `state` on purpose: `state` folds an
   * exception into `satisfied` so the gate can open, and the engineer reviewing
   * the package needs the rows themselves, with who recorded each and when.
   */
  exceptions: ExceptionRow[];
  /**
   * The repair list, when one has been issued. Empty on every file that has
   * never had certification withheld, which is almost all of them.
   */
  repairs: RepairItemRow[];
  state: ChecklistState;
  offer: { id: string; amountCents: number | null; state: OfferState } | null;
  /**
   * What could not be read, or null. Audit sweep A5, 2026-10-25: the protocol
   * items, the captures, the exceptions and the repair list were each read with
   * the error ignored, so a failed read looked like an empty list. When this is
   * set, `state` cannot be submitted and its first blocker says what failed, so
   * every gate that reads `state` refuses, and the binder is never complete.
   */
  unreadable: string | null;
};

export type ExceptionRow = {
  id: string;
  item_key: string;
  kind: "not_observed" | "not_applicable";
  reason: string;
  recorded_by: string;
  recorded_at: string;
};

/**
 * What the engineer required before he will certify, and whether it is done.
 *
 * CARRIED ON THE JOB VIEW so the technician on the revisit and the engineer at
 * review read the same rows. 0053 makes a file unsealable while any of these is
 * open, so a screen that showed a different list from the one the database is
 * counting would be a screen that says a file is ready when it cannot be.
 */
export type RepairItemRow = {
  id: string;
  sort_order: number;
  requirement: string;
  item_key: string | null;
  closed_at: string | null;
  closed_by: string | null;
  closed_note: string | null;
  verified_by_evidence_id: string | null;
};

/**
 * One job as the technician working it sees it.
 *
 * A technician reaches this only for a file offered to or assigned to them, and
 * that check is the same canSeeFile the file list uses, reached through getFile
 * in ops-crm. A record readable by direct URL but hidden from the list is the
 * oldest authorization hole there is.
 */
export async function jobView(actor: Actor | null, fileId: string): Promise<JobView | null> {
  const db = supabaseAdmin();
  if (!db || !actor) return null;

  const { data: offer } = await db
    .from("eng_assignments")
    .select("id, tech_id, state, offer_amount_cents")
    .eq("file_id", fileId)
    .eq("tech_id", actor.id)
    .maybeSingle();

  const { data: file } = await db
    .from("eng_files")
    .select(
      "id, file_number, property_address, city, county, postal_code, service_slug, status, twia_county, evidence_due_at, notes, assigned_tech_id, protocol_template_id",
    )
    .eq("id", fileId)
    .maybeSingle();
  if (!file) return null;

  const mine = file.assigned_tech_id === actor.id || Boolean(offer);
  if (!mine && actor.role !== "admin" && actor.role !== "engineer") return null;

  const protocol = file.protocol_template_id
    ? await getProtocolForWork(file.protocol_template_id as string)
    : await publishedProtocolFor(file.service_slug as string, await tierForFile(fileId));

  const { data: captures, error: capturesError } = await db
    .from("eng_evidence_items")
    .select(
      "id, item_key, kind, value_text, value_number, unit, storage_key, captured_at, captured_lat, captured_lng, clock_skew_seconds, clock_disagrees, client_capture_id, status",
    )
    .eq("file_id", fileId)
    .order("created_at");

  /*
   * THE EXCEPTIONS ARE READ HERE, AND THIS READ IS THE WHOLE POINT OF THE
   * FEATURE RATHER THAN A DETAIL OF IT.
   *
   * `checklistState` has taken an exceptions argument since 2026-09-19 and it
   * defaults to an empty list. A default like that is exactly the shape of the
   * comms-audit incident: the rule was asserted exhaustively with hand built
   * inputs, every assertion was right, and the READ that feeds it in production
   * had never once succeeded, so a person who turned email off was emailed
   * anyway. Here the equivalent failure is silent and worse: the technician
   * records why the roof could not be walked, the gate never sees it, and the
   * package stays blocked with a blocker naming an item that has been answered.
   *
   * So this read exists before anything writes an exception, and
   * `protocol-run-audit` asserts that jobView supplies it rather than only that
   * checklistState accepts it.
   */
  const { data: exceptionRows, error: exceptionsError } = await db
    .from("eng_checklist_exceptions")
    .select("id, item_key, kind, reason, recorded_by, recorded_at")
    .eq("file_id", fileId)
    .order("recorded_at");

  /*
   * THE REPAIR LIST, READ FOR EVERY JOB RATHER THAN ONLY FOR A REVISIT.
   *
   * It would be cheaper to read it only when the file is in repairs_required or
   * came from it, and that cheapness is exactly the branch that goes wrong: a
   * file dispatched for a revisit is in needs_dispatch and then dispatched, so
   * the condition would have to enumerate which statuses can follow a
   * withholding, and it would be wrong the first time somebody adds one.
   *
   * The list is empty for almost every file, which is one indexed read
   * returning nothing.
   */
  const { data: repairRows, error: repairsError } = await db
    .from("eng_repair_items")
    .select("id, sort_order, requirement, item_key, closed_at, closed_by, closed_note, verified_by_evidence_id")
    .eq("file_id", fileId)
    .order("sort_order");

  /* Sweep A5: every failed read is named, never folded into an empty list. */
  const failed = [
    protocol?.itemsUnreadable ?? null,
    capturesError ? `the captured evidence could not be read (${capturesError.message})` : null,
    exceptionsError ? `the recorded exceptions could not be read (${exceptionsError.message})` : null,
    repairsError ? `the repair list could not be read (${repairsError.message})` : null,
  ].filter((x): x is string => Boolean(x));
  const unreadable = failed.length ? `Part of this job could not be read: ${failed.join("; ")}. Nothing can be submitted from it until it reads.` : null;

  const rows = (captures ?? []) as EvidenceRow[];
  const exceptions = (exceptionRows ?? []) as ExceptionRow[];
  const repairs = (repairRows ?? []) as RepairItemRow[];
  const captured: CapturedItem[] = rows.map((r) => ({
    itemKey: r.item_key,
    kind: r.kind,
    valueText: r.value_text,
    valueNumber: num(r.value_number),
    storageKey: r.storage_key,
  }));

  return {
    file: file as JobView["file"],
    protocol,
    captures: rows,
    exceptions,
    repairs,
    state: unreadableState(
      checklistState(
        protocol?.items ?? [],
        captured,
        exceptions.map((e) => ({ itemKey: e.item_key, reason: e.reason, kind: e.kind })),
      ),
      unreadable,
    ),
    unreadable,
    offer: offer
      ? {
          id: offer.id as string,
          amountCents: offer.offer_amount_cents as number | null,
          state: offer.state as OfferState,
        }
      : null,
  };
}

/** A checklist state that cannot be submitted, its first blocker naming what could not be read (sweep A5). */
export function unreadableState(state: ChecklistState, unreadable: string | null): ChecklistState {
  return unreadable ? { ...state, canSubmit: false, blockers: [unreadable, ...state.blockers] } : state;
}

/** The protocol a file is pinned to, read without the authoring permission. */
async function getProtocolForWork(templateId: string): Promise<ProtocolWithItems | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data } = await db.from("eng_protocol_templates").select(TEMPLATE_COLUMNS).eq("id", templateId).maybeSingle();
  if (!data) return null;
  const { data: items, error: itemsError } = await db
    .from("eng_protocol_items")
    .select(ITEM_COLUMNS)
    .eq("template_id", templateId)
    .order("sort_order");
  return {
    ...(data as ProtocolTemplateRow),
    items: ((items ?? []) as ProtocolItemRow[]).map(toProtocolItem),
    ...(itemsError ? { itemsUnreadable: `the protocol's checklist items could not be read (${itemsError.message})` } : {}),
  };
}

export type CaptureInput = {
  clientCaptureId: string;
  itemKey: string;
  kind: EvidenceKind;
  valueText?: string | null;
  valueNumber?: number | null;
  storageKey?: string | null;
  capturedAt?: string | null;
  /**
   * The device's own clock at the moment it sent this record, which is what
   * the skew is measured from. Not the capture time: see recordCapture.
   */
  deviceNow?: string | null;
  lat?: number | null;
  lng?: number | null;
  accuracy?: number | null;
  /**
   * The SHA-256 the phone took at capture, lowercase hex, or null when the
   * phone sent none. Compared with the server's own hash of the stored bytes;
   * never stored, because the server's hash is the record (Robert's T2 and his
   * answer 2 of 2026-11-07).
   */
  captureSha256?: string | null;
};


/** The private bucket every evidence upload goes to. */
export const EVIDENCE_BUCKET = "eng-evidence";

/**
 * Whether storage holds an evidence object, asked by listing its folder for
 * its exact name (the shape status-uploads.ts uses). A failed listing is a
 * failure, never "absent" and never "present" (Q2, 2026-11-02).
 */
export async function evidenceObjectExists(storageKey: string): Promise<{ ok: true; exists: boolean } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "Storage is not configured." };
  const slash = storageKey.lastIndexOf("/");
  const folder = storageKey.slice(0, slash);
  const name = storageKey.slice(slash + 1);
  const { data, error } = await db.storage.from(EVIDENCE_BUCKET).list(folder, { search: name });
  if (error) return { ok: false, error: "Storage could not be checked just now, so nothing was recorded. It will be sent again." };
  return { ok: true, exists: (data ?? []).some((o) => o.name === name) };
}

/**
 * Record one capture, idempotently.
 *
 * IDEMPOTENT BECAUSE THE PHONE WILL SEND IT TWICE
 * -----------------------------------------------
 * The offline queue retries. A technician in a county with one bar captures ten
 * photographs, the upload half completes, the phone reconnects and replays the
 * queue. Every one of those requests carries the id the device minted at capture
 * time, and the unique index on (file_id, client_capture_id) turns the replay
 * into an update of the row that already exists rather than a second copy of the
 * same photograph.
 *
 * The first capture also starts the clock: a dispatched file becomes evidence in
 * progress the moment anything is captured against it, so the status reflects
 * what is happening rather than waiting for somebody to press a button.
 */
export async function recordCapture(
  actor: Actor & { email: string },
  fileId: string,
  input: CaptureInput,
  context: Context = {},
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  /*
   * Holding an OFFER is not holding the job.
   *
   * jobView deliberately opens to anybody the file was offered to, because a
   * technician deciding whether to accept should be able to read the checklist
   * first. Capturing against it is a different act, and until somebody has
   * accepted, several people can see the same file. Without this check the
   * technician who lost the race could still write evidence onto a job that is
   * not theirs, and the engineer would review a package assembled by two people
   * without knowing it.
   *
   * Caught by walking the flow rather than by reading it. Since Robert's ruling
   * Q3 of 2026-11-02 (audit field F15) it binds every role, not only the
   * technician's: evidence.review no longer writes evidence, so the engineer
   * and the administrator cannot author the record they review.
   */
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };

  if (CAPTURE_CLOSED_STATUSES.includes(view.file.status)) {
    return { ok: false, error: "This file has left the field. Capture is closed on it." };
  }

  const item = view.protocol?.items.find((i) => i.itemKey === input.itemKey);
  if (!item) return { ok: false, error: "That item is not in this file's protocol." };
  if (item.kind !== input.kind) return { ok: false, error: `${item.label} expects a ${item.kind}.` };
  if (!input.clientCaptureId) return { ok: false, error: "That capture has no id." };

  /*
   * A photograph item that also asks for a written answer takes the answer with
   * the photograph. Operator ruling, 2026-10-15: the document prints a value to
   * record beside these, and section 7 says no item is left blank.
   */
  const asks = item.kind === "photo" ? photoAnswersFor(view.protocol?.document_number ?? null)[item.itemKey] : undefined;
  const unanswered = photoAnswerRefusal(asks, input);
  if (unanswered) return { ok: false, error: unanswered };

  /*
   * THE KEY IS THIS CAPTURE'S OWN OBJECT, AND THE OBJECT IS THERE. Robert's
   * ruling Q2 of 2026-11-02 (audit field F4). The key was written as the body
   * sent it, so a capture on one file could point at another file's
   * photograph, or at nothing, and the checklist read complete either way. It
   * must be exactly fileId/captureId.ext, the one path sign_upload issues, and
   * storage must hold it before the row says it does.
   *
   * THEN THE FINGERPRINT, FROM THE STORED BYTES. Robert's ruling P5,
   * 2026-11-01 (0107). The file is read back out of the private bucket and
   * hashed here, because a hash the phone sent would be the technician's word
   * about the file, and the duplicate check exists to catch the same
   * photograph submitted twice. A file that cannot be read back is refused
   * rather than recorded unhashed: the offline queue sends it again, and an
   * unhashed capture would hold the whole package at "not checked". P5's own
   * prefix test is gone: Q2's exact key check above is stricter.
   */
  const keyProblem = captureKeyProblem(fileId, input.clientCaptureId, input.storageKey);
  if (keyProblem) return { ok: false, error: keyProblem };
  let contentSha256: string | null = null;
  if (input.storageKey) {
    const stored = await evidenceObjectExists(input.storageKey);
    if (!stored.ok) return { ok: false, error: stored.error };
    if (!stored.exists) return { ok: false, error: "The photograph did not arrive in storage, so it was not recorded. It will be sent again." };
    const { data: bytes, error: readError } = await db.storage.from("eng-evidence").download(input.storageKey);
    if (readError || !bytes) {
      return { ok: false, error: "The uploaded file could not be read back to fingerprint it, so it was not recorded. It will be sent again." };
    }
    contentSha256 = sha256Hex(await bytes.arrayBuffer());
  }

  /*
   * THE BYTES ARE THE ONES TAKEN AT CAPTURE. Robert's T2 and his answer 2 of
   * 2026-11-07: the phone's hash at capture against the server's own hash of
   * what is stored. The server's stays the record; a mismatch is refused,
   * named, and nothing is written.
   */
  const mismatch = captureHashMismatch(input.captureSha256, contentSha256);
  if (mismatch) {
    await writeAudit({
      actor,
      action: "evidence.hash_mismatch",
      entityType: "file",
      entityId: fileId,
      summary: `Capture ${input.clientCaptureId} on ${input.itemKey} refused: hashed ${input.captureSha256} at capture, stored bytes hash ${contentSha256}.`,
    });
    return { ok: false, error: mismatch };
  }

  /*
   * THE SERVER CLOCK, READ ONCE. Both the skew below and the row's own
   * created_at are meant to describe the same instant, and reading the clock
   * twice would fold this function's own runtime into a figure whose entire
   * job is measuring the DEVICE against the server.
   */
  const serverNow = new Date().toISOString();
  /*
   * THE DEVICE CLOCK AT SYNC, NOT THE CAPTURE TIME. Operator ruling,
   * 2026-10-15. Comparing the capture time with the server measured how long
   * the photograph waited in the queue, so every photograph that synced more
   * than a minute after it was taken, which is every photograph taken on a
   * roof with no signal, read as a clock that disagreed. The phone now sends
   * its own clock with the record, and that is compared with the server's at
   * the same instant, which measures the clock and not the wait. A phone set
   * to the wrong hour is still caught, because it reports the wrong hour at
   * sync as well. A record with no device clock is unmeasured, never agreeing.
   */
  const reading = clockReading(input.deviceNow ?? null, serverNow);

  const { data, error } = await db
    .from("eng_evidence_items")
    .upsert(
      {
        file_id: fileId,
        protocol_item_id: item.id,
        item_key: item.itemKey,
        kind: input.kind,
        value_text: input.valueText?.trim() || null,
        value_number: input.valueNumber ?? null,
        unit: item.unit ?? null,
        storage_key: input.storageKey ?? null,
        /* Written with every upsert, so a replay that replaced the bytes replaces the hash. */
        content_sha256: contentSha256,
        /* DB_NOW as the fallback only. A supplied capturedAt is the DEVICE
         * saying when the photograph was taken, which is the honest answer and
         * is not this machine's clock either way. */
        captured_at: input.capturedAt ?? DB_NOW,
        captured_lat: input.lat ?? null,
        captured_lng: input.lng ?? null,
        captured_accuracy: input.accuracy ?? null,
        captured_by: actor.id,
        client_capture_id: input.clientCaptureId,
        /*
         * THE THIRD TIME VALUE, WRITTEN AT SYNC. 254-RC-001 section 9 asks for
         * the device time, the server time, AND THE DIFFERENCE, with a
         * disagreeing clock recorded as disagreeing.
         *
         * WRITTEN HERE RATHER THAN DERIVED ON READ, which is the operator's
         * ruling and the evidential point: the protocol asks what was true AT
         * SYNC, and a value computed later answers what is true when somebody
         * looks. Those differ after any backfill or restore that moves a
         * created_at, and a number that can change after the fact is not
         * evidence of anything.
         *
         * `serverNow` is read ONCE above so the skew and the row's own
         * created_at describe the same instant. Reading the clock twice would
         * put a few milliseconds of this function's own runtime into a figure
         * that is supposed to measure the device.
         *
         * BOTH NULL WHEN EITHER TIME IS MISSING. 0057's check constraint
         * refuses one without the other, because a measurement with no verdict
         * is two code paths disagreeing about one fact.
         */
        clock_skew_seconds: reading?.skewSeconds ?? null,
        clock_disagrees: reading?.disagrees ?? null,
      },
      { onConflict: "file_id,client_capture_id" },
    )
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not record that capture." };

  if (view.file.status === "dispatched") {
    await transitionFile(actor, fileId, "evidence_in_progress", "First evidence captured.", context);
  }

  return { ok: true, id: data.id };
}

/**
 * ===========================================================================
 * RECORDING AN ITEM THAT COULD NOT BE OBSERVED, WITH THE REASON.
 * ===========================================================================
 *
 * SECTION 7 OF 254-RC-001: "the technician records each item that could not be
 * observed and the reason. No item is estimated, assumed, or left blank."
 * Section 8 adds the second kind: "An item that does not apply to the property
 * is marked with the reason it does not apply."
 *
 * Until this existed an item was captured or it was outstanding, so a roof that
 * genuinely could not be walked left a technician with nothing to record but a
 * blank, and the platform was quietly asking for the one outcome the signed
 * document rules out. The pressure that produces is the thing to see: a
 * technician who cannot submit and cannot honestly capture will photograph
 * SOMETHING, and that photograph reaches an engineer's review as an
 * observation.
 *
 * THE TWO KINDS ARE NOT INTERCHANGEABLE AND THE CALLER CHOOSES. "I could not
 * see it" and "there is none here" are different facts about a property, and
 * Appendix C asks the engineer to weigh them differently. Folding them into one
 * word would be the overloaded null this repository keeps finding.
 */
export type ExceptionInput = {
  itemKey: string;
  kind: "not_observed" | "not_applicable";
  reason: string;
};

export async function recordException(
  actor: Actor & { email: string },
  fileId: string,
  input: ExceptionInput,
  context: Context = {},
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  /*
   * THE SAME OFFER CHECK recordCapture CARRIES, for the same reason and not by
   * accident. jobView opens to anybody the file was offered to so they can read
   * the checklist before accepting; writing against it is a different act. A
   * technician who lost the race could otherwise mark items not applicable on a
   * job that is not theirs, and an exception is a stronger claim about a
   * property than a photograph is. Every role since Q3 (2026-11-02, F15).
   */
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };

  /* The same closed list as capture, refused and repairs_required included (Q3, F16). */
  if (CAPTURE_CLOSED_STATUSES.includes(view.file.status)) {
    return { ok: false, error: "This file has left the field. Recording is closed on it." };
  }

  const item = view.protocol?.items.find((i) => i.itemKey === input.itemKey);
  if (!item) return { ok: false, error: "That item is not in this file's protocol." };

  /*
   * A REASON OF SPACES IS A BLANK WITH EXTRA STEPS, and the length is the
   * database's rule read back rather than a second one invented here. 0051
   * checks `length(btrim(reason)) >= 3`. This refuses the same shape early so
   * the technician gets a sentence instead of a constraint name, and if the two
   * ever disagree the database wins.
   */
  const reason = input.reason.trim();
  if (reason.length < 3) {
    return {
      ok: false,
      error: `Say why ${item.label} could not be recorded. The reason goes to the engineer who signs the letter.`,
    };
  }

  /*
   * AN EXCEPTION ON AN ITEM THAT IS ALREADY CAPTURED IS A CONTRADICTION, and it
   * is refused here rather than resolved. ops-evidence treats an exception as
   * satisfying an item only when it is NOT already satisfied, so the two would
   * not fight; but the record would then hold a photograph of a thing and a
   * note saying it could not be seen, and somebody reading the package years
   * later has no way to know which the technician meant.
   */
  const already = view.state.items.find((s) => s.item.itemKey === input.itemKey);
  if (already?.satisfied && !already.exception) {
    return {
      ok: false,
      error: `${item.label} is already captured. Remove the capture first if it was recorded in error.`,
    };
  }

  /*
   * One per item, upserted on the unique index 0051 created, so a technician
   * correcting their own wording does not accumulate two reasons for one
   * absence. The engineer reads one answer per item or none.
   */
  const { data, error } = await db
    .from("eng_checklist_exceptions")
    .upsert(
      {
        file_id: fileId,
        item_key: item.itemKey,
        kind: input.kind,
        reason,
        recorded_by: actor.id,
        recorded_at: DB_NOW,
      },
      { onConflict: "file_id,item_key" },
    )
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Could not record that." };

  if (view.file.status === "dispatched") {
    await transitionFile(actor, fileId, "evidence_in_progress", "First checklist entry recorded.", context);
  }

  return { ok: true, id: data.id };
}

/**
 * Withdraw an exception, which is what happens when the technician gets back on
 * the roof and can see the thing after all.
 *
 * Deleting is right here and is NOT the general rule in this schema. An
 * exception is a working record of a job in the field, in the same class as a
 * capture, which `deleteCapture` already removes on the same conditions. It is
 * not a regulatory fact until the package is submitted, and after that this
 * refuses along with everything else, because the file has left the field.
 */
export async function withdrawException(
  actor: Actor & { email: string },
  fileId: string,
  itemKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };
  /* A withdrawal changes the record as much as an entry does: the assigned technician's alone (Q3, 2026-11-02, F15). */
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };
  if (view.file.status !== "evidence_in_progress" && view.file.status !== "revisions_requested") {
    return { ok: false, error: "Entries can only be withdrawn while the file is still in the field." };
  }
  const { error } = await db
    .from("eng_checklist_exceptions")
    .delete()
    .eq("file_id", fileId)
    .eq("item_key", itemKey);
  return error ? { ok: false, error: error.message } : { ok: true };
}

/**
 * ===========================================================================
 * VERIFYING A REPAIR ON THE REVISIT. THE KEY TO 0053'S LOCK.
 * ===========================================================================
 *
 * 0053 made it impossible to seal a file while any repair item is open, and
 * shipped with nothing able to close one. That was a lock with no key: a file
 * could enter repairs_required, go back through dispatch for the revisit, and
 * never reach a seal by any path. It was reported as a gap rather than
 * discovered, and this is the other half.
 *
 * THE TECHNICIAN CLOSES THEM, NOT THE ENGINEER, and that is a decision worth
 * stating because it could reasonably go the other way. Appendix C's SITE
 * REVISIT criterion is explicit: "Repairs required, return after repairs to
 * verify each item on the repair list." The return trip IS the verification.
 * An engineer closing items from his desk would make the revisit verify
 * nothing, and the engineer still cannot seal without reviewing the package, so
 * nothing that matters is delegated: what changes is only who records the
 * observation, which is the same division the whole platform already runs on.
 *
 * ONE ITEM AT A TIME, AND NO "CLOSE ALL". The operator's ruling was that a file
 * cannot be sealed without every item on the list individually closed, and a
 * button that closes six at once is that rule with the individually removed.
 * Six taps is the point rather than an oversight.
 */
export async function closeRepairItem(
  actor: Actor & { email: string },
  fileId: string,
  repairItemId: string,
  input: { note: string | null; evidenceId: string | null },
  context: Context = {},
): Promise<{ ok: true; remaining: number } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  /*
   * THE SAME OFFER CHECK recordCapture AND recordException CARRY, for the same
   * reason and deliberately not abbreviated. A technician who lost the race to
   * accept could otherwise mark somebody else's repairs verified, and a
   * verified repair is a stronger claim than a photograph: it is the thing
   * standing between a property and a seal. Every role since Q3 (2026-11-02,
   * F15): the engineer who reviews the revisit does not also close its items.
   */
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };

  const item = view.repairs.find((r) => r.id === repairItemId);
  if (!item) return { ok: false, error: "That repair item does not belong to this file." };
  if (item.closed_at !== null) {
    return { ok: false, error: "That repair is already recorded as verified." };
  }

  /*
   * EVIDENCE, WHERE THERE IS ANY, MUST BELONG TO THIS FILE. The database cannot
   * ask this: its foreign key says the id is a real evidence row, not that it
   * is a row about THIS property. A repair closed against another job's
   * photograph is the worst record this table could hold, and it is exactly the
   * check that only the application can make.
   */
  if (input.evidenceId !== null) {
    const known = view.captures.some((c) => c.id === input.evidenceId);
    if (!known) {
      return { ok: false, error: "A repair can only be verified against evidence captured for this file." };
    }
  }

  const note = input.note?.trim() || null;
  /*
   * A VERIFICATION WITH NEITHER A PHOTOGRAPH NOR A WORD IS A TICK. Section 7's
   * spirit applied one layer out: the technician says what he saw, or points at
   * the frame that shows it. Either is enough and neither is optional.
   */
  if (input.evidenceId === null && (note === null || note.length < 3)) {
    return {
      ok: false,
      error:
        "Say what you saw, or attach the photograph that shows it. A repair marked verified with " +
        "nothing behind it is the tick the protocol does not allow.",
    };
  }

  const { error } = await db
    .from("eng_repair_items")
    .update({
      closed_at: DB_NOW,
      closed_by: actor.id,
      closed_note: note,
      verified_by_evidence_id: input.evidenceId,
    })
    .eq("id", repairItemId)
    .eq("file_id", fileId)
    /*
     * AND ONLY IF IT IS STILL OPEN. The check above read the row through
     * jobView, which is a read from a moment ago; two technicians on one
     * revisit could both pass it. This makes the write itself the decision, so
     * the second one changes nothing rather than overwriting who verified it.
     */
    .is("closed_at", null);
  if (error) return { ok: false, error: error.message };

  const remaining = view.repairs.filter((r) => r.closed_at === null && r.id !== repairItemId).length;

  await writeAudit({
    actor,
    action: "repair.verified",
    entityType: "file",
    entityId: fileId,
    summary:
      `Verified a repair on ${view.file.file_number}: ${item.requirement}. ` +
      `${remaining} still open.`,
    ...context,
  });

  return { ok: true, remaining };
}

/**
 * Remove one capture from a file still in the field. Robert's ruling,
 * 2026-10-29 (WF-030 step 5): a delete button on the job screen, and the audit
 * row added here first.
 *
 * THE RECORD IS WRITTEN BEFORE THE ROW GOES, THROUGH writeAuditOrRefuse. A
 * capture is evidence the engineer will review and seal on, and a removal
 * with no record is a gap in the package nobody can see. So a removal that
 * could not be recorded does not happen, and the record names who removed
 * what, from which item, and the stored object it pointed at.
 *
 * A CAPTURE A REPAIR WAS VERIFIED AGAINST IS REFUSED. 0053's foreign key is
 * `on delete set null`, so deleting it would leave the repair closed with its
 * evidence quietly gone, which is the tick the protocol does not allow.
 */
export async function deleteCapture(
  actor: Actor & { email: string },
  fileId: string,
  captureId: string,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  const refused = captureDeleteRefusal({
    actorId: actor.id,
    actorRole: actor.role,
    /* evidence.capture alone since Q3 (2026-11-02, F15): review reads evidence and does not change it. */
    mayCapture: can(actor, "evidence.capture"),
    assignedTechId: view.file.assigned_tech_id,
    status: view.file.status,
  });
  if (refused) return { ok: false, error: refused };

  const capture = view.captures.find((c) => c.id === captureId);
  if (!capture) return { ok: false, error: "That capture is not on this file. Reload the job to see what is." };
  if (view.repairs.some((r) => r.verified_by_evidence_id === captureId)) {
    return {
      ok: false,
      error: "A repair was verified against this capture, so it stays. Capture the item again instead.",
    };
  }

  const label = view.protocol?.items.find((i) => i.itemKey === capture.item_key)?.label ?? capture.item_key;
  const recorded = await writeAuditOrRefuse({
    actor,
    action: "capture.delete",
    entityType: "file",
    entityId: fileId,
    summary: `Removed a ${capture.kind} capture for ${label} from ${view.file.file_number}.`,
    diff: {
      capture_id: capture.id,
      item_key: capture.item_key,
      kind: capture.kind,
      value_text: capture.value_text,
      value_number: capture.value_number,
      storage_key: capture.storage_key,
      captured_at: capture.captured_at,
      file_status: view.file.status,
    },
    ...context,
  });
  if (!recorded.ok) return { ok: false, error: recorded.error };

  const { data: removed, error } = await db
    .from("eng_evidence_items")
    .delete()
    .eq("id", captureId)
    .eq("file_id", fileId)
    .select("id");
  if (error || !removed || removed.length === 0) {
    /*
     * THE RECORD SAYS IT WAS REMOVED AND IT WAS NOT, so a second row says so,
     * naming the first. Best effort, because the refusal below is what the
     * technician needs; the trail must not be left asserting a removal alone.
     */
    await writeAudit({
      actor,
      action: "capture.delete_failed",
      entityType: "file",
      entityId: fileId,
      summary: `The removal recorded as ${recorded.id} did not happen: ${error?.message ?? "no row was removed"}.`,
      diff: { capture_id: captureId, audit_id: recorded.id },
      ...context,
    });
    return { ok: false, error: `The capture could not be removed: ${error?.message ?? "it was not found"}.` };
  }
  return { ok: true };
}

/**
 * Submit the package, if the gate opens.
 *
 * The gate is checklistState, which is pure and asserted exhaustively. This
 * function does not re-decide it; it asks, and if the answer is no it hands back
 * the blockers as written, because a technician standing at a property needs to
 * know which photograph is missing, not that "the form is incomplete".
 *
 * The pay ledger row is written here rather than at seal. What the technician
 * was paid for is the visit, and the visit is done. Whether the engineer later
 * requests a revision is a separate question about the work, and Phase 4 records
 * the ruling that no money rule may create pressure on an engineer's conclusion.
 * A technician's fee that depended on the engineer's finding would be exactly
 * that pressure pointed at the other end of the same file.
 */
/**
 * Submitting evidence is the moment a visit becomes a fact.
 *
 * The middle row of the refund rule turns on whether a technician actually
 * attended, and this is the only point in the platform where that becomes
 * certain: an offer accepted is an intention, a dispatch is a plan, and
 * evidence captured on site is the thing that happened.
 *
 * Recording it here rather than inferring it later from assignments matters,
 * because an assignment can be withdrawn and evidence cannot be un-gathered.
 */
export async function submitEvidence(
  actor: Actor & { email: string },
  fileId: string,
  note: string | null,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string; blockers?: string[] }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  /*
   * THE PACKAGE IS SUBMITTED BY THE TECHNICIAN WHO GATHERED IT. Robert's ruling
   * Q3 of 2026-11-02 (audit field F3). The four functions that write evidence
   * each refused anybody but the assigned technician and this one did not, so a
   * technician whose offer had been withdrawn, still able to open the job
   * because it was offered to him, could submit the assigned technician's
   * package under his own name while that technician was still on the roof.
   */
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };

  if (!view.state.canSubmit) {
    return {
      ok: false,
      error: view.protocol
        ? "This package is not complete yet."
        : "This file has no protocol attached, so there is nothing to submit against.",
      blockers: view.state.blockers,
    };
  }

  /*
   * A PACKAGE THAT CAME BACK GOES BACK ANSWERED. Robert's T5 and his answer 3
   * of 2026-11-07 (6717223376): a reply to the engineer's note, and what was
   * asked for captured, unless the note only asked a question
   * (src/lib/revision-rules.ts). Read here, on the server, so the button on
   * the phone is a convenience and this is the rule.
   */
  if (view.file.status === REVISIONS_REQUESTED) {
    const revision = await revisionFor(fileId);
    if (!revision) return { ok: false, error: "The engineer's request could not be read, so the package was not submitted. Try again." };
    const refusal = resubmitRefusal(revision.round, revision.newEvidenceSinceRequest);
    if (refusal) return { ok: false, error: refusal, blockers: [refusal] };
  }

  const moved = await transitionFile(actor, fileId, "evidence_submitted", note, context);
  if (!moved.ok) return { ok: false, error: moved.error };

  const { data: offer } = await db
    .from("eng_assignments")
    .select("tech_id, offer_amount_cents")
    .eq("file_id", fileId)
    .eq("state", "accepted")
    .maybeSingle();

  if (offer?.offer_amount_cents) {
    /*
     * The unique partial index makes a replayed submit a no-op rather than a
     * second payment. The duplicate error is expected and swallowed; anything
     * else is not, and is surfaced.
     */
    const { error } = await db.from("eng_tech_pay_ledger").insert({
      tech_id: offer.tech_id,
      file_id: fileId,
      amount_cents: offer.offer_amount_cents,
      kind: "job",
      status: "pending",
      /* The firm's month (field audit F17): a submission at 7:30 PM Central on the last day of a month books to that month. */
      period: todayInFirmCalendar().slice(0, 7),
      note: `${view.file.file_number}, ${view.file.county} County`,
    });
    if (error && !/duplicate key/i.test(error.message)) {
      return { ok: false, error: `Evidence submitted, but the pay ledger entry failed: ${error.message}` };
    }
  }

  /*
   * Everybody who can review is told a package is waiting. Not one nominated
   * engineer: a queue that notifies a single person is a queue that stops when
   * that person is on holiday.
   */
  const { data: reviewers } = await db
    .from("eng_profiles")
    .select("id, role")
    .in("role", ["engineer", "admin"])
    .eq("status", "active");
  for (const reviewer of reviewers ?? []) {
    await raise({
      profileId: reviewer.id as string,
      role: reviewer.role as "engineer" | "admin",
      kind: "evidence.submitted",
      title: `An evidence package is ready to review`,
      body: `${view.file.file_number}, ${view.file.property_address}, ${view.file.county} County.`,
      href: `/portal/review?id=${fileId}`,
      entityType: "file",
      entityId: fileId,
    });
  }

  /*
   * A visit is now a fact on the order, if there is one. See the note on this
   * function: the refund rule's middle row turns on whether anybody attended,
   * and evidence gathered on site is the only unambiguous evidence of it.
   */
  await recordTechnicianVisit(fileId);

  /*
   * And the travel is his, at the same moment it stops being refundable: the
   * refund keeps travel exactly when this visit is recorded (refundFor,
   * technicianVisited), so paying it anywhere else would pay a technician
   * travel the customer is refunded. 0135, Robert's answers 12 and 14.
   */
  await payTravel(fileId, actor.id as string, view.file.file_number);

  return { ok: true };
}

// --------------------------------------------------------------------- roster

export type RosterRow = {
  id: string;
  display_name: string;
  email: string;
  phone: string | null;
  status: "invited" | "active" | "suspended";
  coverage_counties: string[];
  base_city: string | null;
  base_county: string | null;
  base_lat: number | null;
  base_lng: number | null;
  certifications: { service_slug: string; status: string }[];
  /** Null when the assigned jobs could not be read: missing, never zero. */
  openJobs: number | null;
  completedJobs: number | null;
  /** Null when a ledger entry has no figure; never a silent zero. */
  pendingCents: Cents;
  paidCents: Cents;
  expiringCredentials: { kind: string; expires_on: string }[];
};

/**
 * The roster: everybody who works in the field, with the four facts an operator
 * dispatches on.
 *
 * Coverage and certification, because they are the two hard gates. Open load,
 * because it is the first sort key. And money owed, because a person who has not
 * been paid for three jobs is a person who stops answering the phone.
 */
/** Total pay rows, or null when any row has no figure. */
const sumKnownPay = (rows: { amount_cents: unknown }[]): Cents =>
  rows.some((r) => r.amount_cents === null || r.amount_cents === undefined)
    ? null
    : rows.reduce((sum, r) => sum + Number(r.amount_cents), 0);

/*
 * A FAILED READ IS SAID, NOT ROUNDED TO ZERO. Office ready, 2026-10-24. This
 * returned [] when the roster could not be read, so the screen said nobody was
 * on it; and when the pay ledger read failed, every technician's pay rows were
 * [], so the screen said $0.00 outstanding, which is the understatement of what
 * the firm owes a person the comment below names as the defect to avoid. Now a
 * failed roster is a failed read, a failed pay read makes each pay figure
 * unknown (null), and every source that could not be read is named in `failed`,
 * as the inbox does, so a count of open jobs is never a zero standing in for an
 * error.
 */
export type RosterRead = { ok: true; rows: RosterRow[]; failed: string[] } | { ok: false; error: string };

export async function techRoster(actor: Actor | null): Promise<RosterRead> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!can(actor, "profiles.list")) return { ok: true, rows: [], failed: [] };

  const { data: profiles, error: profilesError } = await db
    .from("eng_profiles")
    .select("id, display_name, email, phone, status, coverage_counties, base_city, base_county, base_lat, base_lng")
    .eq("role", "field_tech")
    .order("display_name");
  if (profilesError) {
    console.error(`[techs] the roster could not be read: ${profilesError.message}`);
    return { ok: false, error: profilesError.message };
  }
  if (!profiles?.length) return { ok: true, rows: [], failed: [] };

  const ids = profiles.map((p) => p.id as string);
  const soon = new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10);

  /*
   * THE PAY LEDGER IS PAGED; THE OTHER THREE ARE NOT, AND THE DIFFERENCE IS THE
   * RULE.
   *
   * The ledger read is every entry for every technician for all of history, and
   * it produces the pending and paid TOTALS on the roster. A truncated read
   * understates what the firm owes a person, which is the defect class with a
   * person attached, so it pays for the round trips.
   *
   * Certifications and credentials are bounded per person by what a person can
   * hold, and the files read is bounded by the roster's open work. They stay a
   * single read, and if that ever stops being true this comment is where
   * somebody should argue with it.
   */
  const payRead = await readEvery<{ tech_id: string; amount_cents: number | null; status: string }>((from, to) =>
    db
      .from("eng_tech_pay_ledger")
      .select("tech_id, amount_cents, status")
      .in("tech_id", ids)
      .order("created_at", { ascending: true })
      .range(from, to),
  );

  const [{ data: certs, error: certsError }, { data: files, error: filesError }, { data: creds, error: credsError }] = await Promise.all([
    db.from("eng_certifications").select("profile_id, service_slug, status").in("profile_id", ids),
    db.from("eng_files").select("assigned_tech_id, status").in("assigned_tech_id", ids),
    db
      .from("eng_credentials")
      .select("profile_id, kind, expires_on")
      .in("profile_id", ids)
      .not("expires_on", "is", null)
      .lte("expires_on", soon),
  ]);

  const ledger = payRead.ok ? payRead.rows : null;
  const failed = [
    ...(ledger === null ? ["Pay could not be read, so no pay figure is shown: none of them is zero."] : []),
    ...(certsError ? [`Certifications could not be read: ${certsError.message}`] : []),
    ...(filesError ? [`Assigned jobs could not be read, so the job counts are missing, not zero: ${filesError.message}`] : []),
    ...(credsError ? [`Expiring credentials could not be read: ${credsError.message}`] : []),
  ];
  for (const f of failed) console.error(`[techs] ${f}`);

  const OPEN = ["dispatched", "evidence_in_progress", "revisions_requested"];
  const DONE = ["evidence_submitted", "under_review", "sealed", "delivered", "closed"];

  const rows = profiles.map((p) => {
    const id = p.id as string;
    const mine = (files ?? []).filter((f) => f.assigned_tech_id === id);
    const pay = (ledger ?? []).filter((l) => l.tech_id === id);
    return {
      id,
      display_name: p.display_name as string,
      email: p.email as string,
      phone: p.phone as string | null,
      status: p.status as RosterRow["status"],
      coverage_counties: (p.coverage_counties as string[]) ?? [],
      base_city: p.base_city as string | null,
      base_county: p.base_county as string | null,
      base_lat: num(p.base_lat as number | string | null),
      base_lng: num(p.base_lng as number | string | null),
      certifications: (certs ?? [])
        .filter((c) => c.profile_id === id)
        .map((c) => ({ service_slug: c.service_slug as string, status: c.status as string })),
      openJobs: filesError ? null : mine.filter((f) => OPEN.includes(f.status as string)).length,
      completedJobs: filesError ? null : mine.filter((f) => DONE.includes(f.status as string)).length,
      /*
       * A ledger entry with no figure is excluded rather than counted as zero,
       * and if any is excluded the total says it is not known. Same rule
       * /portal/pay applies to the same table; this screen was reading it as if
       * an unpriced entry were worth nothing. A ledger that could not be read at
       * all is unknown too, never the sum of no rows.
       */
      pendingCents: ledger === null ? null : sumKnownPay(pay.filter((l) => l.status === "pending" || l.status === "approved")),
      paidCents: ledger === null ? null : sumKnownPay(pay.filter((l) => l.status === "paid")),
      expiringCredentials: (creds ?? [])
        .filter((c) => c.profile_id === id)
        .map((c) => ({ kind: c.kind as string, expires_on: c.expires_on as string })),
    };
  });
  return { ok: true, rows, failed };
}

export type LedgerRow = {
  id: string;
  created_at: string;
  tech_id: string;
  file_id: string | null;
  amount_cents: number;
  kind: string;
  status: "pending" | "approved" | "paid" | "void";
  period: string | null;
  note: string | null;
  /** Whether the row is on a demonstration file, which moves no figure (pay-figures.ts). */
  is_demo: boolean;
};

/**
 * The pay ledger.
 *
 * A technician reads their own and nobody else's. An admin reads everybody's.
 * There is no view in between, because "an engineer can see what techs are paid"
 * is a decision nobody has made and defaulting to yes would be making it.
 */
/*
 * A failed read is said, never an empty ledger. Robert's audit of 2026-10-24,
 * finding F24: it returned [] and the Pay screen showed "Owed to you $0.00"
 * and "Paid to date $0.00", which the screen's own comment rightly calls a
 * KNOWN zero. A read that failed is not one.
 */
export async function payLedger(
  actor: Actor | null,
  techId?: string,
): Promise<{ ok: true; rows: LedgerRow[] } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db || !actor) return { ok: false, error: "The pay ledger could not be read." };

  const all = can(actor, "ledger.read_all");
  if (!all && !can(actor, "ledger.read_own")) return { ok: true, rows: [] };

  /*
   * EVERY ROW, NOT THE NEWEST 300. Product audit, 2026-10-10: this read stopped
   * at 300 rows without saying so, and the Pay screen summed what it got, so
   * past 300 entries "owed" and "paid" were totals of part of a ledger. readEvery
   * reads the exact count first and refuses a short list.
   */
  const scope = !all ? actor.id : techId ?? null;
  const read = await readEvery<Record<string, unknown>>((from, to) => {
    let q = db
      .from("eng_tech_pay_ledger")
      .select("id, created_at, tech_id, file_id, amount_cents, kind, status, period, note, eng_files(is_demo)")
      .order("created_at", { ascending: false })
      .range(from, to);
    if (scope) q = q.eq("tech_id", scope);
    return q;
  });
  if (!read.ok) return { ok: false, error: `The pay ledger could not be read: ${read.error}` };
  return {
    ok: true,
    rows: read.rows.map((r) => {
      const files = r.eng_files as { is_demo?: boolean } | { is_demo?: boolean }[] | null;
      const isDemo = Array.isArray(files) ? files.some((f) => f?.is_demo === true) : files?.is_demo === true;
      const { eng_files: _files, ...rest } = r;
      void _files;
      return { ...(rest as Omit<LedgerRow, "amount_cents" | "is_demo">), amount_cents: Number(r.amount_cents), is_demo: isDemo };
    }),
  };
}

/**
 * WHO EACH LEDGER ROW PAYS, for the firm's view of the Pay screen. Robert's
 * answer 9 of 2026-11-21 (issue #1, 7072967992), on Q10 of the morning of
 * 2026-10-15: the administrator's Pay screen lists every technician's rows,
 * and no row said whose it was.
 *
 * Read for the ids on the rows, chunked, every row. Null when the read failed,
 * so the screen says the names could not be read rather than showing rows with
 * nobody against them as if that were the answer. An id with no profile maps
 * to nothing, and the screen says so for that row.
 */
export async function techNamesRead(techIds: string[]): Promise<Map<string, string> | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const ids = [...new Set(techIds.filter(Boolean))];
  if (ids.length === 0) return new Map();
  const read = await readEveryIn<{ id: string; display_name: string | null }>(ids, (chunk, from, to) =>
    db.from("eng_profiles").select("id, display_name").in("id", [...chunk]).order("id", { ascending: true }).range(from, to),
  );
  if (!read.ok) {
    console.error(`[field] the technicians' names could not be read: ${read.error}`);
    return null;
  }
  return new Map(read.rows.map((p) => [p.id, (p.display_name ?? "").trim()]));
}

export async function setLedgerStatus(
  actor: Actor & { email: string },
  ids: string[],
  status: "approved" | "paid" | "void",
  context: Context = {},
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!can(actor, "ledger.approve")) return { ok: false, error: "Your role cannot approve payments." };
  if (ids.length === 0) return { ok: false, error: "Nothing selected." };

  /*
   * THE DATABASE STAMPS WHEN A TECHNICIAN WAS APPROVED AND WHEN THEY WERE PAID.
   *
   * These two are money and they are written in BULK, which is the combination
   * that makes the clock matter most: one operator press stamps every ledger
   * row somebody ticked, and every one of them would carry this machine s idea
   * of the time. A payment record whose timestamp depends on which host ran the
   * request is a payment record with two possible answers.
   *
   * Assigned by property rather than written in a literal, which is why the
   * timestamp sweep did not find these and why db-guard-audit now matches this
   * shape as well. Found while surveying bulk operations for Section 1: the one
   * operator side bulk write in the platform was the one place still on the
   * process clock.
   */
  const patch: Record<string, unknown> = { status };
  if (status === "approved") patch.approved_at = DB_NOW;
  if (status === "paid") patch.paid_at = DB_NOW;

  /*
   * IN CHUNKS OF IN_FILTER_CHUNK. This was one `.in("id", ids)` over the whole
   * selection, and the comment above said "up to three hundred", which stopped
   * being a bound when the Pay screen stopped capping its list at 300: nothing
   * limits a selection now but ticking each box. Past the measured cliff
   * (bounded-read.ts) the press failed whole (the `.in()` survey of
   * 2026-12-27, issue #1 8130607620, item 2).
   *
   * A piece that fails after earlier pieces went through leaves those stamped
   * and the rest as they were. The answer says how many were stamped, and the
   * audit records exactly those, so the money record never claims more or less
   * than the database holds. The same shape as `closePartnerPeriod`.
   */
  let stamped = 0;
  let failure: string | null = null;
  for (let i = 0; i < ids.length; i += IN_FILTER_CHUNK) {
    const chunk = ids.slice(i, i + IN_FILTER_CHUNK);
    const { data, error } = await db.from("eng_tech_pay_ledger").update(patch).in("id", chunk).select("id");
    if (error || !Array.isArray(data)) {
      failure = error?.message ?? "the write answered no rows, so it could not be told what was stamped";
      break;
    }
    stamped += data.length;
  }

  if (stamped > 0) {
    await writeAudit({
      actor,
      action: "ledger.update",
      entityType: "ledger",
      entityId: ids[0],
      summary: `Marked ${stamped} pay entr${stamped === 1 ? "y" : "ies"} ${status}${failure ? ` of ${ids.length} selected; the rest could not be` : ""}`,
      ...context,
    });
  }
  if (failure) {
    return {
      ok: false,
      error:
        stamped === 0
          ? failure
          : `${stamped} of ${ids.length} pay entries were marked ${status}, and the rest could not be: ${failure} Select the rest and press again.`,
    };
  }
  return { ok: true, count: stamped };
}

/** An administrator setting a technician's base, which is what makes proximity work. */
export async function setTechBase(
  actor: Actor & { email: string },
  techId: string,
  input: { baseCity?: string | null; baseCounty?: string | null; lat?: number | null; lng?: number | null },
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!can(actor, "profiles.update")) return { ok: false, error: "Your role cannot edit a technician." };

  if (input.lat != null && (input.lat < 25.8 || input.lat > 36.6)) {
    return { ok: false, error: "That latitude is outside Texas. Check the sign and the order of the pair." };
  }
  if (input.lng != null && (input.lng > -93.4 || input.lng < -106.7)) {
    return { ok: false, error: "That longitude is outside Texas. Texas longitudes are negative." };
  }

  const { error } = await db
    .from("eng_profiles")
    .update({
      base_city: input.baseCity?.trim() || null,
      base_county: input.baseCounty?.trim() || null,
      base_lat: input.lat ?? null,
      base_lng: input.lng ?? null,
    })
    .eq("id", techId)
    .eq("role", "field_tech");
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actor,
    action: "profile.set_base",
    entityType: "profile",
    entityId: techId,
    summary: `Set field base to ${input.baseCity ?? "unset"}`,
    ...context,
  });
  return { ok: true };
}

// -------------------------------------------------- the certification check

/**
 * The protocol check: questions, attempts, and the certification they produce.
 *
 * Lives beside protocols rather than in its own module because it IS part of the
 * protocol. The engineer writes the checklist and the questions about it in one
 * sitting, on one document, and a technician is certified against a version
 * rather than against a service line in the abstract.
 */

type QuestionRow = {
  id: string;
  template_id: string;
  sort_order: number;
  prompt: string;
  options: string[];
  correct_index: number;
  rationale: string;
};

const toQuestion = (r: QuestionRow): CheckQuestion => ({
  id: r.id,
  prompt: r.prompt,
  options: r.options,
  correctIndex: r.correct_index,
  rationale: r.rationale,
});

/**
 * Every question on a template, answer key included.
 *
 * NOT EXPORTED, AND THAT IS THE POINT
 * -----------------------------------
 * The only two callers are the authoring view, which is gated on
 * protocols.author, and the grader, which runs on the server. Exporting this
 * would put it one careless import away from a page that serializes its props
 * to the browser, and a check whose answers are in the page source is a
 * formality that writes a certification record.
 */
async function questionsWithKey(templateId: string): Promise<CheckQuestion[]> {
  return (await questionsWithKeyRead(templateId)) ?? [];
}

/*
 * THE KEY, OR NULL WHEN IT COULD NOT BE READ. Section 6 of Robert's audit of
 * 2026-10-24: scoring read the key a second time with its error ignored, so a
 * failed read graded the attempt against no questions and RECORDED A FAILED
 * CERTIFICATION for a technician who may have answered every question right.
 * Scoring reads this and refuses on null; the screens that only list the
 * questions keep reading an empty list.
 */
async function questionsWithKeyRead(templateId: string): Promise<CheckQuestion[] | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data, error } = await db
    .from("eng_protocol_questions")
    .select("id, template_id, sort_order, prompt, options, correct_index, rationale")
    .eq("template_id", templateId)
    .order("sort_order");
  if (error) return null;
  return ((data ?? []) as QuestionRow[]).map(toQuestion);
}

/** The authoring view. Gated on protocols.author, answers included. */
export async function protocolQuestions(
  actor: Actor | null,
  templateId: string,
): Promise<CheckQuestion[]> {
  if (!holdsLicence(actor, "protocols.author")) return [];
  return questionsWithKey(templateId);
}

export async function addProtocolQuestion(
  actor: Actor & { email: string },
  templateId: string,
  input: { prompt: string; options: string[]; correctIndex: number; rationale: string },
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.author")) return { ok: false, error: licenceRefusal("Authoring a protocol") };

  const template = await getProtocol(actor, templateId);
  if (!template) return { ok: false, error: "That protocol does not exist." };
  if (template.status !== "draft") {
    return { ok: false, error: "A published protocol cannot be edited. Start the next version instead." };
  }

  const options = input.options.map((o) => o.trim()).filter(Boolean);
  if (options.length < 2) return { ok: false, error: "A question needs at least two options." };
  if (options.length > 6) return { ok: false, error: "Six options is the most a question can carry." };
  if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
    return { ok: false, error: "Two options say the same thing, so the question has two right answers." };
  }
  if (!Number.isInteger(input.correctIndex) || input.correctIndex < 0 || input.correctIndex >= options.length) {
    return { ok: false, error: "Mark which option is correct." };
  }
  if (!input.prompt.trim()) return { ok: false, error: "The question needs a prompt." };
  /*
   * The rationale is required rather than optional. It is the only thing a
   * technician who got the question wrong receives, and a check that fails
   * somebody without telling them why has taught nothing and will be failed
   * again.
   */
  if (input.rationale.trim().length < 10) {
    return {
      ok: false,
      error: "Write the reasoning. It is the only thing a technician who gets this wrong will read.",
    };
  }

  const existing = await questionsWithKey(templateId);
  const { error } = await db.from("eng_protocol_questions").insert({
    template_id: templateId,
    sort_order: existing.length,
    prompt: input.prompt.trim(),
    options,
    correct_index: input.correctIndex,
    rationale: input.rationale.trim(),
  });
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actor,
    action: "protocol.question_add",
    entityType: "protocol",
    entityId: templateId,
    summary: `Added a check question to ${template.name} v${template.version}`,
    ...context,
  });
  return { ok: true };
}

export async function removeProtocolQuestion(
  actor: Actor & { email: string },
  templateId: string,
  questionId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.author")) return { ok: false, error: licenceRefusal("Authoring a protocol") };
  const template = await getProtocol(actor, templateId);
  if (!template) return { ok: false, error: "That protocol does not exist." };
  if (template.status !== "draft") {
    return { ok: false, error: "A published protocol cannot be edited. Start the next version instead." };
  }
  const { error } = await db
    .from("eng_protocol_questions")
    .delete()
    .eq("id", questionId)
    .eq("template_id", templateId);
  return error ? { ok: false, error: error.message } : { ok: true };
}

export type CheckView = {
  serviceSlug: string;
  templateId: string;
  protocolName: string;
  version: number;
  items: ProtocolItem[];
  questions: PublicQuestion[];
  certification: CertificationRecord | null;
  attemptable: { ok: true } | { ok: false; reason: string };
};

/**
 * The check as a technician receives it.
 *
 * The questions come back through forTechnician, which drops the answer key. The
 * protocol items come back in full, because the check is open book by design:
 * the point is that the technician knows where to look, not that they memorised
 * it in a room with no phone.
 */
export async function checkFor(
  actor: Actor | null,
  serviceSlug: string,
  /*
   * THE LINE'S HEADLINE TIER WHEN NONE IS ASKED FOR (0096). windstorm-wpi-8
   * holds two protocols once ongoing opens, and the check a technician takes
   * from the certification screen stays the completed construction one it is
   * today. A check on 254-WP-001 itself passes its tier (BACKLOG.md).
   */
  tier: string | null = headlineEntry(serviceSlug)?.tier ?? null,
): Promise<CheckView | null> {
  const db = supabaseAdmin();
  if (!db || !actor) return null;
  if (actor.role !== "field_tech" && actor.role !== "admin") return null;

  const protocol = await publishedProtocolFor(serviceSlug, tier);
  /* An unread checklist is not a check with no questions (sweep A5). */
  if (!protocol || protocol.itemsUnreadable) return null;

  /* Newest first. A second certification row for one person and service would
   * be a re-certification, and the current one is what governs whether they may
   * take the work; a discarded error read the pair as "not certified". */
  const { data: certRows, error: certErr } = await db
    .from("eng_certifications")
    .select("service_slug, status, template_id, score, attempts")
    .eq("profile_id", actor.id)
    .eq("service_slug", serviceSlug)
    .order("updated_at", { ascending: false })
    .limit(1);
  if (certErr) console.error(`[field] could not read the certification for ${serviceSlug}: ${certErr.message}`);
  const cert = (certRows ?? [])[0] ?? null;

  const certification: CertificationRecord | null = cert
    ? {
        serviceSlug: cert.service_slug as string,
        status: cert.status as CertificationRecord["status"],
        templateId: (cert.template_id as string | null) ?? null,
        score: (cert.score as number | null) ?? null,
        attempts: (cert.attempts as number) ?? 0,
      }
    : null;

  return {
    serviceSlug,
    templateId: protocol.id,
    protocolName: protocol.name,
    version: protocol.version,
    items: protocol.items,
    questions: forTechnician(await questionsWithKey(protocol.id)),
    certification,
    attemptable: canAttempt(certification),
  };
}

export type AttemptResult = {
  passed: boolean;
  score: number;
  correct: number;
  total: number;
  wrong: { questionId: string; prompt: string; rationale: string }[];
  unanswered: string[];
};

/**
 * Grade an attempt and, if it passes, certify.
 *
 * THE GRADING HAPPENS HERE AND NOWHERE ELSE
 * -----------------------------------------
 * The browser sends option indices and receives a verdict. It never held the
 * answers, so there is nothing in the page to inspect, and a client that lies
 * about its answers is only lying about which options it picked.
 *
 * Every attempt is written before the certification is touched, into an append
 * only table. A certification with no attempts behind it is a claim; with them
 * it is evidence, and the engineer who wants to know why somebody keeps missing
 * the deck attachment question can read it.
 */
export async function submitAttempt(
  actor: Actor & { email: string },
  serviceSlug: string,
  answers: Answer[],
  context: Context = {},
): Promise<{ ok: true; result: AttemptResult } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (actor.role !== "field_tech" && actor.role !== "admin") {
    return { ok: false, error: "Only a technician sits a protocol check." };
  }

  const view = await checkFor(actor, serviceSlug);
  if (!view) return { ok: false, error: "There is no published protocol for that service line." };
  if (!view.attemptable.ok) return { ok: false, error: view.attemptable.reason };
  if (view.questions.length === 0) {
    return {
      ok: false,
      error:
        "This protocol has no check questions yet, so there is nothing to be certified against. " +
        "The engineer who authored it adds them before a technician can certify.",
    };
  }

  const questions = await questionsWithKeyRead(view.templateId);
  if (questions === null || questions.length !== view.questions.length) {
    return {
      ok: false,
      error:
        "The answer key could not be read just now, so this attempt was not scored and nothing was recorded. Submit it again in a moment.",
    };
  }
  const grade = gradeAttempt(questions, answers);

  const { error: attemptError } = await db.from("eng_certification_attempts").insert({
    profile_id: actor.id,
    template_id: view.templateId,
    service_slug: serviceSlug,
    score: grade.score,
    passed: grade.passed,
    answers,
    wrong_question_ids: grade.wrong.map((w) => w.questionId),
  });
  if (attemptError) {
    return { ok: false, error: `This attempt could not be recorded, so it does not count yet. Submit it again: ${attemptError.message}` };
  }

  /*
   * A PASSED CHECK IS NOT A CERTIFICATION. Robert's ruling Q6, 2026-11-02
   * (audit field F14). A pass wrote status certified, which is the one value
   * dispatch reads, so a new technician passing the multiple choice check on
   * a phone was offered work the same afternoon with no training record and
   * no engineer decision. certification-record.ts already said certified is
   * written only on the engineer's approval (decideTraining); this was a
   * second door. A pass now writes in_progress, and only the engineer's
   * approval writes certified. Both writes' errors are read: a refused write
   * used to come back "passed" while dispatch never offered anything.
   */
  const attempts = (view.certification?.attempts ?? 0) + 1;
  const { error: certError } = await db.from("eng_certifications").upsert(
    {
      profile_id: actor.id,
      service_slug: serviceSlug,
      template_id: view.templateId,
      status: grade.passed ? "in_progress" : "failed",
      score: grade.score,
      attempts,
      certified_at: null,
    },
    { onConflict: "profile_id,service_slug" },
  );
  if (certError) {
    return { ok: false, error: `The attempt was recorded, but its result could not be saved on your record: ${certError.message}` };
  }

  await writeAudit({
    actor,
    action: grade.passed ? "certification.pass" : "certification.fail",
    entityType: "profile",
    entityId: actor.id,
    summary: `${serviceSlug}: ${grade.correct} of ${grade.total} on attempt ${attempts}`,
    ...context,
  });

  return {
    ok: true,
    result: {
      passed: grade.passed,
      score: grade.score,
      correct: grade.correct,
      total: grade.total,
      wrong: grade.wrong,
      unanswered: grade.unanswered,
    },
  };
}

/**
 * Withdraw a certification.
 *
 * An act by the engineer in responsible charge, and it does not come back by
 * retaking the check. ops-certification refuses an attempt on a revoked record
 * for exactly that reason.
 */
export async function revokeCertification(
  actor: Actor & { email: string },
  profileId: string,
  serviceSlug: string,
  reason: string,
  context: Context = {},
): Promise<{ ok: true; withdrawnOffers: number; heldJobs: number } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  /*
   * holdsLicence admits the licensed role only, so the old sentence here, "an
   * engineer or an administrator", told an administrator he could do a thing the
   * line above refuses him (found in W3 round 2, 2026-10-28).
   */
  if (!holdsLicence(actor, "protocols.publish")) {
    return { ok: false, error: licenceRefusal("Withdrawing a certification") };
  }
  if (!reason.trim()) {
    return { ok: false, error: "Say why. A revocation with no reason is one nobody can act on or reverse." };
  }

  /*
   * THE RECORD IS WRITTEN FIRST, AND A RECORD THAT FAILS STOPS THE CHANGE.
   * Robert's ruling of 2026-10-29 (WF-017 step 6) put this on /portal/review
   * with an audit row on every change. It used to be written after the update
   * through writeAudit, which logs a failure and carries on, so a withdrawal
   * could stop somebody working with nothing in the trail saying who or why.
   */
  const recorded = await writeAuditOrRefuse({
    actor,
    action: "certification.revoke",
    entityType: "profile",
    entityId: profileId,
    summary: `Revoked ${serviceSlug}: ${reason.trim()}`,
    ...context,
  });
  if (!recorded.ok) return recorded;

  const { data: changed, error } = await db
    .from("eng_certifications")
    .update({ status: "revoked", revoked_at: DB_NOW })
    .eq("profile_id", profileId)
    .eq("service_slug", serviceSlug)
    .select("id");
  if (error || !changed?.length) {
    /* The record above says it was done; this one says it was not, so the trail never claims a withdrawal that did not happen. */
    await writeAudit({
      actor,
      action: "certification.revoke_failed",
      entityType: "profile",
      entityId: profileId,
      summary: `Revoking ${serviceSlug} changed nothing: ${error?.message ?? "no certification record for that line"}`,
      ...context,
    });
    return {
      ok: false,
      error: error
        ? `The certification was not withdrawn: ${error.message}`
        : "Nothing was withdrawn: that technician has no certification record for that line. Refresh the page.",
    };
  }

  /*
   * HIS OPEN OFFERS FOR THE LINE ARE WITHDRAWN, AND A JOB HE HOLDS IS FLAGGED.
   * Robert's ruling Q6, 2026-11-02 (audit field F6). The revocation wrote only
   * the certification row, so an offer sent on Friday could be accepted on
   * Tuesday under a certification the engineer withdrew on Monday (acceptance
   * now re-checks it too). An accepted job is not taken away here, because
   * the technician may be on the roof: it is written onto the file's timeline
   * for the office to decide, and said in this function's answer.
   */
  const lineFiles = await openFilesForTechOnLine(profileId, serviceSlug);
  if (!lineFiles.ok) {
    return { ok: false, error: `The certification was withdrawn, but ${lineFiles.error} Withdraw their offers for this line by hand.` };
  }
  if (lineFiles.offeredFileIds.length) {
    const { error: withdrawError } = await db
      .from("eng_assignments")
      .update({ state: "withdrawn", responded_at: DB_NOW })
      .eq("tech_id", profileId)
      .eq("state", "offered")
      .in("file_id", lineFiles.offeredFileIds);
    if (withdrawError) {
      return { ok: false, error: `The certification was withdrawn, but their open offers for this line were not: ${withdrawError.message}` };
    }
  }
  for (const fileId of lineFiles.assignedFileIds) {
    await db.from("eng_file_events").insert({
      file_id: fileId,
      actor_id: actor.id,
      kind: "note",
      body: `The assigned technician's ${serviceSlug} certification was withdrawn while this job was theirs. The office decides whether to release it.`,
    });
  }

  /*
   * Mandatory email. A revoked certification stops somebody working, and the
   * consequence lands outside the platform, so they are told even if they have
   * muted everything.
   */
  await raise({
    profileId,
    role: "field_tech",
    kind: "certification.revoked",
    title: `Your certification for ${serviceSlug} was withdrawn`,
    body: reason.trim(),
    href: "/portal/certification",
    entityType: "profile",
    entityId: profileId,
  });

  return { ok: true, withdrawnOffers: lineFiles.offeredFileIds.length, heldJobs: lineFiles.assignedFileIds.length };
}

/**
 * The files of one line where this technician has an open offer, and the
 * unfinished ones assigned to him. Read whole; a failed read is said, so a
 * revocation never reports withdrawing offers it could not find.
 */
async function openFilesForTechOnLine(
  techId: string,
  serviceSlug: string,
): Promise<{ ok: true; offeredFileIds: string[]; assignedFileIds: string[] } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "the database is not configured." };
  const offers = await readEvery<{ file_id: string }>((from, to) =>
    db.from("eng_assignments").select("file_id").eq("tech_id", techId).eq("state", "offered").order("file_id").range(from, to),
  );
  if (!offers.ok) return { ok: false, error: `their open offers could not be read (${offers.error}).` };
  const offeredIds = [...new Set(offers.rows.map((o) => o.file_id))];
  const lineFiles = offeredIds.length
    ? await readEveryIn<{ id: string }>(offeredIds, (chunk, from, to) =>
        db.from("eng_files").select("id").in("id", chunk as string[]).eq("service_slug", serviceSlug).order("id").range(from, to),
      )
    : { ok: true as const, rows: [] as { id: string }[] };
  if (!lineFiles.ok) return { ok: false, error: `the files behind their open offers could not be read (${lineFiles.error}).` };
  const held = await readEvery<{ id: string }>((from, to) =>
    db
      .from("eng_files")
      .select("id")
      .eq("assigned_tech_id", techId)
      .eq("service_slug", serviceSlug)
      .in("status", ["dispatched", "evidence_in_progress", "revisions_requested"])
      .order("id")
      .range(from, to),
  );
  if (!held.ok) return { ok: false, error: `the jobs assigned to them could not be read (${held.error}).` };
  return { ok: true, offeredFileIds: lineFiles.rows.map((f) => f.id), assignedFileIds: held.rows.map((f) => f.id) };
}

/**
 * Restore a revoked certification, which is the same person deciding again.
 * Robert's ruling of 2026-10-29: the reason is required here too, and the
 * record is written before the change, the same as a withdrawal.
 */
export async function restoreCertification(
  actor: Actor & { email: string },
  profileId: string,
  serviceSlug: string,
  reason: string,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };
  if (!holdsLicence(actor, "protocols.publish")) {
    return { ok: false, error: licenceRefusal("Restoring a certification") };
  }
  if (!reason.trim()) {
    return { ok: false, error: "Say why. A restoration with no reason is one nobody can check later." };
  }

  const recorded = await writeAuditOrRefuse({
    actor,
    action: "certification.restore",
    entityType: "profile",
    entityId: profileId,
    summary: `Restored ${serviceSlug} to uncertified, so the check can be retaken: ${reason.trim()}`,
    ...context,
  });
  if (!recorded.ok) return recorded;

  const { data: changed, error } = await db
    .from("eng_certifications")
    .update({ status: "failed", revoked_at: null })
    .eq("profile_id", profileId)
    .eq("service_slug", serviceSlug)
    .eq("status", "revoked")
    .select("id");
  if (error || !changed?.length) {
    await writeAudit({
      actor,
      action: "certification.restore_failed",
      entityType: "profile",
      entityId: profileId,
      summary: `Restoring ${serviceSlug} changed nothing: ${error?.message ?? "no withdrawn record for that line"}`,
      ...context,
    });
    return {
      ok: false,
      error: error
        ? `The certification was not restored: ${error.message}`
        : "Nothing was restored: that technician holds no withdrawn certification for that line. Refresh the page.",
    };
  }
  return { ok: true };
}

/* ------------------------------------------------------------- the day pack */

/**
 * The technician's day, packed for the phone so the job opens with no signal.
 * Robert's T2 and his answer 1 of 2026-11-07 (src/lib/field-day-rules.ts).
 *
 * Only the caller's own assigned jobs in the field, visiting today or tomorrow
 * on the firm's calendar or not yet given a visit time. Each job carries its
 * address and the same checklist props the job page renders
 * (job-checklist-props.ts), built through jobView, so the phone is shown
 * exactly what the page would show. Nothing about money: jobView's offer and
 * its amount are never read into the pack.
 *
 * A failed read refuses the whole pack rather than returning part of the day:
 * a pack missing a job reads to the phone as that job having been taken away,
 * and the phone would clear it.
 */
/**
 * WHO CARRIES A DAY PACK: the one test the server applies and the jobs layout
 * mounts the sync by. The every-role walk of 2026-11-14 found the administrator's
 * My jobs asking for a pack on every load and logging a 400, because the layout
 * mounted the sync for anybody who could open the screen.
 */
export function carriesDayPack(actor: Actor | null): boolean {
  return Boolean(actor) && can(actor, "offers.list_own") && can(actor, "evidence.capture");
}

export async function dayPackFor(
  actor: Actor | null,
): Promise<{ ok: true; pack: DayPack } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db || !actor) return { ok: false, error: "Not signed in." };
  if (!carriesDayPack(actor)) {
    return { ok: false, error: "The day pack is for a technician's own jobs." };
  }

  const { data: files, error } = await db
    .from("eng_files")
    .select("id, assigned_tech_id, status")
    .eq("assigned_tech_id", actor.id)
    .in("status", [...DAY_PACK_STATUSES])
    .limit(200);
  if (error || !files) return { ok: false, error: `Your jobs could not be read: ${error?.message ?? "nothing came back"}` };

  const ids = files.map((f) => f.id as string);
  const visitByFile = new Map<string, string>();
  if (ids.length) {
    /*
     * EVERY VISIT TIME, IN CHUNKS. This was one `.in("file_id", ids)` over up
     * to 200 files, past the 150 the repository chose (the `.in()` survey of
     * 2026-12-27, issue #1 8130607620, item 3), and it was capped at 1,000
     * rows with nothing said, so a technician whose files carried more visit
     * time entries than that could get a pack missing a visit. `readEveryIn`
     * reads every row or fails whole, and a failure refuses the pack, as the
     * comment above requires.
     *
     * Newest first within each chunk, and a file sits in exactly one chunk, so
     * the first time seen for a file is still the one in force.
     */
    const read = await readEveryIn<{ file_id: string; visit_at: string | null; created_at: string }>(ids, (chunk, from, to) =>
      db
        .from("eng_contact_log")
        .select("file_id, visit_at, created_at")
        .in("file_id", chunk)
        .eq("outcome", "visit_time_set")
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(from, to),
    );
    if (!read.ok) return { ok: false, error: `The visit times could not be read: ${read.error}` };
    const calls = read.rows;
    for (const c of calls) {
      const fid = c.file_id as string;
      if (!visitByFile.has(fid) && c.visit_at) visitByFile.set(fid, c.visit_at as string);
    }
  }

  const now = new Date();
  const today = todayInFirmCalendar(now);
  /*
   * Tomorrow is today's calendar date plus one, read at noon UTC so no zone
   * moves it. Now plus 24 hours would skip a day in the last hour before the
   * spring clock change.
   */
  const tomorrow = nextCalendarDay(today);

  const jobs: DayPackJob[] = [];
  for (const f of files) {
    const visitAt = visitByFile.get(f.id as string) ?? null;
    const visitDay = visitAt ? todayInFirmCalendar(new Date(visitAt)) : null;
    if (!inDayPack({ assigned_tech_id: f.assigned_tech_id as string | null, status: f.status as string }, actor.id, visitDay, today, tomorrow)) {
      continue;
    }
    const view = await jobView(actor, f.id as string);
    if (!view) return { ok: false, error: "One of your jobs could not be read, so the day was not packed. Try again." };
    jobs.push({
      fileId: view.file.id,
      fileNumber: view.file.file_number,
      propertyAddress: view.file.property_address,
      city: view.file.city,
      county: view.file.county,
      postalCode: view.file.postal_code,
      serviceName: services.find((s) => s.slug === view.file.service_slug)?.name ?? view.file.service_slug,
      status: view.file.status,
      twiaCounty: view.file.twia_county,
      visitAt,
      checklist: checklistPropsFrom(view, photoAnswersFor(view.protocol?.document_number ?? null)),
    });
  }

  return { ok: true, pack: { techId: actor.id, packedAt: now.toISOString(), jobs } };
}

/* ------------------------------------------------------------ the visit clock */

/**
 * The visit clock on one file, read from eng_file_events, oldest first. Null
 * when it could not be read, which the screen says rather than showing an empty
 * clock: "no arrival recorded" and "the record could not be read" are different
 * answers (src/lib/visit-clock-rules.ts).
 */
export async function visitClockFor(fileId: string): Promise<VisitState | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  const { data, error } = await db
    .from("eng_file_events")
    .select("kind, created_at, meta")
    .eq("file_id", fileId)
    .in("kind", [...VISIT_KINDS])
    .order("created_at", { ascending: true })
    .limit(200);
  if (error || !data) return null;
  return visitState(
    data.map((r) => ({
      kind: r.kind as string,
      at: r.created_at as string,
      late: (r.meta as { late?: unknown } | null)?.late === true,
    })),
  );
}

/**
 * Record an arrival at the property or a leaving of it. Robert's T6,
 * 2026-11-07: the server's clock, never the phone's.
 *
 * NO TIME IS READ FROM THE REQUEST. The row is inserted without created_at, so
 * the column default, now() on the database, is the time, and the time that
 * comes back is read off the row that was written.
 *
 * Only the technician the file is assigned to, the same rule every evidence
 * write carries (evidenceWriteRefusal, Robert's Q3 of 2026-11-02), and only
 * while the file is in the field.
 *
 * NOT THE REFUND RULE. Whether anybody attended, for the refund rule, is
 * still set when evidence is submitted (recordTechnicianVisit). An arrival
 * pressed on a phone is not made to move money here; that would be a change
 * to a money rule, and it is Robert's to make.
 */
export async function recordVisit(
  actor: Actor & { email: string },
  fileId: string,
  action: VisitAction,
  context: Context = {},
  /* Held on the phone for want of signal and sent when it returned (answer 4). Carries no time. */
  late = false,
): Promise<{ ok: true; at: string } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };

  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };

  if (CAPTURE_CLOSED_STATUSES.includes(view.file.status)) {
    return { ok: false, error: "This file has left the field. The visit clock is closed on it." };
  }

  const state = await visitClockFor(fileId);
  if (!state) return { ok: false, error: "The visit clock could not be read, so nothing was recorded. Try again." };
  const refusal = visitRefusal(state, action);
  if (refusal) return { ok: false, error: refusal };

  const kind = VISIT_KIND_FOR[action];
  const { data, error } = await db
    .from("eng_file_events")
    .insert({
      file_id: fileId,
      actor_id: actor.id,
      kind,
      body:
        (action === "arrive" ? "Arrived at the property." : "Left the property.") +
        (late ? " Pressed with no signal; recorded when signal returned." : ""),
      meta: { late },
    })
    .select("created_at")
    .single();
  if (error || !data) {
    return { ok: false, error: `The ${action === "arrive" ? "arrival" : "leaving"} was not recorded: ${error?.message ?? "nothing came back"}` };
  }

  await writeAudit({
    actor,
    action: kind,
    entityType: "file",
    entityId: fileId,
    summary: `${view.file.file_number}: ${action === "arrive" ? "arrived at" : "left"} the property (server time ${data.created_at as string}).`,
    ...context,
  });

  return { ok: true, at: data.created_at as string };
}

/**
 * THE TRAVEL GOES TO THE TECHNICIAN WHO MAKES THE TRIP. Robert's answer 14 of
 * 2026-11-14, 0135: in full, as its own line on his pay, from the travel the
 * job's order carried. Written when his evidence is submitted, the moment the
 * order records that somebody attended and the travel stops being refundable
 * (answer 12). A trip he could not get into is paid by his no-access half rate
 * and charged by the trip fee instead. Once per job by a unique index: the
 * customer paid it once. A failure is logged and never undoes the submission.
 */
async function payTravel(fileId: string, techId: string, fileNumber: string): Promise<void> {
  const db = supabaseAdmin();
  if (!db) return;
  const read = await orderForFileRead(fileId, "travel_cents");
  if (!read.ok) {
    console.error(`[field] ${fileNumber}: the job's travel could not be read, so none was written to the technician's pay`);
    return;
  }
  const travel = read.order?.travel_cents === null || read.order?.travel_cents === undefined ? 0 : Number(read.order.travel_cents);
  if (travel <= 0) return;
  const { error } = await db.from("eng_tech_pay_ledger").insert({
    tech_id: techId,
    file_id: fileId,
    amount_cents: travel,
    kind: "travel",
    status: "pending",
    period: todayInFirmCalendar().slice(0, 7),
    note: `${fileNumber}: travel to the property`,
  });
  if (error && !/duplicate key/i.test(error.message)) {
    console.error(`[field] ${fileNumber}: the travel could not be written to the technician's pay: ${error.message}`);
  }
}

/* ----------------------------------------------------------- returned evidence */

/**
 * The latest time this file was sent back for revisions, the technician's
 * reply to it, and whether anything was added to the package since. Robert's
 * T5, 2026-11-07 (src/lib/revision-rules.ts).
 *
 * Null when any of the three reads failed: the caller says so rather than
 * reading "never sent back" or "nothing added", because both of those answers
 * decide whether a package may be submitted.
 */
export async function revisionFor(
  fileId: string,
): Promise<{ round: RevisionRound | null; newEvidenceSinceRequest: boolean } | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  /*
   * EVERY MATCHING EVENT, PAGED (the `.in()` and capped-read survey,
   * 2026-11-24). This read was the OLDEST 500 in ascending order, so on a file
   * with more than 500 revision requests and replies the newest round was the
   * part left out: the screen read an older round, or none, and that answer
   * decides whether a package may be submitted. Ordered by id as well, so a
   * page boundary between two events of the same instant drops nothing.
   */
  const read = await readEvery<{ kind: string; to_status: string | null; body: string | null; created_at: string }>(
    (from, to) =>
      db
        .from("eng_file_events")
        .select("kind, to_status, body, created_at")
        .eq("file_id", fileId)
        /* Quoted, because "revision.reply" carries a dot and PostgREST splits a filter on dots. */
        .or(`kind.eq."${REVISION_REPLY}",to_status.eq.${REVISIONS_REQUESTED}`)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
  );
  if (!read.ok) return null;
  const events = read.rows;
  const round = latestRevision(
    events.map((e) => ({
      kind: e.kind as string,
      to_status: (e.to_status as string | null) ?? null,
      body: (e.body as string | null) ?? null,
      at: e.created_at as string,
    })),
  );
  if (!round) return { round: null, newEvidenceSinceRequest: false };

  /*
   * Anything added since the request: a capture first written after it, or an
   * exception recorded after it. created_at on a capture is the database's and
   * is not moved by a replay's upsert; recorded_at on an exception is set to
   * the database's now() on every write, so a reason corrected after the
   * request counts, which is what the engineer would want to see.
   */
  const [captures, exceptions] = await Promise.all([
    db.from("eng_evidence_items").select("id", { count: "exact", head: true }).eq("file_id", fileId).gt("created_at", round.requestedAt),
    db.from("eng_checklist_exceptions").select("id", { count: "exact", head: true }).eq("file_id", fileId).gt("recorded_at", round.requestedAt),
  ]);
  if (captures.error || exceptions.error || captures.count === null || exceptions.count === null) return null;
  return { round, newEvidenceSinceRequest: captures.count + exceptions.count > 0 };
}

/**
 * The technician's reply to a revision request, from the phone. Robert's T5.
 * A file event of kind revision.reply, so it sits in the file's timeline next
 * to the request it answers and the engineer reads it in review.
 *
 * Only the assigned technician, only while the file is sent back, and only
 * against a request that exists.
 */
export async function replyToRevision(
  actor: Actor & { email: string },
  fileId: string,
  body: string,
  context: Context = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return { ok: false, error: "The database is not configured." };

  const view = await jobView(actor, fileId);
  if (!view) return { ok: false, error: "That job is not yours." };
  const notYours = evidenceWriteRefusal({ id: actor.id, mayCapture: can(actor, "evidence.capture") }, view.file.assigned_tech_id);
  if (notYours) return { ok: false, error: notYours };
  if (view.file.status !== REVISIONS_REQUESTED) {
    return { ok: false, error: "This file is not waiting on a reply. A reply is for a package the engineer sent back." };
  }

  const refusal = replyRefusal(body);
  if (refusal) return { ok: false, error: refusal };

  const revision = await revisionFor(fileId);
  if (!revision) return { ok: false, error: "The engineer's request could not be read, so the reply was not sent. Try again." };
  if (!revision.round) return { ok: false, error: "There is no request from the engineer on this file to reply to." };

  const { error } = await db
    .from("eng_file_events")
    .insert({ file_id: fileId, actor_id: actor.id, kind: REVISION_REPLY, body: body.trim() })
    .select("id")
    .single();
  if (error) return { ok: false, error: `The reply was not saved: ${error.message}` };

  await writeAudit({
    actor,
    action: REVISION_REPLY,
    entityType: "file",
    entityId: fileId,
    summary: `${view.file.file_number}: the technician replied to the engineer's revision request.`,
    ...context,
  });
  return { ok: true };
}
