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
