// The React twin of php/Fields/Textarea.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { toReactProps, toText } from "../internal";
import { baseAttributes, checkField, FieldWrapper, withValue, type FieldProps } from "./Field";


export type TextareaProps = FieldProps & {
    /** The placeholder text. */
    placeholder?: string | null;
    /** The starting content. With `onChange` the textarea is controlled and always shows this content. */
    value?: string | null;
    /** Called with the new content on every change; makes the textarea controlled. */
    onChange?: (value: string) => void;
};


/**
 * A multi-line `<textarea>` field. Its height comes from `--field-textarea-height`.
 *
 *     <Textarea label="Message" name="message" placeholder="Your question" info="Max. 500 characters." />
 *     <Textarea label="Message" name="message" state="error" info="Please fill in this field." />
 *
 * @throws Error if `state` is not an accepted value, or neither `id` nor `name` is given.
 */
export function Textarea(props: TextareaProps): ReactElement {
    const { placeholder = null, value = null, onChange } = props;
    const fieldId = checkField(props);

    // The placeholder first, then the shared attributes (which include the caller's)
    // and the content, which PHP writes between the tags
    const attributes = withValue({ ...toReactProps({ placeholder, ...baseAttributes(props, fieldId) }), value: toText(value ?? "") }, onChange);

    return (
        <FieldWrapper props={props} fieldId={fieldId}>
            <textarea {...attributes} />
        </FieldWrapper>
    );
}
