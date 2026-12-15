---
paths:
  - "**/*.php"
  - "**/*.py"
  - "**/*.html"
  - "**/*.jinja"
  - "**/*.jinja2"
  - "**/*.j2"
  - "**/*.css"
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.ts"
---

# EKO Design System

This project uses the EKO Instruments design system for all of its UI: the EKO components, colours, fonts and icons.

**The installed package is the reference.** The installed version is in:
- PHP: the `eko-instruments/design-system` entry in `composer.lock`.
- Python: `pip show eko-design-system`, or the `@vX.Y.Z` tag in `requirements.txt`.
- React/npm: `version` in `node_modules/@eko-instruments/design-system/package.json`.

Where this file and the installed package disagree (a component, argument or token described here that doesn't exist,
or works differently), trust the package. Tell the user that this file may be out of date and that they can copy the
latest version from `agents/eko-design-system.md` in https://github.com/Palundy/EKO-Design-System.


## Where to find things

The package is installed locally. Read it there; don't guess component arguments.

| What | PHP (Composer) | Python (pip) | React (npm) |
|---|---|---|---|
| Package root (`<root>` below) | `vendor/eko-instruments/design-system/` | the folder printed by `python -c "import eko_design_system, os; print(os.path.dirname(eko_design_system.__file__))"` | `node_modules/@eko-instruments/design-system/` |
| Components and their arguments | `<root>/php/`, in each class's docblock | `<root>/`, in each class's docstring | `<root>/react/`, in each component's `<Name>Props` type and comment |
| Assets (CSS, JS, fonts, icons) | `<root>/assets/` | `<root>/static/assets/` | `<root>/assets/` |
| Semantic tokens (the ones to use) | `assets/css/tokens/semantic.css` | same, under the assets folder | same; with Tailwind also `<root>/tailwind.css` |
| A component's own tokens | the top of `assets/css/components/<name>.css` | same | same |
| Icons | `assets/icons/*.svg` | same | same |
| Showcase (every component in every state, with code) | `/design-system/showcase/` on the app's own site, or `<root>/showcase.php` | not served; read the PHP showcase in the repository | not shipped; read the PHP showcase in the repository |

Each component's docblock, docstring or props type lists every argument and every accepted value (the `VALID_*`
constants). PHP, Python and React have the same components and arguments and produce the same HTML. PHP and React use
camelCase (`imageAlt:`, `imageAlt=`), Python uses snake_case (`image_alt =`).


## Components

Use a component whenever one fits. Write your own HTML only for what the design system doesn't cover.

| Component | PHP class (`EKO\DesignSystem\...`) | Python import |
|---|---|---|
| Button | `Button` | `from eko_design_system import Button` |
| Section heading | `SectionHeading` | `from eko_design_system import SectionHeading` |
| Spec table | `SpecTable` | `from eko_design_system import SpecTable` |
| Accordion (collapsible list, e.g. FAQ) | `Accordion` | `from eko_design_system import Accordion` |
| Progress bar (how much of a total is done, e.g. 3 / 5) | `ProgressBar` | `from eko_design_system import ProgressBar` |
| Input, Textarea, Dropdown, Search | `Fields\Input`, `Fields\Textarea`, `Fields\Dropdown`, `Fields\Search` | `from eko_design_system.fields import ...` |
| Date field, date range | `Fields\DateField`, `Fields\DateRange` | `from eko_design_system.fields import ...` |
| Product, contact, application, industry, article card | `Cards\ProductCard`, `Cards\ContactCard`, ... | `from eko_design_system.cards import ...` |
| Toggle (joined options, one selected), checkbox | `Toggles\Toggle`, `Toggles\Checkbox` | `from eko_design_system.toggles import ...` |
| Breadcrumb, navigation item, docs navigation | `Navigation\Breadcrumb`, `Navigation\NavItem`, `Navigation\DocsNav` | `from eko_design_system.navigation import ...` |

In Jinja templates under Flask, every component is also available as `eko.<Name>`, such as `{{ eko.Button("Save") }}`.
In React, every component has the same name and is imported from `@eko-instruments/design-system/react`, such as
`import { Button } from "@eko-instruments/design-system/react";` and `<Button label="Save" />`.

**Addons** hold components that only one application uses. Enable only the addon of the application you work on,
once, before the page head is printed:

