// The React twin of php/Fields/Search.php: same arguments, same HTML.

import type { ReactElement } from "react";
import type { IconSource } from "../DesignSystem";
import { IconSpan, toReactProps, toText } from "../internal";
import { baseAttributes, checkField, FieldWrapper, withValue, type FieldProps } from "./Field";


/** The bundled icon shown when no `icon` is given. */
const DEFAULT_ICON = "magnifier-outline";


export type SearchProps = Omit<FieldProps, "label"> & {
    /** The label text, also the accessible name of the button. Defaults to "Search". */
    label?: string;
    /** The placeholder text. Defaults to "Search". */
    placeholder?: string | null;
    /** The starting value (e.g. the current query). With `onChange` the field is controlled and always shows this value. */
    value?: string | null;
    /** If `true` (default), the label is hidden visually but still read by screen readers. */
    labelHidden?: boolean;
    /** If `true` (default), the magnifier is a submit button; if `false`, a decorative icon. */
    button?: boolean;
    /** A bundled icon's name or the URL of your own SVG icon. Defaults to "magnifier-outline". */
    icon?: IconSource | null;
    /** Called with the new value on every change; makes the field controlled. */
    onChange?: (value: string) => void;
};


/**
 * A search field: an `<input type="search">` with a magnifier at its right end (see assets/css/components/search.css).
 * Place it in a `<form>`: the magnifier is a submit button. Pass `button={false}` when there is no form to submit.
 *
 *     <Search name="q" />
 *     <Search label="Search products" name="q" placeholder="Product name or model" labelHidden={false} />
 *     <Search name="filter" button={false} value={filter} onChange={setFilter} />
 *
 * @throws Error if `state` is not an accepted value, or neither `id` nor `name` is given.
 */
export function Search(searchProps: SearchProps): ReactElement {
    const props = { ...searchProps, label: searchProps.label === undefined ? "Search" : searchProps.label };
    const { label, state = null, placeholder = "Search", value = null, labelHidden = true, button = true, icon = DEFAULT_ICON, onChange } = props;
    const fieldId = checkField(props);

    // The input's own attributes first, then the shared ones (which include the caller's)
    const attributes = withValue(toReactProps({ type: "search", placeholder, value, ...baseAttributes(props, fieldId) }), onChange);

    // The magnifier: a submit button named after the label, or a decorative icon
    const iconSpan = <IconSpan icon={icon ?? DEFAULT_ICON} />;
    const magnifier = button
        ? <button type="submit" className="search-button" aria-label={label == null ? undefined : toText(label)} disabled={state === "disabled"}>{iconSpan}</button>
        : <span className="search-button" aria-hidden="true">{iconSpan}</span>;

    return (
        <FieldWrapper props={props} fieldId={fieldId}>
            <div className={labelHidden ? "search search-label-hidden" : "search"}>
                <input {...attributes} />
                {magnifier}
            </div>
        </FieldWrapper>
    );
}
