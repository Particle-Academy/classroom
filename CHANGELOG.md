# Changelog

Notable changes to `@particle-academy/classroom`.

**BREAKING** marks anything that can stop working on upgrade. This package is
pre-1.0, so breaking changes land in MINOR releases — read those entries before
upgrading.

---

## [Unreleased]

## 0.12.1 — 2027-01-01

### Security

- Refused lesson videos and certificate downloads no longer offer links for
  non-HTTP addresses. Ordinary HTTP(S) and relative HTTP download paths stay
  linked. **Consumer action:** none; replace any non-HTTP PDF URL with a
  server-hosted HTTP(S) URL.

## [0.12.0] - 2026-12-26

### Changed

- **BREAKING: requires react-fancy 6.34.0 or newer.** Upgrade the host's peer
  to use its shared theme-aware neutral Badge styles.

### Removed

- Redundant local neutral badge color overrides. The shared Badge renders the
  same colors in light and dark, including custom theme tokens.

## [0.11.0] - 2026-12-26

### Changed

- **The grey badges and the certificate's ink and frame read the kit's `--fancy-*` tokens.** The badges (course count, duration, points, Draft) read `--fancy-surface-muted` and `--fancy-text-soft` (dark: `--fancy-p-neutral-900` and `--fancy-text-soft-dark`). The certificate's sheet and headings already followed a theme but its body text, eyebrow and frame were fixed browns, so a dark theme left brown text on a dark sheet; they now read `--fancy-text-soft`, `--fancy-text-muted` and `--fancy-border`, with the same browns as the fallbacks. **What to do:** normally nothing. With no token set every colour is the same, in light and dark. If your app already sets these tokens, look at a certificate once after upgrading.

## [0.10.0] - 2026-12-23

### Added

- `CertificateView` takes `locale` (default `en`) and `timeZone` (default `UTC`)
  for the issue date.

### Fixed

- **A certificate shows the same issue date to everyone.** `CertificateView` used
  the reader's own time zone, so a certificate issued on August 1 (midnight UTC)
  read July 31 in the Americas, and a server-rendered page logged a hydration
  error. **What looks different:** the date now reads `Aug 1, 2026` instead of the
  browser's short form. Pass `locale` or `timeZone` if your certificates are issued
  in another language or zone; otherwise do nothing.

## [0.9.0] - 2026-12-22

### Security

- **BREAKING: axios 1.21.0 or later is required** (it was any 1.x). Older versions
  can crash while cleaning up a cancelled request (GHSA-6746-99mh-37fc), though only
  in a page that another flaw has already tampered with. **What to do:** run
  `npm install axios@latest`. Nothing in this package's API changed.

## [0.8.0] - 2026-12-21

### Changed

- **BREAKING: needs `@particle-academy/react-fancy` 6.33.0 or newer** (peer range `>=6.33.0 <7.0.0`, was `>=5.19`), the release that added the intent colours used below. **To do:** `npm install @particle-academy/react-fancy@^6.33.0` before or with this upgrade. No prop was removed or narrowed.
- **Every colour follows the theme.** The components passed fixed hues to react-fancy, which a theme cannot restyle. They now pass intents: done, complete and published are `success`; final exams and a blocked video are `warning`; a failed submission is `danger`; progress and "Mark complete" are `accent`. `CurriculumOverview`'s `accent` prop defaults to `accent` instead of `violet`, the same colour by default; it still takes any react-fancy `Color`.

  **What looks different by default:**
  - The progress bars in `CoursePlayer` and `TestRunner` move from **red to violet**. Red reads as an error and course progress is not one. To keep them red, or paint them in your brand, set `--fancy-p-accent-500` (and `--fancy-p-accent-400` for dark mode); this recolours everything that uses `accent`.
  - The border of "Mark complete" in `LessonView` moves from red to violet. Its fill is still your `brand` colour.
  - The "done" and "Completed" badges and the "Lesson complete" callout move from green to emerald.