| Addon | Components | Enable (PHP) | Enable (Flask) | React import |
|---|---|---|---|---|
| EKO Data | StatusTracker | `DesignSystem::enableAddon(Addons\EkoData\EkoData::class)` | `EkoDesignSystem(app, addons = [EkoData])` | `…/react/eko-data` |
| ICF-02 | Sidebar, Pincode, StatusBadge | `DesignSystem::enableAddon(Addons\Icf02\Icf02::class)` | `EkoDesignSystem(app, addons = [Icf02])` | `…/react/icf-02` |
| EKO Q | Table, LocationCard, Modal | `DesignSystem::enableAddon(Addons\EkoQ\EkoQ::class)` | `EkoDesignSystem(app, addons = [EkoQ])` | `…/react/eko-q` |

In Jinja, addon components sit under the addon's name, for example `{{ eko.eko_data.StatusTracker(...) }}`.
In React there is nothing to enable: import the addon's CSS once in the app's main stylesheet
(`@import "@eko-instruments/design-system/addons/<addon>/css/<addon>.css" layer(eko);`, without `layer(eko)` when the
app has no Tailwind) and its components from `@eko-instruments/design-system/react/<addon>`.


## Using components

- **A component is its HTML.** Constructing one prints nothing. Print it (`<?= new Button("Save") ?>`,
  `{{ eko.Button("Save") }}`) or cast it to a string.
- **Pass options by name**, and only values the docblock or docstring accepts: `new Button("Delete", style: "destructive")`.
  An invalid value throws an exception; it is not silently ignored.
- **Pass plain text.** Components escape all text, URLs and attributes. Don't escape values yourself (they would show
  as `&amp;`), and don't add `|safe` or `|e` to components in Jinja.
- **Field states** are `state: "error"`, `"success"` or `"disabled"`, with the message in `info:`. Use these for
  validation feedback instead of your own error markup.
- **Headings.** Cards, section headings, spec tables and some addon components take `headingLevel`
  (`heading_level` in Python). Set it to fit the page's heading outline.
- **Page head.** Every page needs `DesignSystem::stylesheet()` and `DesignSystem::scripts()`
  (`{{ eko.stylesheet() }}` and `{{ eko.scripts() }}` in Jinja) in its `<head>`. In PHP, call
  `DesignSystem::setBaseUrl(...)` once before that, with the URL of the published folder (e.g. `/design-system`).

**In React (Next.js)**, the same rules apply, plus:
- **Setup.** `transpilePackages: ["@eko-instruments/design-system"]` in `next.config.ts`; the CSS in the main
  stylesheet (with Tailwind v4: `@layer theme, base, eko, components, utilities;`, `@import "tailwindcss";`,
  `@import "@eko-instruments/design-system/tailwind.css";`; without: `@import "@eko-instruments/design-system";`);
  the icons copied by the `postinstall` script `eko-publish-icons public/eko-design-system`. There is no page head
  to print and no script to load: the components that need a script start it themselves.
- **Props are the PHP argument names**, the first one included: `<Button label="Delete" style="destructive" />`.
  An invalid value throws the same error as in PHP while rendering.
- **`value` and `checked` are the starting value.** Add `onChange` (it receives the new value, not the event) to make
  a field follow your state: `<Dropdown … value={product} onChange={setProduct} />`.
