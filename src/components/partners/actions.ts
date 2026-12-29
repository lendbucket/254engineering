import { displayPhone, telHref } from "@/config/contact";
import type { Action } from "./look";

/**
 * Phone first (overnight add-on of 2026-12-29, item 6). The firm's number is
 * the first action on every partner page when one is configured; when it is
 * not, the contact page takes its place rather than a dead tel: link.
 */
export function partnerActions(other: Action): { primary: Action; secondary?: Action; dockCall: Action; dockOther: Action } {
  const phone = displayPhone();
  const tel = telHref();
  if (phone && tel) {
    const call = { href: tel, label: `Call ${phone}` };
    return { primary: call, secondary: other, dockCall: { href: tel, label: "Call" }, dockOther: other };
  }
  return { primary: other, dockCall: other, dockOther: { href: "/partners", label: "Partner program" } };
}
