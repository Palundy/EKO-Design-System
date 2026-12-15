// Helpers shared by the React components. Not part of the public API: apps import from "@eko-instruments/design-system/react".

import type { CSSProperties, ReactElement } from "react";
import { DesignSystem, type IconSource } from "./DesignSystem";


/**
 * Extra attributes for a component's element, as the PHP and Python `attributes` argument takes them:
 * HTML names (`"data-id"`, `"aria-label"`, `"autocomplete"`, `"class"`) or React props (`autoComplete`, `onClick`).
 * `true` writes a bare attribute, `false`, `null` and `undefined` leave it out.
 */
export type Attributes = Record<string, unknown>;


/** HTML attribute names that React spells differently. */
const REACT_NAMES: Record<string, string> = {
    "class": "className",
    "for": "htmlFor",
    "accesskey": "accessKey",
    "autocapitalize": "autoCapitalize",
    "autocomplete": "autoComplete",
    "autofocus": "autoFocus",
    "colspan": "colSpan",
    "contenteditable": "contentEditable",
    "crossorigin": "crossOrigin",
    "datetime": "dateTime",
    "enctype": "encType",
    "enterkeyhint": "enterKeyHint",
    "formaction": "formAction",
    "formenctype": "formEncType",
    "formmethod": "formMethod",
    "formnovalidate": "formNoValidate",
    "formtarget": "formTarget",
    "inputmode": "inputMode",
    "maxlength": "maxLength",
    "minlength": "minLength",
    "novalidate": "noValidate",
    "readonly": "readOnly",
    "referrerpolicy": "referrerPolicy",
    "rowspan": "rowSpan",
    "spellcheck": "spellCheck",
    "srcset": "srcSet",
    "tabindex": "tabIndex",
    "usemap": "useMap",
};

/** React props that are real boolean attributes: React writes them for `true` and leaves them out for `false`. */
const BOOLEAN_PROPS = new Set([
    "allowFullScreen", "async", "autoFocus", "autoPlay", "checked", "controls", "default", "defer", "disabled",
    "formNoValidate", "hidden", "inert", "itemScope", "loop", "multiple", "muted", "noModule", "noValidate", "open",
    "playsInline", "readOnly", "required", "reversed", "selected",
]);


/**
 * Turns `attributes` into React props: HTML names become React names, `true` on a non-boolean attribute becomes ""
 * (a bare attribute, as PHP writes it), and `false`, `null` and `undefined` are left out. A `style` string becomes an object.
 */
export function toReactProps(attributes: Attributes | null | undefined): Record<string, unknown> {
    const props: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (value === null || value === undefined || value === false) continue;
        const name = REACT_NAMES[key.toLowerCase()] ?? key;
        if (name === "style" && typeof value === "string") {
            props.style = parseStyle(value);
        } else if (value === true && !BOOLEAN_PROPS.has(name)) {
            props[name] = "";
        } else {
            props[name] = value;
        }
    }
    return props;
}

/** Turns a `style` attribute string ("color: red; --gap: 4px") into a React style object. */
function parseStyle(text: string): CSSProperties {
    const style: Record<string, string> = {};
    for (const declaration of text.split(";")) {
        const colon = declaration.indexOf(":");
        if (colon < 0) continue;
        const property = declaration.slice(0, colon).trim();
        const value = declaration.slice(colon + 1).trim();
        if (property === "") continue;
        // Custom properties keep their name; others become camelCase (background-color → backgroundColor)
        const name = property.startsWith("--") ? property : property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
        style[name] = value;
    }
    return style as CSSProperties;
}


/**
 * Escapes a value for use inside a single-quoted CSS string, such as `url('...')`, as the PHP components do:
 * quotes, backslashes and line breaks are replaced by CSS escapes so the value cannot end the string.
 */
export function escapeCssString(value: unknown): string {
    return String(value)
        .replace(/\\/g, "\\5c ")
        .replace(/'/g, "\\27 ")
        .replace(/"/g, "\\22 ")
        .replace(/\n/g, "\\a ")
        .replace(/\r/g, "\\d ");
}

/** The style that shows an icon: `--icon-url: url('…')` with the icon's URL (a name or a URL, see `DesignSystem.resolveIcon()`). */
export function iconStyle(icon: IconSource): CSSProperties {
    return { "--icon-url": `url('${escapeCssString(DesignSystem.resolveIcon(icon))}')` } as CSSProperties;
}

/** A decorative icon: `<span class="icon" style="--icon-url: …" aria-hidden="true">`. */
export function IconSpan({ icon }: { icon: IconSource }): ReactElement {
    return <span className="icon" style={iconStyle(icon)} aria-hidden="true"></span>;
}


/**
 * Escapes text for HTML, as PHP's `htmlspecialchars(…, ENT_QUOTES)` does. Only needed where a component builds an HTML
 * string itself (to combine escaped text with trusted `html` markup); JSX escapes everything else.
 */
export function escapeHtml(value: unknown): string {
    return toText(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/** Whether a value counts as given, as the PHP components check it: not `null`, `undefined` or "". */
export function isFilled(value: unknown): boolean {
    return value !== null && value !== undefined && value !== "";
}

/** Converts a value to text the way PHP's `(string)` cast does: `null`, `undefined` and `false` become "", `true` becomes "1". */
export function toText(value: unknown): string {
    if (value === null || value === undefined || value === false) return "";
    if (value === true) return "1";
    return String(value);
}
