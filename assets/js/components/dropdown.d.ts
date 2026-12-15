// Types for dropdown.js, for TypeScript apps (e.g. React wrappers). See dropdown.js for the full description.

/** A styled dropdown built around a native select. */
export interface Dropdown {
    /** Rebuilds the menu from the select's options and shows its current value, `disabled` and `required`. */
    update(): void;
    /** Opens the menu (does nothing when the select is disabled). */
    open(): void;
    /** Closes the menu. */
    close(): void;
    /** Removes the trigger and menu and gives the select back its native look. */
    destroy(): void;
}

/** Turns one native select (with an `id`, inside `.dropdown`) into the styled dropdown. Returns the same dropdown when called again. */
export function enhanceDropdown(select: HTMLSelectElement): Dropdown;

/** Enhances every `.dropdown select` inside `root` (default: the document) that is not enhanced yet. */
export function enhanceDropdowns(root?: ParentNode): Dropdown[];
