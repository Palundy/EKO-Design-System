/**
 * `DesignSystem` holds the settings that all React components share: the URL the design system's icons are served from.
 * It is the React twin of the PHP `EKO\DesignSystem\DesignSystem` and the Python `eko_design_system.DesignSystem`.
 *
 * React apps import the CSS and the scripts through their bundler, so only the icons need a URL: run the
 * `eko-publish-icons` script once (it copies the icons into the app's public folder, see bin/eko-publish-icons.mjs)
 * and the components find them at the default base URL, "/eko-design-system/":
 *
 *     // package.json of a Next.js app
 *     "scripts": { "postinstall": "eko-publish-icons public/eko-design-system" }
 *
 * Serve them elsewhere? Set the base URL once, in a module that both the server and the browser load
 * (in Next.js: import it at the top of app/layout.tsx):
 *
 *     import { DesignSystem } from "@eko-instruments/design-system/react";
 *     DesignSystem.setBaseUrl("/static/eko");
 *
 * Unlike PHP and Python, React can't check that an icon file exists while rendering. Instead, `IconName` lists every
 * bundled icon, so TypeScript completes the names and flags a misspelled one.
 */

import type { AddonIconName, IconName } from "./icon-names";

export type { AddonIconName, IconName } from "./icon-names";

/** A bundled icon's name, an addon icon's name, or the URL of an icon of your own. */
export type IconSource = IconName | AddonIconName | (string & {});


/** The pattern of an icon name (e.g. "envelope-outline"): lowercase letters and digits, separated by single hyphens. */
const ICON_NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The pattern of an addon's icon name: the addon's name, a colon and the icon name (e.g. "eko-data:gauge-outline"). */
const ADDON_ICON_NAME_PATTERN = /^([a-z0-9]+(-[a-z0-9]+)*):([a-z0-9]+(-[a-z0-9]+)*)$/;

/** The pattern of a full URL with a scheme (e.g. "https://") or a protocol-relative URL ("//"). */
const ABSOLUTE_URL_PATTERN = /^([a-z][a-z0-9+.-]*:)?\/\//i;


/** The URL the design system's folder (the one that contains `assets/`) is served from. It always ends with a slash. */
let baseUrl = "/eko-design-system/";


export const DesignSystem = {
    /**
     * Sets the URL the design system's folder is served from: the folder that contains `assets/`.
     * A path is always made root-relative ("design-system" becomes "/design-system/"), because icon URLs go into the
     * `--icon-url` custom property, and a relative URL there would be resolved against the stylesheet, not the page.
     *
     * @param url A path from the web root, a full URL or a protocol-relative URL. A trailing slash is optional.
     */
    setBaseUrl(url: string): void {
        const trimmed = String(url).trim();
        // Full and protocol-relative URLs are used as given, anything else is a path from the web root
        if (ABSOLUTE_URL_PATTERN.test(trimmed)) {
            baseUrl = trimmed.replace(/\/+$/, "") + "/";
            return;
        }
        const path = trimmed.replace(/^\/+|\/+$/g, "");
        baseUrl = path === "" ? "/" : `/${path}/`;
    },

    /** Returns the URL the design system's folder is served from, ending with a slash. */
    getBaseUrl(): string {
        return baseUrl;
    },

    /** Builds the URL of a file inside the design system's folder (e.g. "assets/icons/envelope-outline.svg"). */
    url(path: string): string {
        return baseUrl + String(path).replace(/^\/+/, "");
    },

    /**
     * Builds the URL of a bundled icon: a core icon ("envelope-outline", from `assets/icons/`) or an addon's icon,
     * prefixed with the addon's name ("eko-data:gauge-outline", from `assets/addons/eko-data/icons/`).
     *
     * @throws Error if `name` is not a valid icon name.
     */
    icon(name: IconName | AddonIconName): string {
        const text = String(name);
        const addon = ADDON_ICON_NAME_PATTERN.exec(text);
        if (addon) return DesignSystem.url(`assets/addons/${addon[1]}/icons/${addon[3]}.svg`);
        if (ICON_NAME_PATTERN.test(text)) return DesignSystem.url(`assets/icons/${text}.svg`);
        throw new Error(`Invalid icon name: ${text}`);
    },

    /**
     * Turns a component's icon argument into a URL: an icon name becomes the bundled icon's URL,
     * anything else (the URL of an icon of your own, e.g. "/images/my-icon.svg") is returned unchanged.
     */
    resolveIcon(icon: IconSource): string {
        const text = String(icon);
        if (ICON_NAME_PATTERN.test(text) || ADDON_ICON_NAME_PATTERN.test(text)) {
            return DesignSystem.icon(text as IconName);
        }
        return text;
    },
};
