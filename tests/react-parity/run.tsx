// Parity test: the React components must produce the same HTML as their PHP twins.
//
// Every JSON file in cases/ holds a list of cases: `{ "component": "Fields\\Input", "props": { … } }`, with the component's
// PHP class name (relative to EKO\DesignSystem\) and its arguments under their PHP names, which are also the React prop names.
// Each case is rendered by PHP (render.php) and by React (renderToStaticMarkup), and the two are compared after
// normalising what doesn't matter: attribute order, `disabled` versus `disabled=""`, spaces in `style`, quotes and entities.
// A case that throws must throw the same message on both sides. React warnings (console.error) fail the case too.
//
//     npm run parity                 every case
//     npm run parity -- Fields       only the components whose name contains "Fields"
//
// The React component is looked up by the PHP class name: `Fields\Input` → react/fields/Input.tsx (export `Input`),
// `Addons\EkoQ\Table` → react/addons/eko-q/Table.tsx (export `Table`).

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parseFragment } from "parse5";
import { DesignSystem } from "../../react/DesignSystem";

type Case = { component: string; props?: Record<string, unknown>; file?: string };
type Result = { html?: string; error?: string };

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");

/** The folder of each PHP namespace in react/. */
const FOLDERS: Record<string, string> = {
    "Fields": "fields",
    "Cards": "cards",
    "Navigation": "navigation",
    "Toggles": "toggles",
    "Addons\\EkoData": "addons/eko-data",
    "Addons\\EkoQ": "addons/eko-q",
    "Addons\\Icf02": "addons/icf-02",
};


// Collect the cases, optionally only those of the components named on the command line
const filter = process.argv[2] ?? "";
const cases: Case[] = readdirSync(join(here, "cases"))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .flatMap((file) => (JSON.parse(readFileSync(join(here, "cases", file), "utf8")) as Case[]).map((each) => ({ ...each, file })))
    .filter((each) => each.component.includes(filter));

if (cases.length === 0) {
    console.error(`No cases match "${filter}".`);
    process.exit(1);
}


// Render every case with PHP, in one run
const php: Result[] = JSON.parse(execFileSync("php", [join(here, "render.php")], {
    input: JSON.stringify(cases.map(({ component, props }) => ({ component, props }))),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
}));


// Render every case with React
DesignSystem.setBaseUrl("/");

async function loadComponent(name: string): Promise<ComponentType<Record<string, unknown>>> {
    const separator = name.lastIndexOf("\\");
    const namespace = separator < 0 ? "" : name.slice(0, separator);
    const exportName = name.slice(separator + 1);
    const folder = namespace === "" ? "" : FOLDERS[namespace];
    if (folder === undefined) throw new Error(`No React folder for the namespace ${namespace}`);
    const file = join(root, "react", folder, `${exportName}.tsx`);
    const module = await import(pathToFileURL(file).href);
    if (typeof module[exportName] !== "function") throw new Error(`${file} has no export ${exportName}`);
    return module[exportName];
}

async function renderReact(each: Case): Promise<Result & { warnings: string[] }> {
    const warnings: string[] = [];
    const original = console.error;
    console.error = (...args: unknown[]) => warnings.push(args.map(String).join(" "));
    try {
        const component = await loadComponent(each.component);
        return { html: renderToStaticMarkup(createElement(component, each.props ?? {})), warnings };
    } catch (error) {
        return { error: error instanceof Error ? error.message : String(error), warnings };
    } finally {
        console.error = original;
    }
}


// Normalise HTML: parse it and write it out again in one canonical form
type Node = {
    nodeName: string;
    tagName?: string;
    value?: string;
    data?: string;
    attrs?: { name: string; value: string }[];
    childNodes?: Node[];
    content?: Node;
};

function normaliseStyle(value: string): string {
    return value.split(";")
        .map((declaration) => declaration.trim())
        .filter(Boolean)
        .map((declaration) => {
            const colon = declaration.indexOf(":");
            return `${declaration.slice(0, colon).trim()}: ${declaration.slice(colon + 1).trim()}`;
        })
        .join("; ");
}

function canonical(node: Node, depth = 0): string {
    const indent = "  ".repeat(depth);
    if (node.nodeName === "#text") return `${indent}${JSON.stringify(node.value)}\n`;
    if (node.nodeName === "#comment") return "";
    // React 19 adds `<link rel="preload" as="image">` for every eager `<img>`; in a page it goes into <head>, so it is not the component's HTML
    if (node.tagName === "link" && node.attrs?.some(({ name, value }) => name === "rel" && value === "preload")
        && node.attrs.some(({ name, value }) => name === "as" && value === "image")) return "";
    const children = (node.content ?? node).childNodes ?? [];
    if (!node.tagName) return children.map((child) => canonical(child, depth)).join("");
    const attributes = (node.attrs ?? [])
        .map(({ name, value }) => {
            if (name === "style") return `${name}="${normaliseStyle(value)}"`;
            if (name === "class") return `${name}="${value.trim().split(/\s+/).join(" ")}"`;
            return `${name}="${value}"`;
        })
        .sort();
    return `${indent}<${node.tagName}${attributes.map((attribute) => ` ${attribute}`).join("")}>\n`
        + children.map((child) => canonical(child, depth + 1)).join("");
}

const normalise = (html: string) => canonical(parseFragment(html) as unknown as Node);


// Compare
let failures = 0;
for (const [index, each] of cases.entries()) {
    const expected = php[index];
    const actual = await renderReact(each);
    const label = `${each.file} › ${each.component} ${JSON.stringify(each.props ?? {})}`;
    const problems: string[] = [];

    if (expected.error !== undefined || actual.error !== undefined) {
        if (expected.error !== actual.error) {
            problems.push(`PHP:   ${expected.error !== undefined ? `throws "${expected.error}"` : "renders"}`);
            problems.push(`React: ${actual.error !== undefined ? `throws "${actual.error}"` : "renders"}`);
        }
    } else if (normalise(expected.html!) !== normalise(actual.html!)) {
        problems.push("PHP:", normalise(expected.html!), "React:", normalise(actual.html!));
    }
    if (actual.warnings.length > 0) problems.push(...actual.warnings.map((warning) => `React warning: ${warning}`));

    if (problems.length > 0) {
        failures++;
        console.log(`✗ ${label}\n${problems.join("\n")}\n`);
    }
}

console.log(`${cases.length - failures} of ${cases.length} cases match.`);
process.exit(failures === 0 ? 0 : 1);
