"use client";

// The React twin of php/Fields/DateRange.php: same arguments, same HTML.
// The two dates are DateFields; assets/js/components/datefield.js gives them one picker that shows the whole range.

import type { ReactElement } from "react";
import { isFilled, toReactProps, toText, type Attributes } from "../internal";
import { DateField, normalizeDate, type DateInput } from "./DateField";
import { VALID_STATES, type FieldState } from "./Field";


export type DateRangeProps = {
    /** The name of the period (e.g. "Period of Analysis"). Read out for both dates; visible only with `labelHidden={false}`. */
    label: string;
    /** The base of the form field names ("{name}_start" and "{name}_end"). Also used as the id when `id` is not given. */
    name?: string | null;
    /** The group's id. The dates get the ids "{id}-start" and "{id}-end". Defaults to `name`. */
    id?: string | null;
    /** "error", "success", "disabled", or `null` for the default state. */
    state?: FieldState | null;
    /** Help or validation text shown under both dates, and read out with each of them. */
    info?: string | null;
    /** If `true`, both dates are required. */
    required?: boolean;
    /** The label of the first date. Defaults to "Start date". */
    startLabel?: string;
    /** The label of the second date. Defaults to "End date". */
    endLabel?: string;
    /** The start date. With `onStartChange` it is controlled and always shows this date. */
    startValue?: DateInput | null;
    /** The end date. With `onEndChange` it is controlled and always shows this date. */
    endValue?: DateInput | null;
    /** The earliest date that can be picked, for both dates. */
    min?: DateInput | null;
    /** The latest date that can be picked, for both dates. */
    max?: DateInput | null;
    /** The form field name of the start date. Defaults to "{name}_start". */
    startName?: string | null;
    /** The form field name of the end date. Defaults to "{name}_end". */
    endName?: string | null;
    /** If `true` (default), the period's label is hidden visually but still read by screen readers. */
    labelHidden?: boolean;
    /** Extra attributes for the group. A `class` is added after the group's own classes. */
    attributes?: Attributes;
    /** Called with the new start date as "YYYY-MM-DD" ("" when cleared); makes the start date controlled. */
    onStartChange?: (value: string) => void;
    /** Called with the new end date as "YYYY-MM-DD" ("" when cleared); makes the end date controlled. */
    onEndChange?: (value: string) => void;
};


/**
 * A period: a start date and an end date side by side, sharing one picker that shows the whole range.
 * Each date submits its own value as YYYY-MM-DD, by default under "{name}_start" and "{name}_end".
 *
 *     <DateRange label="Period of Analysis" name="period" startValue="2025-03-03" endValue="2025-03-14" />
 *     <DateRange label="Period" name="period" startValue={start} endValue={end} onStartChange={setStart} onEndChange={setEnd} />
 *
 * @throws Error if the label is missing, `state` is not an accepted value, neither `id` nor `name` is given,
 * a date is not a real date written as YYYY-MM-DD, or the start date comes after the end date (not checked when
 * controlled, because the picker passes through that order while it sets a new range).
 */
export function DateRange({
    label, name = null, id = null, state = null, info = null, required = false, startLabel = "Start date", endLabel = "End date",
    startValue = null, endValue = null, min = null, max = null, startName = null, endName = null, labelHidden = true,
    attributes = {}, onStartChange, onEndChange,
}: DateRangeProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(label)) {
        throw new Error("A date range needs a label");
    }
    if (state && !(VALID_STATES as readonly string[]).includes(state)) {
        throw new Error(`Invalid field state: ${state}`);
    }
    const groupIdValue = isFilled(id) ? id : name;
    if (!isFilled(groupIdValue)) {
        throw new Error(`A date range needs an id or a name: ${toText(label)}`);
    }
    const groupId = toText(groupIdValue);
    const start = normalizeDate(startValue);
    const end = normalizeDate(endValue);
    // Only for starting values: while a controlled range is being picked, the script sets the new start before it
    // clears the old end, and React renders in between, so the order is briefly wrong
    const controlled = onStartChange !== undefined || onEndChange !== undefined;
    if (!controlled && start !== null && end !== null && start > end) {
        throw new Error(`The start date of a date range must not come after its end date: ${start} > ${end}`);
    }
    // The DateFields check min and max


    // The two dates: plain date fields, described by the shared info text
    const hasInfo = isFilled(info);
    const dateProps = {
        state: state === "disabled" ? ("disabled" as const) : null,
        required: required === true,
        attributes: { "aria-describedby": hasInfo ? `${groupId}-info` : null },
        min,
        max,
    };


    // The group's attributes: ours first, then the caller's, with their class added to ours
    let className = "field daterange";
    if (state && state !== "disabled") className += ` ${state}`;
    if (labelHidden) className += " daterange-label-hidden";
    const groupAttributes: Attributes = {
        "class": className,
        "role": "group",
        "aria-labelledby": `${groupId}-label`,
        "data-daterange": true,
    };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") {
            if (isFilled(value)) groupAttributes.class = `${className} ${toText(value)}`;
            continue;
        }
        groupAttributes[key] = value;
    }

    return (
        <div {...toReactProps(groupAttributes)}>
            <span className="field-label" id={`${groupId}-label`}>{toText(label)}</span>
            <div className="daterange-fields">
                <DateField
                    label={startLabel}
                    name={startName ?? (isFilled(name) ? `${toText(name)}_start` : null)}
                    id={`${groupId}-start`}
                    value={start}
                    onChange={onStartChange}
                    {...dateProps}
                />
                <DateField
                    label={endLabel}
                    name={endName ?? (isFilled(name) ? `${toText(name)}_end` : null)}
                    id={`${groupId}-end`}
                    value={end}
                    onChange={onEndChange}
                    {...dateProps}
                />
            </div>
            {hasInfo && <div id={`${groupId}-info`} className="field-info">{toText(info)}</div>}
        </div>
    );
}
