# Product

<!-- impeccable:product-schema 1 -->

Answers below were inferred from the codebase, site copy, and the owner's working instructions, at the owner's request to answer Impeccable's questions without an interview. Items marked *(inferred)* should be confirmed.

## Platform

web

## Users

- **Primary:** Nigerians aged roughly 17–35 planning to study abroad, mostly on a phone, often on mobile data: secondary-school leavers, graduates heading for a master's or MBA, working professionals upgrading, and students with weaker grades looking for pathway or foundation routes. Their job: find out whether and where they can go, what it will cost, what to submit, and who can be trusted to help. *(inferred from site copy and audience list)*
- **Secondary:** parents and guardians who fund the move and want the process, documents, and timeline explained plainly.
- **Also:** candidates who only need an English or admissions test voucher (PTE, TOEFL, Duolingo, Oxford ELLT, GRE, CELPIP) and want to pay in naira.

## Product Purpose

AspireGate Services Limited guides students from first conversation to arrival abroad: free consultation, profile review, country/course/school recommendations, application and document support, visa preparation, and pre-departure and arrival guidance. Success is a student who applies to schools that fit, submits a complete file, and does not waste money or a visa attempt on avoidable mistakes.

## Positioning

- Guidance is free to the student; the business is paid through school and partner relationships (it is an ApplyBoard recruitment partner, ref 93093). *(inferred: copy says "at no cost to you")*
- Honesty is the stated differentiator: no promised admission, visa, or scholarship; the Canada study-permit readiness check tells people what is weak in their file before they pay anyone.
- Nigerian-specific: naira payment for test vouchers by card, bank transfer, or USSD; WhatsApp as the main conversation channel.

## Operating Context

- Visitors arrive from Instagram, TikTok, Facebook, WhatsApp shares, and search, mostly on Android phones.
- Conversations continue on WhatsApp (+234 812 172 2035) and email.
- Tools on the site: Canada readiness check, programme search that opens ApplyBoard with the partner reference, test-voucher checkout (Paystack), consultation application form, blog (Sanity).
- Voucher prices follow ApplyBoard's Nigeria store daily, plus a markup.

## Capabilities and Constraints

- Destinations covered: UK, Canada, USA, Ireland, Germany, Australia, France, UAE, Malta, Spain and others listed in destination data.
- ApplyBoard's search cannot be embedded (it forbids framing); search must open ApplyBoard in a new tab with `rp_ref=93093`.
- No guarantee claims of any kind; scholarships are never promised.
- Forms post to Formspree; payments through Paystack; content from Sanity.
- Static site (Vite + React + vite-react-ssg) on Vercel.

## Brand Commitments

- Name: AspireGate (legal: AspireGate Services Limited). App icon: white graduation cap on a deep blue-to-green tile (`public/icon.png`). *(The icon is the only fixed brand asset; colours beyond it are not committed.)*
- Voice: plain, direct, warm, Nigerian-English friendly; short sentences; no hype, no guarantee language.

## Evidence on Hand

- Real: services, process steps, destination data, 55 blog posts, test catalogue with vendor descriptions, contact details, social links.
- Imagery: one generated hero photo of a student with passport (`src/assets/hero-student.jpg`), a services hero, and eight test photos in `public/tests/`.
- Absent, do not fabricate: testimonials, student counts, success rates, partner-school logos, press.

## Product Principles

1. Tell people the truth about their chances before they spend money.
2. Make the next step obvious: one clear action per page, with WhatsApp always within reach.
3. Respect a phone on mobile data: fast, light, readable in sunlight.
4. Show the work (the checklist, the steps, the documents) rather than claiming expertise.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast and keyboard access. *(inferred standard)*
- Low-end Android and slow networks: avoid heavy media and scripts above the fold.
