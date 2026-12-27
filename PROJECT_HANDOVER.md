# MY Portfolio — project handover

## 21. Quick start for a new Codex session

**Owner** — Saad Ahmed, Game Designer. **Created** — 2026-12-25, local workspace date.
**Source snapshot** — [499f532add2baf15099715d2b497a1c916a52eb5](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io/commit/499f532add2baf15099715d2b497a1c916a52eb5) on `main`. This document was written after that commit and is separate from it.

**Local update, 2026-12-27.** The game changes described below are based on `b9fc0f9959f9bde7e76ca44549d63d177a64cc4b`, which tracks this guide. The original Git, release and transfer records describe the earlier snapshot. Recheck the current checkout and deployment before assuming the balloon game is published.

[Live portfolio](https://saadgamedesigner.github.io/) · [Repository](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io) · [Last verified successful release, run 8](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io/actions/runs/51446900652)

| Need | Start here |
| --- | --- |
| Understand the product | A playable portfolio for recruiters, game teams and peers. Classic opens first. A visitor can switch to a Spider-Man-inspired Comic treatment across the home, case studies and résumé. The focus is gameplay and level design. |
| Understand the code | Static Vite 7.3.8 multi-page site, plain HTML, CSS, ES modules, Three.js 0.180.0, Canvas 2D and SVG. Node 24 matches CI. No application server or database. |
| Edit the active site | [index.html](index.html) and [src/studio/studio.js](src/studio/studio.js) drive the homepage. [src/content.js](src/content.js) holds three featured games and six archives. [project.html](project.html) plus [src/project.js](src/project.js) render all case studies. [resume.html](resume.html) contains separately maintained résumé text. |
| Understand the latest change | The handheld now plays an endless balloon game in Classic and Comic. See [flight controls and tuning](#6-animations-and-interactive-systems). The previous 2D entry `src/main.js` is inactive. |
| Run locally | Read `git status -sb` first. In a fresh clone, run `npm ci`, then `npm run dev`. For code changes, use `npm test`, `npm run build` and `npm run preview`. See [setup](#10-local-development-setup) for side effects and optional browser tests. |
| Avoid regressions | Preserve Classic, the optional Comic skin, mobile, keyboard and WebGL-free paths. Six scene slots and three featured cartridge positions are coupled to array order. There are three different sources for résumé-related facts. |
| Continue safely | Start with [the continuation point](#20-exact-continuation-point) and [agent instructions](#19-instructions-for-future-ai-agents). Confirm the next task with Saad. Never publish without a new explicit request. |

**Transfer warning.** The original source snapshot predates this guide. For a handoff, include the current guide and any local changes alongside the project. Ignored originals and experiments need a separate backup if wanted. No subscription or prior conversation is needed to run the published source.

### Contents

| Orientation | Operations | Continuity |
| --- | --- | --- |
| [1. Overview](#1-project-overview) | [8. Games](#8-individual-game-projects) | [15. Limitations](#15-known-bugs-and-limitations) |
| [2. Stack](#2-complete-technology-stack) | [9. History](#9-development-history) | [16. Roadmap](#16-future-development-roadmap) |
| [3. File map](#3-project-directory-structure) | [10. Setup](#10-local-development-setup) | [17. Recipes](#17-how-to-make-future-updates) |
| [4. Architecture](#4-website-architecture) | [11. Git](#11-github-and-version-control) | [18. Preferences](#18-owner-preferences-and-working-style) |
| [5. Design](#5-ui-and-ux-design-system) | [12. Deployment](#12-deployment-and-live-website) | [19. Agent instructions](#19-instructions-for-future-ai-agents) |
| [6. Interactions](#6-animations-and-interactive-systems) | [13. Assets](#13-asset-management) | [20. Continuation](#20-exact-continuation-point) |
| [7. Content](#7-portfolio-content) | [14. Status](#14-current-project-status) | [21. Quick start](#21-quick-start-for-a-new-codex-session) |

**How to read this document.** “Implemented” describes source at the snapshot. “Previously verified” means a recorded test or deployment at that time. Descriptions of the showcased games are portfolio claims. Their complete builds, editor projects and playtest evidence are outside this repository. Historical preferences come from the available conversation. Recommendations are identified separately.

## 1. Project overview

Saad uses this long-term personal website to pursue game design opportunities, particularly internships and junior roles involving mechanics and level design. His background includes self-taught Unity and C# development, professional Unity work and a software engineering degree in progress. The primary professional identity is **Game Designer**.

A hiring manager should quickly find what Saad owned, why he made a particular decision and how it affects the player. Visitors can inspect the work, jump to a relevant moment in real footage, download a PDF and contact him. The homepage demos give a hands-on example of input feel and assistance. They are separate from the portfolio games.

The artistic direction pairs a restrained, readable default with an optional fan theme. The 3D objects are working controls with conventional links alongside them. Maintain an easy path to the evidence for visitors who skip the playful elements. The long-term aim is to replace and expand work as the designer grows while keeping established URLs and a reliable mobile experience.

## 2. Complete technology stack

[package.json](package.json) names the private npm package `saad-ahmed-portfolio`, version `3.0.0`, `type: module`. The private flag prevents accidental npm publication. It says nothing about GitHub repository visibility. [package-lock.json](package-lock.json) uses lockfile version 3. Installed direct versions matched the manifest and lock at inspection.

| Technology | Snapshot version | Actual purpose |
| --- | --- | --- |
| HTML, CSS, modern JavaScript | Browser standards | Semantic sections, forms of navigation, dialogs, CSS variables, grids, flex, media queries, keyframes, ES modules. No React, Vue, TypeScript or CSS framework. |
| Node.js and npm | Engine `^20.19.0 \|\| >=22.12.0`, CI Node 24, local Node v26.15.0 and npm 11.21.3 | Tooling only. Use Node 24 to reproduce CI. No npm version is pinned. |
| `vite` | 7.3.8, sole direct dev dependency | Development server, HTML entry processing, URL resolution, CSS imports, bundle and local preview. |
| Rollup, esbuild, PostCSS | 4.70.2, 0.28.2, 8.5.35 respectively in lock | Transitive build tooling. Rollup inputs and chunk splitting are configured in [vite.config.js](vite.config.js). |
| `three` | 0.180.0 | WebGL 2, procedural geometry, materials, raycasting, lighting, canvas textures. Includes RoomEnvironment, RoundedBoxGeometry and BufferGeometryUtils addons. |
| `@fontsource-variable/dm-sans` | 5.3.1 | Body and Classic display type. Local Latin file on home, package import on inner pages. |
| `@fontsource/caveat` | 5.2.7 | Handwriting, local alias `Pen` at 600. |
| `@fontsource/bangers` and `@fontsource/anton` | 5.3.1 each | Comic display and headings, aliases `Bang` and `Headline` at 400. |
| `@fontsource-variable/bricolage-grotesque` | 5.3.2 | Installed and declared. No active import found. Do not assume it sets the current headings. |
| Animation, input and physics | Native APIs and local JS | Web Animations API, CSS, requestAnimationFrame, SVG, Canvas 2D, Three damping, Pointer Events, ResizeObserver, custom fixed-step motion. No separate animation, game or physics package. |
| Media and storage | Browser APIs | HTML video, native dialogs, Image.decode, Clipboard API, localStorage, sessionStorage and optional Web Audio. No account or data service. |
| Tests | Node built-ins | `node:test` and `node:assert/strict`. Optional browser script uses Playwright and Chrome, neither installed by the manifest. |
| Media production | Optional FFmpeg with libwebp | Only needed to regenerate the checked-in previews. No version pinned. |
| Git, GitHub Desktop, GitHub Actions, GitHub Pages | Action versions in [section 12](#12-deployment-and-live-website) | Git source, optional visual client, automated build and static hosting. |

Unity, C#, Pillowfort and the AI tools mentioned in project stories or the résumé belong to Saad’s work history. This site renders those stories with browser technology.

## 3. Project directory structure

Tracked source map at the snapshot, with the new handover included. Grouped filenames on one line are siblings. Later sections use short filenames when their parent is clear. For the active homepage, resolve them under `src/studio/` first. Asset families are expanded in [section 13](#13-asset-management). Generated output and dependency trees are omitted.

```text
.
├── PROJECT_HANDOVER.md                     This guide
├── README.md                               Short orientation and local workflow
├── .gitattributes, .gitignore              Text normalization and exclusions
├── .github/workflows/deploy.yml            Pages workflow
├── package.json, package-lock.json         Scripts, engine and dependency graph
├── vite.config.js                          Three HTML inputs, chunk rules, PDF emission
├── index.html                              Home sections, navigation, controls, modal and stage
├── project.html                            Shared case study skeleton and player
├── resume.html                             Web résumé, reader, cartridge template and PDF link
├── assets/
│   ├── README.md                           Asset maintenance notes
│   ├── Resume/                             Downloadable PDF, capital R
│   ├── archive/                            Six full archive images
│   ├── cursors/                            Five Classic cursors
│   ├── doodles/                            Eleven SVGs, four used by the résumé
│   ├── icons/                              Classic pixel mark
│   ├── incoming/README.txt                 Instructions, drafts are ignored
│   ├── previews/                           28 checked-in WebP derivatives
│   ├── profile/                            Source JPEG and two portrait WebPs
│   ├── screenshots/                        Game captures and retained source images
│   ├── studio/
│   │   ├── classic/, comic/                12 model fallback images per theme
│   │   ├── cursors/                        Five Comic cursors
│   │   └── *.svg                           Comic brand, skyline, pad and two web designs
│   └── videos/                             Gameplay MP4s, posters and old excluded media
├── scripts/
│   ├── check-portfolio.cjs                 Optional Chrome browser checks
│   └── refresh-previews.mjs                Writes image derivatives using FFmpeg
├── src/
│   ├── content.js                          Featured projects and archive records
│   ├── media.js                            Asset allowlist, responsive images and shared player
│   ├── previews.js                         Variant dimensions and preview naming
│   ├── project.js, project.css             Case study rendering, layout and print
│   ├── resume.js, resume.css               Reader, cartridge interactions, layout and print
│   ├── styles.css                          Inner-page foundation plus older site rules
│   ├── doodles.js, physics.js              Live résumé sticker behavior and motion solver
│   ├── confetti.js                         Shared celebration and cleanup
│   ├── studio/
│   │   ├── studio.js                       Active homepage controller and static fallback
│   │   ├── home.css                        Homepage CSS import order
│   │   ├── studio.css, comic.css           Base layout, themes, responsive stage and effects
│   │   ├── mode.js, mode.css               Theme preference, switch UI, wipe and layout overrides
│   │   ├── scene.js                        Lazy Three renderer, input, transitions, theme sets
│   │   ├── models.js                       Handheld, cases, TV, pass, envelope and tokens
│   │   ├── pass.js                         Shared 2D drawing of the pass reverse
│   │   ├── experience.js, experience.css   Tabs, records, stars and fallback paper tickets
│   │   ├── tickets.js                      3D ticket rack, labels, icons and stamps
│   │   ├── balloon-game.js, balloon-art.js  Endless flight, control state, sprites and parallax
│   │   ├── classic-game.js, comic-game.js  Mountain valley and sunset skyline layers
│   │   ├── model-webs.js                   Comic geometry on moving parts
│   │   ├── silk.js                         Shared paths, web drawing and drag thread
│   │   ├── sense.js                        Temporary Spider-Sense SVG bursts
│   │   ├── swing.js, swing-rider.js         Theme wipe, path, poses and articulated rider
│   │   ├── swing-audio.js                  Shared sound preference and audio context
│   │   ├── inside.js, inside.css           Résumé switch and threads, shared inner theme CSS
│   │   ├── project-page.css                Case study CSS entry
│   │   ├── project-web.js, project-web.css Comic case pins, web rig and motion
│   │   ├── resume-page.css                 Résumé CSS entry
│   │   └── resume-mode.css                 Comic résumé overrides
│   ├── main.js, navigation.js              Former 2D entry, typewriter and navigation
│   ├── archive.js, viewer.js               Former archive and project deck
│   ├── pass.js, tickets.js, contact.js      Former pass, tickets and opening letter
│   └── play-lab.js                         Earlier physics playground
└── test/
    ├── balloon.test.js                     Preview, flight input, looping, collisions and rescue
    ├── portfolio.test.js                   Content, navigation, templates, media and themes
    ├── physics.test.js                     Movement, throws and collision bounds
    └── doodles.test.js                     Repulsion, greeting clearance and gesture behavior
```

**Two generations coexist.** The last eight JS files listed under `src/` outside `studio/` are unreachable from the three current HTML entries in the inspected import graph. This includes `src/pass.js` and `src/tickets.js`. Their active counterparts are [src/studio/pass.js](src/studio/pass.js) and [src/studio/tickets.js](src/studio/tickets.js). Do not delete the old files as a side effect of another task. [src/styles.css](src/styles.css), [src/doodles.js](src/doodles.js) and [src/physics.js](src/physics.js) remain active.

**Local only.** This machine also had an empty `public/media/`, `.mock-tools/` with prototype folders, `Image/`, `assets/legacy/`, two backup ZIPs and ignored source captures. They are unnecessary for a fresh checkout. Their contents are not guaranteed on another computer. Avoid editing a prototype or writing drafts into Vite’s public directory.

## 4. Website architecture

### Entry points and routes

All routes are actual HTML documents with module scripts. There is no client router, rewrite server or CMS. The leading slash in source imports is resolved by Vite. Production uses relative URLs. Case studies depend on JS to fill the template.

| Route | Entry chain | What it does |
| --- | --- | --- |
| `/` or `index.html` | [studio.js](src/studio/studio.js) and [home.css](src/studio/home.css) | Fixed header, six scroll sections, one shared stage and a dialog. The optional `selected` query matches a current slug, otherwise the first project is used. |
| `project.html?project=<slug>` | [project.js](src/project.js) and [project-page.css](src/studio/project-page.css) | Resolves `slug` or `previousSlug`. Unknown or missing values display “Project not found” inside the document. No server-side 404 handler. |
| `index.html?selected=<slug>#work` | Homepage `change()` and native hash navigation | Both case study back links restore the selected project. Next project wraps through the array. Choosing a cartridge on home changes local state, not the query string. |
| `resume.html` | [resume.js](src/resume.js) and [resume-page.css](src/studio/resume-page.css) | Standalone web résumé with project links, gameplay dialog, PDF download and section anchors. |

CSS order matters. Paths in the following chains are relative to `src/studio/`.

- `home.css` → `studio.css` → `experience.css` → `comic.css` → `mode.css`. The last file also adjusts the About copy and responsive navigation.
- `project-page.css` → `../styles.css` → `../project.css` → `inside.css` → `mode.css` → `project-web.css`.
- `resume-page.css` → `../styles.css` → `../resume.css` → `inside.css` → `mode.css` → `resume-mode.css` for screens.

### Home lifecycle

1. Inline code in all three HTML heads reads `saad:pocket:mode` before first paint. An absent preference leaves Classic active. `isComic()` checks the root `data-mode`. Keep the three snippets and [mode.js](src/studio/mode.js) in sync.
2. `studio.js` collects `main section` in document order, reads `selected`, initializes the sound control, caches a game per mode with `gameFor()` and builds the experience state with `mountExperience()`. `fallback()` is usable immediately.
3. `change()` supplies the current title, brief, focus, case link and dots. `preview()` picks an archive record. `layout()` resolves the active section against the viewport midpoint and mobile slot positions, updates `body.dataset.section`, link `aria-current`, the model, hints and stage positioning. It runs initially and on scroll, resize and main-content resize.
4. `enableScene()` skips 3D if WebGL 2 is unavailable or Data Saver is reported. Otherwise it imports [scene.js](src/studio/scene.js) while waiting up to 500 ms for requested fonts. Failures fall back to static artwork. `pendingScene` and `resumeScene()` defer attachment during gameplay, a dialog or a switch.
5. `mountScene()` transfers active section, selection and pass orientation to `createScene()`. `prepareOther()` can warm the other theme during idle time. Current code avoids this on reported memory of 4 GB or less. It also avoids warming during play, a modal, background visibility or a switch.
6. `action()` dispatches hits to game input, project selection, the archive, pass flip, ticket selection or the email link. A control equivalent exists in HTML for core tasks. `show()` pauses 3D while the home dialog is open. Closing unloads its video and resumes the scene.

| Index | Section | Scene content | Fallback |
| --- | --- | --- | --- |
| 0 | `#home` | Handheld and four floating props | `home.webp`, then a real game canvas on play |
| 1 | `#work` | Three fanned cartridges | `work0.webp` through `work2.webp` |
| 2 | `#archives` | CRT and two dials | `archives.webp` then `archives1.webp` through `archives5.webp` |
| 3 | `#about` | Profile pass | `about.webp` or a drawn reverse |
| 4 | `#experience` | Three tickets | DOM buttons made from the records |
| 5 | `#contact` | Open envelope and moving letter | `contact.webp` |

**Critical order dependency.** `createModels()` returns five base models. `createScene().prepare` inserts the ticket object at index 4 and maps index 5 back to the envelope’s original tick index 4. The section order also drives `scale`, `angles`, `action()`, `modelWebs()`, `sense.js`, hint text and static filenames. Even a nested `section` in the home main element can change the index list. Use a `div` for a purely visual subdivision.

### Content, state and media

- [content.js](src/content.js) exports ordered `projects` and `archive` arrays. Home, cases and résumé read them. Biography, experience, links and most résumé prose are separate HTML. Edits to the arrays do not rewrite the résumé text or PDF.
- `src/project.js` fills the standard text IDs and splits the final title word for decoration. `setupPlayer()` returns a `cue()` helper. `showRescueStudy()` builds the warning, timeline, feedback and credits. `showPuzzleStudy()` rearranges the portrait strip and shelf story. `showTownStudy()` and `showTownMoment()` place the grocery and bus stills. `showProgression()` renders a list of chapter buttons or a table. The rescue branch builds its own timeline. The page reveals the filled main element, creates the optional charm and installs the switch.
- [media.js](src/media.js) builds a URL map with `import.meta.glob`. Eager URL resolution supplies build references, not immediate video downloads. `media(file, width)` tries a derivative then the original and throws on a missing original. `setImage()` uses [previews.js](src/previews.js) for dimensions, `sizes` and `srcset`. `framePortraits()` inserts two neighbors around the main image.
- `mountGameplay()` is shared by cases and résumé. Home has a separate `#watch` handler. Both attach MP4 and WebP only on request. Default start is rescue start, puzzle start, first chapter or zero, with explicit cues taking precedence in the shared player. Close handlers release the video source. Test both paths following any change.
- Theme uses local storage with session fallback. The sound key `saad:pocket:sound` is session-scoped, off by default. Projects, archive index, pass flip, held input, game state and collected stars live in page memory. The résumé recalculates progress from scroll. No remote progress or account sync.
- [vite.config.js](vite.config.js) uses `base: './'`, names all three inputs, separates Three core and renderer chunks and emits the PDF under its stable filename. `PORTFOLIO_PREVIEW_HOST` is an optional preview-host allowance. Local development does not require credentials.

## 5. UI and UX design system

### Visual tokens

| Surface | Paper and ink | Accent, secondary colors and source |
| --- | --- | --- |
| Classic homepage | `#f8f7f2` and `#191917` | `--fire` `#ff6026`, line `#1e1d1729`, body copy `#50504d`, focus `#e64a0d` in [studio.css](src/studio/studio.css) |
| Comic homepage | `#fffaf1` and `#0c1225` | `--fire` `#ec1435`, skyline ground `#1349be`, focus `#1354d8`, active switch yellow `#ffda45` in [comic.css](src/studio/comic.css) and [mode.css](src/studio/mode.css) |
| Classic inner pages | `#f7f6f2` and `#161615` | `--accent` `#ff571b`, line `#d1d0cb` in `src/styles.css`. Cases add copy `#42423c`, muted `#62615a` and rust `#af380a`. Résumé uses muted `#605f59` and rust `#a63509`. |
| Comic inner pages | `#fffaf1` and `#0c1225` | `--accent` `#e81737`, rust `#b50e26`, line `#20244240` in [inside.css](src/studio/inside.css) |
| 3D materials | Classic ink `#252529` and paper `#efe9d9`, Comic ink `#101324` and paper `#fff7e1` | [models.js](src/studio/models.js) uses orange `#ff5012`, red `#e40924`, blue `#1047cb`, yellow `#ffc800`. Lighting changes the perceived values. |

The home and inner palettes are close but independently defined. Preserve their separate variables. Comic rules generally use `[data-mode=comic]` with `:where()` to limit specificity. Preserve the base CSS and scope additions to the affected page or mode.

### Type, spacing and controls

| Surface | Desktop reference values | Behavior |
| --- | --- | --- |
| Classic home | 16 px base DM Sans. H1/H2 `clamp(50px,5.95vw,105px)`, weight 790, tracking −0.078 em. Intro copy `clamp(18px,1.5vw,26px)` at 1.52. | Tight title, drawn underline, pulsing pixel hearts and plenty of empty space. About has its own 48–82 px H2 and 16–21 px body on desktop. |
| Comic home | Bangers H1 `clamp(85px,min(10.85vw,17svh),192px)` at 0.86, tilted −4°. General H2 60–111 px. Body stays DM Sans. | Slanted panels, halftones, skyline, hard ink shadows and web accents. Caveat appears in handwritten details. |
| Case study | Classic H1 52–104 px, H2 36–52 px and copy 17–20 px at 1.55. Comic H1 Bangers 42–88 px, inner H2 Anton 26–52 px. | `.wrap` is `min(88%,1240px)`. Default spread is 1.65fr / 1fr with 6% gap. Town uses 1fr / 1.28fr with 7%. Page-specific selectors refine the defaults. |
| Résumé | Classic name 66–112 px, entry H2 36–58 px, H3 23–32 px. Profession in Courier New 20–30 px. | Width `min(90%,1240px)`. Sticky 76 px toolbar, index, main column and 44 px progress track. Sections use 48 px vertical padding. Comic treatment adds a name outline, corner webs and inked controls. |

- Home shell `min(87%,1540px)`, default edge `max(6.5vw,calc((100vw - 1540px)/2))`, navigation height `clamp(74px,11vh,108px)`. Sections use `min-height:100svh` with navigation plus 32 px above and 25 px below. Copy width 51%. The right fixed stage is up to 51vw or 910 px. Spacing is component-specific with `clamp`, viewport units, percentages, em and px.
- Classic `.key` uses a rounded orange face, 1.7 px ink edge, 3 px base shadow, 3 px hover lift and a pressed state. Comic uses a 3 px radius, −6° skew, white text and hard offset shadow. Links get animated underlines, rotated icons or a color change. Preserve visible focus rings and the mode tooltip on keyboard focus.
- Keep real images uncropped where comparison matters, the readable order of role, hook, media and evidence, and the persistent path back to work. Avoid decorative changes that obscure a screenshot, video controls, navigation or project text.

### Responsive behavior

| Range or condition | What to check |
| --- | --- |
| Desktop above 900 px | Header and fixed stage beside copy. Navigation compresses at 1310, 1140, 1100, 1040 and 995 px across the imported sheets. Short-height rules at 780 and 660 px affect the header, About and tickets. |
| 900 px and below | Hamburger and flexible navigation. `layout()` uses inline mobile slots at widths up to 620 px, or up to 900 px in portrait or at height ≥551 px. `#stage` is repositioned using the selected slot’s document top and height. |
| 621–900 px landscape at height ≤550 px | Compact split layout keeps the stage beside the content. Check game control clearance and camera sizing separately. Coarse pointers get different hints and rendering limits. |
| Phones | Classic slots generally clamp to 330–510 px, Comic to 310–545 px with a 90% stage and separate mobile panel. Smaller rules around 540, 520, 410, 385, 365 and 356 px adjust copy, buttons and controls. Experience has its own slot and title rules. |
| Case studies | Check 1024, 800, 380 and 370 px. Spreads stack at 800. The draggable pin uses a 640 px JS threshold. Portrait video gets a narrower dialog. |
| Résumé | Check 1100, 960, 680 and 420 px, Comic also 520 and 360. At ≤960 the index becomes a horizontal sticky bar and the vertical track hides. Narrow layouts reflow entries. Short landscape has extra rules. |
| Print | `src/project.css` keeps the rescue figure, puzzle story/table and town chapters together where possible. `src/resume.css` provides print styling. Screen-only theme rules and the switch are excluded where defined. Browser headers, local URLs, page numbers and timestamps are print-dialog options. |

## 6. Animations and interactive systems

Dependencies are native browser features unless Three is specified. The following locations are the safe starting points for tuning. Test both pointer and touch controls alongside keyboard access.

### Shared controls and switching

- **Cursors.** The CSS switches SVG cursor URLs. There is no DOM follower chasing the mouse. `pointer.svg` uses hotspot 3,3, `action.svg` 13,3, `link.svg` 17,3, and `grab.svg` and `grabbing.svg` 17,17 on the stage. Home uses a diagonal arrow on non-hash links. Inner rules distinguish mail, downloads and anchor jumps. See `studio.css`, `comic.css`, `styles.css` and `inside.css`. Retain CSS fallbacks and both asset sets. Pointer-free devices depend on visible affordances.
- **Navigation.** `menu()` toggles `aria-expanded` and `.open`. Outside click or Escape closes the menu. `layout()` selects current links and triggers model replacement. CSS provides smooth hash scrolling, the heartbeat, 0.8 s underline draw, 2 s scroll bob and 0.28 s dialog entrance. Comic title and caption entrances explicitly check `prefers-reduced-motion: no-preference`. The site does not globally suppress motion.
- **Mode.** `installSwitch()` manages the busy guard, accessible label and tooltip, logo, favicon and theme-color. `anchor()` preserves a nearby landmark or page boundary. `storage` and `pageshow` synchronize the mode without replaying the wipe. Play defers synchronization until exit. Preserve the pre-paint snippets and storage failure guards.
- **Swing.** [swing.js](src/studio/swing.js) creates `#swing`, a red/blue wipe and the rider in [swing-rider.js](src/studio/swing-rider.js). `swing()` uses 91 sampled transforms over 1480 ms, committing the skin at about 38.5%. `rider()` and `animateRider()` pose the jointed pieces. Both directions have the swing. Escape finishes the change early. Keep the idempotent commit, listener cleanup and covered midpoint together.
- **Sound.** [swing-audio.js](src/studio/swing-audio.js) exposes `setSound()` and `getAudio()`. Home `tone()` plays interaction cues and `zip()` accompanies manual transitions if enabled. There is no requested vocal “woohoo” in the current switch. Respect off by default, browser activation and session settings. Gameplay recordings have separate native controls.
- **Celebrations.** [confetti.js](src/confetti.js) appends one `.ticket-confetti` layer to the body. `celebrate()` animates 130–260 pieces in a shower and two corner sprays. `stopConfetti()` removes it early, otherwise completion clears it. Used for stars, résumé finish and demo wins. Keep the single-layer guard and check pointer pass-through.

### Homepage objects and play

| System and code | Operation and safe tuning |
| --- | --- |
| Renderer, [scene.js](src/studio/scene.js) | One WebGL renderer, 27° perspective camera, room lighting and a root per prepared theme. `resize()` uses `max(8.05,8.9/aspect)` as idle vertical world span. Pixel ratio is capped at 1.55 on compact devices or 1.85 otherwise, also limited by 1520 divided by the longest viewport side. Coarse pointers or reported memory ≤4 GB get 512 rather than 1024 shadow maps. Retest landscape and texture sharpness if changing this. |
| Motion and hit testing | `setIndex()` resets spin and begins a 615 ms transition. `render()` applies bob, pose, pointer parallax, scale, entry/exit and damping. `target()` raycasts into the active object and walks ancestors for `userData.action`. Pointer capture and a movement threshold above 5 px separate a drag from a tap. Pitch clamps to ±0.84 rad, release yaw speed to ±6. After 1.25 s the pose eases back. Hidden tabs and paused modals stop the rendering loop. Keep click and drag paths separate. |
| Home handheld | `gamepad()` maps Canvas pixels to the screen. Coin, heart and two sparkles bob and react to a tap with bounce/spin and optional sound. They do not award in-game coins. Idle screen redraw is limited to roughly 20 Hz. The play button or handheld enters the actual demo. |
| Work cartridges | `sleeve()` paints screenshot, title and kind. `library()` damps the selected case forward and offsets side cases by ±1.68, with ±0.34 rad roll. `change()` animates the text for 320 ms. Side clicks select, center click opens the study. Dots and arrows give equivalent control. Left/right keyboard arrows also work. The three-position arithmetic and colors must change together for a fourth project. |
| Archive TV | `crt()` loads the chosen image into a 960×540 canvas, checks for stale image completion, and animates the lip and dials. Hover with a mouse, focus a row, turn a dial or use left/right to preview. Click a row or TV body to open `archived()`. Keep names trusted because the list uses `innerHTML`. The active modal has no grid toggle. |
| About pass | `badge()` floats with the scene and clicks turn by π using damping 7. `#flip-pass` is visible on keyboard focus. [drawPassBack()](src/studio/pass.js) draws a 700×960 grid, theme-specific face, invitation, underline and barcode. WebGL-free mode uses the same reverse and a 350 ms flip. Check both faces and both modes when changing artwork. |
| Experience and education | [mountExperience()](src/studio/experience.js) maps tabs to `.record` elements in order, extracts title, date and icons, makes tab panels and alternate paper tickets. `select()` updates the visible panel, roving focus, ARIA status and a `Set` of unique stamps. Work starts visible but unstamped. Arrows, Home and End navigate. Panel arrival takes 270 ms and the tab star takes 430 ms. [ticketRack()](src/studio/tickets.js) lazily builds three floating tickets with hover lift, star spin and depth. All three stamps trigger confetti. Replay clears them. Keep the tab, record, stamp count, three icon builders and position arrays aligned. |
| Contact | `envelope()` draws an already open envelope, a letter oscillating at `1.94 + 0.19 sin(2.6t)` and a rotating sparkle. Clicking activates `#mail`. Copy reads the visible address, falls back to text selection and clears feedback after 2300 ms. Use a working mail app for a real send. No form submission backend. |
| Comic webs | [modelWebs()](src/studio/model-webs.js) builds local-coordinate tube geometry per part on demand and adjusts draw ranges instead of rebuilding every frame. `scene.js` uses a 170 ms delay and 740 ms reveal and retracts it for play. [threadFor()](src/studio/silk.js) draws an SVG drag thread that retracts in 175 ms. Recheck corner coordinates and child lookups after changing meshes. |
| Spider-Sense | [createSense()](src/studio/sense.js) adds a temporary non-interactive SVG beside the scene. `pulse()` runs on Comic entry, fresh object hover, pointer contact or a flip. `arrive()` waits 600 ms after section change. The SVG uses 100 units per world unit, subject-specific insets, red `#ff1644`, lime `#69ff25` and cyan `#00eaff`. `comic.css` animates a staggered double pulse over 1.7 s. Keep token and sparkle gaps, the duplicate guard, hidden/playing/modal/swing checks and cleanup. No permanent drawing loop. |

**Endless balloon flight.** [balloon-game.js](src/studio/balloon-game.js) exports `createFlight()` for the simulation and `createGame(comic,tone)` for integration. The idle preview pilots itself without scoring. During play, `lanes` repeats after 12 gates spaced 112 px apart. Each clean pass earns one point. Forward speed increases from 39 to 66 px/s. The simulation steps at 120 Hz with a 100 ms catch-up limit. Envelope and basket collisions trigger a short pop and automatic restart. Best scores stay in memory per theme until reload.

[balloon-art.js](src/studio/balloon-art.js) paints a 240×144 canvas. The background tiles come from `meadow()` in [classic-game.js](src/studio/classic-game.js) and `skyline()` in [comic-game.js](src/studio/comic-game.js). Regenerate both `assets/studio/` theme `home.webp` views after visible changes. Comic Web assist clears a colliding gate without a point, pulls the balloon into the gap and recharges over six seconds. The Comic toggle and manual restart live in `studio.js`.

On home, `start()` makes header and main inert and focuses exit. `hold()`, `release()` and `releaseAll()` combine keyboard and touch input. Steer with A/D or left/right. Hold Lift, the screen, the handheld A button, Space, W or up to rise. Release to descend. The handheld B button, S and down dive faster. Escape exits. The handheld buttons, on-screen controls and fallback canvas also handle input. `stop()` clears held keys and confetti, restores navigation, reconciles the theme and returns focus. Preserve pointer cancellation, blur and focus checks.

### Inner-page interactions

- **Case studies.** Controls for Watch and timed evidence open the same native player. No synthetic playback image is substituted for the MP4. In Comic mode [projectWeb()](src/studio/project-web.js) adds a hanging web pin to known body classes. Its reverse shows a lucky planet, magnifying glass or shopping basket. `hang()` implements a damped pendulum and spring, a 5 px drag threshold and narrower movement at 640 px. Tap or keyboard activation flips it. `project-web.css` handles the 0.85 s drop, 5.6 s sway, hover, underline, cue movement and view-timeline enhancement. Remove the rig and cancel its frame when leaving Comic. The decoration is separate from evidence images.
- **Résumé progress.** `mountReader()` observes scroll, hash, resize and page size, batching `draw()` with animation frames. A range from 0 to 1000 maps to scroll distance. The three diamonds fill at 25%, 50% and 75%. The flag animates for 500 ms and celebrates at ≥99.9% with all earned. Re-arming requires losing a diamond. Keep the special bottom logic for shared anchor positions on tall screens.
- **Résumé cartridges.** `mountCartridges()` clones `#cartridge` for each `[data-project]` and resolves the exact slug. Mouse movement sets `--rx` and `--ry` up to ±10° and ±12°. Leaving resets the tilt. Hover or keyboard focus sweeps a highlight. Click plays the associated recording. A stale slug can stop subsequent initialization. The résumé’s profession types once in 13 steps over 0.8 s.
- **Résumé stickers.** `mountDoodles()` manages the pad, stars, sword and cross. `dodge()` repels within half the size plus 100 px with a 13–36 px cap. `clearance()` keeps the greeting readable. Pointer capture, recent samples, `releaseVelocity()`, drag and spin provide throws. `ResizeObserver` resets bounds. Escape, blur, cancellation and lost capture release the grab. [physics.js](src/physics.js) runs at 1/120 s with wall bounce 0.54, object bounce 0.48 and a 5 px margin. `moveBody()`, `advance()` and `solveContacts()` resolve collisions. Tune these alongside the two physics-related test files.
- **Comic résumé.** `installResumeMode()` in [inside.js](src/studio/inside.js) adds retracting silk while the pad or sword is held. The 190 ms release is visual only. `resume-mode.css` adds the Comic pad, corner webs and ink accents. Preserve the original sticker pointer handlers and mount order.

## 7. Portfolio content

| Location | Edit here | What visitors see and what else to check |
| --- | --- | --- |
| Hero | `index.html` → `#home` | Classic and Comic each have introduction copy. Both position Saad as a Game Designer building mechanics and levels in Unity. Keep the linked Work and Play controls. |
| Selected work | `index.html#work` and `src/content.js` → `projects` | Home reads `title`, `brief` and `focus`. `kind` and artwork also appear on the case label. Use a short design action plus its player-facing consequence. |
| Archives | `index.html#archives`, `archive` and `archived()` | Six solo works, list, TV preview and modal with image, kind, solo role, description and skills. `brief` and `platform` still exist in data but are not separate fields in this modal. |
| About | `index.html#about` | Three owner-supplied paragraphs cover mechanics and levels, self-taught Unity/C#, tutorials, AI, trial and error, the transition to design, prototyping and studies. Keep the inline emphasis and links to experience and résumé. |
| Experience | `index.html#experience` → first `.record` | Game Designer, independent projects, 2025–present. Earlier Unity Game Developer at a Lahore startup, July–September 2026, described as two and a half months. The homepage says seven completed 2D/3D projects. See discrepancies below. |
| Education | Second and third records, plus `resume.html#education` | Superior University, BS in Software Engineering, 2024–2028 expected. The résumé specifies April 2028. Superior College, Intermediate in Computer Science, 2022–2023. |
| Skills | `resume.html#skills` and archive `skills` | Loop, mechanics and level design, playtesting, Unity, C#, GitHub, Canva, Antigravity, Codex, Google AI Studio, Pillowfort and ChatGPT. No separate skills section on the 3D home. |
| Contact and footer | `index.html#contact`, `resume.html` intro and `.end` | Current public email is the `#mail` text and matching `mailto` target. Copy reads the text. Home links [GitHub](https://github.com/SaadGameDesigner) and [LinkedIn](https://www.linkedin.com/in/saad-ahmed-profile/), then Back to top. Résumé also links LinkedIn and portfolio. Case footers provide Selected work and Next project. |
| Web résumé and PDF | `resume.html`, `src/resume.js` and [the PDF](assets/Resume/Saad_Ahmed_Game_Designer.pdf) | Separate prose, dates, links, bullets and skills. The downloadable document is a checked-in one-page PDF, not a generated version of the HTML. The stated goal is a Game Designer Intern or Junior Game Designer role. |

**Attribution checks before editing.** The résumé names ArcaneMiles, part-time, and three Unity games at work. The home retains “Startup Company”. The résumé describes a shift after six solo projects in late 2026. The homepage’s seven-project statement and nine displayed entries may count different categories. Ask Saad before normalizing the numbers, employer wording or timeline. The public email is deliberately referenced by location instead of copied here.

## 8. Individual game projects

The site has three featured studies and six archive entries. All records are in [src/content.js](src/content.js). Case study routes refer to [project.html](project.html) and [src/project.js](src/project.js). Each video stem below is a matching `.mp4` and `.webp` under `assets/videos/`. Screenshot names are under `assets/screenshots/`. Cues are in seconds in source. Values describe what the website presents, not an independent audit of the original game projects.

### Save Your Lucky Number

[Case study](https://saadgamedesigner.github.io/project.html?project=save-your-lucky-number) · [Play on itch.io](https://saadiiigames.itch.io/save-your-lucky-number) · [View on GitHub](https://github.com/SaadGameDesigner/SaveYourLuckyNumber-UnityJAM-26) · [Jam comment](https://itch.io/post/17901030)

The homepage card, case study and credits share the itch.io and GitHub links. Update `action.href` and `repository` in `src/content.js`.

- **Ownership and context.** `projects[0]`, `save-your-lucky-number`, `rescue`, `showRescueStudy()`. Solo game design and Unity development per the case, Unity WebGL, Official 2026 Unity Game Jam. Saad identifies the rescue loop, arena pacing and gameplay tuning as his contribution.
- **Decision.** An invulnerable ship can block a shot for the vulnerable numbered planet. Shoot the planet for a nudge or dash into it for a larger correction. Close calls charge a six-second offensive Overdrive. An upper-edge warning gives time to react while the simultaneous enemy cap rises from 3 at start to 4 at 30 s and 5 at 75 s.
- **Evidence and proposals.** The published copy groups passive perks by numbers 1–3, 4–6 and 7–9. One player questioned the connection to combat. Matching-number damage is a proposed experiment. The demo versus no-demo first-run rescue test has no reported result. The old rescue diagrams were intentionally removed.
- **Media.** `lucky-select.webp`, `lucky-gameplay.webp` and `lucky-warning.webp`. Video stem `lucky-number` starts at 0:04, sniper/warning cue 0:09. The warning overlay position and caption also live in `src/project.css` and `src/project.js`.
- **Edit carefully.** Keep `action`, `sequence`, `rescue.ownership`, `released`, `feedback`, `source`, `experiment` and `credits` consistent with source evidence. The case credits Space Shooter Template FREE, Google Fonts, sounds and AI assistance including Google AI Studio and Lyria 3.5. The résumé attributes implementation to Antigravity, mentions a five-day build and provides charge values absent from the case. Confirm the exact division of implementation and audio work with Saad before rewording.

### Find the Difference

[Case study](https://saadgamedesigner.github.io/project.html?project=find-the-difference)

- **Ownership and context.** `projects[1]`, `find-the-difference`, `puzzle`, `showPuzzleStudy()`. Solo game and level design on a Unity mobile puzzle prototype. No external Play link or public mobile release is asserted.
- **Decision.** Separate a forgiving tap area from the smaller visible confirmation ring. The mug and books on one Rainy Bookstore shelf show why. Both images pan and zoom together. Dragging across a clue should not register a guess.
- **Progression.** Cozy Living Room 5 → Rainy Bookstore 6 → Anime Countryside 7 → Cozy Anime Room 5 → Sunlight Scene 5. Total 28. The study explains the area searched, including the window, lamp and shelves. It gives no special rationale for the final two counts. A proposed test separates seen-but-missed taps from unseen clues.
- **Media and edits.** `difference-menu.webp` between `difference-living-room.webp` and the video poster. Video stem `find-the-difference`, portrait, start 0:02, shelf cue **0:19**. Keep `sideImages` and `puzzle.sideAlts` paired. Update `sequence` and the résumé manually when counts change. Pixel sizes in the résumé are not in the current case. Recheck evidence before adding exact values. Use existing captures unless new material is approved.

### Life Skills Adventure

[Case study](https://saadgamedesigner.github.io/project.html?project=life-skills-adventure) · [Play on itch.io](https://saadiiigames.itch.io/life-skills-adventure) · [View on GitHub](https://github.com/SaadGameDesigner/Life-Skills-Adventure.)

- **Ownership and context.** `projects[2]`, `life-skills-adventure`, `town`, `showTownStudy()`. “Little Town Learning” is the subtitle. The project route also recognizes `little-town-learning`. University team educational browser game. Credit Saad’s game and level design, including proposing the shopping list. Use “we” for team work and “a friend” for the collaborator.
- **Public links.** Edit `action.href` and `repository` in `src/content.js`. The GitHub repository name ends in a period. Keep it when copying the browser URL. `src/project-links.js` and `src/project-links.css` supply the row below My role on the homepage and below Watch gameplay in the case study. The logos are `assets/icons/itchio.svg` and `assets/icons/github.svg`.
- **Decision.** Turn everyday choices into actions. Six products require 13 items. A child counts and drags groceries into a basket. Wrong picks get immediate retries. After 14 seconds of inactivity, Pip names one missing item. The page describes prototyping with Google Labs’ Pillowfort. Four stops can be visited freely. Ten bus decisions follow travel order. Queue feedback and the choice to return a toy show consequences for others.
- **Evidence and proposed test.** Controls and instructions were checked at all four stops. This does not establish a learning outcome. For the proposed comparison, both groups receive the same item-name hint and only one gets a drag demonstration. Compare correct placement without another prompt.
- **Media and edits.** `town-menu.webp`, `town-grocery.webp` and `town-bus.webp`. Video stem `life-skills-adventure`. Chapters are Grocery Store 0:07, Family House 0:58, Restaurant 1:52 and Bus Station 2:38. The three-apples cue is 0:20, queue 2:57 and lost toy 3:31. Keep `chapters`, `missions`, `moment`, `town.busMoment` and `town.lostMoment` aligned. Two stills are regenerated from the grocery and queue cues. Keep this independent of any local game server.

### Archive games

All six appear at [Archives](https://saadgamedesigner.github.io/#archives) via `src/studio/studio.js` and the TV in `src/studio/models.js`. They have no separate routes, public game links or video controls. Saad supplied Unity and C# as the stack for these earlier solo games. The current data does not include an engine field. The modal identifies the solo game designer and developer role. Edit the corresponding `archive` object, full image, derivative and both TV fallback files.

| Record | Work, design decision and contribution | File under `assets/archive/` |
| --- | --- | --- |
| 0 · Tap Counter | First Unity project, 2D casual. Race a countdown to a target score. Saad built touch input, scoring, timer and menus to make the goal and feedback immediate. | `tap-counter.webp` |
| 1 · Dino Dash | 2D endless runner inspired by Chrome’s dinosaur game. Tuned jump timing and obstacle placement, built scoring, animation and Unity 2D collisions. | `dino-run.webp` |
| 2 · Flappy Bird | 2D arcade recreation for learning. Tuned gravity, movement and obstacle gaps around one input. Added score, parallax and AI-assisted art. | `flappy-bird.webp` |
| 3 · Brick Breaker | 2D arcade. Designed six layouts using brick arrangements and negative space. Programmed paddle, ball, collisions and level selection. | `brick-breaker.webp` |
| 4 · Ball Runner | First 3D Android runner. Five handcrafted courses, obstacle placement and camera choices. Used ProBuilder, Unity Splines, movement code, occlusion culling and baked lighting. | `ball-runner.webp` |
| 5 · Sword Hit | Timing-based 2D action arcade. Throw swords onto a rotating target without hitting previous throws. Ten levels including Void, Crystal, Space and Desert. Designed layouts, physics, animation, effects and AI-assisted environment art. | `sword-hit.webp` |

## 9. Development history

### What the evidence supports

The earliest local commit already has a 2D portfolio. Earlier sketches and feedback are available in conversation context, not as a complete sequence of commits. The following distinguishes that context from repository history. No missing sessions, source prompts, private backups or inaccessible attachments have been reconstructed.

- **Before the first commit, from discussion.** Saad wanted a minimal designer portfolio and rejected an invented scene-based presentation including an unrelated “Aurora Lake” example. A sketch introduced a centered greeting, typewriter role and game doodles. An earlier Play Lab inspired cursor avoidance and throwing. Selected work moved from a handheld beside a list to three floating, selectable cards. Archives settled on list only. The About card gained a photo, flip and invitation. Three collectible education/experience stars and an animated contact envelope followed.
- **Visual feedback.** Saad wanted custom orange pointer, hand and link-open cursor states and asked to remove redundant motion controls. The earlier grayscale-to-color photograph, looping typewriter and letter-opening interaction belong to the earlier presentation. A separate alternative design review was declined in favor of keeping the original at the time. Dark mode was discussed, with no dedicated dark theme in the release.
- **Content evolution.** Placeholder descriptions were replaced using material supplied by Saad. The work moved toward concise design decisions, evidence and proposed tests. Saad asked to keep the Life Skills collaborator unnamed, remove the Lucky rescue diagram and keep game footage authentic. Earlier suggestions such as the 0:24 puzzle cue do not override the current 0:19 data.
- **Publishing.** GitHub Desktop was used. The initial long project URL was superseded by the username-matched site. A display name alone did not change the Pages address. Use the current remote and links in this document. The résumé first became a direct PDF download and then a web page with the same download retained.
- **3D release.** A 3D trial was favored. Saad chose an optional Comic switch to keep a recruiter-friendly default. The initial cartoon spider and vocal effect were rejected. The current transition has a swinging hero and optional zip audio in both directions. The shared theme reached the résumé and all three case studies. Additional requests covered model webs, a grid pass reverse and Spider-Sense waves.
- **Issues reported during development.** An earlier preview failed to open and the diagonal link cursor was missing after a restyle. The release has distinct link cursor rules and a documented preview command. The older preview failure’s root cause is unknown. The wave implementation excludes areas occupied by floating props. For the Pages artifact issue, see [deployment](#12-deployment-and-live-website).

### Local Git chronology

Commit dates below are the locally recorded author dates. Messages are historical, including original spelling. The code determines what actually changed.

| Date | Commit and message | Significance |
| --- | --- | --- |
| 2026-12-19 | `501da4b` Initial commit | `src/main.js` homepage, three projects including Little Town Learning and six earlier games. |
| 2026-12-19 | `d96de2b` Deploy portfolio to GitHub Pages | Added the Pages workflow. |
| 2026-12-22 | `606950e` Orginal data Replace with Mock Data | Changes include new supplied content and clips, the Life Skills slug and backward-compatible alias. The ambiguous message alone is a poor guide. |
| 2026-12-22 | `165f792` Redesign project pages and update game design case studies | Case study narrative, layout and project-specific treatment. |
| 2026-12-23 | `809e86b` WebPage Resume Update | Interactive résumé and PDF integration. |
| 2026-12-23 | `21d2abb` Optimize the Portfolio | Preview and media work, cursor assets and optimization. Last recorded commit before the 3D release. |
| 2026-12-24 | `499f532` Launch the 3D portfolio with Classic and Comic modes, interactive projects and Spider-Sense effects | 74 files changed. Three.js studio, modes, fallback art, controls, standalone page integration and tests published together. |

## 10. Local development setup

These are **commands for future development**. This documentation task did not install, build, start a server, run the project’s tests or change the environment. The commands below match the repository scripts, README and workflow. GitHub’s successful release log provides independent evidence for the install, test and build steps.

### Move to another computer

1. Keep a copy of this handover, plus any uncommitted work or desired local-only assets. A Git clone includes the committed site and history, not your unsaved working files. A ZIP of source may lack Git history.
2. Install Git or GitHub Desktop, Node.js 24 with npm, a modern browser and your editor. Chrome plus Playwright are optional for the separate browser suite. Unity and FFmpeg are unnecessary for normal development.
3. In GitHub Desktop choose **File → Clone repository**, paste the repository URL from [section 11](#11-github-and-version-control), choose a new directory and open the resulting folder. Alternatively, use the first two commands below from its parent. For an existing checkout, open the directory containing `package.json` and skip cloning.
4. Copy this guide to the root of the new checkout if it was transferred separately. Inspect the status before making changes.

```sh
git clone https://github.com/SaadGameDesigner/SaadGameDesigner.github.io.git
cd SaadGameDesigner.github.io
git status -sb
git log -1 --oneline
node --version
npm --version
```

### Install, edit and preview

In the root on a fresh checkout, use the lockfile. `npm ci` replaces the local installed dependency tree. It is unnecessary just to read or edit documentation.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173/`. Leave that terminal running and use another for checks. Stop a foreground server with Ctrl+C. On Windows PowerShell, `npm.cmd` is an equivalent command if the script shim is blocked. Do not weaken system policy. Avoid opening an HTML file directly through `file://`.

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

- `npm test` maps to `node --test`. The balloon update brings the suite to 32 tests, including five in [balloon.test.js](test/balloon.test.js). [portfolio.test.js](test/portfolio.test.js) has 18 structural, asset and content tests, [physics.test.js](test/physics.test.js) has six and [doodles.test.js](test/doodles.test.js) has three. Some inspect source text and will need thoughtful updates after a refactor.
- `npm run build` maps to `vite build` and regenerates `dist/`. `npm run preview` maps to `vite preview`. Rebuild before checking new source in production preview. Open `http://127.0.0.1:4173/`, `/resume.html` and a `/project.html?project=...` URL on that server.
- [scripts/check-portfolio.cjs](scripts/check-portfolio.cjs) is an additional check, outside the npm scripts and Pages job. With a preconfigured environment where `require('playwright')` resolves and Chrome is available, use this from a second terminal while preview runs.

```sh
node scripts/check-portfolio.cjs
```

The script defaults to `http://127.0.0.1:4173/`. Its optional `PORTFOLIO_URL` must be a base URL with a trailing slash. It exercises 1280×740 desktop, 390×844 touch, 375×780 without WebGL and a 320×568 resize. It checks case study returns, Comic pins, players, ticket interactions, PDF bytes, tab synchronization, contact and fallback behavior. It needs Chrome and an externally available Playwright installation. These are not guaranteed on a new machine. No lint or type-check script is defined.

### Manual acceptance checklist

- [ ] Start with a fresh browser context in Classic. Enter Comic, return, skip mid-swing with Escape, reload and follow links across pages. Check the anchor and active navigation.
- [ ] Drag and tap each object. Use the keyboard equivalents. Dodge mines in each mode, check scoring, automatic restart and the fallback canvas and compare Comic Web assist on and off. Exit with Escape. Check sound defaults off.
- [ ] Visit all three studies, play actual clips and cues, close dialogs, go back to the matching cartridge and follow Next through a full cycle. Try an unknown slug and the old town alias.
- [ ] Check all six TV images and descriptions, flip the pass twice, collect three unique stars and replay, inspect the email target and copy feedback without sending mail.
- [ ] Check résumé stickers, section links, progress, flag, cartridges, PDF and print previews. Verify current links in the downloaded PDF separately.
- [ ] Test touch, narrow phone, tablet, short landscape, desktop and keyboard focus. Disable WebGL or use a device reporting Data Saver. Inspect network and console for missing media and overflow. Check a real phone when possible.

### Troubleshooting

| Symptom | First checks |
| --- | --- |
| Blank page, missing Three or unresolved font | Verify the root directory, Node version, complete lockfile install and Vite URL. Look at the first browser console error. A checkout missing `src/studio/` or its art cannot reproduce this release. |
| Preview unavailable or stale | Check the printed port, distinguish development from preview, rebuild preview after edits and check local port conflicts. Do not assume an old chat’s server is still running. |
| Static images instead of 3D | Check WebGL 2, Data Saver, GPU availability, dynamic import errors and the `3D unavailable` warning. This can be intended fallback behavior. Ensure controls still work. |
| “Missing portfolio media” or production-only 404 | Check capitalization, reviewed folder, file extension, `media.js` exclusions, tracking status and the case-sensitive Linux build. Check the PDF path separately. |
| Clip or cue fails | Check the MP4/poster stem, cue seconds and fast-start metadata. Try manual play if autoplay was blocked. Inspect both the home player and the shared player. |
| Playwright or Chrome missing | The optional suite needs a separate testing environment. Use the manual checklist and record the coverage gap. Do not add a new dependency without considering the owner’s scope. |
| Copy button did not copy | HTTPS or localhost and browser permission affect Clipboard API. The fallback selects the visible address for manual copying. |

## 11. GitHub and version control

| Property | At documentation creation |
| --- | --- |
| Repository | [SaadGameDesigner/SaadGameDesigner.github.io](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io) |
| Remote | `origin` → `https://github.com/SaadGameDesigner/SaadGameDesigner.github.io.git` |
| Branches | `main` tracking `origin/main`. Local `origin/HEAD` points to `origin/main`. No other branches or tags appeared in this local clone. |
| HEAD and cached upstream | `499f532add2baf15099715d2b497a1c916a52eb5`. Full message in [history](#9-development-history). Cached ahead/behind was 0/0. No fetch or pull during documentation. |
| Working tree | Before this guide, 174 tracked files and no staged, modified or untracked files reported. The only intended addition is untracked `PROJECT_HANDOVER.md`. The website changes were already committed. This is a point-in-time record. |

These commands inspect the checkout, the recorded history and the locally cached tracking branch.

```sh
git status --short --branch --untracked-files=all
git branch -avv
git log -7 --oneline
git rev-parse HEAD
git rev-list --left-right --count HEAD...origin/main
git diff --stat
git diff --cached --stat
```

These inspect local refs only. To compare with current GitHub when online, `git ls-remote origin refs/heads/main` reads the remote head without updating tracking refs. Compare the full SHA. Remote branches, unpushed work elsewhere, current site settings and new actions require fresh verification. Avoid pasting authenticated remote URLs, secrets or private logs into docs.

[.gitattributes](.gitattributes) uses `* text=auto`. [.gitignore](.gitignore) excludes dependencies, build output, Vite cache, `*.local`, `.DS_Store`, `.mock-tools/`, `portfolio-v1.zip`, `portfolio-v2.zip`, `Image/`, `assets/legacy/`, incoming drafts except `README.txt`, the named original Life Skills recording and duplicate screenshot, and a named raw Unity editor recording. Ignore rules do not untrack previously committed assets. Build exclusions are a separate concern. The ignore list is not a general secret filter.

**Working practice.** Review both staged and unstaged work. Preserve owner changes and local originals. Use a short-lived branch for substantial experiments if agreed. Stage only reviewed paths, inspect the diff and include required derivatives with their source change. A commit can be local. A push to `main` starts public deployment. Obtain explicit permission for the intended action.

## 12. Deployment and live website

[GitHub Pages](https://saadgamedesigner.github.io/) serves this username-matched repository at the domain root. [Deploy portfolio to GitHub Pages](.github/workflows/deploy.yml) is the deployment source. No tracked `CNAME` file or custom domain is configured in this checkout. Repository-side settings and DNS were not re-audited.

1. A push to `main` or manual `workflow_dispatch` starts the workflow. Concurrency group `pages` has `cancel-in-progress: false`. The one `deploy` job runs on `ubuntu-latest` in the `github-pages` environment. It grants contents read, Pages write and ID token write.
2. `actions/checkout@v6` and `actions/setup-node@v6` use Node 24 and npm caching. GitHub runs `npm ci`, `npm test` and `npm run build`.
3. `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4` and `actions/deploy-pages@v4` configure, upload `./dist` and publish it. Source and drafts are not intended as the Pages root. Do not commit build output or switch Pages to raw branch HTML.
4. Confirm the intended SHA in [Actions](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io/actions/workflows/deploy.yml), then open the public site in a fresh context. Check the actual JS bundle, Comic switch, one video, a project return and the [PDF](https://saadgamedesigner.github.io/assets/Resume/Saad_Ahmed_Game_Designer.pdf). A green build alone does not confirm publication.

**Release incident.** For `499f532`, the latest attempt of [run 7](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io/actions/runs/51446096840) passed all 27 tests, built and uploaded the site, then failed at `deploy-pages`. Its log reports two artifacts named `github-pages`. A fresh manual dispatch on the same commit, [run 8](https://github.com/SaadGameDesigner/SaadGameDesigner.github.io/actions/runs/51446900652), found one artifact and succeeded. Both job logs were checked during this handover. The precise cause of the original upload visibility problem is unconfirmed. The public site was not fetched again during this review.

**Troubleshooting a future authorized release.** Open the failed job and identify the first failed step. Resolve install, test, asset-case or build errors before considering Pages issues. For a missing or duplicate artifact after successful upload, check the run’s artifacts and verify that `main` still points to the intended commit. Prefer **Actions → Deploy portfolio to GitHub Pages → Run workflow → main** for a fresh run. A fresh dispatch publishes the then-current branch head. If the branch changed, stop and verify the intended version. Check Pages source is GitHub Actions if configuration fails. Never request a personal token in chat. GitHub Desktop is the owner’s usual client.

**Rollback only with approval.** Identify the failing published commit and last known good version. Protect uncommitted work, review intervening changes and confirm whether the intended rollback is an entire release or a narrow fix. For one ordinary non-merge bad commit, use GitHub Desktop’s **Revert changes in commit** or `git revert <bad-commit-sha>` on a clean, current branch. This creates a new inverse commit. Resolve conflicts deliberately, run the tests and preview and inspect the diff. Publish through the normal approved process and verify the new release. Avoid hard resets and force pushes. Reverting `499f532` in full would remove the 3D release.

## 13. Asset management

Start with [assets/README.md](assets/README.md) and [incoming instructions](assets/incoming/README.txt). Their general workflow still applies. The older note about animated homepage doodles in `index.html` is historical. Use the live entry map above.

| Family | Managed files and conventions |
| --- | --- |
| [Screenshots](assets/screenshots/) | Live sets are listed in [section 8](#8-individual-game-projects). Keep meaningful lowercase hyphenated stems and correct dimensions. Source PNGs and old concept art can be present without appearing in the build. |
| [Videos](assets/videos/) | Use a case-sensitive matching MP4/WebP pair. The data stores the path relative to `assets/` without an extension. No video transcode or poster generation happens during Vite build. |
| [Archive](assets/archive/) and [previews](assets/previews/) | Six archive WebPs, plus 128 px thumbnails in previews. `previewPath()` drops the directory and extension, so stems must be unique across families. The active TV and modal use the full image. The test suite still requires the 128 px files. |
| [Profile](assets/profile/) | `Profile_Pic.jpeg` is the source. `saad-400.webp` and `saad-800.webp` are model textures. `badge()` draws into a portrait card region. Inspect face cropping on both skins and update both `about.webp` fallbacks independently. |
| [Studio](assets/studio/) | `classic/` and `comic/` contain pre-rendered model views named in [section 4](#4-website-architecture). They are separate assets. The ordinary refresh script does not recreate them. The live models are built procedurally. No external GLB scene is required. |
| Marks and interaction art | `assets/icons/mark.svg`, `assets/studio/arachnid.svg`, `skyline.svg`, `comic-pad.svg`, `web-corner.svg` and `web-drape.svg`. Two cursor directories, `assets/cursors/` and `assets/studio/cursors/`. [Doodles](assets/doodles/) contains bolt, check, cross, gear, ghost, heart, loop, pad, plus, stars and sword SVGs. Some icons and the rider are drawn inline or in code. |
| Fonts and PDF | Local Fontsource packages supply fonts through imports and file URLs. The sole PDF is `assets/Resume/Saad_Ahmed_Game_Designer.pdf`. Vite explicitly emits it. Confirm case on Linux. |

**Media metadata inspected directly.** The three active MP4 files contain AVC markers and have `moov` before `mdat`. The recorded times below come from file headers. All linked cue times fit within the corresponding durations. This checks timing bounds only.

| Video stem | Frame | Duration | File size |
| --- | --- | --- | --- |
| `lucky-number` | 1280×720 | 15.837 s | 2,351,483 bytes |
| `find-the-difference` | 504×896 | 40.167 s | 3,391,373 bytes |
| `life-skills-adventure` | 1280×720 | 262.500 s | 18,546,618 bytes |

**Image pipeline.** `src/previews.js` uses `[originalWidth, originalHeight, ...previewWidths]`. Lucky select and town menu use 256/640/960. Lucky gameplay uses 640, warning 720/1280. Difference menu, living room and the video poster use 96/208/320. Town grocery and bus use 640/960. The Three image cache selects 208/320 for filenames containing `difference` and 640/960 for other project covers, with the smaller choice at ≤620 px or Data Saver. Portraits follow the 400/800 pair. Its choices are distinct from responsive DOM `srcset`.

**Optional regeneration after an approved asset change.** [refresh-previews.mjs](scripts/refresh-previews.mjs) requires FFmpeg with libwebp on PATH or the optional `FFMPEG_PATH` executable setting. From the project root, `node scripts/refresh-previews.mjs` writes files. It uses overwrite mode and Lanczos scaling, quality 74 for widths ≤128 and 84 otherwise. It first re-extracts the two town stills from the configured cues, then rebuilds all listed variants, archive thumbnails and both portrait sizes. Back up originals before using it. It does not update footage, posters, PDF or studio fallbacks. Check the entire resulting diff.

**Public exposure boundary.** The media glob includes matching files in reviewed folders even if no project selects them. Existing exclusions cover the two retained source PNGs, concept art, `SaveLuckNumber_Clip` and `puzzle` pairs and named raw material. A Git-tracked file can be visible on GitHub even if Pages excludes it. Use `assets/incoming/` for ordinary drafts and keep confidential material outside the project entirely.

## 14. Current project status

This table describes the source snapshot. COMPLETED means implemented, not certified on every browser. IN PROGRESS records the handover transfer. PLANNED indicates a proposal, not an assigned engineering task.

| Area | Status | Evidence or boundary |
| --- | --- | --- |
| Live 3D release | COMPLETED | Committed and previously published. Run 8 succeeded. |
| Classic and Comic, navigation and persistence | COMPLETED | Shared three-page switch, pre-paint restore, two-way swing, Escape and cross-tab sync. |
| Models, rotation and handheld game | COMPLETED | Shared endless balloon flight in two themes, with a canvas fallback. Verify publication separately. |
| Selected work and archives | COMPLETED | Three cases, real local recordings, chapter and moment links, six list rows and TV previews. |
| About, experience, education and contact | COMPLETED | Portrait pass, three ticket panels, confetti, mail, copy and profiles. |
| Web résumé and PDF | COMPLETED | Four reading sections, three cartridges, four draggable doodles, diamond progress and download. |
| Comic enhancements | COMPLETED | Model webs, tether, case charms, styled résumé, swing and Spider-Sense waves. |
| Media optimization and tests | COMPLETED | Small WebPs, URL-based loading, 32 local tests and an optional browser script. See testing limits below. |
| Continuity transfer | IN PROGRESS | The guide is local. The owner’s next account or workspace and its copy of the file have not been confirmed. |
| Game design experiments | PLANNED | Proposals in the three studies. No observed outcomes or implementation promised. |
| Pages artifact handling | KNOWN ISSUE | Missing or duplicate artifact on some runs, most recent release recovered via a fresh dispatch. |
| Content alignment and fixed layouts | KNOWN ISSUE | Multiple independent copies of facts and hardcoded cartridge and ticket counts. |
| Current remote state and universal compatibility | UNVERIFIED | A fresh remote HEAD check, device lab, assistive technology review and performance benchmark were outside this documentation pass. |

## 15. Known bugs and limitations

### Confirmed from code or release evidence

- **Count and order coupling.** `library()` uses `(i-selected+3)%3`, three positions and three colors per mode. A fourth project would share a position and lack its intended color. The tickets also have three indexed poses, icons and hints. The homepage reads every `main section`. These are maintenance constraints, not evidence of a fault at today’s counts.
- **Parallel copies.** The homepage, case data, résumé HTML and PDF are maintained independently. Employer specificity, project counts, Lucky implementation credit and technical values differ in detail. Keep the exact wording until confirmed. The town alias is accepted for case URLs but not as an alternate `selected` lookup on home.
- **Publishing reliability.** One job builds, uploads and deploys together. Same-run retries can upload another identically named artifact. The release was published successfully without a permanent workflow change.
- **Incomplete automation.** The browser suite is neither a package script nor a CI step. Tests can check signatures and markup without proving a moving frame looks right. The archive’s 128 px thumbnails are generated and tested even though the current TV path uses originals.
- **Motion and accessibility.** Only some Comic entrances check reduced-motion preferences. Confetti, the wipe and continuous object motion have no global reduced-motion switch. There are no separate caption track elements in the current video players. Automated keyboard checks do not establish a full accessibility audit. JavaScript is needed for interactive content and generated cases.
- **Two generations of files.** Old UI code remains tracked. Shared base CSS still includes old selectors. The assets README and historical sketches alone can lead an editor to the wrong file. The direct Bricolage dependency was not found in the active graph. No cleanup is authorized by this guide.

### Risks to test, not reproduced failures

- **Responsive and interaction.** Header crowding, rapidly scrolling between slots, landscape boundaries, avatar cropping, long project labels, keyboard reachability and motion over text need rechecking when content changes. Some feature thresholds are in both CSS and JS. Rendering on real devices was not retested for this document.
- **Performance.** A visible 3D canvas animates continuously. Warmed mode sets and decoded image promises can retain memory. The town clip is the largest active video. Avoid eagerly starting clips, decoding unnecessary full-size images or introducing another continuous render loop.
- **Browsers.** Test native dialog, inert, storage permissions, CSS `:has()`, viewport units, Web Animations, pointer capture, video seeking and WebGL context loss. The startup fallback does not establish seamless recovery from every mid-session GPU failure. Restricted storage can prevent persistence. View-timeline enhancements are optional.
- **Editorial and distribution.** Verify gameplay claims against matching source, builds or owner evidence before tightening numbers. Confirm permission and attribution for third-party, fan-themed and AI-assisted materials before reusing them elsewhere. No comprehensive rights review or user-study dataset is present.
- **Unfinished scope.** Historical requests for a homepage typewriter, throwing the homepage doodles, grayscale hover, separate pause controls or a click-to-open letter do not describe the current homepage. Some existed in the earlier site. Do not revive them automatically.

## 16. Future development roadmap

Priorities below are recommendations for sequencing, not commitments. The most recent owner request is continuity documentation. No new feature was approved in that request.

| Priority | Owner direction or existing proposal | Engineering recommendation |
| --- | --- | --- |
| High | Keep this exact project usable across accounts. Protect the current visual identity, real content and working public site. | Transfer this file with the source, verify a clean setup in the new workspace and compare the branch to GitHub before editing. Clarify conflicting professional facts before the next résumé release. |
| Medium | Keep mobile smooth and images and previews quick. Provide a straightforward way to add future footage. | Benchmark both themes on a real lower-powered phone. Check accessibility with keyboard and screen reader. Consider captions. If deployment failures recur, propose separate build and deploy jobs so a retry can reuse one upload. |
| Low | Continue to showcase game design and level design through actual examples. Keep archives list-only. | When adding work, review the three-feature constraint, duplicated copy, fallback image production and hardcoded browser tests. Review old code and README accuracy only as a separately approved cleanup. |
| Optional | Dark mode was a discussion only. Lucky matching damage, rescue onboarding, clue diagnosis and the town hint comparison are game design proposals. | Offer a separate preview for major experiments. Consider a shared source for repeated résumé facts or a more reproducible browser test setup only if the benefit warrants the change. |

## 17. How to make future updates

Use these recipes only for a requested change. Start with `git status -sb`. Check the affected route and both modes before and after the edit. Use [section 10](#10-local-development-setup) for testing and [section 12](#12-deployment-and-live-website) for release recovery.

### A. Update an existing featured project

1. Locate its slug in `src/content.js`. Preserve `slug`, current links and any `previousSlug` unless a migration is explicitly requested. Use `brief` for home, `focus` for role and `summary` for the case hook. Despite its name, `role` also carries opening design prose.
2. Update `kind`, `context`, `challenge`, `scenario`, `steps`, `decisionTitle`, `decision`, `nextTitle` and `next` as appropriate. Keep `steps` as non-empty pairs of heading and explanation. Check the matching `rescue`, `puzzle` or `town` object and any optional `action` or `note`.
3. Keep `moment` numeric and `clip` descriptive. Use two `scale` labels and labeled positive counts in `sequence` for the current non-chapter cases, or time-ordered `chapters` and matching `missions` for town. Review alt text and screenshot evidence.
4. Review the matching `resume.html` entry and independent PDF with Saad. Update any baked model fallback views whose visible text or image changed. Check the case, return link, next project, both video paths and print layout.

### B. Add a game or create a new case study

1. Decide with Saad whether the game belongs in Archives or Selected work. For an archive, follow recipe C. To keep exactly three featured positions, agree which entry moves and how its public URL should be preserved. Simply removing a record breaks its route.
2. For a fourth featured project, first plan the extra position. In `src/studio/models.js` update `library()`, palette count, depth, overlap, rotations and selection arithmetic. Check cartridge webs in `src/studio/model-webs.js`, the Work inset in `sense.js`, controls and dots in `studio.js`, and add the correct zero-based `workN.webp` for each theme. Test all visible sides on narrow screens.
3. Add a unique lowercase hyphenated slug and title to `projects`. Follow recipe A for mandatory copy. Include `image`, `alt`, a real `video` stem, poster, `moment` and `clip`. Supply `detailAlt` for a `detailImage`. A portrait case needs two `sideImages`, `portrait: true` and suitable labels. The current templates and tests expect video for each featured game. A still-only case needs an expressly designed and tested alternative. Do not label a still as gameplay playback.
4. Use the existing `project.html?project=<slug>` pattern. No new HTML entry is required. Standard rendering handles steps and progression. For a distinct layout, add an opt-in object, consume it in `src/project.js` and scope styles in `src/project.css`. Avoid casually copying a special object since it rearranges the shared DOM. If a new Comic charm is desired, update the class guard in `src/project.js` and the `pins` mapping in `src/studio/project-web.js`.
5. Add the matching `data-project` block **and** its direct case link in `resume.html`. Test next-project wrap and the selected return. Review `test/portfolio.test.js` and the hardcoded routes, pin names and order in `scripts/check-portfolio.cjs`. Follow recipe D for media. No automatic backfill creates the extra images or résumé entry.

### C. Add or revise an archive entry

1. Add an approved screenshot in `assets/archive/`. In `src/content.js` follow the existing fields `name`, `kind`, `image`, `alt`, `brief`, `description` and `skills`, with `platform` if applicable. Treat the name as plain trusted content. Keep names unique.
2. Add or regenerate the 128 px preview. Prepare matching TV fallbacks under each `assets/studio/` theme. Index zero has no suffix, so the seventh item would use `archives6.webp`. Re-index all affected views if reordering.
3. Check the list, mouse hover, tab focus, arrow cycling, both TV dials, dialog, keyboard close and static path. Archives do not automatically create case pages.

### D. Replace screenshots, gameplay or portrait

1. Stage ordinary drafts in `assets/incoming/`. Review content, permissions and crop. Keep source captures separately. For a same-name replacement keep extension, case and proportions. For a different name, update all references and check the media exclusions.
2. For a screenshot, review `src/previews.js` dimensions and sizes, alt text, subject cropping, 3D labels and both fallback views. Check CSS annotations against actual positions. A changed thumbnail alone does not update the large image.
3. For video, use an optimized H.264 MP4 with fast start and a matching WebP poster. Update the extensionless stem and every player start, cue, caption and chapter affected. Verify each seek against playback. Refresh town stills if their timing changes.
4. For a portrait, update `assets/profile/Profile_Pic.jpeg`, the 400/800 variants, the pass crop in `models.js` if needed, and both fallback portraits. Keep the shared reverse design.
5. Run the optional generator only if needed and authorized. Review its broad overwrite behavior in [section 13](#13-asset-management). Inspect the diff for missing, unexpectedly changed or ignored files. Check both controller and fallback with the production preview.

### E. Update résumé, experience, skills, contact or social links

1. **Résumé.** Edit `resume.html` directly, including the headline, intro, manually written achievements, dates and links. Keep `data-project` exact. Replace the approved PDF separately at the stable case-sensitive path. If renaming, change the HTML href and download attribute, Vite emission, test expectations and browser byte comparison. Check a real download from preview.
2. **Experience and education.** Update `index.html` under `#experience` and `resume.html` separately. Preserve the `.record-top` graphic, title, date structure and tab order. `mountExperience()` parses an education date from the header span and the work date from the first bold line split at the vertical bar. Check the rendered label, panel and paper fallback. Adding a ticket requires coordinated model, layout, count and test changes.
3. **Skills.** Edit the definition list in `resume.html#skills` and relevant archive skill arrays. Tie skills to authentic design decisions. Keep a future test clearly conditional.
4. **Email.** Change both the visible `#mail` value and `mailto` in `index.html`. Update both résumé mail links, any public PDF contact and corresponding content tests. The envelope delegates to `#mail`. Check the copy action without sending an email.
5. **Socials.** Review the homepage `.social` links, résumé address links and PDF. Match the accessible name to the service, preserve external-link safeguards and verify the destination. For a username change, check the Git remote, project URL, visible web address, documentation and Pages configuration separately.

### F. Modify animation or add an interaction

1. Identify the owner in [section 6](#6-animations-and-interactive-systems). Check JS and CSS together. A color-only change may also need a Three material, Canvas drawing and fallback image. Both home and inner pages use `mode.css`.
2. For a new 3D control, define the model hit action, route it through `target()` and `action()`, and expose a keyboard-accessible DOM equivalent. Give the WebGL-free path the same meaningful action. A new section also requires matching navigation, `.slot`, stage mappings and tests.
3. Reuse the render loop or a bounded animation. Avoid allocating geometry or polling layout on every idle frame. Cancel temporary listeners, capture, animations and generated overlays on exit. Preserve Escape, focus restoration, touch scrolling and the playing/modal guards.
4. Check the interaction in both modes while scrolling, after rotation or resize, when skipping a switch, with WebGL disabled and with a keyboard. Extend the most relevant tests and report residual gaps.

### G. Publish an approved update

1. Confirm the intended change and obtain explicit permission to publish. Review `git status -sb`, the diff, assets and test results. Never include unreviewed drafts or personal backups.
2. In GitHub Desktop select the correct repository and branch. Select only intended changes, supply a meaningful summary and commit when authorized. An empty Changes list can mean the commit is already local. Check History and the outgoing commit count before making another.
3. On an approved `main` release, choose **Push origin**. For a feature branch use the agreed review and merge path. The workflow deploys pushes to `main`. Never force-push to solve a mismatch.
4. Watch the workflow to completion. Check the live version against the build, document the released SHA and update this handover after significant milestones.

## 18. Owner preferences and working style

- Preserve the current visual identity unless Saad explicitly asks for a redesign. Keep Classic as the default and Comic opt-in. Preview significant experiments separately and wait for a decision before replacing approved work.
- Lead with game and level design. Use the Unity developer background to explain how Saad prototypes and tunes mechanics. Do not fabricate professional achievements, roles, collaborations, technical measurements or test outcomes.
- Use Saad’s preferred XYZ approach in plain language. State the design accomplishment, show evidence or a concrete player consequence, and explain the decision or method. If no metric exists, use actual scope, a mechanic or a specific capture. Keep recruiter-facing text concise.
- Preserve real footage, approved credits and the unnamed friend in Life Skills. Do not add mock results, speculative visuals, local-only public game links or unapproved claims. Keep the list-only archive and the shared résumé download.
- Maintain smooth interactions, keyboard access, mobile responsiveness and a lightweight first view. Protect the working fallback. Avoid unnecessary dependencies, rewrites, architectural changes and unrelated edits.
- Give clear beginner-friendly steps, explain significant technical tradeoffs and test before reporting completion. Distinguish what was run from what could not be run. Saad values direct feedback, efficient use of time and credits, and concrete previews.
- Never commit, push or deploy on the assumption that a previous publication request is still active. Obtain explicit instructions for those actions. Do not delete ignored or original local files.

## 19. Instructions for future AI agents

1. Read this entire guide before editing. Inspect the actual repository, local instructions if present, current branch, `git status -sb`, recent log, relevant diffs and the user’s latest request. This file is a dated handover, not authorization.
2. Compare HEAD and implementation with the snapshot. Resolve conflicts in favor of current evidence and explicit owner decisions. Make a small map of entry point → data → controller → CSS → assets → tests for the requested feature.
3. Preserve working features and previous design decisions. Continue this project in place. Do not rebuild it from scratch, operate on an ignored prototype or change unrelated files. Protect uncommitted user work.
4. Ask a concise question when important information is genuinely missing, especially conflicting career facts, a new credit, replacement media, scope of a redesign or publication authority. Never infer a measured outcome from a design intention.
5. Respect the scope of each task. For documentation-only requests use read-only validation. For application changes, run the relevant checks, test both modes and a neighboring route and report any environment constraints honestly.
6. After significant milestones update this handover’s date, evidence snapshot, mappings, known issues and continuation point. Identify the source commit separately from any later documentation commit. Leave publishing to explicit instruction.

## 20. Exact continuation point

| Question | Answer at the snapshot |
| --- | --- |
| What changed most recently? | The local balloon game replaces the platformers in both handheld themes. Start with `src/studio/balloon-game.js`, `src/studio/balloon-art.js` and `test/balloon.test.js`. Controls are in `index.html`, `studio.js` and `scene.js`. |
| Which assets changed? | `src/studio/classic-game.js` and `src/studio/comic-game.js` draw the two landscapes. Both `assets/studio/classic/home.webp` and `assets/studio/comic/home.webp` were captured from the new 3D scene. Preserve the existing Spider-Sense and model web effects outside play. |
| What is the last known working state? | The balloon update passed 32 local tests, the production build and the Chrome portfolio suite. Additional checks covered the actual 3D buttons, keyboard, touch emulation, automatic replay, web rescue and WebGL-free play. Physical phone testing is outstanding. The earlier successful Pages run 8 predates this update. |
| What happened between releases? | Saad worked on a promotional CapCut reel and social captions, then requested a continuity guide and this balloon game. The promotional work is separate from the site. |
| Outstanding work | The handover is tracked in the local baseline. The balloon game, updated fallback images, controls, tests and notes are local changes. Check Git before editing. No push or deployment was requested for this game update. |
| Pending decisions | Saad can review flight feel and difficulty before deciding whether to publish. The earlier career wording and credit questions remain open. |
| What was not recovered? | A complete archive of every prior conversation, every pre-Git prototype and design decision, original game code and validation datasets, independent verification of every claim and video frame, or a current audit of remote settings, authentication and real devices. |

**Recommended next step.** Preserve this file outside the expiring conversation. On the next machine or account, open the existing checkout or clone the repository, bring in this document and compare HEAD, branch and status. Confirm that all required assets are present. For an authorized development session, establish a baseline with [section 10](#10-local-development-setup) before changing anything. If the purpose is only onboarding, stop after the read-only checks and ask what Saad wants to work on.

### Ready-to-use first message

> Read PROJECT_HANDOVER.md in full and inspect this portfolio’s current repository, Git status and recent history. Compare them with the documented snapshot. Tell me briefly what is live, what is local and whether anything important has changed. Preserve Classic, Comic, the 3D and fallback paths, real project evidence and my positioning as a Game Designer. Wait for my next task before editing. Do not commit, push or deploy without explicit instruction.
