# Test report

Run on **6 December 2026**, on the author's Windows machine, against the **production build**
(`next build`, then `next start -p 3100`) unless stated. Browser checks used a real Chromium driven by the
Playwright MCP server. Everything below was actually executed; where something was **not** run, it says so.

> **Which design this covers.** The site was first built and tested in a "Drawing Sheet" look (vellum paper, copper
> accent). It was then restyled to the free-to-engineer portfolio template's design. **The results below are all from
> the restyled site.** The earlier results described the previous look and are not reused here — everything was
> re-run on the new build.
>
> **How to read this:** "Repeatable" means a command in this repository reproduces it. "Ad hoc" means I ran it
> through the browser tool during development and the script was not saved as a test suite — the result is real,
> but you cannot re-run it with one command.
>
> **Order of runs — what was re-run on the final build.** Two small changes came late: the hero heading's markup
> (to keep the GitHub/email icon links out of the `<h1>`) and the grid classes of the Capabilities section's
> integration-note card. After the second one I rebuilt and ran these again, **on that exact build**:
> `npm run check` and `next build`; a combined route/explorer/keyboard/header/contact script (**40 checks, 40 passed** —
> it groups the checks of §2 and §4 differently from the counts quoted there, which came from earlier runs); the
> 60-check overflow sweep (§3); the 24 axe audits (§5); and the menu / filter-drawer / image-viewer / reduced-motion /
> no-JavaScript script (**17 checks, 17 passed**, §4 and §7).
>
> **Not re-run on that exact build:** the by-eye visual review (§6), the offline-GitHub render (§8), the external-link
> check (§9) and the performance numbers (§10). They were done on the immediately preceding builds. The only code that
> changed afterwards was the hero heading's markup and the Capabilities card's grid classes — nothing that touches
> data fetching, links or scripts — but I did not re-measure, so treat those four sections as "very likely unchanged"
> rather than "re-verified".
>
> **Later the same day — a second round.** Software section, Raspberry Pi, real project pictures and two interactive
> simulators were then added (see §13). On that newer build I re-ran only: `npm run check`, `next build`, the 60-check
> overflow sweep, the 24 axe audits, and new checks for the new features. **I did not re-run** the 40-check
> route/explorer/keyboard/header/contact script or the 17-check menu/drawer/viewer/no-JS script, nor the external-link,
> offline-GitHub, visual-review and performance work, on that newer build. Their results above describe the build
> before the second round; the second round did not touch the header, mobile menu, filter drawer or image viewer code,
> but I have not proven that by re-running them.

---

## 1. Repeatable checks — `npm run check`

