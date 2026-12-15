// The React twin of php/ProgressBar.php: same arguments, same HTML.

import type { CSSProperties, ReactElement } from "react";
import { isFilled, toReactProps, toText, type Attributes } from "./internal";


/** Statuses accepted by `status`: "default" (the brand gradient) or "error" (the destructive colour). */
const VALID_STATUSES = ["default", "error"] as const;


export type ProgressBarProps = {
    /** How much is done, from 0 to `max`. */
    value: number;
    /** The total, 0 or more. With 0 the bar is empty. */
    max: number;
    /** What the bar measures (e.g. "Sensors calibrated"), read by screen readers as the bar's name. */
    label: string;
    /** `false` to leave out the count after the bar. It is shown by default. */
    showCount?: boolean;
    /** "default" (the brand gradient) or "error" (the destructive colour, e.g. for a failed run). */
    status?: (typeof VALID_STATUSES)[number];
    /** Extra attributes for the outer `<div>`. A "class" is added after `progress`. */
    attributes?: Attributes;
};


/** Whether a value counts as given, as PHP's `isFilled()` here checks it: not `null`, "" or an empty array. */
function isGiven(value: unknown): boolean {
    return isFilled(value) && !(Array.isArray(value) && value.length === 0);
}

/** Whether a value is a finite number (not a numeric string or a boolean). */
function isNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

/**
 * Rounds to two decimals as PHP's `round($value, 2)` does: the value is first rounded to 15 significant digits
 * (so 1.005 counts as 1.005, not 1.00499…), then halves are rounded away from zero.
 */
function roundTwo(value: number): number {
    const scaled = Number((value * 100).toPrecision(15));
    return (Math.sign(scaled) * Math.round(Math.abs(scaled))) / 100;
}

/**
 * Writes a number as PHP's `(string)` cast does: whole numbers below 10^15 as integers, very large or very small
 * numbers in PHP's exponent form ("1.0E+20", "1.0E-5"), the rest in the shortest form ("33.33").
 */
function numberText(value: number): string {
    if (Number.isInteger(value) && Math.abs(value) < 1e15) return String(value);
    const size = Math.abs(value);
    if (size !== 0 && (size >= 1e15 || size < 1e-4)) {
        const [mantissa, exponent] = value.toExponential().split("e");
        const sign = exponent.startsWith("-") ? "-" : "+";
        return `${mantissa.includes(".") ? mantissa : `${mantissa}.0`}E${sign}${exponent.replace(/^[+-]/, "")}`;
    }
    return String(value);
}


/**
 * A progress bar with an optional count after it (`.progress`, see assets/css/components/progress.css).
 *
 *     <ProgressBar value={3} max={5} label="Sensors calibrated" />
 *     <ProgressBar value={2} max={5} label="Upload" status="error" showCount={false} />
 *
 * @throws Error if `label` is missing, `max` is not a number of 0 or more, `value` is not a number from 0 to `max`,
 * or `status` is unknown.
 */
export function ProgressBar({ value, max, label, showCount = true, status = "default", attributes = {} }: ProgressBarProps): ReactElement {
    // Validate the arguments before building anything
    if (!isGiven(label)) {
        throw new Error("A progress bar needs a label");
    }
    if (!isNumber(max) || max < 0) {
        throw new Error("The max of a progress bar must be a number of 0 or more");
    }
    if (!isNumber(value) || value < 0 || value > max) {
        throw new Error("The value of a progress bar must be a number from 0 to its max");
    }
    if (!(VALID_STATUSES as readonly unknown[]).includes(status)) {
        throw new Error(`Invalid progress bar status: ${toText(status)}`);
    }


    // The filled share as a percentage with at most two decimals; an empty total gives an empty bar
    const percentage = max > 0 ? roundTwo(value / max * 100) : 0;
    const valueText = numberText(value);
    const maxText = numberText(max);

    // Collect the outer element's attributes: ours first, then the caller's, with their class added to ours
    const className = status === "error" ? "progress error" : "progress";
    const { className: extraClass, ...extra } = toReactProps(attributes);
    const outerProps = { ...extra, className: isGiven(extraClass) ? `${className} ${toText(extraClass)}` : className };

    // The track's values are written as PHP writes the numbers, so they are passed as text
    const trackProps: Record<string, unknown> = {
        className: "progress-track",
        role: "progressbar",
        "aria-label": toText(label),
        "aria-valuemin": "0",
        "aria-valuemax": maxText,
        "aria-valuenow": valueText,
        "aria-valuetext": `${valueText} of ${maxText}`,
        style: { "--progress-value": `${numberText(percentage)}%` } as CSSProperties,
    };

    // Build the bar, then the count, which screen readers skip because the bar already says it
    return (
        <div {...outerProps}>
            <div {...trackProps}>
                <div className="progress-fill"></div>
            </div>
            {showCount !== false && <span className="progress-count" aria-hidden="true">{`${valueText} / ${maxText}`}</span>}
        </div>
    );
}
