# Changelog

All notable changes to the EKO design system, newest first. Versions are the git tags (`vX.Y.Z`).


## v0.8.0

React (Next.js) and Tailwind support, requested by the EKO Q frontend team.

### Added
- **npm package** `@eko-instruments/design-system` (`package.json`), for JavaScript apps. It holds the CSS, the
  scripts, the fonts, the icons and the addons, and is installed from the git repository
  (`npm install github:Palundy/EKO-Design-System#semver:^0.8.0`); it is never published to the public npm registry
  (`"private": true`). Entry points: the package root (`main.css`), `tailwind.css`, `react`, `react/eko-data`,
  `react/eko-q`, `react/icf-02`, and `css/*`, `js/*`, `fonts/*`, `icons/*`, `addons/*` for single files.
- **Tailwind v4 theme** (`tailwind.css`): loads the design system into one cascade layer `eko` and maps the semantic
  tokens to `eko-` utilities (`bg-eko-primary`, `text-eko-text-muted`, `p-eko-medium`, `gap-eko-large`,
  `rounded-eko-large`, `text-eko-small`, `font-eko`, `max-eko-tablet:`). They use the CSS variables, so they follow the
  theme. The app declares `@layer theme, base, eko, components, utilities;` before `@import "tailwindcss";`.
- **React components** (`react/`): a React (TypeScript) twin of every PHP component, the addons included, with the
  same arguments as props (`<Button label="Save" style="positive" />`), the same errors and the same HTML. They ship as
  `.tsx` source: Next.js apps add `transpilePackages: ["@eko-instruments/design-system"]`. `value` and `checked` are the
  starting value; with `onChange` a field follows the app's state. Script events are callbacks: `onSort` (EKO Q
  table), `onClose` (EKO Q modal), `onSubmit` and `onUnlocked` (ICF-02 pincode). Components without a script also work
  as Server Components. `npm test` compares every component's HTML with PHP (`tests/react-parity/`).
- **`eko-publish-icons <folder>`** (npm bin): copies the icons into the app's public folder, guarded by the same
  `.eko-design-system` marker as `AssetPublisher`. React components find them at `/eko-design-system/` by default
  (`DesignSystem.setBaseUrl()` to change it).
- **Script modules:** every component script is now a side-effect-free ES module in `js/components/` with
  `enhance<Name>(element)` (returns `update()`, `destroy()` and the component's own methods) and
  `enhance<Name>s(root)`, with TypeScript types: `dropdown`, `datefield`, `docs-nav`, EKO Q `table` and `modal`,
  ICF-02 `pincode`. Apps that render the page themselves can start and stop a script per element. The EKO Q table
  also exports `sortByColumn()` and accepts `{sortRows: false}` for apps that sort their own rows.
- **Showcase:** a React tab next to PHP and Jinja in every code sample.
- **README:** a React (Next.js) quick start. **`agents/eko-design-system.md`:** where app agents find the React
  components, and rules for React and Tailwind.
- **LICENSE:** copyright EKO Instruments Europe B.V., all rights reserved. The Reader fonts fall under EKO's own font
  licence.

### Changed
- **Scripts are ES modules.** `DesignSystem::scripts()` (Python `scripts()`) now prints
  `<script type="module" src="…">`. Apps that write their own script tags for `dropdowns.js`, `datefields.js`,
  `docs-nav.js` or the addon scripts must add `type="module"`, or the scripts stop working. Module scripts run after
  the page has been parsed, so they no longer need to sit at the end of `<body>`.
- **Date field:** picks set the input's value through the native value setter before `input`/`change` are fired, so
  React sees the change. An open picker is only rebuilt when the values it shows changed.
- **CSS imports** in `main.css` and the addons' stylesheets are written as `@import "./…" layer(…)` instead of
  `url()`, so Tailwind can follow them. Browsers load them as before.


## v0.7.0

### Added
- **Progress bar:** the `--progress-min-width` token (default `0px`), the smallest width the bar shrinks to. Set it to
  the bar's width in an auto-sized table column, where the empty track otherwise shrinks to nothing (e.g. both 80px).
  Requested in a comment on Design System #2 ("New component: Progress bar").
- **ArticleCard:** `link: "card"` (Python `link = "card"`, default `"title"`) makes the whole card a tap target, e.g.
  for a touchscreen. The title's link is stretched over the card, so it stays the only link and keeps the title as its
  name; share buttons stay clickable on their own, and focus outlines the whole card. Needs `url`.
  New tokens `--article-card-border-width`, `--article-card-border-color` (default `transparent`, so the card looks
  as before) and `--article-card-hover-border-color`. Requested in Design System #7 ("ArticleCard: the whole card as
  a link"); the proposed `action` line ("Read →") was not added, because it doesn't follow the brand guidelines.

### Fixed
- **ICF-02 addon: Status badge:** the label can no longer be selected (`user-select: none`).
  Requested in a comment on Design System #1 ("New component: Status badge").


## v0.6.0

### Added
- **Progress bar** (core, `ProgressBar`, `.progress`): a small bar with the brand gradient that shows how much of a
  known total is done, followed by the count ("3 / 5"). `value`, `max`, `label`, `showCount` (Python `show_count`),
  `status: "error"` and `attributes`; `max: 0` gives an empty bar. Tokens: `--progress-width`, `-height`, `-radius`,
  `-track-color`, `-fill`, `-error-fill`, `-gap`, `-count-color`, `-transition-duration`.
  Requested in Design System #2 ("New component: Progress bar").
- **ICF-02 addon: Status badge** (`StatusBadge`, `.icf02-status-badge`): a short status label with a dot on a tint of
  its colour, in the statuses neutral, info, success, warning and error, with `active: true` for a running process
  (a rotating gradient border, same size) and an optional `prefix` for screen readers. Square 4px corners.
  Requested in Design System #1 ("New component: Status badge"), including the active state from its first comment.
- **EKO Q Table:** `emptyHtml` (Python `empty_html`), trusted markup for the empty row, used instead of `emptyText`,
  so the empty state can link to the action that fills the table. The header row and frame stay.
  Requested in Design System #3 ("Table: empty state with a link").
- **DocsNav:** the `--docs-nav-top` token (default `0px`) for an app's own sticky header. The column sticks below it,
  is that much shorter, and the panel below 900px opens below it too.
  Requested in Design System #4 ("DocsNav: a top offset for a sticky header").
- **Image cards:** `image: false` (Python `image = False`) leaves the image area out, for a text-only card such as a
  documentation topic. `image: null` still shows the grey placeholder. Works on `ArticleCard`, `ApplicationCard` and
  `IndustryCard`. Requested in Design System #5 ("ArticleCard: a card without an image").

### Changed
- **DocsNav:** the scroll spy keeps running when a link has `aria-current="page"`. That link keeps its mark, and the
  `#` links are still marked while their section is read. When the current page is a group with a section in view, the
  section is filled and the group's heading keeps only its bar. Turn the scroll spy off with `scrollSpy: false`.
  Requested in Design System #6 ("DocsNav: current page together with the scroll spy").
