// Types for docs-nav.js, for TypeScript apps (e.g. React wrappers). See docs-nav.js for the full description.

/** A working docs navigation. */
export interface DocsNav {
    /** Picks up groups, links and sections the app added or removed. */
    update(): void;
    /** Removes the listeners and the scroll spy marks. */
    destroy(): void;
}

/** Makes one `[data-docs-nav]` element work. Returns the same controls when called again. */
export function enhanceDocsNav(nav: HTMLElement): DocsNav;

/** Enhances every `[data-docs-nav]` inside `root` (default: the document) that is not enhanced yet. */
export function enhanceDocsNavs(root?: ParentNode): DocsNav[];
