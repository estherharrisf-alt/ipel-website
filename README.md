# IPEL website

The website of the **Institute of Professional Education, Liberia**: courses, the beauty salon, staff training and how to find the campus. Every enquiry goes to WhatsApp or the phone. There are no accounts, no payments and no database.

Everything the site says comes from four files in the `content/` folder. To change the site, you edit one of those files and publish again. You don't need to touch the code.

---

## What you need (once)

- A computer with **Node.js 22.23 or newer** (download it from nodejs.org).
- A copy of this project folder.
- Open a terminal in the project folder and run:

```
npm install
```

## See the site on your computer

```
npm run dev
```

Then open the address it prints, usually `http://localhost:4321`. Changes you save in `content/` appear when you refresh the page. Press `Ctrl + C` in the terminal to stop.

## The four content files

| File | What it holds |
| --- | --- |
| `content/site.json` | Preview or live mode, the name, phone number, address, crest, map link, web address |
| `content/courses.json` | Every course: title, web name, track, subject, details, photo |
| `content/salon-services.json` | The salon services clients can request |
| `content/photos.json` | Each photo's description, crop and consent |

JSON files are strict about punctuation. Keep the quotes `"`, commas and brackets exactly as they are. If you make a mistake, the site will not build and the message will name the file, the course and the field to fix.

## Change a course

Open `content/courses.json` and find the course. Each course looks like this:

```json
{
  "slug": "pastry",
  "title": "Pastry",
  "track": "vocational",
  "subject": "Hospitality, Catering & Baking",
  "summary": null,
  "topics": [],
  "startDate": null,
  "duration": null,
  "venue": null,
  "photo": "07_Pastry-Practice.jpg",
  "published": true,
  "confirmed": false,
  "note": null
}
```

- **title**: the name shown on the site and in the WhatsApp message.
- **slug**: the end of the web address (`/programs/pastry`). Lowercase letters, numbers and hyphens only. Changing it breaks links people have already shared, so avoid it.
- **track**: `"vocational"` or `"professional"`.
- **subject**: one of the seven subjects, spelled exactly as on the site.
- **summary** and **topics**: what the course covers. Write a summary in quotes, for example `"summary": "Learn to bake ..."`, and topics as a list, for example `"topics": ["Bread", "Pastry dough"]`. Leave them as `null` and `[]` until IPEL confirms them.
- **published**: `false` hides the course completely (no page, not listed).
- **confirmed**: set to `true` only when IPEL has confirmed the course.
- **note**: for the team only. It is never shown on the site.

To add a course, copy a whole course block (from `{` to `}`), paste it after a comma, and change the values.

## Add a start date, length or venue

In the course's block, fill in any of these:

```json
"startDate": "2027-01-09",
"duration": "8 weeks",
"venue": "IPEL campus, Paynesville"
```

The date is always written year-month-day. The course page then shows a small list (Starts, Length, Venue). Once a start date has passed it disappears by itself, so you never show an old date. Set it back to `null` when the class has started.

## Swap or add a photo

1. Put the new photo in `src/assets/photos/` (a JPG, ideally around 1000 to 1300 pixels on the long side).
2. Add a line for it in `content/photos.json` with a short description (`alt`) of what it shows, the crop focus (`"50% 40%"` keeps the middle; the first number moves left/right, the second up/down), where it is used, and `"consent": false` until you have written permission from everyone recognizable in it.
3. To use it on a course, put its file name in the course's `"photo"` field.

Don't use stock photos or AI-generated people. A course without a photo uses the text-only layout, which is designed to look finished.

## Change the phone number

Open `content/site.json` and change both:

```json
"phoneDisplay": "0776 417 845",
"phoneInternational": "+231776417845"
```

`phoneDisplay` is what people read. `phoneInternational` is used for the WhatsApp and call links: `+231`, then the number without its first `0` and without spaces. The number is stored only here, and every button on the site uses it.

## Run the launch check

```
npm run launch:check
```

This lists everything that still has to be confirmed before the site can go public: phone, address, crest, web address, each course, each salon service and each photo without consent. Missing course summaries are listed as reminders that don't block launch.

## Preview and live

`content/site.json` has `"mode": "preview"` or `"mode": "live"`.

- **Preview** (now): search engines are told not to list the site, every page carries a strip saying it is a preview, and missing course details show a dashed "To confirm with IPEL" note.
- **Live**: the site can be found by search engines and gets a sitemap. The build **refuses to finish** while anything in the launch check is unconfirmed, and prints the list.

Only the site owner changes `mode`, any `confirmed` value, or a photo's `consent`.

## Publish (deploy)

The site is hosted on Vercel. Publishing builds the site and puts the new version online in about a minute.

- If the Vercel project is connected to the GitHub repository, saving your change to the `main` branch publishes it automatically.
- Otherwise, from the project folder: `npx vercel --prod` (you will be asked to log in to Vercel the first time).

To check the build on your computer first:

```
npm run build
```

## For developers

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site with live reload |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run check` | TypeScript and Astro checks |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (messages, dates, launch check, built-site checks; run `build` first) |
| `npm run test:e2e` | Playwright: the four visitor journeys, filter, all course links, JS off, axe, 320 px |
| `node scripts/screenshots.mjs <folder>` | Full-page screenshots at phone, tablet and desktop size |

Astro 7 + TypeScript (strict), plain CSS, a few small vanilla scripts. `PLAN.md` describes the architecture and `DECISIONS.md` lists the small decisions made during the build.
