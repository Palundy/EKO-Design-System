"use client";

// The React twin of php/Fields/Dropdown.php: same arguments, same HTML.
// React renders the native <select>; assets/js/components/dropdown.js then builds the styled trigger and menu around it.

import { useEffect, useRef, type ReactElement } from "react";
import { enhanceDropdown, type Dropdown as DropdownControls } from "../../assets/js/components/dropdown.js";
import { toReactProps, toText } from "../internal";
import { baseAttributes, checkField, FieldWrapper, type FieldProps } from "./Field";


/**
 * The choices as value => visible text, in display order. An object, or a `Map` when the values look like numbers
 * (JavaScript puts an object's numeric keys first). A list, as a PHP list, uses each entry's position as its value.
 */
export type DropdownOptions = Record<string, string> | ReadonlyMap<string | number, string> | readonly string[];


export type DropdownProps = FieldProps & {
    /** The choices as value => visible text (e.g. `{ "ms-80": "MS-80" }`). */
    options?: DropdownOptions;
    /** The value of the option that starts selected. With `onChange` the dropdown is controlled and always shows this value. */
    value?: string | number | null;
    /** The text of the empty first option, which cannot be picked. Defaults to "Select"; `null` leaves it out. */
    placeholder?: string | null;
    /** Called with the new value when another option is picked; makes the dropdown controlled. */
    onChange?: (value: string) => void;
};


/** The options as [value, text] pairs, in order. */
function optionEntries(options: DropdownOptions): [string, string][] {
    const entries: [unknown, unknown][] = options instanceof Map ? [...options.entries()]
        : Array.isArray(options) ? options.map((text, index) => [index, text])
        : Object.entries(options);
    return entries.map(([value, text]) => [toText(value), toText(text)]);
}


/**
 * A dropdown field: a native `<select>` inside `.dropdown`, which dropdown.js turns into the styled dropdown.
 * The `<select>` stays the source of truth: it holds the value and takes part in form submission and validation.
 *
 *     <Dropdown label="Product of interest" name="product" options={{ "ms-80sh": "MS-80SH", "ms-80": "MS-80" }} value="ms-80" required />
 *     <Dropdown label="Product" name="product" options={products} value={product} onChange={setProduct} />
 *
 * @throws Error if `state` is not an accepted value, or neither `id` nor `name` is given.
 */
export function Dropdown(props: DropdownProps): ReactElement {
    const { options = {}, value = null, placeholder = "Select", onChange } = props;
    const fieldId = checkField(props);
    const entries = optionEntries(options ?? {});

    const selectRef = useRef<HTMLSelectElement>(null);
    const controlsRef = useRef<DropdownControls | null>(null);

    // On mount: build the styled dropdown around the select. On unmount: remove it again
    useEffect(() => {
        const controls = enhanceDropdown(selectRef.current!);
        controlsRef.current = controls;
        return () => {
            controls.destroy();
            controlsRef.current = null;
        };
    }, []);

    // After every render: show the current options, value and state in the styled dropdown
    useEffect(() => {
        controlsRef.current?.update();
    });


    // The selected option: the placeholder when there is no value, else the option whose value matches (none if no match)
    const wanted = value === null ? null : toText(value);
    const selected = wanted === null
        ? (placeholder !== null ? "" : undefined)
        : (entries.some(([optionValue]) => optionValue === wanted) ? wanted : undefined);
    const valueProps = onChange
        ? { value: selected ?? "", onChange: (event: { target: { value: string } }) => onChange(event.target.value) }
        : { defaultValue: selected };

    return (
        <FieldWrapper props={props} fieldId={fieldId}>
            <div className="dropdown">
                <select ref={selectRef} {...toReactProps(baseAttributes(props, fieldId))} {...valueProps}>
                    {placeholder !== null && <option value="" disabled>{toText(placeholder)}</option>}
                    {entries.map(([optionValue, text], index) => <option key={index} value={optionValue}>{text}</option>)}
                </select>
            </div>
        </FieldWrapper>
    );
}
