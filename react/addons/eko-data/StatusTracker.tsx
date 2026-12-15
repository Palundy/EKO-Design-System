// The React twin of php/Addons/EkoData/StatusTracker.php: same arguments, same HTML.

import { isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import type { IconSource } from "../../DesignSystem";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/**
 * Step statuses accepted in a step's "status" key, each with the words screen readers hear before the label:
 * "done" (filled marker), "active" (spinning ring, `aria-current="step"`), "pending" (empty ring, the default)
 * and "error" (red marker; the progress bar turns red).
 */
const VALID_STATUSES: Record<string, string> = {
    done: "Done",
    active: "In progress",
    pending: "Pending",
    error: "Failed",
};

/** The keys a step accepts. */
const VALID_STEP_KEYS = ["label", "status", "detail"];

/** Heading levels accepted by `headingLevel` (`<h1>` to `<h6>`). */
const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


/** One step of the tracker. */
export type StatusTrackerStep = {
    /** What the step is (e.g. "Release published"). */
    label: string;
    /** "done", "active", "pending" (default) or "error". */
    status?: "done" | "active" | "pending" | "error" | null;
    /** A short line under the label, such as the time it finished. */
    detail?: string | null;
};

export type StatusTrackerProps = {
    /** The title in the header (e.g. "Deployment status"). */
    title: string;
    /** The steps in order. */
    steps: StatusTrackerStep[];
    /** A sentence under the header that explains what is tracked. */
    description?: string | null;
    /** An icon before the title: a bundled icon's name (e.g. "list-ul-solid") or the URL of your own SVG icon. */
    icon?: IconSource | null;
    /** A React element on the right of the header, usually an outlined button: `<Button label="Verify" state="negative" />`. */
    action?: ReactNode;
    /** The heading element of the title: 2 (default), or 1 to 6. The look stays the same. */
    headingLevel?: number;
    /** Extra attributes for the `<section>`. A "class" is added to the component's own classes. */
    attributes?: Attributes;
};


/**
 * The steps of a process, such as a software deployment, with a progress bar underneath
 * (`.ekodata-status-tracker`, see assets/addons/eko-data/css/components/status-tracker.css).
 *
 *     <StatusTracker
 *         title="Deployment status"
 *         icon="list-ul-solid"
 *         action={<Button label="Verify" state="negative" />}
 *         steps={[{ label: "Release published", status: "done" }, { label: "Image build", status: "active" }]}
 *     />
 *
 * @throws Error if `title` or `steps` is empty, a step has no label, an unknown key or an unknown status,
 * `headingLevel` is not accepted or `action` is not a React element.
 */
export function StatusTracker({
    title,
    steps,
    description = null,
    icon = null,
    action = null,
    headingLevel = 2,
    attributes = {},
}: StatusTrackerProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(title)) {
        throw new Error("A status tracker needs a title");
    }
    if (!Array.isArray(steps) || steps.length === 0) {
        throw new Error("A status tracker needs at least one step");
    }
    if (typeof headingLevel !== "number" || !VALID_HEADING_LEVELS.includes(headingLevel)) {
        throw new Error(`Invalid status tracker heading level: ${toText(headingLevel)}`);
    }
    // PHP takes a Component; React takes an element (such as <Button />)
    if (action !== null && action !== undefined && !isValidElement(action)) {
        throw new Error("The status tracker action must be a component, such as a Button");
    }


    // Build the steps, counting the finished ones for the progress bar
    let done = 0;
    let hasError = false;
    const stepElements = steps.map((step, index) => {
        const element = renderStep(step, index);
        const status = (step as StatusTrackerStep).status ?? "pending";
        if (status === "done") done++;
        hasError = hasError || status === "error";
        return element;
    });
    const total = steps.length;


    // Collect the section's attributes, adding any extra class to the component's own
    const allAttributes: Attributes = { class: "ekodata-status-tracker" + (hasError ? " error" : "") };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") allAttributes.class += " " + toText(value);
        else allAttributes[key] = value;
    }

    const Heading = `h${headingLevel}` as "h2";
    const progressStyle = {
        "--ekodata-status-tracker-done": String(done),
        "--ekodata-status-tracker-total": String(total),
    } as CSSProperties;

    return (
        <section {...toReactProps(allAttributes)}>
            <div className="ekodata-status-tracker-header">
                {isFilled(icon) && <IconSpan icon={icon!} />}
                <Heading className="ekodata-status-tracker-title">{title}</Heading>
                {isFilled(action) && <div className="ekodata-status-tracker-action">{action}</div>}
            </div>
            <div className="ekodata-status-tracker-body">
                {isFilled(description) && <p className="ekodata-status-tracker-description">{description}</p>}
                <ol className="ekodata-status-tracker-steps">{stepElements}</ol>
                <div
                    className="ekodata-status-tracker-progress"
                    role="progressbar"
                    aria-label="Progress"
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={done}
                    aria-valuetext={`${done} of ${total} steps done`}
                    style={progressStyle}
                >
                    <div className="ekodata-status-tracker-progress-bar"></div>
                </div>
            </div>
        </section>
    );
}


/**
 * One step: the marker, the label (after its status in words, for screen readers) and the optional detail.
 *
 * @throws Error if the step is not an object, has no label, or has an unknown key or status.
 */
function renderStep(step: unknown, index: number): ReactElement {
    // Validate the step
    const isObject = typeof step === "object" && step !== null && !Array.isArray(step);
    const values = (isObject ? step : {}) as Record<string, unknown>;
    const label = isObject ? values.label : null;
    if (!isFilled(label)) {
        throw new Error("Every status tracker step needs a label");
    }
    for (const key of Object.keys(values)) {
        if (!VALID_STEP_KEYS.includes(key)) {
            throw new Error(`Unknown status tracker step key: ${key}`);
        }
    }
    const status = values.status ?? "pending";
    if (typeof status !== "string" || !Object.hasOwn(VALID_STATUSES, status)) {
        throw new Error(`Invalid status tracker step status: ${toText(status)}`);
    }
    const detail = values.detail;


    // "done" and "error" are classes, the step in progress is marked with aria-current
    let className = "ekodata-status-tracker-step";
    if (status === "done" || status === "error") className += ` ${status}`;

    return (
        <li key={index} className={className} aria-current={status === "active" ? "step" : undefined}>
            <span className="ekodata-status-tracker-marker" aria-hidden="true"></span>
            <span className="ekodata-status-tracker-text">
                <span className="ekodata-status-tracker-label">
                    <span className="ekodata-status-tracker-status">{VALID_STATUSES[status]}: </span>
                    {toText(label)}
                </span>
                {isFilled(detail) && <span className="ekodata-status-tracker-detail">{toText(detail)}</span>}
            </span>
        </li>
    );
}