- **Chrome colours read the kit-wide `--fancy-*` tokens.** Hex colours in this package's own chrome (panels, borders, text, focus and selection) now resolve through react-fancy's semantic roles (`--fancy-surface`, `--fancy-text-muted`, `--fancy-border-dark`, ...) or a `--fancy-p-*` primitive, with the same hex as the fallback. Package-local variables keep working and still win when set. **Nothing to do:** with no token set, every colour is unchanged. Document content, data colours and colours handed to a canvas or editor engine stay literal.
- **Palette colour classes read `--fancy-*` tokens.** Each class became the react-fancy semantic role whose default it already was (`--fancy-text-muted`, `--fancy-surface-dark`, ...) or the tier-1 primitive for its step (`--fancy-p-neutral-200`, added in react-fancy). The fallback is the exact colour the class painted. **Nothing to do:** with no token set, nothing changes. Set the tokens to retheme this package along with the rest of the kit.
- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.
- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` is now the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. The contributor notes it held moved to `CONTRIBUTING.md`, and `CLAUDE.md` is now a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

### Fixed

- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.

### Security

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.

## [0.7.0] - 2026-08-11

### Fixed

- **The lesson sidebar was sliced by a stray vertical line.** `Sidebar` is an
  app-shell rail: it hardcodes a right border and a fixed `w-60`. Inside the
  player's 300px card that put the border 240px in — mid-panel, reading as a
  line cutting the card rather than an edge — with its opaque background sitting
  over the card's own surface. It now renders with react-fancy's `embedded`.

- **The two panels started at different heights.** The breadcrumb was the right
  column's first child, so that column's card began one breadcrumb-row below the
  sidebar's. It is hoisted above the grid, where it spans both columns and the
  cards align.

### Changed

- **BREAKING: `@particle-academy/react-fancy` peer floor is now `>=5.19`**
  (was `>=4`), because `embedded` landed in 5.19.0.

  **What to do:** upgrade react-fancy to 5.19 or later. If you are on react-fancy
  4, stay on classroom 0.6 — nothing else in this release needs the newer
  version. There is no API change on this package's own surface.

## 0.6.0 — 2026-08-07

### Security

- **A lesson video was framed from any URL an admin typed, unsandboxed.**
  `LessonView` rendered `<iframe src={lesson.video_url}>` directly. The server
  validates that column as nothing more than `nullable|url|max:2048`, so the
  component would frame whatever was in it — running a third party's code in the
  learner's browser inside your page, with no restrictions and no allowlist.

  Now: the URL must be **https** and its host must be on an allowlist, the frame
  carries a `sandbox` attribute, and `referrerPolicy` is
  `strict-origin-when-cross-origin`.

  **What you must do:** if your videos come from YouTube, Vimeo, Wistia, Bunny
  or Cloudinary, nothing — those are the defaults. If you self-host or use
  another provider, pass its host:

  ```tsx
  <LessonView lesson={lesson} allowedVideoHosts={['video.example.com']} />
  ```

  A URL that is not allowed renders a visible notice with a plain link out,
  rather than an empty space — a silently blocked embed looks like a lesson with
  no video, and nobody would know to fix it.

  Host matching is exact or on a dot boundary, never `endsWith` on the bare
  name: `evil-youtube.com` ends with `youtube.com`, and that is the usual way an
  allowlist turns out not to be one.

### Added

- `isEmbeddableVideo(url, allowedHosts)` is exported, so a host can apply the
  same check to its own admin form and reject a bad URL at entry rather than at
  render.

## 0.5.0 — 2026-08-07

### Changed

- **BREAKING — Node 22 is no longer supported.** `engines.node` moves from `>=22` to `>=22`.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.0.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## 0.4.2 — 2026-08-02

### Fixed

- **The test result banner was unreadable on a dark host.** `TestResult` drew
  its pass/fail/pending tint with literal light values (`bg-red-50`,
  `bg-emerald-50`, `bg-blue-50`) and put a theme-aware heading on top, so on a
  dark theme the text went light and vanished into the pale background — a
  learner saw an icon and a subtitle where the verdict should be. The same
  literal-background-plus-semantic-foreground collision as 0.3.0, in a spot with
  no `!` to grep for; found by actually sitting a test in a browser. All three
  tints and their icon chips now carry dark variants.

## 0.4.1 — 2026-08-02

### Fixed

- The per-card action used a zinc ghost until a course was started, which made
  the primary action on every card read as disabled — an unstarted course is the
  one thing you most want clicked. It now carries the `accent` in both states,
  ghost before you start and solid once you have.

## 0.4.0 — 2026-08-02

### Fixed

- **Buttons rendered as bare grey slabs.** They forced
  `!bg-brand hover:!bg-primary-600 !text-white` — tokens that, until
  react-fancy 4.19.0, **nothing defined.** Tailwind generated no such utility,
  the class resolved to nothing, and every call to action came out unstyled.
  Colour now comes from react-fancy's *props* (`<Button color>`,
  `<Badge color>`, `<Progress color>`), which is what they are for.

### Added

- **The components are restylable, three ways.** A library that hardcodes its
  look is a library you fight:
  - **`accent`** — any react-fancy `Color`, driving buttons, progress and
    highlights. Defaults to `violet`.
  - **`classNames`** — per-slot class overrides (`root`, `hero`, `card`,
    `cardTitle`, `cardAction`, …), plus `className` on the root.
  - **`data-classroom-*` attributes** on every slot, so a host can style from
    its own stylesheet without touching props.
- `startLabel`, for hosts that do not say "Start".

### Changed

- **No cosmetic `!important` anywhere.** Radius, shadow and spacing are left to
  react-fancy's defaults or to `classNames`. An `!important` inside a library is
  a decision taken away from the person consuming it — and the reason the
  previous version could not be corrected from outside.
- **A 0%-wide progress bar no longer renders under every card.** It said nothing
  the "Start" button did not, and made an untouched curriculum look broken.
  The bar appears once there is progress.
- Course cards gained a hierarchy: an index, a duration badge, three-line
  description clamping instead of two, a hover lift, and Continue / Review /
  Start depending on state.
- `peerDependencies` on react-fancy bounded to `>=4 <5`. It was `>=4`, with no
  upper bound at all, which silently accepts a future major that breaks it.

## 0.3.0 — 2026-08-02

### Fixed

- **BREAKING (visual) — the components no longer force light-theme colours, so
  they are usable on a dark host.** Every card carried `!bg-white` and every
  heading `!text-secondary-900`, both with Tailwind's important modifier.
  That mixed a **literal** background with a **semantic** foreground: on a host
  whose `secondary-900` is a light token — i.e. any dark theme — the result was
  **white text on a white card**, invisible, and un-overridable because of the
  `!`.

  Found by dogfooding: the Fancy UI showcase mounted `CurriculumOverview` and
  every heading disappeared. It had gone unnoticed because the only other
  consumer runs a light theme, where the forced colours happened to match.

  35 colour overrides removed across `CurriculumOverview`, `CoursePlayer`,
  `LessonView`, `QuestionRenderer` and `TestRunner`. They now inherit
  react-fancy's `Card` / `Heading` / `Text` defaults, which already carry
  `dark:` variants. Structural overrides (`!rounded-xl`, `!shadow-sm`,
  spacing) and brand buttons (`!bg-brand` + `!text-white`, legible either way)
  are untouched.

  **What you must DO: probably nothing.** On a light theme the rendered colours
  are the same — react-fancy's defaults are what the forced values were
  imitating. On a dark theme the components now work, where before they were
  unreadable. If you were deliberately relying on a white card inside a dark
  host, set it yourself on the wrapper.

- **`CertificateView` is now literal throughout.** It already drew cream stock
  (`bg-[#fdfaf3]`) and a gold rule with fixed values, then used semantic
  `secondary-900/700` for the text — so on a dark host the ink turned light and
  vanished against its own paper. A certificate is a paper artifact and should
  look identical on every theme; its colours are now all literal.

### Added

- `AGENTS.md`, and a note that Tailwind v4 consumers must `@source` the
  installed **dist** — these packages ship compiled, so scanning `src` (or
  nothing) yields correct markup with none of its classes generated, and no
  error anywhere.

### Fixed

- **The publish workflow could not publish.** It ran
  `npx -y npm@latest publish --provenance`, and `npm@latest` now resolves to
  12.0.2 — npm 12 broke the `--provenance`/sigstore path, which is why the rest
  of the kit pins `11.18.0`. Latent rather than visible, because a publish
  workflow only runs on a tag: it would have surfaced as a failed release.

### Added

- This changelog. Entries start here rather than being reconstructed for
  0.1.0 → 0.2.0 after the fact.

---

## 0.2.0 and earlier

Published to npm before this changelog existed. See the git history.