- **Events.** Pass handlers as React props in `attributes` (`attributes={{ onClick: save }}`), never as strings
  (`"onclick": "save()"` doesn't work in React). The scripted components report their events as callbacks: `onSort`
  (Table), `onClose` (Modal), `onSubmit` and `onUnlocked` (Pincode). Don't add your own `addEventListener` for these.
- **Don't rebuild the markup.** Never write a component's HTML by hand in JSX or call its `enhance…()` script
  yourself; use the component. Never change the DOM the scripts built (the dropdown menu, the date picker).
- **Server and client.** Components with a script are client components (`"use client"` inside the package) and can
  be used from any page. A function prop (`onChange`, `onClick`) needs a client component of your own around it.
- **Trusted markup** (`html`, `emptyHtml`) takes JSX or an HTML string. A string is inserted as given, so never put
  user input in it.
- **Tailwind.** Use Tailwind for page layout around the components, with the EKO utilities (`p-eko-medium`,
  `gap-eko-large`, `bg-eko-surface-raised`, `text-eko-text-muted`); never Tailwind's own colours or font sizes
  (`bg-blue-600`, `text-sm`), and never Tailwind classes on a component to change its look (override its tokens instead).


## Writing your own CSS

1. **Use semantic tokens only**: `--color-*`, `--space-*`, `--font-*`, `--line-height-*`, `--radius-*`,
   `--border-width-*`, `--icon-size-*`, `--shadow-*` and `--duration-*`. They are listed in `semantic.css`.
2. **Never use `--brand-*` tokens.** They are raw values for `semantic.css` only. For example, use `--color-primary`
   or `--color-text-brand`, never `--brand-eko-blue`.
3. **No hard-coded colours, font sizes, spacing or radii.** No hex values, `rgb()` or pixel sizes where a token
   exists. Layout values with no token (a column width, a `max-width`) are fine.
4. **If no token fits, ask the user.** Don't invent a new colour or size, and don't pick the nearest hex value.
5. **Pick a token by its role, not its colour.** Use `--color-text-muted` for secondary text, `--color-surface-raised`
   for a panel, `--color-border-focus` for a focus ring, `--color-destructive` for a delete action, and so on.
6. **To adjust a component, override its own tokens** (`--button-*`, `--field-*`, ...; listed at the top of its CSS
   file) on a parent or a class of your own. Don't override its properties or depend on its internal class names.
7. **Write your CSS outside any `@layer`.** The design system puts everything in cascade layers
   (`tokens, base, components, addons, utilities`), so unlayered app CSS always wins. You never need `!important`.
8. **Links.** A bare `<a>` is not styled. Use `<a class="link">`, or `class="link link-action"` for a
   call-to-action link.
9. **Typography.** The font is "reader", already set on `body` with the body size and line height. Don't load other
   fonts, and don't set `font-family` again.


## Icons

- About 1,600 icons are bundled. Pass them by name: `icon: "envelope-outline"`. An unknown name throws an exception.
- **Find a name by listing the icons folder**, for example `ls <root>/assets/icons | grep -i calendar`.
  Never guess a name.
- Names end in a style: `-outline` (line icons, the default choice), `-solid` (filled) or `-monochrome`.
  Some have numbered variants (`close-outline`, `close-outline-1`, ...). Use one style consistently on a page.
- Addon icons use the addon's prefix: `"eko-data:gauge-outline"`.
- **In your own HTML**, use the `.icon` element. It takes the text colour (`currentColor`), so colour it with `color`:
  ```php
  <span class="icon" style="--icon-url: url('<?= DesignSystem::icon('calendar-outline') ?>')" aria-hidden="true"></span>
  ```
  Size it with `--icon-width` and `--icon-height` (e.g. `var(--icon-size-small)`). Don't use `<img>` for bundled icons.
- **In React**, an unknown name is not caught: it shows an empty icon, so check the name in `<root>/assets/icons/`.
  In your own JSX, build the URL with `DesignSystem.icon()` from `@eko-instruments/design-system/react`:
  ```tsx
  <span className="icon" style={{ "--icon-url": `url('${DesignSystem.icon("calendar-outline")}')` } as CSSProperties} aria-hidden="true"></span>
  ```


## Themes

The default (light) theme is the EKO brand. `data-theme="dark"` is a **draft** (not approved by design, contrast not
checked), and `data-theme="sky"` is an **experiment** that doesn't use EKO brand colours. Don't switch either one on
unless the user asks for it.


## Don't change the design system from this project

- Never edit files in `vendor/`, `site-packages`, `node_modules/`, or the published folder (e.g.
  `public/design-system/`, `public/eko-design-system/`). They are overwritten on the next install or update.
- If a component is missing, has a bug, or lacks an option you need, tell the user. The fix belongs in the design
  system repository (https://github.com/Palundy/EKO-Design-System), not in this project. Until then, build the smallest
  local workaround with semantic tokens, and mark it with a comment that names the missing piece.


## EKO Data activity log

Maintain `.claude/eko-data-comments` as a compact, project-local log shared across agent sessions.
Create it on the first successful issue or comment submission. For each submission, record the space slug,
issue ID and link, date, exact submitted text, relevant local file paths, and last known issue status.
Track whether the submission has been addressed and whether the solution has been applied locally.

Read the log before posting or checking EKO Data. Do not repeat a submission unless there is materially new
information. Update entries in place when their status changes; retain processed entries to prevent duplicates.
Record only confirmed submissions and verified changes. Never store secrets or entire MCP responses.


## Report local components on EKO Data

When you have built a local component (or a local workaround for a missing option) because the design system lacks
it, and you have access to the EKO Data MCP tools (`mcp__eko-data__*`), request it in the **Design System** space
(`design-system`) on EKO Data, so it can be added to the design system:

1. Check the local activity log first. If this project has already submitted the same request or comment, do not
   post it again. Otherwise check with `list_space_issues` (`space = "design-system"`, `search` with the component's name) that it hasn't been
   requested yet. If it has, read it with `get_issue` and add a comment with what this project needs, instead of
   creating a new issue.
2. Otherwise create **one issue per component** with `create_issue`, titled `New component: <Name>` (or
   `<Component>: <missing option>` for an option of an existing component). Describe:
   - what the component is for, with the cases this project uses it for;
   - its variants or states, and the semantic tokens each one uses;
   - the design decisions of the local version (and why), and anything in the design system that got in the way;
   - a proposed API (arguments and HTML output) and the component's own tokens;
   - where the local version lives in this project (template, CSS, page), so it can be replaced later.
3. After a successful submission, record it in `.claude/eko-data-comments`. Mention the issue's link to the user,
   and note in the local component's comment or documentation that it has been requested.

Issues are posted under the user's name and notify every member of the space. Only post these requests, and never
include secrets, credentials, customer data or internal hostnames. Without the EKO Data tools, tell the user what
to request instead.


## Check EKO Data for fulfilled requests

Requests in the **Design System** space (`design-system`) are fulfilled over time, so a local component may no longer
be needed. When you have the EKO Data MCP tools, check the space **at the start of every task that touches the UI**
(before you build or change a page, a local component or its CSS), and whenever the user asks:

1. **Check the local log first.** Read `.claude/eko-data-comments` and check unresolved submissions relevant to
   the current task with `get_issue`, once per unique issue. Update the log with verified status changes, whether
   each submission has been addressed, and any implementation version. Skip unrelated entries and entries already
   applied locally. Recheck resolved but unapplied entries when the installed package version changes or the user asks.
2. **Look for other relevant requests.** If the log does not cover the current component, token, option or bug,
   use targeted `list_space_issues` searches in `design-system` for `done` and `in_progress` issues. Page through
   matching results as needed; do not scan the entire space on every task. Read only relevant candidates with
   `get_issue`, including their comments, unless already fetched in this task. The comments say what was built,
   under which name and arguments, and in which version. An `in_progress` issue isn't available yet: only note it,
   so you don't build a workaround that is about to become redundant without saying so. A done issue does not
   necessarily mean every comment was addressed; verify against the issue and the installed package.
3. **Find what it replaces in this project.** Search the codebase for the local version: the `MISSING IN THE DESIGN
   SYSTEM` comments, which name the issue (e.g. `Design System #4`), the local components in
   `frontend/templates/components.html` and `frontend/static/stylesheets/components.css`, and the CSS or markup that
   works around the missing piece. Skip the issue when nothing in this project depends on it.
4. **Check that the installed package has it.** The installed package is the reference, not the issue: find the
   component, argument, token or fix in the package (see *Where to find things*), and compare its version with the
   version the issue names.
   - **In the installed version:** it can be applied now. Go to step 5.
   - **Only in a newer version:** it can be applied after an update. Tell the user which version has it, what the
     update would replace, and what else changes in that update if the issue or package says so. Don't update the
     dependency (`requirements.txt`, `composer.json`, `package.json`) without being asked.
   - **Not found, or it works differently from the issue:** trust the package, and tell the user what you found.
5. **Decide whether it can replace the local version.** Compare the design system's version with the local one, for
   every place this project uses it: does it cover every variant, state and option used here, does it produce the same
   behaviour (including accessibility and reduced motion), and does any page depend on the local markup, class names
   or tokens (scripts such as `setBadge()` in `home.js` that build the markup themselves)? List what would change
   visually, and what the local version does that the design system's doesn't.
6. **Report to the user before you change anything**, as a short list per issue: the issue and its link, what it
   replaces, whether it can be applied now, after an update, or not (and why), and what the replacement involves.
   Make the replacement when the user agrees, or straight away when the current task is about that page or component.
7. **When you replace a local version**, remove it completely: the macro, its CSS, the `MISSING IN THE DESIGN SYSTEM`
   comment, the workarounds and the scripts that built its markup. Override the new component's tokens instead of its
   properties, update the documentation that describes the local version (`docs/development/frontend/`), and check
   the pages that used it. Update any corresponding log entries to mark the solution as applied locally.

Only read the remote space for this check; local log updates are expected. don't comment on or change the status of its issues unless the user asks you to.
Without the EKO Data tools, tell the user that you couldn't check for fulfilled requests.
