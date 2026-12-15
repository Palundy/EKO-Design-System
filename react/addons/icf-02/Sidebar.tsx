// The React twin of php/Addons/Icf02/Sidebar.php: same arguments, same HTML.

import type { ReactElement } from "react";
import type { IconSource } from "../../DesignSystem";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/** The keys a menu item accepts. */
const VALID_ITEM_KEYS = ["label", "url", "icon", "active"];

/** The keys a footer action accepts. */
const VALID_ACTION_KEYS = ["label", "icon", "url", "attributes"];


/** One link of the menu. */
export type SidebarItem = {
    /** The link text (e.g. "Calibrate"). */
    label: string;
    /** Where the link goes (e.g. "/calibrate"). */
    url: string;
    /** A bundled icon's name (e.g. "target-outline") or the URL of your own SVG icon. */
    icon?: IconSource | null;
    /** `true` for the link of the current page, which gets `aria-current="page"`. */
    active?: boolean;
};

/** An icon-only control in the footer: a link with a `url`, otherwise a `<button type="button">`. */
export type SidebarAction = {
    /** What the action does, read by screen readers and shown as a tooltip. */
    label: string;
    /** A bundled icon's name or the URL of your own SVG icon. */
    icon: IconSource;
    /** Makes the action a link. */
    url?: string | null;
    /** Extra attributes, e.g. `{ onClick: showFeedback }`. A "class" is added to the action's own. */
    attributes?: Attributes;
};

export type SidebarProps = {
    /**
     * The menu: an object of group label → items, or a list of item lists for groups without a label
     * (PHP's numeric keys; as in Python, an object key is always a label).
     */
    groups: Record<string, SidebarItem[]> | SidebarItem[][];
    /** The URL of the logo image at the top. It is used as given. */
    logo: string;
    /** The product name next to the logo, "ICF-02" by default. */
    title?: string;
    /** The logo's alternative text, "EKO" by default. */
    logoAlt?: string;
    /** Where the logo and product name link to, "/" by default. */
    url?: string;
    /** The first, bold line of the footer (e.g. "Unit 005"). */
    footerTitle?: string | null;
    /** The second, small line of the footer (e.g. "v5.6.0"). */
    footerDetail?: string | null;
    /** The last line of the footer: a state of the system (e.g. "Developer Mode"). */
    footerStatus?: string | null;
    /** Icon buttons on the right of the footer. */
    actions?: SidebarAction[];
    /** The accessible name of the menu's `<nav>`, "Main" by default. */
    label?: string;
    /** Extra attributes for the `<aside>`. A "class" is added to the component's own class. */
    attributes?: Attributes;
};


/**
 * The ICF-02 application's main menu: the logo and product name, the menu links in labelled groups, and an optional
 * footer with the unit's details and icon actions (`.icf02-sidebar`, see assets/addons/icf-02/css/components/sidebar.css).
 *
 *     <Sidebar
 *         logo="/images/eko-logo.svg"
 *         groups={{ Work: [{ label: "Home", url: "/", icon: "house-outline", active: true }] }}
 *         footerTitle="Unit 005"
 *         actions={[{ label: "Shut down", icon: "power-button-outline", url: "/power" }]}
 *     />
 *
 * @throws Error if `groups` is empty, a group has no items, an item has no label or url or an unknown key,
 * `logo` or `title` is empty, or an action has no label or icon or an unknown key.
 */