| Check | Result |
|---|---|
| `tsc --noEmit` (strict TypeScript) | **Pass**, exit 0 |
| `eslint .` (Next + React Hooks rules) | **Pass**, no warnings or errors |
| `node --test "src/**/*.test.ts"` | **Pass — 42 tests, 0 failed, 0 skipped** (29 explorer/data tests, plus 13 added in the second round for the two simulators' logic — §13) |
| `node scripts/validate-projects.ts` | **Pass** — 10 projects checked (9 published, 1 hidden); **1 warning** (the LabVIEW project has no year, so it sorts last and says "year to be confirmed") |
| `next build` | **Pass** — compiled, TypeScript clean, **26 static pages** generated |

The 29 unit tests cover the explorer's real logic: normalisation, searching by technology / microcontroller /
language / category / status, AND-combination of words, `C` not matching `C++`, ranking, facet OR/AND rules,
disjunctive facet counts, all four sorts, URL round-tripping and hostile URL parameters, active-filter chips,
related/adjacent projects never pointing at themselves, skills resolving to evidence projects, and the data
validator (including that it catches mistakes: unknown or unpublished cross-references, leaked phone numbers,
student numbers, tokens, unexpected emails, missing images, duplicate slugs). They test logic, not appearance, so
the restyle did not change them.

## 2. Route sweep (ad hoc)

Driven by the site's own `sitemap.xml`: **21 checks, 21 passed.**

- All 11 sitemap URLs (home, `/projects`, 9 project pages): HTTP 200, exactly one `<h1>`, one `<main id="main">`, a
  non-empty `<title>`, a canonical link, `lang="en"`, no broken `<img>`.
- An unknown URL returns **404** with a designed page; the unpublished project (`/projects/cakemart`) returns 404.
- `/opengraph-image`, `/projects/lorasense/opengraph-image`, `/icon.svg` and `/robots.txt` return 200 with the right
  content type.
- Every in-page anchor on the home page (9) has a target element.
- No phone-number pattern appears in the home page's text.
- No console errors or uncaught exceptions across the sweep (the 404 page's own "resource 404" is excluded).

## 3. Horizontal overflow and heading structure (ad hoc)

**12 routes × 5 widths (1440, 1024, 768, 390, 320 px) = 60 checks, 0 failures** (no horizontal overflow, exactly one
`<h1>`), run again on the final build (the 12th route is the 404 page). The 320 px width is below most phones and was
added on purpose.

## 4. Interaction tests (ad hoc)

**22 checks, 22 passed** in the main run, plus the dialog checks below.

| Area | Result |
|---|---|
| Explorer | Starts with 9 projects. Searching `lora` → 1 project and `?q=lora`; `esp32 python` → 2 (words are ANDed); a nonsense query shows the empty state with a reset button; reset restores 9 and clears the URL. The ESP32 board filter → 2 projects, one removable chip, `?mcu=ESP32`. Sort A–Z orders titles alphabetically. A deep link (`?q=lora&sort=title`) restores the search box. |
| Keyboard | First Tab stop is **Skip to content**. A project card's link shows a visible 2 px focus outline, and Enter opens the project. |
| Capabilities switcher | ArrowRight → *Process*; End → *Control*; Home → *Sense*; exactly one panel visible. |
| Header | Scroll-spy highlights Education, then GitHub, **and now clears at the top of the page** (see §11, bug 5). |
| Contact | "Copy address" announces "Email address copied to the clipboard." The only `mailto:` address is the public email. All 9 external links on the page open in a new tab with `noopener`. |
| Mobile menu (390 px) | Opens as a modal dialog, locks page scroll; Escape and the Close button close it, release the lock and return focus to the menu button; choosing *Education*, *GitHub*, *Skills* or *Contact* scrolls to exactly the section top (88 px, the scroll padding) with smooth scrolling on. |
| Mobile filter drawer | Opens as a dialog; ticking ESP32 updates the button to "Show 2 projects"; it closes and the list is filtered. |
| Image viewer | Opens from a thumbnail (*Schematic · 1 of 4*), ArrowRight → *Simulation · 2 of 4*, Escape closes and focus returns to a thumbnail. |

*A note on how I measured filtering:* the explorer fades cards out before removing them. The automation browser
rendered only a few frames per second, so removed cards stayed in the page markup for about a second after they had
faded to invisible. My first run counted markup nodes and reported false failures; I re-ran counting *visible* cards
(and the page's own "Showing N of 9" text) and all passed. That was my script and the test browser, not the site.

## 5. Accessibility — axe-core 4.14 (ad hoc)

Tags run: WCAG 2.0 A/AA, 2.1 A/AA, 2.2 AA and best-practice.

- **0 violations in 24 audits** (all 12 routes at 1440 px and 390 px), run again on the final build.
- **Contrast, measured:** I calculated the WCAG contrast ratio for each text/background pair the design uses.

  | Pair | Ratio |
  |---|---|
  | Body text `#1a1c20` on white | 17.1 : 1 |
  | Secondary text `#3b3f47` on white / on the light band | 10.6 / 9.7 : 1 |
  | Tertiary text `#5a5f6b` on white / on the light band | 6.4 / 5.9 : 1 |
  | Link blue `#2f56c9` on white / light band / chip fill | 6.4 / 5.9 / 5.3 : 1 |
  | White on the solid button `#2f56c9` | 6.4 : 1 |
  | Status badges (green / amber / blue text on their tints) | 8.2 / 6.9 / 8.2 : 1 |
  | Template link blue `#4a76ee` on white | **4.1 : 1** — below AA for text, so it is used only for borders and graphics (3 : 1 needed) |

  All text pairs are above 4.5 : 1.
- **What axe could not decide:** "incomplete" colour-contrast items on the fixed header (it cannot tell what is behind
  a translucent bar while the page scrolls) and on text inside decorative SVG diagrams. I checked one flagged
  element (the "Status" row on a project page) directly: nothing covers it. I did **not** hand-measure every SVG
  label.
- A real problem found and fixed in this pass: the hero's icon links sat *inside* the `<h1>` (so the heading's
  accessible name included "GitHub profile (opens in a new tab)"), with an `aria-label` on a plain `<span>`, which
  axe flagged as possibly prohibited. They now sit beside the heading.
- **Not done:** testing with a real screen reader (NVDA, JAWS, VoiceOver, TalkBack). axe finds only a fraction of
  possible issues; a manual screen-reader pass is still worthwhile.

## 6. Visual review (ad hoc, screenshots looked at by eye)

Reviewed at **1440, 1024, 768 and 390 px**: every home section, the library (default, search and empty state), a
project page (header card, architecture diagram, tables) and the mobile menu. Screenshots are in `qa/shots/`
(git-ignored). Nothing was compared pixel-for-pixel with the template — the aim was the same look and feel with this
site's own content, not a clone. Problems found and fixed during this pass: see §11.

## 7. Motion, reduced motion and no-JavaScript (ad hoc)

- With `prefers-reduced-motion: reduce`, the hero's trace-drawing animation is off (the traces are drawn) and
  scroll-reveal content is fully visible — **pass**.
- With JavaScript disabled: the home page renders all 7 content sections, all 5 capability panels, the 4 featured
  cards and nothing hidden by reveal animations; `/projects` lists all 9 project cards as plain HTML; a project page
  has its heading, its 3 tables and the architecture list — **pass**.
- Forced-colours rules exist in the CSS; I did **not** test Windows High Contrast mode visually.

## 8. GitHub section failure handling (ad hoc)

- **Logic (earlier in the project):** I ran the real fallback logic from `src/lib/github.ts` with a stubbed `fetch` for
  nine cases (network error, timeout, HTTP 403/500, non-array JSON, invalid JSON, empty array, junk rows → saved
  snapshot; a normal response with a private repo and a fork → those excluded, sorted by latest push). All behaved
  as designed. The logic has not changed since.
- **Rendered, in the new design (this session):** I built the site with every request to `api.github.com` made to
  fail. The section still rendered all 5 repositories from the saved snapshot and said **"Saved copy from 6 December
  2026 — the live GitHub data could not be loaded just now."** (Next.js caches the API response between builds; I
  cleared that cache folder first so the simulated failure was really used, then rebuilt normally.)
- Against the real API the final build shows **"Live from the GitHub API, refreshed hourly"** with 5 repositories.

## 9. External links (ad hoc)

9 of 9 external links found on the home page and project pages (repositories, the release page, the voting report
PDF and the live EngiSync site) returned HTTP 200 on 6 December 2026. CakeMart's repository is private and unpublished.

## 10. Performance (ad hoc, local production server)

Measured with the browser's own performance APIs against `next start` on `localhost`, so **network latency is not
represented**, and the automation browser renders at a low frame rate, so treat timings as rough:

| Measure | Result |
|---|---|
| Largest Contentful Paint | 180–276 ms across home, library and a project page, desktop and 390 px |
| Cumulative Layout Shift | 0 on all six page/width combinations |
| JavaScript transferred (compressed) | 202 KB (home), 223 KB (library), 210 KB (project page) — the same as before the restyle |
| CSS | about 10 KB |
| Fonts (self-hosted Poppins 400/500/600, IBM Plex Mono 400/500) | about 52 KB — **down from about 181 KB** with the previous fonts |
| HTML | 19–29 KB |

**Lighthouse was not run.** It would have required downloading and running a package from npm that I had not vetted,
and the permission system blocked that call; I did not work around it. If you want a Lighthouse score, run it
yourself in Chrome DevTools against the deployed site.

## 11. Problems found by this testing, and what I did

1. **Horizontal overflow at 320 px** on the AZO AI page: a long unbroken MQTT topic string in a bullet. Bullet text
   now wraps anywhere; re-tested (§3).
2. **Contact email broke mid-word** (`gmail.co` / `m`) on a 390 px phone. The address now scales with the viewport
   and wraps only as a last resort.
3. **Architecture legend ran off the right edge** of its container on wide screens. It now wraps.
4. **Education cards** left a large uneven gap in the right-hand column. Fixed.
5. **Header highlight stuck on "GitHub" after scrolling back to the top** (a pre-existing behaviour): the observer only
   reacted to sections *entering* view. It now tracks which sections are in view and clears the highlight when none is.
6. **Mobile menu → section jump stopped about 300 px short** with smooth scrolling on: the page's scroll lock was
   released in the dialog's asynchronous `close` event, after the smooth scroll had started, which cut it short. The
   lock is now released immediately when the menu closes, and the focus return no longer scrolls. Re-tested for four
   links (§4). (Desktop navigation and long native anchor jumps were never affected.)
7. **Hero heading contained the icon links** (§5). Fixed.

Mistakes in **my test scripts**, not the site: counting markup nodes instead of visible cards during the explorer's
fade-out (§4); asserting on an exact heading string that includes screen-reader text; checking a scroll-lock style
before an asynchronous event could run; and an unrealistic "network idle" wait on a page with large images. I
corrected the scripts and did not change the site to fit them.

## 12. Not tested (be aware)

- **Safari, Firefox, and real phones/tablets** — Chromium only, with emulated viewports.
- A **screen reader**, **Windows High Contrast**, and **200 % browser zoom / text-only zoom**.
- Behaviour on slow or lossy networks; real-world Core Web Vitals.
- The deployed site, because nothing has been deployed.
- Whether the new look matches the template pixel-for-pixel (that was not the goal).
- A saved end-to-end test suite (Playwright test files) — the browser checks above were run interactively. Turning
  them into `tests/e2e` is a sensible next step.

## 13. Second round — Software section, Raspberry Pi, real pictures and simulators

Run on the production build made after these changes (`next build`, `next start -p 3100`), 6 December 2026. Everything
below was executed.

**Order of runs in this round.** The behaviour checks (Software section, explorer, EngiSync page, both simulators,
keyboard, reduced motion, no-JS) ran on the build made right after the features were finished. I then added one small
thing — a "needs JavaScript" notice inside each simulator — rebuilt, and re-ran `npm run check`, the 60-check overflow
sweep, the 24 axe audits and the 4 simulator-state audits on **that final build** (all passed, same numbers). The
behaviour checks were not repeated after the notice was added; the notice is a `<noscript>` element and only affects
the no-JavaScript view (confirmed present in the served HTML).

**What changed:** a *Software* section on the home page (EngiSync and VoiceFlow AI, with GitHub and Live-site buttons);
Raspberry Pi added to the hero sentence, About text, Skills (evidence: AZO AI) and the Systems section; a TypeScript skill
and a "Web and Software Development" skill group; real pictures (the railway gate's Wokwi figure; three screenshots of
EngiSync's public landing page) in place of the generated glyph on those two projects; an app-window picture for
software projects without a screenshot; and two interactive simulators (railway gate, axle-counter interlock) on their
project pages.

| Check | Result |
|---|---|
| `npm run check` | **Pass** — typecheck, lint, **42/42 unit tests**, data validation (same 1 warning) |
| Simulator logic, unit-tested against the documented rules (`src/lib/sim/sim.test.ts`) | **13/13 pass.** Axle interlock: equal counts = clear (green); a difference = occupied (red + amber, motor locked); route switch ignored while occupied and applied once clear; a 4-axle train clears only when all 4 have left; a missed exit pulse stays locked until the reset. Gate: stays open with no train; direction detected from the first outer sensor (both directions); gate fully closed before the train reaches the crossing; reopen only after the 5 s timer that starts when the train has left; second train refused until the cycle ends |
| Overflow, one `<h1>`, no broken images — 12 routes × 1440, 1024, 768, 390, 320 px | **60/60** |
| axe-core (WCAG 2.0–2.2 A/AA + best practice) — 12 routes × 1440, 390 px | **24/24 with 0 violations** |
| axe-core with the simulators **active** (gate mid-run, interlock occupied) at 1440 and 390 px | **4/4, 0 violations**; no horizontal overflow in those states |
| Home page: Software section has 2 cards; GitHub/Live-site links point at the right repositories and live site; Raspberry Pi present in hero, About, Skills and Systems | **Pass** (4 checks) |
| Explorer: searching "raspberry" returns only AZO AI; exactly 2 cards carry the "Interactive demo" pill | **Pass** (2 checks) |
| EngiSync page: 3 screenshots load, no broken image, repository and live-site links | **Pass** |
| Gate simulator, full cycle, **both directions**, in a real browser: Open → Closing → Closed → Waiting (with countdown) → Opening → Open; closed limit switch tripped when the train reaches the middle sensor; ready again afterwards | **Pass** (8 checks) |
| Interlock simulator: Enter/Space on buttons, visible focus outline, arrow keys on the route switch, reset, the automatic 4-axle train goes occupied → clear with 004/004 | **Pass** (5 checks) |
| Reduced motion: the gate's warning lamps stay steady instead of flashing | **Pass** |
| No JavaScript: the simulator sections still render (idle state, explanation, and a notice that the buttons need JavaScript); the home Software section lists 2 cards with 3 working external links | **Pass** |

**One check that "failed" was my expectation, not the site:** I assumed the library's Software filter would return only
EngiSync and VoiceFlow AI. It also returns the LabVIEW motor-monitoring entry, because that project lists "software" as a
*secondary* category on purpose and the filter matches secondary categories. The home-page Software section uses the
*primary* category only, and shows exactly the two.

**Another test-environment artefact:** after I cropped a browser scrollbar out of the EngiSync screenshots, the browser
session I was driving kept showing the old picture (most likely its own browser cache; I did not inspect the cache headers). A fresh browser session showed the cropped picture correctly. Visitors are not affected.

**What I looked at by eye (screenshots, 1440 px, plus the gate simulator at 390 px):** the home Software section, the
featured cards, the skills section, both simulators idle and in use. Problems found and fixed: the "M" sensor label was
hidden behind the lower gate arm (moved), the generated app-window picture's text lines collided with its label chip
(moved), the interlock's points label was ambiguous (now "points: main/branch"), and the screenshots included the live
site's scrollbar (cropped).

**Not tested in this round:** the 40-check and 17-check suites, external links, offline GitHub, performance and Lighthouse
(see the note at the top); the simulators on Safari/Firefox/real phones; touch interaction (clicks only); a screen reader
on the simulators (they have a polite live region and text equivalents, but I did not listen to them).

**Honesty notes about the simulators:** they are illustrations of the documented behaviour, not recordings of the
hardware or of the Proteus/Wokwi runs. Only the 5-second reopen delay comes from the report; gate speed, train speed and
the status-display wording are made up for the demonstration, and each simulator says so on screen. The report was not
seen to document manual mode or the relay/contactor stage, so the simulator leaves them out and says so.

## 14. Live deployment checks — https://tafadzwa-musendo.vercel.app (6 Dec 2026)

Run against the production deployment right after it went live, from a Playwright browser, with no Vercel login (so
this is what a CV reader sees). These are ad hoc checks, not a repeatable suite.

| Check | Result |
|---|---|
| Public access without signing in to Vercel: `/`, `/projects`, `/sitemap.xml` | **Pass** (HTTP 200) |
| All 11 sitemap URLs loaded at 1440 px and at 390 px (22 loads): HTTP status, console errors, failed network requests (4xx/5xx), horizontal overflow, broken images | **Pass** — 22/22 returned 200, 0 console errors, 0 failed requests, 0 overflow, 0 broken images |
| Canonical links and sitemap use the live address (not localhost) | **Pass** |
| `robots.txt` points at the live sitemap; Open Graph image for the home page and for a project page returns an image | **Pass** |
| Unknown page returns HTTP 404 with the site's own "Open circuit." page | **Pass** |
| Home page: Software section present, Raspberry Pi and EngiSync mentioned, GitHub section present, CakeMart absent | **Pass** |
| Privacy: your email is visible (as you specified); no phone-number pattern and no student-number pattern anywhere on the home page text | **Pass** (home page only — see below) |
| The home page links to 5 GitHub repositories, all public ones (checked while the `portfolio` repository was still private; it was made public afterwards, so it can now appear in the GitHub section) | **Pass** |
| Railway gate simulator on the live site: "Send train A→B" closes the gate (status text changes to "Closed limit switch tripped. Gate closed.") | **Pass** |
| Axle-counter interlock simulator on the live site: "Axle enters" changes the section to occupied, red and amber on, points motor locked | **Pass** |
| Screenshot of the live home page looked at by eye | Looks right |

**Not re-run on the live site:** axe-core, keyboard-only and reduced-motion checks, Lighthouse (never run), a
link-preview/social-card test on a real platform, the privacy scan on project pages other than by pattern in the
source, and a check from a phone or another network. The one console "error" in the browser log is the deliberate
404 test. The CLI sign-in was done by you in your browser; no credentials were handled by me.

