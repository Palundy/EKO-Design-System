// The React twin of php/Fields/Input.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { toReactProps } from "../internal";
import { baseAttributes, checkField, FieldWrapper, withValue, type FieldProps } from "./Field";


export type InputProps = FieldProps & {
    /** The HTML input type: "text" (default), "email", "tel", "number", etc. */
    type?: string;
    /** The placeholder text. */
    placeholder?: string | null;
    /** The starting value. With `onChange` the input is controlled and always shows this value. */
    value?: string | number | null;
    /** Called with the new value on every change; makes the input controlled. */
    onChange?: (value: string) => void;
};


/**
 * A single-line `<input>` field (`.field`, see assets/css/components/field.css).
 *
 *     <Input label="Full Name" name="name" placeholder="John Doe" required />
 *     <Input label="E-mail" name="email" type="email" state="error" info="Please enter a valid e-mail address." />
 *     <Input label="City" name="city" value={city} onChange={setCity} />
 *
 * @throws Error if `state` is not an accepted value, or neither `id` nor `name` is given.
 */
export function Input(props: InputProps): ReactElement {
    const { type = "text", placeholder = null, value = null, onChange } = props;
    const fieldId = checkField(props);

    // The input's own attributes first, then the shared ones (which include the caller's)
    const attributes = withValue(toReactProps({ type, placeholder, value, ...baseAttributes(props, fieldId) }), onChange);

    return (
        <FieldWrapper props={props} fieldId={fieldId}>
            <input {...attributes} />
        </FieldWrapper>
    );
}