export function Sidebar({
    groups,
    logo,
    title = "ICF-02",
    logoAlt = "EKO",
    url = "/",
    footerTitle = null,
    footerDetail = null,
    footerStatus = null,
    actions = [],
    label = "Main",
    attributes = {},
}: SidebarProps): ReactElement {
    // Validate the arguments before building anything
    const groupEntries: [string | null, unknown][] = Array.isArray(groups)
        ? groups.map((items) => [null, items])
        : typeof groups === "object" && groups !== null ? Object.entries(groups) : [];
    if (groupEntries.length === 0) {
        throw new Error("A sidebar needs at least one group");
    }
    if (!isFilled(logo)) {
        throw new Error("A sidebar needs a logo");
    }
    if (!isFilled(title)) {
        throw new Error("A sidebar needs a title");
    }
    if (!Array.isArray(actions)) {
        throw new Error("The sidebar actions must be a list");
    }


    // Collect the aside's attributes, adding any extra class to the component's own
    const allAttributes: Attributes = { class: "icf02-sidebar" };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") allAttributes.class += " " + toText(value);
        else allAttributes[key] = value;
    }

    // The menu, one group at a time (validated in order, like PHP)
    const groupElements = groupEntries.map(([groupLabel, items], index) => renderGroup(groupLabel, items, index));

    // The footer, only when it has something to show
    const hasMeta = isFilled(footerTitle) || isFilled(footerDetail);
    const hasStatus = isFilled(footerStatus);
    const actionElements = actions.map((action, index) => renderAction(action, index));

    return (
        <aside {...toReactProps(allAttributes)}>
            <a className="icf02-sidebar-brand" href={toText(url)}>
                <img className="icf02-sidebar-logo" src={toText(logo)} alt={toText(logoAlt)} />
                <span className="icf02-sidebar-title">{toText(title)}</span>
            </a>
            <nav className="icf02-sidebar-nav" aria-label={toText(label)}>
                {groupElements}
            </nav>
            {(hasMeta || actions.length > 0 || hasStatus) && (
                <div className="icf02-sidebar-footer">
                    {hasMeta && (
                        <div className="icf02-sidebar-meta">
                            {isFilled(footerTitle) && <span className="icf02-sidebar-meta-title">{toText(footerTitle)}</span>}
                            {isFilled(footerDetail) && <span className="icf02-sidebar-meta-detail">{toText(footerDetail)}</span>}
                        </div>
                    )}
                    {actions.length > 0 && <div className="icf02-sidebar-actions">{actionElements}</div>}
                    {/* The system state goes last: it gets a full-width row, so a long state fits on one line */}
                    {hasStatus && <span className="icf02-sidebar-status">{toText(footerStatus)}</span>}
                </div>
            )}
        </aside>
    );
}


/**
 * One group: its optional label and its list of links. The label is shown, but hidden from screen readers,
 * because it also names the list (`aria-label`).
 *
 * @throws Error if the group has no items or one of its items is invalid.
 */
function renderGroup(groupLabel: string | null, items: unknown, index: number): ReactElement {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Every sidebar group needs at least one item");
    }
    const hasLabel = isFilled(groupLabel);
    return (
        <div key={index} className="icf02-sidebar-group">
            {hasLabel && <span className="icf02-sidebar-group-label" aria-hidden="true">{groupLabel}</span>}
            <ul className="icf02-sidebar-list" aria-label={hasLabel ? groupLabel! : undefined}>
                {items.map((item, itemIndex) => renderItem(item, itemIndex))}
            </ul>
        </div>
    );
}


/**
 * One menu item: a link with an optional icon, marked as the current page when it is active.
 *
 * @throws Error if the item is not an object, has no label or url, or has an unknown key.
 */
function renderItem(item: unknown, index: number): ReactElement {
    // Validate the item
    const values = asObject(item);
    const itemLabel = values?.label;
    if (!isFilled(itemLabel)) {
        throw new Error("Every sidebar item needs a label");
    }
    const itemUrl = values!.url;
    if (!isFilled(itemUrl)) {
        throw new Error("Every sidebar item needs a url");
    }
    for (const key of Object.keys(values!)) {
        if (!VALID_ITEM_KEYS.includes(key)) {
            throw new Error(`Unknown sidebar item key: ${key}`);
        }
    }
    const icon = values!.icon;

    return (
        <li key={index}>
            <a className="icf02-sidebar-link" href={toText(itemUrl)} aria-current={values!.active === true ? "page" : undefined}>
                {isFilled(icon) && <IconSpan icon={icon as IconSource} />}
                {toText(itemLabel)}
            </a>
        </li>
    );
}


/**
 * One footer action: an icon-only link or button, named by its label.
 *
 * @throws Error if the action is not an object, has no label or icon, or has an unknown key.
 */
function renderAction(action: unknown, index: number): ReactElement {
    // Validate the action
    const values = asObject(action);
    const actionLabel = values?.label;
    const actionIcon = values?.icon;
    if (!isFilled(actionLabel) || !isFilled(actionIcon)) {
        throw new Error("Every sidebar action needs a label and an icon");
    }
    for (const key of Object.keys(values!)) {
        if (!VALID_ACTION_KEYS.includes(key)) {
            throw new Error(`Unknown sidebar action key: ${key}`);
        }
    }
    const isLink = isFilled(values!.url);


    // The label names the icon-only control for screen readers and shows as a tooltip
    const allAttributes: Attributes = { class: "icf02-sidebar-action" };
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


/** The value as an object of keys, or `null` when it is not one (PHP's `is_array()` for an item or action). */
function asObject(value: unknown): Record<string, unknown> | null {
    return typeof value === "object" && value !== null ? value as Record<string, unknown> : null;
}
