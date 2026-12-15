// The React twin of php/Addons/EkoQ/LocationCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import type { IconSource } from "../../DesignSystem";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/** The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes". */
const VALID_ACTION_KEYS = ["label", "icon", "url", "attributes"];

/** The heading levels accepted by `headingLevel` (`<h1>` to `<h6>`). */
const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


/** An icon-only control next to the title: a link with a `url`, otherwise a `<button type="button">`. */
export type LocationCardAction = {
    /** What the action does; names the control for screen readers and shows as a tooltip. */
    label: string;
    /** A bundled icon's name or the URL of your own SVG icon. */
    icon: IconSource;
    /** Makes the action a link. */
    url?: string | null;
    /** Extra attributes, e.g. `{ onClick: showMenu }`. A "class" is added to the action's own. */
    attributes?: Attributes;
};

export type LocationCardProps = {
    /** The name of the location (e.g. "Belgium"). */
    title: string;
    /** Where the title links to. Without it the title is plain text. */
    url?: string | null;
    /** The details as `{ "Label": value }`. The colon is added by CSS; a row whose value is `null` or "" is left out. */
    rows?: Record<string, string | number | null>;
    /** Icon-only controls next to the title. */
    actions?: LocationCardAction[];
    /** The heading element of the title: 3 (default), or 1 to 6. */
    headingLevel?: number;
    /** Extra attributes for the `<article>`. A "class" is added after `ekoq-location-card`. */
    attributes?: Attributes;
};


/**
 * The EKO Q location card (EKO Q/Card/Location): the site's name as a link, icon-only actions next to it and a short
 * list of label/value rows (see assets/addons/eko-q/css/components/location-card.css).
 *
 *     <LocationCard
 *         title="Belgium"
 *         url="/sites/belgium"
 *         rows={{ Latitude: "49.8411° (N)", Altitude: "10 m" }}
 *         actions={[{ label: "Site information", icon: "info-outline", url: "/sites/belgium/info" }]}
 *     />
 *
 * @throws Error if the title is missing, the heading level is not accepted, a row has no label or a value that is
 * not text, or an action is invalid.
 */
export function LocationCard({ title, url = null, rows = {}, actions = [], headingLevel = 3, attributes = {} }: LocationCardProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(title)) {
        throw new Error("A location card needs a title");
    }
    if (typeof headingLevel !== "number" || !VALID_HEADING_LEVELS.includes(headingLevel)) {
        throw new Error(`Invalid location card heading level: ${toText(headingLevel)}`);
    }
    if (typeof rows !== "object" || rows === null) {
        throw new Error("The rows of a location card must be a list");
    }
    if (typeof actions !== "object" || actions === null) {
        throw new Error("The actions of a location card must be a list");
    }


    // The actions (validated before the rows, like PHP)
    const actionList = Object.values(actions as unknown as Record<string, unknown>);
    const actionElements = actionList.map((action, index) => renderAction(action, index));

    // The rows: one dt/dd pair each, wrapped in a div so they line up as a grid. A list has no labels
    const rowEntries: [unknown, unknown][] = Array.isArray(rows) ? rows.map((value, index) => [index, value]) : Object.entries(rows);
    const rowElements: ReactElement[] = [];
    for (const [label, value] of rowEntries) {
        if (typeof label !== "string" || label === "") {
            throw new Error("Every location card row needs a label");
        }
        if (typeof value === "object" && value !== null) {
            throw new Error(`Every location card row value must be text: ${label}`);
        }
        if (!isFilled(value)) continue;
        rowElements.push(
            <div key={label} className="ekoq-location-card-row"><dt>{label}</dt><dd>{toText(value)}</dd></div>
        );
    }


    // Collect the card's attributes: ours first, then the caller's, with their class added to ours
    const cardAttributes: Attributes = { class: "ekoq-location-card" };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") {
            if (isFilled(value)) cardAttributes.class = `ekoq-location-card ${toText(value)}`;
            continue;
        }
        cardAttributes[key] = value;
    }

    const Heading = `h${headingLevel}` as "h3";
    return (
        <article {...toReactProps(cardAttributes)}>
            <div className="ekoq-location-card-head">
                <Heading className="ekoq-location-card-title">
                    {isFilled(url) ? <a href={toText(url)}>{toText(title)}</a> : toText(title)}
                </Heading>
                {actionList.length > 0 && <div className="ekoq-location-card-actions">{actionElements}</div>}
            </div>
            {rowElements.length > 0 && <dl className="ekoq-location-card-rows">{rowElements}</dl>}
        </article>
    );
}


/**
 * One action: an icon-only link or button, named by its label.
 *
 * @throws Error if the action has no label or icon, or has an unknown key.
 */
function renderAction(action: unknown, index: number): ReactElement {
    const values = typeof action === "object" && action !== null ? action as Record<string, unknown> : null;
    const actionLabel = values?.label;
    const actionIcon = values?.icon;
    if (!isFilled(actionLabel) || !isFilled(actionIcon)) {
        throw new Error("Every location card action needs a label and an icon");
    }
    for (const key of Object.keys(values!)) {
        if (!VALID_ACTION_KEYS.includes(key)) {
            throw new Error(`Unknown location card action key: ${key}`);
        }
    }
    const isLink = isFilled(values!.url);

    // The label names the icon-only control for screen readers and shows as a tooltip
    const allAttributes: Attributes = { class: "ekoq-location-card-action" };
    if (isLink) allAttributes.href = values!.url;
    else allAttributes.type = "button";
    allAttributes["aria-label"] = actionLabel;
    allAttributes.title = actionLabel;
    for (const [key, value] of Object.entries((values!.attributes as Attributes | null | undefined) ?? {})) {
        if (key === "class") allAttributes.class += " " + toText(value);
        else allAttributes[key] = value;
    }

    const Tag = isLink ? "a" : "button";
    return (
        <Tag key={index} {...toReactProps(allAttributes)}>
            <IconSpan icon={actionIcon as IconSource} />
        </Tag>
    );
}
