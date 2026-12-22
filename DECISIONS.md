# Decisions

Minor decisions made during the build, one line each.

- Deploy through the connected Vercel account: project `ipel-website`, linked to the GitHub repo, production target gives `ipel-website.vercel.app`.
- `ipel-website-brief/` stays local and out of git (`.gitignore`): it is reference only, and nothing in it is served.
- Preview link is public with `noindex`, as the spec allows; share images use no photos.
- Temporary crest: header at ≤ 60 px and a downscaled favicon only; never enlarged, not on share images.
- Salon form starts with "Makeup" selected, as in the mockup; "Something else" drops the service phrase.
- With JavaScript off, form fields are hidden and the button opens WhatsApp with the basic message, so nothing on screen pretends to change it.
- Photos are served as WebP only (400, 800, 1200 px wide); originals are kept untouched.
- Build-time "today" for start dates uses Liberia's time zone (Africa/Monrovia, UTC+0); the browser re-checks with the visitor's own day.
- The launch check runs with Node's built-in TypeScript support (`node scripts/launch-check.ts`), no extra runner.
- No subagents: everything runs in this session.
- Design direction: you asked for a cleaner, smoother result with great UX, so the mockups set the structure, brand and wording, and the visual details may be refined beyond them.
- Astro 7.5 with TypeScript 6.0 (the newest version all tools support).
- Content is checked twice: by the launch gate before every build (clear messages naming the file, entry and field) and by Astro's content collections.
- Course ids come from `slug`, photo ids from `file`, salon service ids from their position.
- Pages are built as files (`/programs.html`) and served without `.html` by Vercel (`cleanUrls`), with no trailing slash.
- CSS is inlined into each page (about 12 KB), saving a request on slow mobile connections.
- Fonts are copied from @fontsource into `public/fonts/` (Latin, woff2): Lora 500/600, DM Sans 400/600/700; DM Sans 400 and Lora 500 are preloaded.
- The phone menu shows an X icon and "Close" when open (the mockup keeps the bars icon).
- Without JavaScript the phone menu's links are shown open, so navigation always works.
- WhatsApp buttons carry hidden text "(opens WhatsApp)" for screen readers.
- Added a "Skip to content" link for keyboard users.
- Share-image URLs use `siteUrl`, or Vercel's production address while there is no domain.
- `npm audit` reports moderate issues in svgo, a build-time dependency of Astro; nothing from it is shipped to visitors.
- Photos and screenshots stay out of git (`.gitignore`) until the GitHub repo is private; GitHub refused a settings change from this session.
- Site files are committed locally but not pushed while the repo is public: the content files hold internal team notes and unconfirmed contact details.
