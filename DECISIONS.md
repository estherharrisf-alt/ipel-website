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
- Home: a short gold rule above the headline, and each subject shows its number of courses (counted from courses.json).
- Link rows (subjects, courses) carry a quiet arrow that moves on hover, so they read as links at a glance.
- Programs filter buttons show course counts from 480 px wide; hidden on narrower phones to avoid crowding.
- Course pages: the breadcrumb subject links to its section on Programs; on desktop the enquiry panel stays in view while scrolling.
- Course start dates show the year ("Saturday 9 January 2027"); salon dates follow the spec ("Saturday 9 January").
- Details line above a course's list: none filled keeps the mockup wording; some filled says what is known and what admissions will give; all filled says "Here are the details of the next class."
- The selected salon service shows a tick as well as the fill, so the choice is not shown by color alone.
- "Request an Appointment" on Home links to the form itself (/beauty-salon#request); "Get directions" links to the landmarks (/about#finding-the-campus).
- Each page slot names its photo in code and the build checks photos.json lists that page in usedOn, so the launch check always sees every photo shown.
- Courses keep the order of courses.json (Astro would otherwise sort them by slug).
- Number of staff is a text field with a numeric keypad (not type=number), with a short error for non-numbers; the phrase is left out until it is a whole number from 1 to 9999.
