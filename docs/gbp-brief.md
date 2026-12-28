# Google Business Profile brief

Prepared 2026-08-31 for 254 Engineering Services LLC. This is a brief, not a
submission. It states exactly what should be entered, what must not be entered,
and what has to be true before the profile is created at all.

Read the gate in section 1 before anything else. Creating this profile early is
one of the few mistakes on this build that is genuinely hard to undo.

---

## 0. Google's current rules, applied (Robert's add-on of 2026-12-28, item 5, the digest's U8)

Brought up to date against Google's Business Profile guidelines as summarised in
`docs/x-bookmarks-digest.md` section 2 and the ruling column of its section 3.
**Where an older paragraph below disagrees with this section, this section
wins.** The older paragraphs are kept for their reasoning, and each one that
changed is marked in place.

| Rule | What it means for this firm |
| --- | --- |
| **One profile, for 254 Engineering only** | One business, one location, one profile. Its name is `254 Engineering`, the name the firm uses on its site and signage (`business.shortName`), with no city, keyword or legal suffix added. |
| **A real staffed office in San Antonio** | The address is 11103 San Pedro Ave, San Antonio, TX 78216, from `src/config/contact.ts`. Google refuses virtual offices and unstaffed addresses. Whether staff work there during the published hours is Robert's to confirm before the profile is created. |
| **No profile for Sealed Engineering or StampMyPlans at that address** | Two brands at one location take one brand's name unless they operate independently. The sister brands get no profile at the San Antonio office. TBPELS records both as assumed names of this one firm, so they are not independent businesses. |
| **Hide the address if customers do not come there** | If buyers do not visit the office, the profile is a service-area business: the address goes to Google for verification only and is hidden, and the profile shows Texas as its area. If they do visit, it is shown. This is Robert's answer to give, and the site's published address follows the same answer, because both read `contact.ts`. |
| **The fewest, most specific categories** | Primary `Structural engineer`. A second category only if the firm performs that work as its own line. No category added for reach. |
| **No prices and no links in the description** | The description in section 5 carries neither, and must not gain either. Prices live on the site, from the price book. |

**What changed below, and why.**

- **Section 1's gate:** the registration issued on 2026-09-10 and was reissued as 254 Engineering LLC on 2026-09-21, so that condition is met. The office address is real. What remains is Robert's word on the two questions in the table: is the office staffed, and do customers come there.
- **Section 3's name:** `254 Engineering`, not `254 Engineering Services`.
- **Section 3's website:** `/san-antonio`, not `/corpus-christi`. The office moved on 2026-10-29, and `/san-antonio` is the location page for it, while Corpus Christi is now a market page with no address (CLAUDE.md section 2).
- **Section 5's description is unchanged, word for word.** It is regulated copy. Two points in it are for Robert, not for a session: it lists "forensic investigation", which is none of the eight service lines in the catalogue; and it says the firm "is built to deliver", which is the prelaunch tense, while production has taken payment since 2026-11-14. Any rewrite comes to him word for word first.

## 1. Do not create the profile yet

*Updated 2026-12-28: the first condition below is met (F-29811, reissued
2026-09-21) and the second is an address now on file. What still stands before
the profile is created is section 0: Robert confirms the office is staffed, and
whether customers come there. Nobody creates the profile but Robert.*

Two conditions have to be met first, and neither is a formality.

**The TBPELS firm registration has to be issued.** A Google Business Profile in
the Engineer category is a public, permanent, indexed statement that a firm
offers engineering services. Texas regulates the practice and the title. A live
profile categorized as an engineering firm, while the registration is pending and
no Professional Engineer is in responsible charge, is the same claim the entire
site is built to avoid making, published on the surface Google trusts most.

**A verifiable address has to exist.** Verification is by postcard to a physical
address, or by video showing the location and signage. Both require the address
to be real and associated with the business. There is no version of this that
works from a placeholder.

Everything below is ready to execute on the day both are true.

---

## 2. What is not known yet, and must come from the operator

Nothing in this section may be guessed, including by a future session reading
this file. Every value comes from `src/config/contact.ts`. The table read "Not
supplied" for every row until 2026-10-29, which had stopped being true of the
address on 2026-09-18 and of the telephone on 2026-09-14; it now says where
each value lives.

| Field | Where it lives | Value, as Robert gave it on 2026-10-29 |
| --- | --- | --- |
| Name | `business.shortName` | 254 Engineering |
| Street address, city, postal code | Declared in `contact.ts` | 11103 San Pedro Ave, San Antonio, TX 78216 |
| Latitude, longitude | Constants in `business.ts` since 2026-10-31 (the environment variables are retired) | Not supplied; Robert gives them from the Google Business Profile pin. Omitted rather than approximated |
| Telephone | `FIRM_PHONE`, stored as E.164 | (281) 940-4490 |
| Opening hours | Declared in `contact.ts` | Monday to Sunday, 8:00 AM to 8:00 PM Central |

