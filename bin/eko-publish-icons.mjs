#!/usr/bin/env node
// Copies the design system's icons into a folder that a JavaScript app serves, for the React components:
// assets/icons/ and every addon's assets/addons/<addon>/icons/, into <destination>/assets/…
//
//     npx eko-publish-icons public/eko-design-system
//
// Then the React components find them at the default base URL "/eko-design-system/" (see react/DesignSystem.ts).
// Run it after every install, e.g. in the app's package.json: "scripts": { "postinstall": "eko-publish-icons public/eko-design-system" }.
//
// Like the PHP AssetPublisher, it empties <destination>/assets/ before copying, so it only accepts a folder that is new,
// empty, or holds its marker file `.eko-design-system`. It never touches an app's own files.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MARKER_FILE = ".eko-design-system";
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const target = process.argv[2];
if (!target) {
    console.error("Usage: eko-publish-icons <destination>   (e.g. public/eko-design-system)");
    process.exit(1);
}
const destination = resolve(target);


// Refuse a folder with files of its own: this script empties the assets folder it writes to
if (existsSync(destination) && !existsSync(join(destination, MARKER_FILE)) && readdirSync(destination).length > 0) {
    console.error(`Cannot publish to ${destination}: the folder is not empty and was not created by eko-publish-icons. `
        + "Choose a new or empty folder.");
    process.exit(1);
}


// Copy the core icons and each addon's icons
rmSync(join(destination, "assets"), { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(join(packageRoot, "assets", "icons"), join(destination, "assets", "icons"), { recursive: true });

const addonsFolder = join(packageRoot, "assets", "addons");
for (const addon of readdirSync(addonsFolder, { withFileTypes: true })) {
    const icons = join(addonsFolder, addon.name, "icons");
    if (addon.isDirectory() && existsSync(icons)) {
        cpSync(icons, join(destination, "assets", "addons", addon.name, "icons"), { recursive: true });
    }
}

const { version } = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));
writeFileSync(join(destination, MARKER_FILE), `${version}\n`);
console.log(`eko-publish-icons: copied the icons of @eko-instruments/design-system ${version} to ${destination}`);
