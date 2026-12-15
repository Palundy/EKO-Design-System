// The React twin of php/Toggles/Toggle.php: same arguments, same HTML.

import type { ChangeEvent, ReactElement } from "react";
import type { IconSource } from "../DesignSystem";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../internal";


/** One option of a toggle. */
export type ToggleOption = {
    /** The option's text. */
    label: string;
    /** The value sent with the form; defaults to the label. Must be unique within the toggle. */
    value?: string | number | null;
    /** A bundled icon's name or the URL of your own SVG icon, shown before the label. */
    icon?: IconSource | null;
    /** `true` disables the option. */
    disabled?: boolean;
    /** Extra attributes for the option's radio input. */
    attributes?: Attributes;
};

export type ToggleProps = {
    /** The options, in order; at least two. */
    options: ToggleOption[];
    /** The form field name shared by the options' radios. */
    name: string;
    /** The value of the selected option; defaults to the first. With `onChange` the toggle is controlled by it. */
    value?: string | number | null;
    /** The group's accessible name (`aria-label`). */
    label?: string | null;
    /** Extra attributes for the wrapper `<div>`. A "class" is added after `toggle`. */
    attributes?: Attributes;
    /** React only: called with the value of the newly selected option. Passing it makes the toggle controlled by `value`. */
    onChange?: (value: string) => void;
};


/** Whether a value counts as given, as PHP's `isFilled()` here checks it: not `null`, "" or an empty array. */
function isGiven(value: unknown): boolean {
    return isFilled(value) && !(Array.isArray(value) && value.length === 0);
}

/** An option's value as text: its `value`, or its label when it has none. */
function optionValue(option: ToggleOption): string {
    return toText(isGiven(option.value) ? option.value : option.label);
}


/**
 * A segmented control: two or more joined options of which one is selected (`.toggle`, see
 * assets/css/components/toggle.css). Native radios, no script.
 *
 *     <Toggle name="view" options={[{ label: "Grid", icon: "grid-outline" }, { label: "List", icon: "list-outline" }]} />
 *     <Toggle name="view" options={options} value={view} onChange={setView} />
 *
 * @throws Error if there are fewer than two options, `name` is empty, an option has no label or a duplicate value,
 * or `value` matches no option.
 */
export function Toggle({ options, name, value = null, label = null, attributes = {}, onChange }: ToggleProps): ReactElement {
    // Validate the arguments before building anything
    if (!Array.isArray(options) || options.length < 2) {
        throw new Error("A toggle needs at least two options");
    }
    if (!isGiven(name)) {
        throw new Error("A toggle needs a name");
    }
    const values: string[] = [];
    for (const option of options) {
        if (typeof option !== "object" || option === null || Array.isArray(option) || !isGiven(option.label)) {
            throw new Error("Every toggle option needs a label");
        }
        const each = optionValue(option);
        if (values.includes(each)) {
            throw new Error(`Every toggle option needs its own value: ${each}`);
        }
        values.push(each);
    }
    if (value !== null && value !== undefined && !values.includes(toText(value))) {
        throw new Error(`The toggle has no option with the value: ${toText(value)}`);
    }
    const selected = value !== null && value !== undefined ? toText(value) : values[0];


    // Collect the wrapper's attributes: ours first, then the caller's, with their class added to ours
    const { className: extraClass, ...extra } = toReactProps(attributes);
    const wrapperProps = {
        role: "radiogroup",
        "aria-label": isGiven(label) ? toText(label) : undefined,
        ...extra,
        className: isGiven(extraClass) ? `toggle ${toText(extraClass)}` : "toggle",
    };

    // Build the wrapper with one option per entry
    return (
        <div {...wrapperProps}>
            {options.map((option, index) => renderOption(option, toText(name), optionValue(option) === selected, index, onChange))}
        </div>
    );
}


/** One option: the hidden radio, the optional icon and the label. */
function renderOption(option: ToggleOption, name: string, checked: boolean, key: number, onChange: ToggleProps["onChange"]): ReactElement {
    // The option's attributes replace ours, as PHP's array_merge() does
    const { checked: isChecked, ...inputProps } = toReactProps({
        type: "radio",
        class: "toggle-input",
        name,
        value: optionValue(option),
        checked,
        disabled: option.disabled === true,
        ...(option.attributes ?? {}),
    });

    // `checked` is the starting state, unless `onChange` makes the toggle controlled
    const state = onChange
        ? { checked: Boolean(isChecked), onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value) }
        : { defaultChecked: Boolean(isChecked) };

    return (
        <label className="toggle-option" key={key}>
            <input {...inputProps} {...state} />
            {isGiven(option.icon) && <IconSpan icon={option.icon!} />}
            <span className="toggle-label">{toText(option.label)}</span>
        </label>
    );
}
