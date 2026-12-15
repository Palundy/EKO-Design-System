// The React twin of php/Toggles/Checkbox.php: same arguments, same HTML.

import type { ChangeEvent, ReactElement } from "react";
import { isFilled, toReactProps, toText, type Attributes } from "../internal";


export type CheckboxProps = {
    /** The text next to the box. */
    label: string;
    /** The form field name. */
    name?: string | null;
    /** The value sent with the form when checked; the browser sends "on" without it. */
    value?: string | number | null;
    /** Whether the box starts checked. With `onChange` the checkbox is controlled and this is its current state. */
    checked?: boolean;
    /** `true` disables the checkbox. */
    disabled?: boolean;
    /** The input's id. */
    id?: string | null;
    /** Extra attributes for the `<input>`. A "class" is added after `checkbox-input`. */
    attributes?: Attributes;
    /** React only: called with the new checked state. Passing it makes the checkbox controlled by `checked`. */
    onChange?: (checked: boolean) => void;
};


/** Whether a value counts as given, as PHP's `isFilled()` here checks it: not `null`, "" or an empty array. */
function isGiven(value: unknown): boolean {
    return isFilled(value) && !(Array.isArray(value) && value.length === 0);
}


/**
 * A checkbox with its label (`.checkbox`, see assets/css/components/checkbox.css). The native checkbox is hidden
 * visually and the drawn box shows its state; no script needed.
 *
 *     <Checkbox label="Send me the newsletter" name="newsletter" value="yes" checked />
 *     <Checkbox label="Accept" checked={accepted} onChange={setAccepted} />
 *
 * @throws Error if `label` is empty.
 */
export function Checkbox({ label, name = null, value = null, checked = false, disabled = false, id = null, attributes = {}, onChange }: CheckboxProps): ReactElement {
    // Validate the arguments before building anything
    if (!isGiven(label)) {
        throw new Error("A checkbox needs a label");
    }


    // Collect the input's attributes: ours first, then the caller's, with their class added to ours
    const { className: extraClass, checked: isChecked, ...extra } = toReactProps({
        id: isGiven(id) ? id : null,
        name: isGiven(name) ? name : null,
        value,
        checked: checked === true,
        disabled: disabled === true,
        ...attributes,
    });
    const className = isGiven(extraClass) ?`checkbox-input ${toText(extraClass)}` : "checkbox-input";

    // `checked` is the starting state, unless `onChange` makes the checkbox controlled
    const state = onChange
        ? { checked: Boolean(isChecked), onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked) }
        : { defaultChecked: Boolean(isChecked) };

    return (
        <label className="checkbox">
            <input type="checkbox" {...extra} className={className} {...state} />
            <span className="checkbox-box" aria-hidden="true"></span>
            <span className="checkbox-label">{toText(label)}</span>
        </label>
    );
}
