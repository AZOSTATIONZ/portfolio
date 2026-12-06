# Tafadzwa Musendo — engineering portfolio

An interactive portfolio for an Electronic Engineering student working in embedded systems and IoT.
It is built to be **honest first**: every project says whether it was built and bench-tested, simulated,
reported by a group, or is still in development, and every claim traces back to evidence listed in
the data.

- **Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · motion
- **Look:** based on the free [free-to-engineer portfolio template](https://github.com/lowinertia/free-to-engineer-portfolio-template)
  (CC0) — white pages, Poppins, one blue accent, soft rounded cards and pill chips. See [Design](#design).
- **Status:** **live at <https://tafadzwa-musendo.vercel.app>** (deployed 6 Dec 2026 to a free Vercel address; no custom domain). Source is in the **public** GitHub repository [`AZOSTATIONZ/portfolio`](https://github.com/AZOSTATIONZ/portfolio). See [Deployment](#deployment).

---

## Quick start

Requires Node.js 22.18 or newer (the data checks run TypeScript directly in Node).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build, then serve it |
| `npm run check` | Typecheck + lint + unit tests + data validation (run this before every deploy) |
| `npm run test` | Unit tests only (explorer search/filter/sort logic, validation rules) |
| `npm run check:data` | Validates every project, cross-reference, image path and the privacy scan |
| `npm run new:project -- my-slug "My Title"` | Appends a skeleton project (unpublished) and creates its image folder |

---

## Where everything lives

Nothing about *you* is hard-coded in components. Edit these files; the pages follow.

| To change… | Edit |
|---|---|
| **Projects** (cards, search index, filters, detail pages, sitemap) | `src/data/projects.ts` |
| Name, email, location, intro, About text — and your **profile photo** (`profilePhoto`) | `src/data/profile.ts` |
| Skills (each skill links to the projects that prove it) | `src/data/skills.ts` |
| The "sense → process → transmit → gateway → control" section | `src/data/capabilities.ts` |
| Education and qualifications | `src/data/education.ts` |
| **Achievements** — awards, certifications, recognition, milestones | `src/data/achievements.ts` |
| Category and status labels | `src/data/taxonomy.ts` |
| Saved copy of GitHub data (fallback only) | `src/data/github-snapshot.ts` |
| The project schema (every field, documented) | `src/types/project.ts` |
| A copy-paste template for a new project | `src/data/project-template.ts` |
| Colours, fonts, spacing tokens, buttons, cards, chips | `src/app/globals.css` (`@theme` block, then `@layer components`) |

Notes for the rest of the code: pages are in `src/app`, UI in `src/components`, and the pure logic
(search, filtering, sorting, validation) in `src/lib`. Files under `src/data`, `src/types` and
`src/lib` are also run directly by Node, so they use only relative imports and no TypeScript enums.

---

## Design

The visual design follows the **free-to-engineer portfolio template** by
[lowinertia](https://github.com/lowinertia/free-to-engineer-portfolio-template), released under **CC0 1.0**
(public domain, so no attribution is required; it is credited here as a courtesy). What was taken from it: the
layout language (centred-then-split hero with a circular portrait, outlined link buttons, soft-shadow cards,
pill chips, alternating white and light-blue bands, a full-width light footer), **Poppins** type, and its colour
palette. What is not from it: all markup, components, data, the explorer, the project pages and the circuit-board
monogram are this project's own code.

| Token | Value | Used for |
|---|---|---|
| `ink` | `#1a1c20` | Body text |
| `paper` / `paper-2` | `#ffffff` / `#f3f5fb` | Page / alternating band |
| `accent` | `#4a76ee` | Borders, outlines, graphics (the template's link blue) |
| `link` | `#2f56c9` | **Text links and solid buttons** — a darker blue |
| `highlight` | `#0c0cf2` | Hover on solid buttons |

**One deliberate difference from the template:** the template uses `#4a76ee` for link *text*, which measures only
**4.1 : 1** on white — below the 4.5 : 1 WCAG AA minimum for body text. This site uses `#4a76ee` for borders and
graphics (where 3 : 1 is enough) and the darker `#2f56c9` (**6.4 : 1** on white, 5.9 : 1 on the light band) for text.
To re-theme, change the `@theme` block at the top of `src/app/globals.css`; every component reads those tokens.

**Your photo.** The hero shows a generated circuit-board monogram until you add a photo (nothing was available to
use, and stock photos were ruled out). Put a square image in `public/` (for example `public/profile.jpg`, 800×800 or
larger) and set, in `src/data/profile.ts`:

```ts
export const profilePhoto: { src: string; alt: string } | null = {
  src: "/profile.jpg",
  alt: "Tafadzwa Musendo at the bench", // describe the photo, not just the name
};
```

**Contact.** The template's contact section is a form that posts to a third-party service. This site keeps a real
`mailto:` link plus a copy-address button instead, because a working form needs a backend or an external account,
and none was set up (a form that goes nowhere is worse than none).

---

## Adding a project

One entry in one file, plus (optionally) images.

1. **Scaffold it**
   ```bash
   npm run new:project -- smart-irrigation-node "Smart Irrigation Node" --category iot
   ```
   This appends a skeleton to `src/data/projects.ts` marked `published: false` (so nothing half-finished
   appears) and creates `public/projects/smart-irrigation-node/`. Use `--dry-run` to preview.
   Prefer to do it by hand? Copy the object in `src/data/project-template.ts` instead.
2. **Fill it in with what you can prove.** Required: `id`, `slug`, `title`, `category`,
   `shortDescription`, `detailedDescription`, `technologies`, `status`, `evidence`. Everything else is
   optional — leave a field out and its section simply does not appear. Use consistent names in
   `microcontrollers` and `programmingLanguages` (for example `"ESP32"`, `"Arduino Mega 2560"`,
   `"C++"`) so the filters group correctly.
3. **Images:** put files in `public/projects/<slug>/` and list them under `images` with real `alt` text and
   the file's pixel `width`/`height`. Kinds: `photo`, `schematic`, `diagram`, `flowchart`, `simulation`,
   `screenshot`.
4. **Validate:** `npm run check:data`. It fails on duplicate slugs, missing images, broken
   cross-references, links to unpublished projects, and anything that looks like a phone number,
   student number, token or unexpected email address.
5. **Publish:** change `published: false` to `published: true`.

The card, search index, filters, detail page, "related projects", sitemap entry, social image and any
skill that references the project are generated automatically.

**Status vocabulary** (shown as a badge): `working-prototype` (bench-verified on hardware), `prototype`,
`simulated`, `in-development`, `live`, `completed`, `documenting`. Add a `statusNote` to say exactly what the
status means for that project.

**Featured projects** are ordered by `priority` (lower first). **To hide** a project without deleting it,
set `published: false`.

**Software projects** (category `software-simulation`, shown as "Software") get their own section on the home page
automatically, with *GitHub* and *Live site* buttons taken from `repositoryUrl` and `liveDemoUrl`. Give a project a
`thumbnail` (a file under `public/`) and that real picture is used on its card and page header instead of the
generated glyph. Screenshots of EngiSync were taken from its live public landing page; replace them under
`public/projects/engisync/` if you want signed-in screenshots.

**Interactive simulators.** A project can set `simulator: "railway-gate"` or `"axle-interlock"` to show an interactive
demo on its page (card shows an "Interactive demo" pill). They illustrate only behaviour the project documents; the logic
is in `src/lib/sim/` and is unit-tested; each says on screen what it is and that its timings are for the demonstration.
To add one, write the pure logic and tests in `src/lib/sim/`, the component in
`src/components/projects/simulators/`, and add the id to `SimulatorId` (`src/types/project.ts`) and the validator.

---

## The project explorer

`/projects` is a real search-and-filter tool, not a list.

- **Search** across title, tagline, descriptions, technologies, hardware, microcontrollers, languages,
  communication, category and status. Words are combined with AND; punctuation and spacing are ignored,
  so `mega2560`, `Mega 2560` and `mega-2560` all find the same project; `C` does not match `C++`.
- **Filters:** category, microcontroller, language, communication, status. Values within a filter are OR,
  different filters are AND. Counts beside each option update as you search and filter.
- **Sort:** featured first, newest, oldest, title A–Z.
- **State lives in the URL** (`?q=…&cat=…&mcu=…`), so a filtered view can be shared or bookmarked, and
  "Back to projects" on a detail page returns to the same filtered view.
- **Empty state** with a one-click reset; active filters shown as removable chips.
- **Keyboard:** every control is a native input, button or link; the mobile filter drawer is a native
  `<dialog>` (focus trapped, Escape closes). The full card list is rendered as HTML on the server, so the
  page works without JavaScript.

All of this logic is in `src/lib/explorer.ts` and is covered by unit tests in `src/lib/projects.test.ts`.

---

## Privacy and honesty rules built into the code

- Your **phone number and student number are not on the site**, and neither are teammates' names or
  student numbers. `npm run check:data` scans all project text and fails the build if something that
  looks like a phone number, student number, token or unexpected email appears. To publish a phone number
  later, add it to `src/data/profile.ts` and render it where you want; nothing does so by default.
- **No credentials in the repo.** `.env*` files are git-ignored (only `.env.example` is tracked).
  The only optional secret is `GITHUB_TOKEN`, read on the server only, never sent to the browser.
- **Group projects are labelled as group projects**, with no claim of sole authorship. Projects whose
  repository is not yours are not listed.
- **No fake contact form.** Contact is a real `mailto:` link, a copy-address button and the GitHub profile.
- Skills are **not self-scored**. Each links to the projects that evidence it.

---

## GitHub section

Server-side, the site fetches your public repositories from the GitHub API (revalidated hourly). If the
API is rate-limited or unreachable, it falls back to `src/data/github-snapshot.ts` and the section says
plainly that it is showing a saved copy. Private repositories and forks are filtered out; add names to
`hiddenRepos` in the snapshot file to hide a public repo. Set `GITHUB_TOKEN` (no scopes needed) only if
you hit rate limits.

---

## Deployment

**Live: <https://tafadzwa-musendo.vercel.app>** (production deployment of 6 Dec 2026, Vercel project `azostationzs-projects/tafadzwa-musendo`, free Hobby plan).
The code is in the public GitHub repo [`AZOSTATIONZ/portfolio`](https://github.com/AZOSTATIONZ/portfolio) (branch `main`; it was private until 6 Dec 2026), which is connected to the Vercel project, so **every push to `main` redeploys the site automatically**. No domain was bought. `NEXT_PUBLIC_SITE_URL` is set to the address above for production.
The Vercel connector available in the AI session could not create projects (HTTP 403), so the project was created with the Vercel command-line tool after you signed in.

To change the address later (for example a custom domain you buy yourself): add the domain in the Vercel dashboard, change `NEXT_PUBLIC_SITE_URL` to it, and redeploy.

1. Run `npm run check` and `npm run build` — both must pass.
2. Choose a host that runs Next.js (Vercel is the simplest; any Node 22+ host works with `npm start`).
   This is not a pure static export, because the GitHub section is refreshed hourly on the server.
3. Set the environment variable **`NEXT_PUBLIC_SITE_URL`** to the final address (for example
   `https://your-domain.example`). It drives canonical links, Open Graph images, `robots.txt` and the
   sitemap. Until it is set, those point at `http://localhost:3000`.
4. Optional: set `GITHUB_TOKEN` (see above).
5. After deploying, open `/sitemap.xml`, `/robots.txt` and a project page, and paste a project URL into a
   link-preview tool to check the social card.

---

## Testing

The real results of every test that was run are in [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md).
In short, for the current (template-based) design: `npm run check` passes (42 unit tests, strict typecheck,
lint, data validation); the production build succeeds (26 pages); all 12 routes were checked for horizontal
overflow at 1440, 1024, 768, 390 and 320 px (60 checks, 0 failures); an axe-core audit found **0 violations** in 24
audits (12 routes × 2 widths) plus 4 more with the simulators mid-run; the two simulators were run end to end in a
real browser; and external links responded earlier in the project (not re-checked since the Software section was
added). Lighthouse was **not** run (see the report).

---

## Known limitations

- **No custom domain:** the live address is the free `tafadzwa-musendo.vercel.app`. The GitHub repository is public, so the home page's GitHub section (which lists public repositories) will also list it; add `"portfolio"` to `hiddenRepos` in `src/data/github-snapshot.ts` to hide it.
- **No portrait photo yet:** the hero uses a generated monogram until you set `profilePhoto` (see [Design](#design)).
  The Figma reference board from earlier in the project still shows the *previous* "Drawing Sheet" direction; the
  coded site is the source of truth.
- **Real pictures exist for only two projects:** the railway gate (figures from the group report; its card uses the
  Wokwi simulation) and EngiSync (screenshots of its public landing page). Every other card uses a generated
  glyph — no photos, dashboards or app screenshots of LoRaSense, AZO AI, the PIC projects, the voting system or
  VoiceFlow AI were found. Real photos can be added under `images` at any time.
- **Raspberry Pi** is listed as a skill with AZO AI (Raspberry Pi 5 hub, still in development) as its only
  evidence, because that is the only Pi work documented. Add more projects to the skill when they exist.
- **The two simulators are illustrations, not recordings.** They follow the rules documented in the project sources
  (the 5-second reopen timer comes from the report); gate speed, train speed and the status-display wording are made
  up for the demonstration, and each simulator says so on screen.
- **The "Industrial Motor Monitoring and Digital Twin (LabVIEW)" entry is a stub.** No LabVIEW files or
  report were found, so it shows only what was stated, with an explicit "details to be added" note.
- **Railway level-crossing:** the report found on disk ends in the design chapter, so test results were
  not independently seen; the page describes it as a group prototype and says so.
- **Achievements** lists engineering milestones only — no awards or certificates were found, and none
  were invented.
- Two projects are hidden/excluded on purpose (CakeMart is marked `published: false`; one other local project
  was left out because it is not clearly the owner's own work). See `docs/PROJECT_INVENTORY.md`.
- LoRaSense's radio pins are shown from the firmware source and the repository's wiring document (which
  agree). The LoRaSense repository's own README lists different ESP32 RST/DIO0 pins (26/33 instead of
  14/26) and looks out of date; it is worth correcting in that repository.
- Pixel-level checks were made at up to five widths in one browser engine (Chromium). Safari and Firefox were
  not tested, and no screen reader was used.

---

## Documents

- [`docs/PROJECT_INVENTORY.md`](docs/PROJECT_INVENTORY.md) — every project found, what is verified, what is not, and what was left out and why
- [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) — tests that were actually run, with results
- [`docs/TECHNICAL_REPORT.md`](docs/TECHNICAL_REPORT.md) — plain-language report: what was built, how it works, tools used, what remains
