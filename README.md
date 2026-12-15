# EKO Instruments Design System

Buttons, form fields, cards and other components in the EKO house style, ready to use in your **PHP**, **Python (Flask)** or **React (Next.js)** application.
All three versions have the same components, the same options and produce exactly the same HTML.
Each quick start gets you from an empty project to a styled page in about five minutes: open the one for your language below.

- [Quick start (PHP, Python and React)](#quick-start)
- [The basics in four rules](#the-basics-in-four-rules)
- [Available components](#available-components)

---

## Quick Start

<details>
<summary><strong>Show the PHP quick start</strong> (Composer, about five minutes)</summary>

### Requirements

- PHP 8.0 or newer
- [Composer](https://getcomposer.org/)

### 1. Install the package

The package is installed straight from GitHub. In your project folder, run:

```bash
composer config repositories.eko-design-system vcs https://github.com/Palundy/EKO-Design-System
composer require eko-instruments/design-system
```

Composer installs the newest release and adds a matching version constraint to your `composer.json` (e.g. `^0.2`).

### 2. Publish the CSS, JavaScript, fonts and icons

Your web server can't serve files from `vendor/`, so the design system copies its files into a folder of your website.
Add this to your project's `composer.json`, so it happens automatically after every install and update:

```json
{
    "extra": {
        "eko-design-system": {
            "public-dir": "public/design-system"
        }
    },
    "scripts": {
        "post-install-cmd": ["EKO\\DesignSystem\\AssetPublisher::composerPublish"],
        "post-update-cmd": ["EKO\\DesignSystem\\AssetPublisher::composerPublish"]
    }
}
```

`public-dir` is relative to your project root. Use a folder of its own: it is emptied and refilled on every run.

Then run:

```bash
composer install
```

You should see `EKO design system: published … files to public/design-system`.
Add `public/design-system/` to your `.gitignore`, just like `vendor/`.

The showcase is published as well: every component in all of its states, with the code to use it.
Open it at `/design-system/showcase/` on your own site (it needs PHP, so serve `public/` with PHP as in step 4).
To leave it out, for example in production, add `"showcase": false` next to `public-dir`.

### 3. Build your first page

Create `public/index.php`:

```php
<?php
require __DIR__ . '/../vendor/autoload.php';

use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Button;
use EKO\DesignSystem\Fields\Input;

// The URL of the folder from step 2, as seen from the browser
DesignSystem::setBaseUrl('/design-system');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hello EKO</title>
    <?= DesignSystem::stylesheet() ?>
    <?= DesignSystem::scripts() ?>
</head>
<body>
    <form method="post">
        <?= new Input("Email address", name: "email", type: "email", required: true) ?>
        <?= new Button("Send", type: "submit", icon: "envelope-outline") ?>
    </form>
</body>
</html>
```

### 4. Run it

```bash
php -S localhost:8000 -t public
```

Open <http://localhost:8000>. You now have an EKO input field and button.

### Updating

```bash
composer update eko-instruments/design-system
```

This picks up the bug-fix releases your version constraint allows, and the published files are refreshed automatically.
Below version 1.0, Composer treats every new minor version (e.g. 0.2 to 0.3) as a major one, so `composer update` doesn't install it.
To move to the newest release, run `composer require eko-instruments/design-system` again.

</details>

<details>
<summary><strong>Show the Python (Flask) quick start</strong> (pip, about five minutes)</summary>

### Requirements

- Python 3.11 or newer
- Flask

### 1. Install the package

The package is installed straight from GitHub, with the CSS, JavaScript, fonts and icons included. In your project's virtual environment, run:

```bash
pip install "eko-design-system[flask] @ git+https://github.com/Palundy/EKO-Design-System@vX.Y.Z"
```

Or add this line to your `requirements.txt`:

```
eko-design-system[flask] @ git+https://github.com/Palundy/EKO-Design-System@vX.Y.Z
```

The `@vX.Y.Z` at the end is the release tag: replace it with the release you want (e.g. `@v0.2.0`).
pip can't look up the newest release on GitHub by itself, and the fixed tag keeps every install of your app on the same version.

### 2. Connect it to your app

There is nothing to copy or publish: the extension serves the design system's files straight from the installed package.
Create `app.py`:

```python
from flask import Flask
from eko_design_system.flask import EkoDesignSystem

app = Flask(__name__)
EkoDesignSystem(app)
```

Using an application factory? Create `design_system = EkoDesignSystem()` at module level and call `design_system.init_app(app)` inside the factory.

### 3. Build your first page

Every template now knows `eko`. Create `templates/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hello EKO</title>
    {{ eko.stylesheet() }}
    {{ eko.scripts() }}
</head>
<body>
    <form method="post">
        {{ eko.Input("Email address", name = "email", type = "email", required = True) }}
        {{ eko.Button("Send", type = "submit", icon = "envelope-outline") }}
    </form>
</body>
</html>
```

And render it from a route:

```python
from flask import render_template

@app.route("/")
def index():
    return render_template("index.html")
```

### 4. Run it

```bash
flask --app app run
```

Open <http://localhost:5000>. You now have an EKO input field and button.

You can also build components in your Python code and pass them to the template, where `{{ card }}` prints it:

```python
from eko_design_system.cards import ContactCard

return render_template("contact.html", card = ContactCard("Sales", phone = "+31 70 3050117"))
```

### Updating

```bash
pip install --upgrade "eko-design-system[flask] @ git+https://github.com/Palundy/EKO-Design-System@vX.Y.Z"
```

Replace `vX.Y.Z` with the release you want and update the tag in your `requirements.txt` as well.

</details>

<details>
<summary><strong>Show the React (Next.js) quick start</strong> (npm, with or without Tailwind, about five minutes)</summary>

### Requirements

- Node.js 20 or newer
- A Next.js app with React 18 or newer (`npx create-next-app@latest`)
- Read access to this GitHub repository (npm installs it with your own git login)

### 1. Install the package

The package is installed straight from GitHub. In your project folder, run:

```bash
npm install github:Palundy/EKO-Design-System#semver:^X.Y.Z
```

Replace `X.Y.Z` with the release you want (e.g. `#semver:^0.8.0`). npm installs the newest release that matches
and writes the same line into your `package.json`.

### 2. Connect it to your app

The package ships its React components as TypeScript source, so Next.js compiles them with your own code.
Add this to `next.config.ts`:

```ts
const nextConfig: NextConfig = {
  transpilePackages: ["@eko-instruments/design-system"],
};
```

The components find their icons by name in `public/eko-design-system/`. Let npm copy them there after every install:
add this script to your `package.json`, then run `npm install` once more.

```json
"scripts": {
  "postinstall": "eko-publish-icons public/eko-design-system"
}
```

Add `public/eko-design-system/` to your `.gitignore`. The folder is emptied and refilled on every install.
Serving the icons from somewhere else? Call `DesignSystem.setBaseUrl("/your/folder/")` once, before anything renders.

### 3. Load the CSS

Put the design system in your main stylesheet, `app/globals.css`.

**With Tailwind CSS v4**, use these three lines, in this order:

```css
@layer theme, base, eko, components, utilities;
@import "tailwindcss";
@import "@eko-instruments/design-system/tailwind.css";
```

The first line makes the EKO components win over Tailwind's reset, while Tailwind classes on an element still win over
the components. You also get Tailwind classes for the EKO tokens, all prefixed with `eko-`: `bg-eko-primary`,
`text-eko-text-muted`, `p-eko-medium`, `gap-eko-large`, `rounded-eko-large` and so on. They follow the theme, so
`data-theme="dark"` changes them too.

**Without Tailwind**, one line is enough:

```css
@import "@eko-instruments/design-system";
```

An addon's CSS goes after it, e.g. `@import "@eko-instruments/design-system/addons/eko-q/css/eko-q.css" layer(eko);`
(leave out `layer(eko)` without Tailwind).

### 4. Build your first page

Replace `app/page.tsx`:

```tsx
import { Button, Input } from "@eko-instruments/design-system/react";

export default function Home() {
  return (
    <form method="post" className="p-eko-large">
      <Input label="Email address" name="email" type="email" required />
      <Button label="Send" type="submit" icon="envelope-outline" />
    </form>
  );
}
```

### 5. Run it

```bash
npm run dev
```

Open <http://localhost:3000>. You now have an EKO input field and button.

### React specifics

- **Props are the PHP argument names**, the first one included: `new Button("Save", style: "positive")` is `<Button label="Save" style="positive" />`.
- **`value` and `checked` are the starting value.** To keep a field in your state, pass `onChange` as well:
  `<Input label="Name" name="name" value={name} onChange={setName} />`. `onChange` gets the new value, not the event.
- **Events** go through `attributes`, as React props: `<Button label="Save" attributes={{ onClick: save }} />`.
  The scripted components report their events as callbacks: `onSort` (EKO Q table), `onClose` (EKO Q modal),
  `onSubmit` and `onUnlocked` (ICF-02 pincode).
- **Client components.** The components with a script (dropdown, date field, date range, docs navigation, EKO Q
  table and modal, ICF-02 pincode) run in the browser too; they say so themselves (`"use client"`), so you can use
  them in any page. The others also work as Server Components. Functions (such as `onChange`) can only be passed from
  a client component of your own.
- **Icon names can't be checked while rendering.** Your editor suggests the names as you type, but a misspelled name
  shows an empty icon instead of throwing an error as in PHP and Python.

### Updating

```bash
npm install github:Palundy/EKO-Design-System#semver:^X.Y.Z
```

With the release you want. `npm update` only moves within the range in your `package.json`; below version 1.0, `^0.8.0`
means 0.8.x. The icons are copied again by the `postinstall` script. If the page looks outdated afterwards, stop
`npm run dev`, delete the `.next` folder and start it again.

</details>

---

## The basics in four rules

1. **A component is its HTML.** Creating one doesn't print anything; print it where you want it, or keep it as a string:
   ```php
   <?= new Button("Save") ?>                // PHP template
   $html = (string) new Button("Save");     // PHP string
   ```
   ```python
   {{ eko.Button("Save") }}                 {# Jinja template #}
   html = str(Button("Save"))               # Python string
   ```
   ```tsx
   <Button label="Save" />                  {/* React */}
   ```
2. **Pass options by name.** `new Button("Delete", style: "destructive", state: "loading")` in PHP, `Button("Delete", style = "destructive", state = "loading")` in Python,
   `<Button label="Delete" style="destructive" state="loading" />` in React.
   Everything except the first argument is optional. Python uses snake_case for names of more than one word (`imageAlt:` in PHP is `image_alt =` in Python); React uses the PHP names.
3. **Pass plain text.** All text, URLs and attributes are escaped for you, so user input is safe and you don't need to escape it yourself.
   In Jinja, components are not escaped a second time.
4. **Icons go by name.** `icon: "envelope-outline"` uses one of the ~1,600 bundled icons (see `assets/icons/` in this repository for the names).
   In PHP and Python, a misspelled name throws an error instead of showing an empty square; in React, your editor suggests the names.

## Available components

| Component | PHP | Python |
|---|---|---|
| Button | `use EKO\DesignSystem\Button;` | `from eko_design_system import Button` |
| Section heading | `use EKO\DesignSystem\SectionHeading;` | `from eko_design_system import SectionHeading` |
| Spec table | `use EKO\DesignSystem\SpecTable;` | `from eko_design_system import SpecTable` |
| Accordion (collapsible list, e.g. FAQ) | `use EKO\DesignSystem\Accordion;` | `from eko_design_system import Accordion` |
| Progress bar (how much of a total is done, e.g. 3 / 5) | `use EKO\DesignSystem\ProgressBar;` | `from eko_design_system import ProgressBar` |
| Input, Textarea, Dropdown, Search | `use EKO\DesignSystem\Fields\Input;` | `from eko_design_system.fields import Input` |
| Date field and date range (start and end date in one picker) | `use EKO\DesignSystem\Fields\DateField;`, `…\DateRange;` | `from eko_design_system.fields import DateField, DateRange` |
| Product, contact, application, industry and article cards | `use EKO\DesignSystem\Cards\ProductCard;` | `from eko_design_system.cards import ProductCard` |
| Toggle (joined options, one selected, e.g. map/list view) | `use EKO\DesignSystem\Toggles\Toggle;` | `from eko_design_system.toggles import Toggle` |
| Checkbox | `use EKO\DesignSystem\Toggles\Checkbox;` | `from eko_design_system.toggles import Checkbox` |
| Docs navigation (contents column for documentation pages) | `use EKO\DesignSystem\Navigation\DocsNav;` | `from eko_design_system.navigation import DocsNav` |
| Breadcrumb, navigation item | `use EKO\DesignSystem\Navigation\Breadcrumb;` | `from eko_design_system.navigation import Breadcrumb` |

In Jinja templates, every component is also available as `eko.<Name>`, such as `{{ eko.ProductCard(title = "MS-80SH") }}`.
In React, every component has the same name and is imported from one place: `import { ProductCard, Input } from "@eko-instruments/design-system/react";`.
Every argument is documented in the class's docblock, docstring or props type, so your editor shows it as you type.

## Addons

Components that only one application needs live in an **addon**, next to the core. Each addon is switched on separately, so other apps don't get its CSS.

| Addon | Components | PHP | Python |
|---|---|---|---|
| EKO Data | Status tracker | `use EKO\DesignSystem\Addons\EkoData\StatusTracker;` | `from eko_design_system.addons.eko_data import StatusTracker` |
| ICF-02 | Sidebar (main menu), pincode sign-in, status badge | `use EKO\DesignSystem\Addons\Icf02\Sidebar;`, `…\Pincode;`, `…\StatusBadge;` | `from eko_design_system.addons.icf_02 import Sidebar, Pincode, StatusBadge` |
| EKO Q | Table (sortable), Location card, Modal | `use EKO\DesignSystem\Addons\EkoQ\Table;`, `…\EkoQ\LocationCard;`, `…\EkoQ\Modal;` | `from eko_design_system.addons.eko_q import Table, LocationCard, Modal` |

Switch an addon on once, before the page head. `DesignSystem::stylesheet()` and `scripts()` then also print the addon's tags:

```php
use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Addons\EkoData\EkoData;

DesignSystem::enableAddon(EkoData::class);
```

```python
from eko_design_system.addons.eko_data import EkoData

EkoDesignSystem(app, addons = [EkoData])    # Flask: templates use {{ eko.eko_data.StatusTracker(...) }}
DesignSystem.enable_addon(EkoData)          # without Flask
```

In React, import the addon's CSS once (see step 3 of the React quick start) and its components from the addon's own entry point:

```tsx
import { Table, Modal } from "@eko-instruments/design-system/react/eko-q";   // also …/react/eko-data and …/react/icf-02
```

The addon files are published and installed with the rest of the package, so you don't need to do anything extra.
An addon's own icons go by name with its prefix, such as `icon: "eko-data:gauge-outline"`.

## See every component

The showcase shows every component in all of its states, with the code to use it.
In a Composer project it is published with the assets (step 2), so open `/design-system/showcase/` on your own site.
Or clone this repository, run `composer install` and `php -S localhost:8000` in it, and open <http://localhost:8000/showcase.php>.
