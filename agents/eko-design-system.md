---
paths:
  - "**/*.php"
  - "**/*.py"
  - "**/*.html"
  - "**/*.jinja"
  - "**/*.jinja2"
  - "**/*.j2"
  - "**/*.css"
---

# EKO Design System

This project uses the EKO Instruments design system for all of its UI: the EKO components, colours, fonts and icons.

**The installed package is the reference.** The installed version is in:
- PHP: the `eko-instruments/design-system` entry in `composer.lock`.
- Python: `pip show eko-design-system`, or the `@vX.Y.Z` tag in `requirements.txt`.

Where this file and the installed package disagree (a component, argument or token described here that doesn't exist,
or works differently), trust the package. Tell the user that this file may be out of date and that they can copy the
latest version from `agents/eko-design-system.md` in https://github.com/Palundy/EKO-Design-System.


## Where to find things

The package is installed locally. Read it there; don't guess component arguments.

| What | PHP (Composer) | Python (pip) |
|---|---|---|
| Package root (`<root>` below) | `vendor/eko-instruments/design-system/` | the folder printed by `python -c "import eko_design_system, os; print(os.path.dirname(eko_design_system.__file__))"` |
| Components and their arguments | `<root>/php/`, in each class's docblock | `<root>/`, in each class's docstring |
| Assets (CSS, JS, fonts, icons) | `<root>/assets/` | `<root>/static/assets/` |
| Semantic tokens (the ones to use) | `assets/css/tokens/semantic.css` | same, under the assets folder |
| A component's own tokens | the top of `assets/css/components/<name>.css` | same |
| Icons | `assets/icons/*.svg` | same |
| Showcase (every component in every state, with code) | `/design-system/showcase/` on the app's own site, or `<root>/showcase.php` | not served; read the PHP showcase in the repository |

Each component's docblock or docstring lists every argument and every accepted value (the `VALID_*` constants).
PHP and Python have the same components and arguments and produce the same HTML. PHP uses camelCase (`imageAlt:`),
Python uses snake_case (`image_alt =`).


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

**Addons** hold components that only one application uses. Enable only the addon of the application you work on,
once, before the page head is printed:

| Addon | Components | Enable (PHP) | Enable (Flask) |
|---|---|---|---|
| EKO Data | StatusTracker | `DesignSystem::enableAddon(Addons\EkoData\EkoData::class)` | `EkoDesignSystem(app, addons = [EkoData])` |
| ICF-02 | Sidebar, Pincode, StatusBadge | `DesignSystem::enableAddon(Addons\Icf02\Icf02::class)` | `EkoDesignSystem(app, addons = [Icf02])` |
| EKO Q | Table, LocationCard, Modal | `DesignSystem::enableAddon(Addons\EkoQ\EkoQ::class)` | `EkoDesignSystem(app, addons = [EkoQ])` |

In Jinja, addon components sit under the addon's name, for example `{{ eko.eko_data.StatusTracker(...) }}`.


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


## Themes

The default (light) theme is the EKO brand. `data-theme="dark"` is a **draft** (not approved by design, contrast not
checked), and `data-theme="sky"` is an **experiment** that doesn't use EKO brand colours. Don't switch either one on
unless the user asks for it.


## Don't change the design system from this project

- Never edit files in `vendor/`, `site-packages`, or the published folder (e.g. `public/design-system/`). They are
  overwritten on the next install or update.
- If a component is missing, has a bug, or lacks an option you need, tell the user. The fix belongs in the design
  system repository (https://github.com/Palundy/EKO-Design-System), not in this project. Until then, build the smallest
  local workaround with semantic tokens, and mark it with a comment that names the missing piece.


## Report local components on EKO Data

When you have built a local component (or a local workaround for a missing option) because the design system lacks
it, and you have access to the EKO Data MCP tools (`mcp__eko-data__*`), request it in the **Design System** space
(`design-system`) on EKO Data, so it can be added to the design system:

1. Check with `list_space_issues` (`space = "design-system"`, `search` with the component's name) that it hasn't been
   requested yet. If it has, read it with `get_issue` and add a comment with what this project needs, instead of
   creating a new issue.
2. Otherwise create **one issue per component** with `create_issue`, titled `New component: <Name>` (or
   `<Component>: <missing option>` for an option of an existing component). Describe:
   - what the component is for, with the cases this project uses it for;
   - its variants or states, and the semantic tokens each one uses;
   - the design decisions of the local version (and why), and anything in the design system that got in the way;
   - a proposed API (arguments and HTML output) and the component's own tokens;
   - where the local version lives in this project (template, CSS, page), so it can be replaced later.
3. Mention the issue's link to the user, and note in the local component's comment or documentation that it has been requested.

Issues are posted under the user's name and notify every member of the space. Only post these requests, and never
include secrets, credentials, customer data or internal hostnames. Without the EKO Data tools, tell the user what
to request instead.