Setting these requires a rebuild, because the pages are statically prerendered.
That is deliberate. Publishing an address is a deployment with an audit trail.

Two decisions come with them:

**Is the address one the public may have?** If the firm operates from a
residence, Google's service area business model is the right shape: the address
is given to Google for verification and then hidden, and the profile shows a
service area instead. That choice also determines whether the address should be
published on the site at all. The site and the profile must agree, and the
mechanism that keeps them agreeing is that both read the same config.

**Will the phone be answered during the hours published beside it?** A number on
a profile is a commitment. An unanswered one produces the calls-that-go-nowhere
signal, and it invites the review that says nobody picks up.

---

## 3. Entry by entry

**Business name.** `254 Engineering` *(corrected 2026-12-28 from
`254 Engineering Services`: the name the firm uses is `business.shortName`, and
section 0 governs)*

Exactly that. Not the legal name, not with a city or a keyword appended. Adding
words that are not on the signage is the most common cause of a suspended
profile, and keyword stuffing the name is specifically enumerated as a violation.
The legal name `254 Engineering Services LLC` belongs on the SAM registration and
in schema `legalName`, not here.

**Primary category.** `Structural engineer`

Chosen over `Engineer` because it is more specific and specificity is how the
category system works. Both are gated on section 1.

**Secondary categories.** Add only those the firm genuinely performs once
registered, and add them one at a time rather than as a block. Candidates, in
order of fit:

- `Engineering consultant`
- `Home inspector`, only if the firm actually performs inspections as its own
  service line rather than as part of engineering work

Do not add categories to reach for volume. A category the firm cannot fulfil is
a review problem later, and it dilutes the primary signal now.

**Service area.** Texas.

This is the one place the brand's whole premise is directly expressible. If the
service area business model is used, set the area to the state rather than
enumerating cities. If a storefront address is shown, the service area still
reads Texas.

**Website.** `https://254engineering.com/san-antonio` *(corrected 2026-12-28
from `/corpus-christi`: the office moved to San Antonio on 2026-10-29, and
Corpus Christi is a market page with no address)*

Not the homepage. The location page is the surface that states where the firm is,
carries the same name, address, and phone the profile does, and resolves to the
same entity through the `ProfessionalService` node. Pointing a local profile at a
homepage that does not mention the city is a weaker match than pointing it at the
page that does.

**Description.** 750 characters maximum. Use the text in section 5, unchanged.

**Opening date.** The date of formation, once confirmed. Leave blank rather than
approximate it.

**Attributes.** Set `Veteran owned` when offered. It is true, it is stated at
entity level on the site, and it is one of the few attributes procurement
actually filters on.

---

## 4. What must never appear on this profile

- Any statement that engineering services are currently offered or performed,
  until the registration is issued. This is the same gate as the site.
- Any turnaround promise for sealed work.
- Any PE name, license number, or firm registration number that is not in
  `src/config/credentials.ts`.
- Any review the firm solicited in exchange for anything, or any review not from
  a real client. There is no review markup on the site for the same reason, and
  a fabricated review on a profile is worse: it is attached to a named person.
- Any photograph that is not of this firm's own work, premises, or people. Stock
  imagery presented as the firm's own is a fabrication with a picture on it.

---

## 5. Description, ready to paste

*Not yet ready to paste, 2026-12-28: see the two points for Robert at the end of
section 0. The words below are unchanged. It carries no price and no link, and
must not gain either.*

> 254 Engineering is a veteran owned Texas engineering firm named for the 254
> counties of Texas. Based in San Antonio, the firm is
> built to deliver windstorm certification, roof condition and certification
> work, foundation evaluation, forensic investigation, and repair
> specifications, under a licensed Texas Professional Engineer in responsible
> charge. Coverage is statewide across all 254 counties.

That is 517 characters. It states capability rather than current service, which
keeps it inside the gate, and it can stay word for word after the registration
issues because nothing in it becomes false.

---

## 6. After the profile is live

**Check the name, address, and phone against the site.** They must match
character for character, including the format of the phone number and the way the
street is abbreviated. The site renders both from `src/config/contact.ts`, so the
comparison is against that file. A mismatch here is the single most common local
ranking problem and it is entirely self inflicted.

**Add the profile URL to `business.brands` sameAs.** The entity node in
`src/lib/schema.tsx` publishes `sameAs`, and the profile belongs in it. That is
what lets a crawler join the profile to the site to the sister brands as one
entity rather than three unrelated ones.

**Do not chase reviews before there is work to review.** The first real client
review is worth more than ten early ones, and the site cannot publish review
markup until genuine third party reviews exist.

**Posts are optional and mostly not worth it here.** The audience for this firm
is lenders, procurement, and contractors, who do not browse profile posts. The
analysis corpus on the site is where that effort belongs.
