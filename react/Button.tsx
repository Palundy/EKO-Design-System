// The React twin of php/Button.php: same arguments, same HTML.

import type { ReactElement } from "react";
import type { IconSource } from "./DesignSystem";
import { IconSpan, toReactProps, type Attributes } from "./internal";


/** Colour variants accepted by `style`. Each one maps to a `.btn-<style>` class. Leave `style` out for the primary button. */
const VALID_STYLES = ["destructive", "positive", "enquiry"] as const;

/** States accepted by `state`: "disabled" (the native attribute), "negative" (outlined) and "loading" (spinner, no icon). */
const VALID_STATES = ["disabled", "negative", "loading"] as const;

/** Sizes accepted by `size` (Figma EKO/Button, Size XS–XL). "medium" is the default and adds no class. */
const VALID_SIZES = ["xsmall", "small", "medium", "large", "xlarge"] as const;


export type ButtonProps = {
    /** The button text. */
    label: string;
    /** "destructive", "positive" or "enquiry"; leave it out for the primary button. */
    style?: (typeof VALID_STYLES)[number] | null;
    /** A bundled icon's name (e.g. "envelope-outline") or the URL of your own SVG icon, shown before the label (not while loading). */
    icon?: IconSource | null;
    /** "disabled", "negative" or "loading". */
    state?: (typeof VALID_STATES)[number] | null;
    /** The HTML `type`: "button" (default), "submit" or "reset". */
    type?: "button" | "submit" | "reset";
    /** Extra attributes, e.g. `{ id: "send-btn", onClick: send }`. Keys named after a state are ignored: use `state`. */
    attributes?: Attributes;
    /** "xsmall", "small", "medium" (default), "large" or "xlarge". */
    size?: (typeof VALID_SIZES)[number] | null;
};


/**
 * A design-system button (`.btn`, see assets/css/components/button.css).
 *
 *     <Button label="Save" />
 *     <Button label="Delete" style="destructive" state="loading" />
 *     <Button label="Send" type="submit" icon="envelope-outline" attributes={{ onClick: send }} />
 *
 * @throws Error if `style`, `state` or `size` is not an accepted value.
 */
export function Button({ label, style = null, icon = null, state = null, type = "button", attributes = {}, size = null }: ButtonProps): ReactElement {
    // Validate the style, state and size before building anything
    if (style && !(VALID_STYLES as readonly string[]).includes(style)) {
        throw new Error(`Invalid button style: ${style}`);
    }
    if (state && !(VALID_STATES as readonly string[]).includes(state)) {
        throw new Error(`Invalid button state: ${state}`);
    }
    if (size && !(VALID_SIZES as readonly string[]).includes(size)) {
        throw new Error(`Invalid button size: ${size}`);
    }


    // Build the class list: "disabled" is a native attribute, the other states are classes
    let className = "btn";
    if (style) className += ` ${style} btn-${style}`;
    if (size && size !== "medium") className += ` btn-${size}`;
    if (state && state !== "disabled") className += ` ${state}`;

    // Collect the attributes, skipping any that should be set through `state`
    const extra = Object.fromEntries(
        Object.entries(attributes ?? {}).filter(([key]) => !(VALID_STATES as readonly string[]).includes(key))
    );
    const props = { type, className, ...toReactProps(extra), disabled: state === "disabled" };

    // The icon goes before the label (not possible while loading)
    const showIcon = Boolean(icon) && state !== "loading";
    return (
        <button {...props}>
            {showIcon && <IconSpan icon={icon!} />}
            {showIcon && " "}
            {label}
        </button>
    );
}
