import { deliverablesFor } from "@data/catalog";
import { refundDisclosure } from "@/lib/ops-orders";
import { Container } from "@/components/ui/Container";

/**
 * THE FEE AND REFUND TERMS ON THE SERVICE PAGE, WORD FOR WORD FROM THE ORDER
 * PAGE. Robert's answer of 2026-12-28 in session, to question 1 of issue #1
 * 8170222874: "Fee and refund terms: yes, on each service page, word for word
 * from the order page."
 *
 * Nothing here is written for this page. The heading is the order page's own
 * label ("If the engineer declines", OrderFlow.tsx), and every line is
 * refundDisclosure(), the function the order page renders before payment, so
 * the two cannot say different things. The inspection fee is stated inside
 * those lines, from the catalogue's inspectionFeeCents.
 *
 * A line with several deliverables shows the terms once when every deliverable
 * carries the same lines, which is true of all eight today. Where they differ,
 * each set is shown under the deliverable's catalogue name, which is also not
 * new wording.
 */
export function ServiceRefundTerms({ serviceSlug }: { serviceSlug: string }) {
  const entries = deliverablesFor(serviceSlug);
  if (entries.length === 0) return null;

  const groups: { names: string[]; lines: string[] }[] = [];
  for (const entry of entries) {
    const lines = refundDisclosure(entry);
    const key = lines.join("\n");
    const found = groups.find((g) => g.lines.join("\n") === key);
    if (found) found.names.push(entry.name);
    else groups.push({ names: [entry.name], lines });
  }

  return (
    <section className="border-b border-limestone-line" data-refund-terms>
      <Container>
        <div className="max-w-[68ch] py-14 sm:py-18">
          <h2 className="font-sans text-[0.7rem] font-semibold tracking-[0.18em] text-brass-ink uppercase">
            If the engineer declines
          </h2>
          {groups.map((group) => (
            <div key={group.names.join("|")} className="mt-6">
              {groups.length > 1 ? (
                <p className="text-[0.98rem] font-semibold text-slate">{group.names.join(", ")}</p>
              ) : null}
              <ul className="mt-3 flex flex-col gap-3">
                {group.lines.map((line) => (
                  <li key={line} className="text-[0.98rem] leading-[1.7] text-slate-muted">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
