# Changelog

All notable changes to the EKO design system, newest first. Versions are the git tags (`vX.Y.Z`).


## Unreleased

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
