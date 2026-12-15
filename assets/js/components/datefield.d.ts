// Types for datefield.js, for TypeScript apps (e.g. React wrappers). See datefield.js for the full description.

/** A date field with its calendar picker, built around a native date input. */
export interface DateField {
    /** Shows the input's current value, `disabled` and `required`, also in the picker when it is open. */
    update(): void;
    /** Opens the picker (does nothing when the input is disabled). */
    open(): void;
    /** Closes the picker when it belongs to this input. */
    close(): void;
    /** Removes the trigger (and the picker) and gives the input back its native look. */
    destroy(): void;
}

/** Turns one `<input type="date">` (with an `id`, inside `.datefield`) into the date field. Returns the same date field when called again. */
export function enhanceDateField(input: HTMLInputElement): DateField;

/** Enhances every `.datefield input[type="date"]` inside `root` (default: the document) that is not enhanced yet. */
export function enhanceDateFields(root?: ParentNode): DateField[];
