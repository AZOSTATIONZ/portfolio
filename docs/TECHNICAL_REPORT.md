# Technical report — Tafadzwa Musendo's engineering portfolio

Written 6 December 2026, in plain language. For the detailed evidence behind any statement, see
[`PROJECT_INVENTORY.md`](PROJECT_INVENTORY.md) (what each project is and how I know) and
[`TEST_REPORT.md`](TEST_REPORT.md) (what was tested, with real results).

---

## 1. What was built

A portfolio website for Tafadzwa Musendo — Electronic Engineer, Embedded Systems Developer, IoT Engineer,
Harare, Zimbabwe; BEng (Hons) Electronic Engineering at NUST, 2024–2028 expected.

**Pages**

- **Home** (`/`) — hero; About; Technical Skills; Featured Projects; **Software projects** (EngiSync and VoiceFlow AI,
  with GitHub and Live-site buttons); Embedded Systems & IoT (an interactive "sense → process → transmit → gateway →
  control" section); Education; Achievements; GitHub; Contact.
- **Project library** (`/projects`) — a searchable, filterable, sortable explorer of every project.
- **Project pages** (`/projects/<name>`) — one per project: what it is, the problem, how it works, an
  architecture diagram, hardware and software tables, images where they exist, outcomes, honest limitations,
  the evidence behind the page, and links to the repository. Two of them also have an **interactive simulator**
  (the railway gate and the axle-counter interlock): you can send a train or press the axle sensors and watch the gate,
  signals and counters respond. These follow the behaviour the project documents; they are illustrations, not
  recordings, and each says so on screen (only the 5-second reopen timer comes from the report; the speeds are made up
  for the demo).
- **Pictures.** Real pictures are used where they exist: the railway gate's Wokwi figure and, for EngiSync,
  screenshots of its public landing page (taken from the live site on 6 Dec 2026). Other projects have no photos or
  screenshots on this machine, so their cards use a generated circuit-board picture (or, for software, an app-window
  picture). Nothing was faked as a screenshot.
- A designed **404 page**, an error page, a sitemap, `robots.txt`, a favicon and generated social-share images.

**Look and feel.** At your request the site uses the design of the free-to-engineer portfolio template
(`lowinertia/free-to-engineer-portfolio-template`, released under CC0 / public domain — credited in the README even
though that is not required). I rebuilt that design in this project's own components rather than copying its code:
a white page with a light blue-grey band for alternate sections, Poppins type, soft-shadow cards with rounded
corners, pill-shaped tags, outlined link buttons, and a centred hero below 1200 px that becomes text-left /
portrait-right above it. One deliberate deviation: the template's blue (`#4a76ee`) is only 4.1 : 1 against white,
below the 4.5 : 1 needed for text, so link text and solid buttons use a slightly deeper blue (`#2f56c9`, 6.4 : 1) and
the template blue is kept for borders and graphics. The earlier "Drawing Sheet" direction (vellum paper, copper
accent) is gone from the site. There is no portrait photo yet — the hero shows an initials mark until you add one
(`profilePhoto` in `src/data/profile.ts`; the README shows how). The template's own contact form, which relies on a
third-party service, was **not** used: contact stays a visible email address with "Send an email" and "Copy address"
buttons, so there is no form that could silently fail. There are no emoji icons or stock photos. Motion is used only
where it explains something (cards lifting, the stage switcher, the explorer's layout changes) and is switched off
for people who ask their device for reduced motion.

**Honesty as a feature.** Each project carries a status badge — *Working prototype* (bench-verified on hardware),
*Prototype*, *Designed & simulated*, *In development*, *Live*, *Documenting* — and an "evidence" list. Skills are
not self-rated; each skill links to the projects where it was used. Nothing was invented: where there was no
evidence, the page says so.

## 2. How it works

- **One data source drives everything.** Projects are plain objects in `src/data/projects.ts`, shaped by a typed
  schema in `src/types/project.ts`. From that single list the site generates the cards, the search index, the
  filter options and their counts, the detail pages, the "related projects", the sitemap, the social images, and
  the skill-to-project links. Add or edit an entry and all of those update.
- **Pages are built ahead of time** (static generation), so they load instantly and work without JavaScript. The
  project list is rendered as HTML first; the interactive search and filters then take over in the browser.
- **The explorer's logic is separate from the screen.** `src/lib/explorer.ts` holds the search, filtering and
  sorting rules as plain functions with no project data baked in, which is why they could be unit-tested (29 tests;
  the two simulators' logic is also separate pure code, with 13 more tests, 42 in total).
  The state of a search lives in the address bar, so a filtered view can be shared or bookmarked.
- **The GitHub section** asks GitHub's public API for the repositories (refreshed hourly, on the server, so a token
  is never exposed to browsers). If GitHub is unreachable or rate-limited it shows a saved copy and says so.
- **A validator guards the data.** `npm run check:data` fails on duplicate names, missing images, broken links
  between projects, links to hidden projects, and anything that looks like a phone number, student number, API
  token or unexpected email address.

## 3. Tools and stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · `motion` (used only for the explorer's
layout animations) · lucide icons · ESLint. Fonts (Poppins for text, IBM Plex Mono for small technical labels) are
self-hosted, so no request goes to a third-party font server. Node's built-in test runner is used for unit tests; axe-core for the
accessibility audit.

## 4. Projects discovered

I searched GitHub (`AZOSTATIONZ`, through the authenticated `gh` command-line tool), the local Desktop,
Documents and OneDrive folders, project reports and READMEs. I did **not** have access to your past
conversations, Claude Project files or uploads — none were reachable from this session — so nothing was taken from
them.

| Project | On the site? | Notes |
|---|---|---|
| **LoRaSense** — offline sensor monitoring and relay control over LoRa | Yes, featured | Public repo, 58 commits by you; hardware-verified link in your own `VERIFICATION.md`; described as a *prototype*. |
| **Railway Level-Crossing Gate Controller** | Yes, featured, labelled *group project* | Source and report found locally; the sketches were pushed to the repo's `firmware/` folder on 8 Dec 2026 (before that it had only a README). Test results not independently seen. |
| **Railway Points & Axle-Counter Interlock (PIC16F877A)** | Yes, featured | Coursework source (mikroC); Timer0/Timer1 hardware counters. |
| **PIC16F877A modular code toolkit** | Yes | Your toolkit document plus working lab folders. Described as coursework/lab study material. |
| **AZO AI** — offline edge-intelligence platform | Yes, featured, *in development* | Local repo only (no public link); status taken from its own lab book. |
| **Digital Voting System (Arduino + RFID)** | Yes, *group project* | Public repo and report. I did **not** repeat the repo's "prevents duplicate votes" claim — the report doesn't support it. |
| **Industrial Motor Monitoring & Digital Twin (LabVIEW)** | Yes, as a clearly-labelled **stub** | You listed it; no LabVIEW file, report or screenshot exists on this machine. Only what you stated is shown. |
| **EngiSync** (collaboration platform) | Yes, in *Software* | Public repo, 100 commits by you, live site returned HTTP 200. |
| **VoiceFlow AI** (local dictation) | Yes, in *Software* | Public repo, 1 commit — **please confirm it is your own work.** |
| **CakeMart** (bakery storefront) | **Hidden** (`published: false`) | Private repo and not engineering work. One line to publish. |
| One other local project | **Not included** | Its git history does not show commits by you, so it is not clearly your own work. |
| Small local items (traffic-light sketch, early radio test, VB.NET gas-station program, Java/C coursework) | Not included | Too thin to present as projects; can be added. |

## 5. Where the data lives, and how to add a project

See the README for the full table. In short: projects in `src/data/projects.ts`; personal details in
`src/data/profile.ts`; skills, education, achievements and the Embedded & IoT section each have their own file in
`src/data/`. To add a project:

```bash
npm run new:project -- my-project "My Project Title" --category iot
```

Fill in the generated entry with only what you can prove, add images to `public/projects/my-project/`, run
`npm run check:data`, then set `published: true`. The template with every field explained is
`src/data/project-template.ts`.

## 6. MCP servers and other tools — what was actually available

| Tool | Status | What I did |
|---|---|---|
| **Playwright MCP** | Connected, used | All real-browser testing: layout at five widths (1440 down to 320 px), keyboard checks, accessibility audit (axe-core injected into the page), screenshots, reduced-motion and no-JS checks, timing measurements. |
| **Figma MCP** | Connected, used — **now out of date** | Earlier in the work it created a **private draft file** in your Figma drafts, "Portfolio design direction — Drawing Sheet" (`https://www.figma.com/design/5vAJU0VFmTKvXe3Ni4LuDE`). That board describes the *previous* look (vellum and copper) and **does not match the site any more**; I did not redo it for the template design. The real tokens are in `src/app/globals.css`. It is private, not shared or published, and safe to delete. |
| **Template source (read via `gh`)** | Read-only | I read the template repository's public files to learn its layout, colours and type. I did not run its code or install anything from it. |
| **GitHub MCP** | **Failed to connect** (HTTP 401, token rejected) | I did not pretend otherwise. I used the already-authenticated `gh` command-line tool instead, read-only. |
| **Context7** (live docs) | **Not available** | I used the documentation bundled inside the installed Next.js package, which matters because this Next.js version differs from what I know. |
| **21st.dev MCP** | **Not usable** (no API key configured) | Not used. All components are hand-built. |
| **shadcn MCP** | **Not available** | Not used. |
| **MCP_DOCKER** | **Failed to connect** | Not used. |
| **Vercel MCP** | Present, **deliberately not used** | You asked me not to publish or create accounts. Nothing was deployed. |
| **Lighthouse** | **Not run** | Would have downloaded an unvetted npm package; the permission system blocked it and I did not work around it. |
| Past conversations / Claude Project knowledge / uploads | **Not accessible** | Nothing was taken from them. |

## 7. Tests — summary of real results

Full detail and caveats in [`TEST_REPORT.md`](TEST_REPORT.md).

- `npm run check`: strict typecheck ✔, lint ✔, **42/42 unit tests** ✔, data validation ✔ (1 warning: the LabVIEW project has no year).
- **Second round (Software section, Raspberry Pi, simulators)**, on the newest build: overflow **60/60**; axe **24/24 with 0
  violations** plus 4 more audits with the simulators mid-run; both simulators run end to end in a browser (gate in both
  directions); keyboard, reduced-motion and no-JavaScript checks ✔. The older 40- and 17-check suites, external links,
  offline-GitHub and performance numbers were **not** re-run on that newest build (see the test report's note).
- Production build ✔ — 26 pages.
- Run again on the **restyled, final build**: route sweep + explorer / keyboard / header / contact checks **40/40**;
  menu, filter drawer, image viewer, reduced-motion and no-JavaScript checks **17/17**; overflow and heading
  structure **60/60** (12 routes × 1440, 1024, 768, 390, 320 px); axe-core **0 violations in 24 audits**
  (12 routes × 1440 and 390 px).
- Colour contrast measured for every text/background pair in the new palette: all text above 5 : 1 (AA needs 4.5 : 1). The template's own
  blue is 4.1 : 1, so it is used for borders and graphics only.
- GitHub failure handling: the rendering of the saved-copy fallback was re-tested in the new design (all 5 repos plus
  an honest "saved copy" label); live fetch ✔ (5 public repos). These and the external-link check (9/9 returned 200)
  and performance numbers (LCP 180–276 ms on localhost, no layout shift) were done on the build just before the last
  two small edits — see the test report's note.
- **Not run:** Lighthouse, Safari/Firefox/real devices, a screen reader, Windows High Contrast, a deployed site.

## 8. Problems I hit and fixed along the way

- Overlapping hero text and a duplicate illustration (my own CSS overrode Tailwind) → custom CSS moved into cascade layers.
- A phone-width overflow from a non-wrapping tag → tags wrap.
- Architecture diagrams with overflowing text → text wraps and nodes size to content.
- Several accessibility issues found by axe (ARIA misuse, heading order, name mismatches, page title) → fixed and re-audited.
- At tablet width, a cropped featured illustration and a cramped panel → fixed and re-checked.
- Two mistakes of my own in *test scripts* (a case-sensitive text match and a URL-parsing bug) produced false failures; I corrected the scripts and did not change the site to match them. Both are described in the test report.

After the restyle to the template design, testing found and I fixed:

- A **320 px overflow** on the AZO AI page (a long unbroken MQTT topic in a bullet) — text now wraps.
- The **contact email broke mid-word** on a phone — it now scales with the screen.
- The architecture-diagram **legend ran off its box** — it now wraps.
- The **header highlight stuck on "GitHub"** after scrolling back to the top — fixed.
- The **mobile menu's jump to a section stopped short** under smooth scrolling — the scroll lock is now released at once.
- The hero's **icon links sat inside the `<h1>`**, polluting its accessible name — moved beside it.
- A TypeScript error in the new avatar component (possible `undefined` array item) — fixed.

Each was re-tested; details and the test-script mistakes of my own are in the test report.

## 9. What remains — decisions and tasks for you

**Questions only you can answer** (also listed in the inventory):

1. ~~**LoRaSense ESP32 pins.**~~ **Resolved from the firmware source (6 Dec 2026).** The gateway sketch
   defines NSS 5, RST 14, DIO0 26 (SCK 18, MISO 19, MOSI 23); the repository's `pin-map.md` and both ESP32 test
   sketches agree. Only the README's table (RST 26, DIO0 33) disagrees, so it looks out of date. The site now shows
   a radio-wiring table on the LoRaSense page using the firmware values. **To do in your repository:** correct the
   README table.
2. **Your role in the two group projects** (railway gate, voting system). Nothing states it, so the site says "group project" and claims no particular part. Add `role` if you want it shown. Also confirm the groups are happy for report figures to be shown.
3. **Motor monitoring / digital twin.** Send the details (which motor and signals, how data was acquired, what the twin models, your role, a front-panel screenshot) or confirm it stays a stub.
4. **Publish CakeMart? Show AZO AI** (local repo, no public link)? **Confirm VoiceFlow AI is yours.**
5. **Awards or certifications.** None were found, so Achievements lists only verifiable engineering milestones. Add real ones to `src/data/achievements.ts`.
6. **Contact email.** The site uses `tafadzwa.musendo@gmail.com`, as you specified. Confirm that is the one you want public. **Your phone number is not published anywhere**; tell me if that should change.

**Tasks before going public** (none were done, by design):

1. Choose a host and domain yourself, then set `NEXT_PUBLIC_SITE_URL` (the README explains).
2. Add real photos or screenshots of your hardware — a bench photo of LoRaSense and the railway model would make the project pages much stronger. **Also add a portrait photo** if you want one in the hero: put it in `public/` and set `profilePhoto` in `src/data/profile.ts` (the README has the snippet). Until then the hero shows an initials mark, because no photo of you was provided and none was invented.
3. Turn the interactive browser checks into a saved Playwright test suite; run Lighthouse and a screen-reader pass on the deployed site.
4. Test in Safari and Firefox and on a real phone.
