"use client";

// The React twin of php/Fields/DateField.php: same arguments, same HTML.
// React renders the native date input; assets/js/components/datefield.js then builds the trigger and the calendar picker.

import { useEffect, useRef, type ReactElement } from "react";
import { enhanceDateField, type DateField as DateFieldControls } from "../../assets/js/components/datefield.js";
import { toReactProps, toText } from "../internal";
import { baseAttributes, checkField, FieldWrapper, withValue, type FieldProps } from "./Field";


/** A date: "YYYY-MM-DD" or a `Date` (its local date is used). */
export type DateInput = string | Date;


/** The form of every date argument and of the submitted value (ISO 8601, e.g. "2025-03-01"). */
const DATE_PATTERN = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;


/**
 * Turns a date argument into "YYYY-MM-DD", checking that it is a real date (PHP `DateField::normalizeDate()`).
 * Used by `DateRange` too, so both components accept the same dates.
 *
 * @returns The date as "YYYY-MM-DD", or `null` when `date` is `null`, `undefined` or "".
 * @throws Error if `date` is not a real date written as YYYY-MM-DD.
 */
export function normalizeDate(date: DateInput | null | undefined): string | null {
    if (date === null || date === undefined || date === "") {
        return null;
    }
    if (date instanceof Date) {
        const pad = (number: number, length: number) => String(number).padStart(length, "0");
        return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
    }
    const text = toText(date);
    const parts = DATE_PATTERN.exec(text);
    // PHP's checkdate(): a year from 1, a month from 1 to 12 and a day that exists in that month
    const [year, month, day] = parts ? parts.slice(1).map(Number) : [0, 0, 0];
    const daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
    if (!parts || year < 1 || day < 1 || day > daysInMonth) {
        throw new Error(`A date must be a real date written as YYYY-MM-DD: ${text}`);
    }
    return text;
}

/** Whether a year of the Gregorian calendar is a leap year. */
function isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}


export type DateFieldProps = FieldProps & {
    /** The date that starts selected. With `onChange` the field is controlled and always shows this date. */
    value?: DateInput | null;
    /** The earliest date that can be picked. Earlier days are disabled in the picker. */
    min?: DateInput | null;
    /** The latest date that can be picked. Later days are disabled in the picker. */
    max?: DateInput | null;
    /** Called with the new date as "YYYY-MM-DD" ("" when cleared) on every change; makes the field controlled. */
    onChange?: (value: string) => void;
};


/**
 * A date field (EKO/Date field): a native `<input type="date">` inside `.datefield`, which datefield.js turns into a
 * button showing the date as YYYY-MMM-DD and a calendar picker. The native input keeps the value as YYYY-MM-DD.
 * For a start and an end date that share one picker, use `DateRange`.
 *
 *     <DateField label="Installation date" name="installed" value="2020-08-15" />
 *     <DateField label="Calibration date" name="calibrated" max={new Date()} required />
 *     <DateField label="Date" name="date" value={date} onChange={setDate} />
 *
 * @throws Error if a date is not a real date written as YYYY-MM-DD, `state` is not an accepted value,
 * or neither `id` nor `name` is given.
 */
export function DateField(props: DateFieldProps): ReactElement {
    const { onChange } = props;
    // Check the dates first, as PHP does, so a typo fails loudly instead of showing an empty field
    const value = normalizeDate(props.value);
    const min = normalizeDate(props.min);
    const max = normalizeDate(props.max);
    const fieldId = checkField(props);

    const inputRef = useRef<HTMLInputElement>(null);
    const controlsRef = useRef<DateFieldControls | null>(null);

    // On mount: build the trigger and picker around the input. On unmount: remove them again
    useEffect(() => {
        const controls = enhanceDateField(inputRef.current!);
        controlsRef.current = controls;
        return () => {
            controls.destroy();
            controlsRef.current = null;
        };
    }, []);

    // After every render: show the current value and state in the trigger and picker
    useEffect(() => {
        controlsRef.current?.update();
    });


    // The input's own attributes first, then the shared ones (which include the caller's)
    const attributes = withValue(toReactProps({ type: "date", value, min, max, ...baseAttributes(props, fieldId) }), onChange);

    return (
        <FieldWrapper props={props} fieldId={fieldId}>
            <div className="datefield">
                <input ref={inputRef} {...attributes} />
            </div>
        </FieldWrapper>
    );
}
