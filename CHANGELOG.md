# Changelog

All notable changes to the EKO design system, newest first. Versions are the git tags (`vX.Y.Z`).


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
