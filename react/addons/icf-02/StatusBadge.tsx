// The React twin of php/Addons/Icf02/StatusBadge.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { toReactProps, toText, type Attributes } from "../../internal";


/**
 * The statuses accepted by `status`, each with its colour role: "neutral" (muted, e.g. Idle), "info" (primary,
 * e.g. In progress), "success" (e.g. Connected), "warning" (e.g. Scan needed) and "error" (e.g. Expired).
 */
const VALID_STATUSES = ["neutral", "info", "success", "warning", "error"] as const;


export type StatusBadgeProps = {
    /** The visible text (e.g. "Expired"). */
    label: string;
    /** "neutral" (default), "info", "success", "warning" or "error". */
    status?: (typeof VALID_STATUSES)[number];
    /** `true` for a running process: a border with a rotating brand gradient. The badge keeps its size. */
    active?: boolean;
    /** Text before the label that only screen readers read (e.g. "Status: "). */
    prefix?: string | null;
    /** Extra attributes for the `<span>`. A "class" is added after the badge's own classes. */
    attributes?: Attributes;
};


/**
 * A short, non-interactive label that shows the state of an item: a dot in the status colour on a light tint of it
 * (`.icf02-status-badge`, see assets/addons/icf-02/css/components/status-badge.css).
 *
 *     <StatusBadge label="Expired" status="error" />
 *     <StatusBadge label="Running" status="info" active prefix="Procedure: " />
 *
 * @throws Error if the label is missing or `status` is unknown.
 */
export function StatusBadge({ label, status = "neutral", active = false, prefix = null, attributes = {} }: StatusBadgeProps): ReactElement {
    // Validate the arguments before building anything
    if (!isGiven(label)) {
        throw new Error("A status badge needs a label");
    }
    if (!(VALID_STATUSES as readonly unknown[]).includes(status)) {
        throw new Error(`Invalid status badge status: ${toText(status)}`);
    }


    // Collect the badge's attributes: ours first, then the caller's, with their class added to ours
    let className = `icf02-status-badge icf02-status-badge-${status}`;
    if (active === true) className += " icf02-status-badge-active";
    const badgeAttributes: Attributes = { class: className };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") {
            if (isGiven(value)) badgeAttributes.class += ` ${toText(value)}`;
            continue;
        }
        badgeAttributes[key] = value;
    }


    // The hidden prefix, then the label; the dot is drawn by CSS
    return (
        <span {...toReactProps(badgeAttributes)}>
            {isGiven(prefix) && <span className="icf02-status-badge-prefix">{toText(prefix)}</span>}
            {toText(label)}
        </span>
    );
}


/** Whether a value counts as given, as this PHP component checks it: not `null`, `undefined`, "" or an empty list. */
function isGiven(value: unknown): boolean {
    return value !== null && value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0);
}
