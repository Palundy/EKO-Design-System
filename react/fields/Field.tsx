// The React twin of php/Fields/Field.php: the shared base of the field components, same arguments, same HTML.
// Not a component of its own: Input, Textarea, Dropdown, Search and DateField use these helpers.

import type { ChangeEvent, ReactElement, ReactNode } from "react";
import { toText, type Attributes } from "../internal";


/**
 * States accepted by `state`:
 * - "error": red border and red info text (`.field.error`).
 * - "success": green border and green info text (`.field.success`).
 * - "disabled": adds the native `disabled` attribute to the control.
 */
export const VALID_STATES = ["error", "success", "disabled"] as const;

/** A field state: "error", "success" or "disabled". */
export type FieldState = (typeof VALID_STATES)[number];


/** The arguments every field shares (PHP `Field::__construct()`). */
export type FieldProps = {
    /** The visible label text. " *" is added when `required` is `true`. */
    label: string;
    /** The form field name. Also used as the id when `id` is not given. */
    name?: string | null;
    /** The element id, linked to the label and the info text. Defaults to `name`. */
    id?: string | null;
    /** "error", "success", "disabled", or `null` for the default state. */
    state?: FieldState | null;
    /** Help or validation text shown under the control. */
    info?: string | null;
    /** If `true`, adds the `required` attribute. */
    required?: boolean;
    /** Extra attributes for the control (not the wrapper), e.g. `{ autocomplete: "email" }`. They replace the field's own. */
    attributes?: Attributes;
};


/**
 * Checks the shared arguments as PHP does, in the same order, and returns the field's id (`id`, else `name`).
 *
 * @throws Error if `state` is not an accepted value, or neither `id` nor `name` is given.
 */
export function checkField({ label, name = null, id = null, state = null }: FieldProps): string {
    if (state && !(VALID_STATES as readonly string[]).includes(state)) {
        throw new Error(`Invalid field state: ${state}`);
    }
    const fieldId = id ?? name;
    // PHP's `!$id` also rejects "0"
    if (!fieldId || fieldId === "0") {
        throw new Error(`A field needs an id or a name: ${toText(label)}`);
    }
    return toText(fieldId);
}


/** Whether the field has info text to show. */
export function hasInfo(info: string | null | undefined): boolean {
    return info !== null && info !== undefined && info !== "";
}


/**
 * The attributes every control shares (class, id, name, required, disabled and aria-describedby) followed by the
 * caller's `attributes`, which replace them, as PHP's `baseAttributes()`. HTML names: pass the result through `toReactProps()`.
 */
export function baseAttributes(props: FieldProps, fieldId: string): Attributes {
    return {
        "class": "field-input",
        "id": fieldId,
        "name": props.name ?? null,
        "required": props.required ?? false,
        "disabled": props.state === "disabled",
        "aria-describedby": hasInfo(props.info) ? `${fieldId}-info` : null,
        ...(props.attributes ?? {}),
    };
}


/** The wrapper, label and info text around a control: `<div class="field [error|success]">`. */
export function FieldWrapper({ props, fieldId, children }: { props: FieldProps; fieldId: string; children: ReactNode }): ReactElement {
    const { label, state = null, info = null, required = false } = props;
    // "disabled" is an attribute on the control, not a class
    const className = state && state !== "disabled" ? `field ${state}` : "field";
    return (
        <div className={className}>
            <label className="field-label" htmlFor={fieldId}>{toText(label) + (required ? " *" : "")}</label>
            {children}
            {hasInfo(info) && <div id={`${fieldId}-info`} className="field-info">{toText(info)}</div>}
        </div>
    );
}


/**
 * Renders the `value` in a control's React props as `defaultValue` (the PHP meaning: the starting value), or, when
 * `onChange` is given, as `value` with an `onChange` that passes the new value on (a controlled control).
 */
export function withValue(props: Record<string, unknown>, onChange?: ((value: string) => void) | null): Record<string, unknown> {
    const { value, ...rest } = props;
    const text = value === undefined ? undefined : String(value);
    if (!onChange) return { ...rest, defaultValue: text };
    return { ...rest, value: text ?? "", onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value) };
}
