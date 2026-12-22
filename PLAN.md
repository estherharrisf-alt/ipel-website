# IPEL website: build plan

Status: **approved 22 Dec 2026** (with a design upgrade: cleaner, smoother, better UX than the mockups, within the brand and the spec's wording). Sources: `ipel-website-brief/` (spec wins on scope and wording, mockups on look, `content/` on facts).

Goal: a fast, phone-first, fully static Astro site with 5 page types + 404 (39 pages), WhatsApp and `tel:` enquiries only, a preview mode for IPEL and a live mode that refuses to build with unconfirmed facts. Simple, clean, no extras beyond the brief.

---

## 1. Skills, tools and agents

Checked in this environment on 22 Dec 2026.

| Need | What I use | Status |
| --- | --- | --- |
| Frontend design | The HTML mockups, `styles.css` and `design-tokens.md` as the design source. `simplify` and `code-review` skills to tidy each phase. | No dedicated frontend-design skill is installed. Not needed: the mockups define the design exactly. |
| Build | Node 22.24, npm 10.9, Astro 5.x (latest stable), TypeScript strict, zod (via `astro:content`), sharp (image pipeline) | Available from npm |
| Browser tests and screenshots | Playwright 1.63 with preinstalled Chromium | Installed |
| Accessibility | `@axe-core/playwright` in the e2e suite, plus manual keyboard, focus, zoom checks | Installed as a dev dependency |
| Performance | Lighthouse 13 (mobile) against the preinstalled Chromium | Available via `npx` |
| Unit tests | Vitest | Available from npm |
| Lint and format | ESLint (`eslint-plugin-astro`, `typescript-eslint`) and Prettier (`prettier-plugin-astro`) | Available from npm |
| Share images | `satori` + `@resvg/resvg-js` at build time (title on royal blue, 1200×630 PNG) | Available from npm |
| Deployment | **Vercel connection** (connected, Hobby plan, linked to GitHub): create the project, link the repo, deploy, read build logs | Connected |
| Git | `gh` CLI, branch `claude/epic-brown-6in5o9` | Available |
| Agents | None. Everything runs in this session to keep cost down. | |

## 2. Architecture

### Folders

```
content/                    copies of the brief's JSON (the files staff edit)
  site.json  courses.json  salon-services.json  photos.json
src/
  assets/photos/            copies of the 10 photos (originals kept; WebP made at build)
  assets/brand/             crest-temporary.png
  content.config.ts         4 collections (file loader) + zod schemas from lib/schemas.ts
  lib/
    schemas.ts              zod schemas, shared by the site and the launch check
    messages.ts             buildMessage() + whatsappUrl(): the only place messages are written
    dates.ts                local "today", isUpcoming(), formatDay() -> "Saturday 9 January"
    launch-check.ts         collectIssues(content) -> { blockers, reminders }
    content.ts              typed getters: courses by track/subject, photo lookup, subject slugs
  components/               small Astro components (below)
  scripts/                  menu.ts, filter.ts, forms.ts, start-date.ts (vanilla, < 10 KB total)
  styles/                   tokens.css, base.css (rest is scoped in components)
  pages/
    index.astro             /
    programs/index.astro    /programs (+ #staff-training)
    programs/[slug].astro   /programs/{slug} x 33
    beauty-salon.astro      /beauty-salon
    about.astro             /about
    404.astro               404.html (served with a real 404 by Vercel)
    og/[page].png.ts        share images, one per page and per course
scripts/launch-check.ts     npm run launch:check
integrations/launch-gate.ts fails `astro build` in live mode with the same list
tests/unit/                 Vitest
tests/e2e/                  Playwright
screenshots/phase-N/        phone 390, tablet 834, desktop 1440, at 2x
```

### Components

`BaseLayout` (head, title, description, share image, robots, preview strip, header, footer, JSON-LD) ·
`Header` (crest, name, nav, phone menu) · `Footer` · `PreviewStrip` · `Button` (main, outline, on-royal, on-royal-outline; arrow, chat or phone icon) ·
`Icon` · `LinkList` · `Photo` (responsive WebP, focus point, width/height, lazy below the fold) ·
`ToConfirm` (dashed note, preview only) · `MessagePreview` (label + live bubble, `aria-live="polite"`) ·
`EnquiryPanel` (course: details list + message + button + call link) · `ProgramFilter` · `TrackSection` / `SubjectBlock` ·
`SalonForm` · `StaffTrainingForm` · `Landmarks`.

CSS: `styles.css` from the mockup split into `tokens.css` (custom properties), `base.css` (reset, type, `.wrap`, focus ring) and a scoped `<style>` per component, keeping the mockup's values and its 640 / 960 px breakpoints.

### Content schemas (zod)

- **site**: `mode: "preview" | "live"`, names, `phoneDisplay`, `phoneInternational` (`+231…` pattern), `phoneConfirmed`, `address{road, near, behind, city, confirmed}`, `mapUrl | null` (URL), `entrancePhoto | null`, `crest{file, confirmed}`, `siteUrl | null` (URL).
- **courses**: `slug` (kebab-case, unique), `title`, `track: vocational | professional`, `subject` (one of the 7 known), `summary | null`, `topics: string[]`, `startDate | null` (`YYYY-MM-DD`), `duration | null`, `venue | null`, `photo | null` (must exist in photos.json), `published`, `confirmed`, `note | null` (accepted, never rendered).
- **salon-services**: `name`, `messageName`, `available`, `confirmed`.
- **photos**: `file` (must exist on disk), `alt`, `focus` (`"NN% NN%"`), `usedOn[]`, `consent`.

Bad content (unknown track, duplicate slug, missing photo file, malformed date…) stops `astro build` with zod's message naming the file, entry and field.

### Message builder

`buildMessage(request)` in `src/lib/messages.ts`, with `request` one of `course | salon | staff | general`. It produces the spec's wording, trims and collapses spaces, caps typed fields (topic and venue 80 characters, staff 1 to 9999), and drops the whole phrase for an empty field ("Something else" drops "for {service}"). `whatsappUrl(number, text)` uses `encodeURIComponent`, so `&` becomes `%26`. Astro uses it at build time for the default links. The browser script imports the same module (bundled by Vite) to update the preview and the link as the visitor types. The number reaches the browser only through a `data-` attribute rendered from `site.json`.

### Program filter

All 33 links are in the HTML. The filter is rendered `hidden` and revealed by JS, so with JS off everything shows and the filter doesn't. JS reads `?track=vocational|professional` (anything else means All), sets `aria-pressed`, hides the other track, and uses `pushState`/`popstate` so the URL is shareable and Back and Forward work. Each subject has an id (`#beauty-and-cosmetology`, …). Home subject links point to `/programs#{id}`.

### Forms with JS on and off

The bubble and button start with the basic message. A `no-js` rule hides the form fields when scripts don't run, so nothing on screen pretends to change the message. With JS, fields update the bubble and link on `input`/`change`. Date `min` is set from the visitor's local calendar day. A past date is ignored with a short error message. Dates are parsed as calendar dates (`YYYY-MM-DD`), not UTC instants, so the day never shifts. The salon note "This is a request. The salon confirms your time in chat." always sits beside the button.

### Start dates

At build: a `startDate` before today (Africa/Monrovia, UTC+0) is not rendered. In the browser, `start-date.ts` hides a rendered date once the visitor's local day passes it and rewords the panel line. The panel shows a labelled list (Starts, Length, Venue) only for filled fields. The line above reads "Admissions will give you the {missing items}" or is left out when nothing is missing. There is no mockup for this, so it's designed in the panel's style.

### Preview and live

One flag, `site.mode`:

| | preview | live |
| --- | --- | --- |
| `<meta name="robots">` | `noindex, nofollow` on every page | none, plus `<link rel="canonical">` from `siteUrl` |
| Sitemap | none | `sitemap.xml` (+ line in `robots.txt`) |
| `robots.txt` | allows crawling (so the noindex is seen) | allows crawling |
| Strip | "Preview for IPEL to review. Not public yet." | none |
| Missing summary/topics | dashed "To confirm with IPEL" note | section left out |
| Unconfirmed items | allowed | `launch-gate` integration throws and prints the list |

`npm run launch:check` prints the same list at any time, exiting 0 in preview. Blockers: phone, address and crest not confirmed; no `siteUrl`; any published course or available service not confirmed; any photo used on a page without consent. Reminders: courses missing summary or topics.

### Structured data

JSON-LD `EducationalOrganization` with the name. Phone and address are added only when confirmed. `Course` items only for confirmed courses. In preview that means the name only.

## 3. Phases

Each phase ends with Playwright screenshots in `screenshots/phase-N/`, a comparison against the mockups, a commit and a short report.

### Phase 0: Foundations
- [x] Astro + TS strict, ESLint, Prettier, npm scripts (`dev`, `build`, `preview`, `check`, `test`, `test:e2e`, `launch:check`)
- [x] Copy `content/` and the photos and crest into the project
- [x] Tokens, base CSS, self-hosted Lora 500/600 and DM Sans 400/600/700 (Latin, woff2, preload two)
- [x] Zod schemas + collections, cross-checks (photo exists, slug unique)
- [x] Image pipeline (WebP 400/800/1200, focus point, sizes)
- [x] BaseLayout, Header (with phone menu markup), Footer, PreviewStrip, modes, robots, launch-gate
- **Done when:** header and footer match the mockups at 390, 834 and 1440. A broken `courses.json` fails the build with a clear message.

### Phase 1: Pages
- [ ] Home, Programs (all 33, grouped), course template (photo and text-only), Beauty Salon, About & Visit, 404
- **Done when:** every screen matches its mockup at all three sizes. Each of the 33 courses is listed once and opens its own page.

### Phase 2: Enquiries
- [ ] `buildMessage` + unit tests, live previews, salon and staff training forms, filter in URL, phone menu (Escape, focus return, `aria-expanded`), start-date script
- **Done when:** the four journeys work by touch, by keyboard, and with JS off. State screenshots match `states/`.

### Phase 3: Quality
- [ ] Share images (per course + per page, < 300 KB), titles and descriptions, JSON-LD (confirmed facts only)
- [ ] Performance budget (home ≤ 300 KB above the fold, ≤ 10 KB JS), lazy photos, explicit sizes
- [ ] axe clean, 44 px targets, 320 px without sideways scroll (longest title)
- [ ] Tests: unit (messages, dates, launch check), e2e (4 journeys, filter + URL, 33 course links), no `note` text in `dist/`, phone number only from `site.json`
- [ ] README for non-developers, `DECISIONS.md` up to date
- **Done when:** section 7 of the brief is met. Lighthouse mobile ≥ 95 for performance, accessibility and best practices.

### Phase 4: Preview deploy
- [ ] Vercel project `ipel-website` via the Vercel connection, linked to the GitHub repo; deploy to production target (`ipel-website.vercel.app`), mode `preview`
- [ ] On the live address: every page has `noindex` + the strip, 404 returns 404, WhatsApp links read correctly (no message sent)
- [ ] Screenshots of the four journeys in `screenshots/preview/`, note for IPEL
- **Done when:** the address works and is hidden from search engines.

### Phase 5: UX audit
- [ ] 30-second test, clarity, WCAG 2.2 AA, 320 to 1440 px, Lighthouse on 4 pages, polish
- [ ] `UX-AUDIT.md` ranked by impact; fix high and medium; redeploy; `screenshots/final/`
- **Done when:** the audit is written and fixes are deployed.

Going live is a separate step, only when you ask (launch check, hosting plan options, then mode `live` + domain).

## 4. Risks

| Risk | Handling |
| --- | --- |
| **Public GitHub repo.** Vercel builds from the repo, so the photo copies go into it, and none have consent. | Make the repo private before the first site push. The brief folder stays out of git either way (`.gitignore`). |
| Public preview shows unconsented photos | Allowed by the spec in preview, `noindex`. Share images use no photos, so WhatsApp never caches a face. |
| Vercel Hobby is for non-commercial use | Fine for the review preview as you decided. Before launch I check current terms and bring you options and costs. |
| Phone number unconfirmed (a second flyer number ends in 45) | Stored once in `site.json`; launch check blocks live until confirmed. |
| Expired dates on a static page | Build-time filter + browser re-check. All dates are null today anyway. |
| Day shift in dates | Calendar-date parsing, local `min`, unit tests at day boundaries. |
| Long titles at 320 px | `overflow-wrap`, balanced wrapping, e2e test for no sideways scroll on every page. |
| Weight budget on paid data | WebP at 3 widths, lazy below the fold, two preloaded fonts, tiny JS. Measured in Phase 3. |
| Temporary crest is low quality | Header only (≤ 60 px) + downscaled favicon, never enlarged, not on share images. |
| `note` text leaking | Never read in templates. A test greps `dist/` for every note. |
| Deployed site differs from local | Vercel builds the same commit with the same Node 22. I verify on the deployed address, not only locally. |
