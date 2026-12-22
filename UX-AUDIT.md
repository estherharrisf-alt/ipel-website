# UX audit

Reviewed as a demanding product designer seeing the site for the first time, on 22 Dec 2026: first on the local production build, then repeated on the deployed preview at https://ipel-website.vercel.app (all 54 browser tests and Lighthouse were run against the live address).

Findings are ranked by impact. **Status** says what happened.

## High impact

| # | Finding | Where | Status |
| --- | --- | --- | --- |
| 1 | On desktop, long course titles (for example *Consumer Loans Development & Bad Loans Recovery Processes*, 5 lines at 1024 px) pushed the royal band down while the enquiry panel stayed at a fixed offset, so the panel floated in the middle of the band, detached from the title. | Course pages, ≥ 960 px | **Fixed.** The header is now a grid: the panel sits in its own column, starts level with the title and overlaps the band whatever the title's length. Checked at 1024 and 1440. |
| 2 | Home loaded 460 KB before any scrolling on a phone (budget: 300 KB), because Chrome's lazy loading fetches images about 1,250 px ahead. For visitors on paid data who only tap through to a course, the gallery and salon photo were wasted. | Home, phone | **Fixed.** Photos below the first screen load when they come within 200 px of the screen and fade in. With JavaScript off they still load, the browser's normal way. Home now loads **181 KB** before scrolling (HTML, hero photo, crest, two fonts). |

## Medium impact

| # | Finding | Where | Status |
| --- | --- | --- | --- |
| 3 | Courses were listed alphabetically instead of in the brief's order (Astro sorts entries by slug). The combined beauty course appeared fourth instead of first. | Programs, Home counts, "More in" lists | **Fixed.** Order follows `content/courses.json`. |
| 4 | Filter count badges ("Professional 19") overflowed the filter track at 390 px. | Programs, phone | **Fixed.** Counts show from 480 px wide; narrow phones get the plain labels, as in the mockup. |
| 5 | The footer line on share images ("IPEL \| Institute of Professional Education, Liberia") was laid out below the visible area, so WhatsApp previews showed only the title. | Share images | **Fixed** and checked on the rendered PNGs. |
| 6 | Selected salon service was shown by fill color only. | Beauty Salon | **Fixed** in Phase 1: the selected chip also shows a tick. |

## Low impact (noted, not changed)

| # | Finding | Why it stays |
| --- | --- | --- |
| 7 | At 320 px, "Request on WhatsApp" and "Ask About This Course" wrap onto two lines. | The buttons stay 52 px+ high, readable and fully tappable; shrinking the text would hurt legibility. |
| 8 | On iPhone an empty date field shows no hint text (a native control). | The label says "Preferred date (optional)", and the message works without a date. |
| 9 | Nothing changes on the page after tapping a WhatsApp button. | WhatsApp opens with the message ready, which is the feedback. The spec forbids anything that looks like a confirmed booking. |
| 10 | The crest is soft at desktop size (60 px). | It is the temporary crop; swapping in the original file is a one-file change (see README). |
| 11 | The "IPEL" wordmark uses Lora 500 instead of 600. | Saves a 22 KB font download on every first visit; the difference is barely visible. |

## Checks

**30-second test (phone, from Home).**
- *Named course:* scroll once, tap a subject (for example Fashion & Textiles), tap the course, tap **Ask About This Course**. 3 taps, about 10 to 15 seconds. The enquiry panel is the first thing under the course title. ✔
- *Salon appointment:* tap **Visit the Beauty Salon**, pick a service (Makeup is preselected), tap **Request on WhatsApp**. 2 to 3 taps, under 10 seconds. ✔

**Clarity.** Every page has one clear heading and one main action. Message previews update as you type and are announced politely to screen readers. Errors say what to do ("Choose today or a later date.", "Use numbers only, for example 12."). Missing course details show the dashed "To confirm with IPEL" note in preview and disappear in live mode. The salon note "This is a request. The salon confirms your time in chat." sits beside the button. ✔

**Accessibility (WCAG 2.2 AA).**
- axe: no violations on Home, Programs, three course pages, Beauty Salon, About and 404 (automated in `npm run test:e2e`). ✔
- Keyboard only: every link, button, chip and field is reachable; the course journey and service choice are tested by keyboard. Focus ring is 3 px ink with a white gap and visible on paper, royal and ink. ✔
- Screen reader names: WhatsApp buttons add "(opens WhatsApp)"; filter buttons read "Vocational, 14 courses"; the breadcrumb, main navigation and enquiry panel are labelled. ✔
- 200% zoom (720 px wide): no sideways scrolling on Home, a course page or the salon. ✔
- Touch targets ≥ 44 px (automated). Text contrast ≥ 4.5:1 (axe). ✔

**Responsiveness.** 320, 360, 390, 834, 1024 and 1440 px checked. Nothing scrolls sideways at 320 px on any of the 38 pages (automated, including the longest title). ✔

**Performance (Lighthouse 13, mobile, deployed preview).**

| Page | Performance | Accessibility | Best practices | SEO* | Weight |
| --- | --- | --- | --- | --- | --- |
| Home | 100 | 100 | 100 | 66 | 184 KB |
| Programs | 100 | 100 | 100 | 66 | 81 KB |
| Tailoring & Fashion Design | 100 | 100 | 100 | 66 | 140 KB |
| Beauty Salon | 100 | 100 | 100 | 66 | 177 KB |

\*SEO is lower only because preview pages carry `noindex`, as intended. JavaScript in total: 3.8 KB (2.4 KB compressed).

**Polish.** Spacing follows the mockup's scale; photo crops keep faces and hands in view; long course titles wrap with balanced lines; link rows carry a quiet arrow; buttons, chips and links have short, smooth hover and focus transitions that switch off for people who ask for reduced motion.
