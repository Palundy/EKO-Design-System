"use client";

// The React twin of php/Navigation/DocsNav.php: same arguments, same HTML.

import { useEffect, useRef, type ReactElement } from "react";
import { enhanceDocsNav, type DocsNav as DocsNavControls } from "../../assets/js/components/docs-nav.js";
import { isFilled, toReactProps, toText, type Attributes } from "../internal";


/** The keys a top-level item (a group) accepts. */
const VALID_GROUP_KEYS = ["label", "url", "number", "active", "open", "items"];

/** The keys a link inside a group accepts. */
const VALID_LINK_KEYS = ["label", "url", "number", "active"];

/** The keys a metadata value given as an object accepts. */
const VALID_METADATA_KEYS = ["text", "url"];


/** A link inside a section. */
export type DocsNavLink = {
    /** The sub-section's name. */
    label: string;
    /** Where the link goes, usually a section on the page (e.g. "#how-to-use"). */
    url: string;
    /** A number shown before the label (e.g. "1.1"). */
    number?: string | number | null;
    /** `true` for the link of the current page, which gets `aria-current="page"`. */
    active?: boolean;
};

/** A section: a link, optionally with sub-sections that fold. */
export type DocsNavGroup = DocsNavLink & {
    /** The section's sub-sections. A section with items gets a button that folds them. */
    items?: DocsNavLink[] | null;
    /** `false` to start with the section folded. Sections start open. */
    open?: boolean;
};

/** A footer value: text, or text with a link (e.g. a `mailto:` link). */
export type DocsNavMetadataValue = string | number | { text: string | number; url?: string | null };

export type DocsNavProps = {
    /** The sections, in order. */
    items: DocsNavGroup[];
    /** The URL of a logo image at the top. It is used as given. */
    logo?: string | null;
    /** The logo's alternative text, "EKO" by default. */
    logoAlt?: string;
    /** Where the logo links to, "/" by default. */
    url?: string;
    /** A small title under the logo (e.g. "Dev handoff · EKO Library 2027"). */
    title?: string | null;
    /** The footer lines, in order: an object of label: value (shown as "Label: value"), or an array of values without a label. */
    metadata?: Record<string, DocsNavMetadataValue> | DocsNavMetadataValue[];
    /** `false` to leave out the filter. It is shown by default. */
    search?: boolean;
    /** The filter's placeholder and accessible name, "Find a section" by default. */
    searchPlaceholder?: string;
    /** `false` to leave out the "Collapse all" button. It is shown by default when a section has sub-sections. */
    collapseAll?: boolean;
    /** `false` to stop marking the link of the section in view. */
    scrollSpy?: boolean;
    /** The accessible name of the navigation and the text of the menu button on small screens, "Contents" by default. */
    label?: string;
    /** The id of the navigation, "docs-nav" by default. The ids of its parts are built from it. */
    id?: string;
    /** Extra attributes for the `<aside>`, e.g. `{ "data-empty-text": "Nothing for “{query}”." }`. A "class" is added after `docs-nav`. */
    attributes?: Attributes;
};


/** Whether a value counts as given, as PHP's `isFilled()` here checks it: not `null`, "" or an empty array. */
function isGiven(value: unknown): boolean {
    return isFilled(value) && !(Array.isArray(value) && value.length === 0);
}

/** Whether a value is a PHP array: an array or a plain object. */
function isArrayLike(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}


/** The chevron of the disclosure buttons, pointing down; the CSS turns it to the right for a folded group. */
function Chevron(): ReactElement {
    return (
        <svg className="docs-nav-chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
    );
}

/** Checks that a section or sub-section has a label and a url, and only known keys. */
function validateItem(item: unknown, validKeys: string[]): asserts item is Record<string, unknown> {
    if (!isArrayLike(item) || !isGiven(item.label)) {
        throw new Error("Every docs navigation item needs a label");
    }
    if (!isGiven(item.url)) {
        throw new Error("Every docs navigation item needs a url");
    }
    for (const key of Object.keys(item)) {
        if (!validKeys.includes(key)) {
            throw new Error(`Unknown docs navigation item key: ${key}`);
        }
    }
}

/** One link: its optional number and its label, marked as the current page when it is active. */
function renderLink(item: Record<string, unknown>): ReactElement {
    return (
        <a className="docs-nav-link" href={toText(item.url)} aria-current={item.active === true ? "page" : undefined}>
            {isGiven(item.number) && <span className="docs-nav-number">{toText(item.number)}</span>}
            <span className="docs-nav-label">{toText(item.label)}</span>
        </a>
    );
}

/** One section: its heading link, and its folding list of sub-sections when it has them. */
function renderGroup(item: unknown, bodyId: string, key: number): ReactElement {
    validateItem(item, VALID_GROUP_KEYS);
    const children = item.items ?? [];
    if (!Array.isArray(children)) {
        throw new Error("The items of a docs navigation item must be a list");
    }

    const hasChildren = children.length > 0;
    const open = (item.open ?? true) !== false;
    const links = children.map((child, index) => {
        validateItem(child, VALID_LINK_KEYS);
        return <li key={index}>{renderLink(child)}</li>;
    });
    return (
        <li className="docs-nav-group" key={key}>
            <div className="docs-nav-group-head">
                {renderLink(item)}
                {hasChildren && (
                    <button type="button" className="docs-nav-disclosure" aria-expanded={open ? "true" : "false"} aria-controls={bodyId} aria-label={toText(item.label)}>
                        <Chevron />
                    </button>
                )}
            </div>
            {hasChildren && (
                <div className="docs-nav-group-body" id={bodyId}>
                    <ul className="docs-nav-sublist">{links}</ul>
                </div>
            )}
        </li>
    );
}

/** One footer line: an optional label and a text or a link. */
function renderMetadata(metaLabel: string | null, value: unknown, key: number): ReactElement {
    let text: unknown;
    let link: unknown;
    if (isArrayLike(value)) {
        for (const valueKey of Object.keys(value)) {
            if (!VALID_METADATA_KEYS.includes(valueKey)) {
                throw new Error(`Unknown docs navigation metadata key: ${valueKey}`);
            }
        }
        text = value.text ?? null;
        link = value.url ?? null;
    } else {
        text = value;
        link = null;
    }
    if (!isGiven(text)) {
        throw new Error("Every docs navigation metadata entry needs a text");
    }

    return (
        <li key={key}>
            {isGiven(metaLabel) && <span className="docs-nav-meta-label">{toText(metaLabel)}</span>}
            {isGiven(metaLabel) && " "}
            {isGiven(link) ? <a className="docs-nav-meta-link" href={toText(link)}>{toText(text)}</a> : toText(text)}
        </li>
    );
}


/**
 * The contents column of a documentation page: numbered sections that fold open and closed, a filter, a
 * "Collapse all" button and a footer with metadata (`.docs-nav`, see assets/css/components/docs-nav.css).
 * React renders it once; assets/js/components/docs-nav.js then folds, filters and marks the section in view.
 *
 *     <DocsNav
 *         logo="/images/eko-q.svg"
 *         title="Dev handoff · EKO Library 2027"
 *         items={[
 *             { label: "Getting started", url: "#s1", number: "1.0", items: [
 *                 { label: "How to use", url: "#s1-1", number: "1.1" },
 *             ] },
 *         ]}
 *         metadata={{ "Source": "EKO Library 2027 (Figma)", "Contact": { text: "design@eko-instruments.com", url: "mailto:design@eko-instruments.com" } }}
 *     />
 *
 * @throws Error if `items` is empty, an item has no label or url or an unknown key, a metadata entry has no text or
 * an unknown key, or `id` is empty.
 */
export function DocsNav({
    items,
    logo = null,
    logoAlt = "EKO",
    url = "/",
    title = null,
    metadata = [],
    search = true,
    searchPlaceholder = "Find a section",
    collapseAll = true,
    scrollSpy = true,
    label = "Contents",
    id = "docs-nav",
    attributes = {},
}: DocsNavProps): ReactElement {
    const navRef = useRef<HTMLElement>(null);
    const controlsRef = useRef<DocsNavControls | null>(null);

    // Make it work once it is on the page, and undo that when it leaves
    useEffect(() => {
        const controls = enhanceDocsNav(navRef.current!);
        controlsRef.current = controls;
        return () => {
            controls.destroy();
            controlsRef.current = null;
        };
    }, []);

    // After every render: pick up groups, links and sections that were added or removed
    useEffect(() => {
        controlsRef.current?.update();
    });


    // Validate the arguments before building anything
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("A docs navigation needs at least one item");
    }
    if (!isGiven(id)) {
        throw new Error("A docs navigation needs an id");
    }
    if (!isArrayLike(metadata)) {
        throw new Error("The docs navigation metadata must be a list");
    }


    // Collect the aside's attributes: ours first, then the caller's, with their class added to ours
    const { className: extraClass, ...extra } = toReactProps(attributes);
    const asideProps = {
        id: toText(id),
        "data-docs-nav": "",
        "data-scroll-spy": scrollSpy === true ? undefined : "false",
        ...extra,
        className: isGiven(extraClass) ? `docs-nav ${toText(extraClass)}` : "docs-nav",
    };
    const panelId = `${toText(id)}-panel`;
    const listId = `${toText(id)}-list`;

    // Build the sections, then the footer lines (in this order, so errors come in the same order as in PHP)
    const hasGroups = items.some((item) => isArrayLike(item) && isGiven((item as Record<string, unknown>).items));
    const groups = items.map((item, index) => renderGroup(item, `${toText(id)}-group-${index + 1}`, index));
    const entries: [string | null, unknown][] = Array.isArray(metadata)
        ? metadata.map((value) => [null, value])
        : Object.entries(metadata);
    const lines = entries.map(([metaLabel, value], index) => renderMetadata(metaLabel, value, index));

    return (
        <aside ref={navRef} {...asideProps}>
            <button type="button" className="docs-nav-menu-button" aria-controls={panelId} aria-expanded="false">{toText(label)}</button>
            <div className="docs-nav-panel" id={panelId}>
                {(isGiven(logo) || isGiven(title)) && (
                    <div className="docs-nav-header">
                        {isGiven(logo) && <a className="docs-nav-logo" href={toText(url)}><img src={toText(logo)} alt={toText(logoAlt)} /></a>}
                        {isGiven(title) && <span className="docs-nav-title">{toText(title)}</span>}
                    </div>
                )}
                {search === true && (
                    <div className="docs-nav-search">
                        <input type="search" className="docs-nav-filter" placeholder={toText(searchPlaceholder)} aria-label={toText(searchPlaceholder)} aria-controls={listId} />
                    </div>
                )}
                {collapseAll === true && hasGroups && (
                    <div className="docs-nav-tools"><button type="button" className="docs-nav-toggle-all">Collapse all</button></div>
                )}
                <nav className="docs-nav-groups" id={listId} aria-label={toText(label)}>
                    <ul className="docs-nav-list">{groups}</ul>
                    <p className="docs-nav-empty" hidden></p>
                </nav>
                {lines.length > 0 && (
                    <footer className="docs-nav-footer"><ul className="docs-nav-meta">{lines}</ul></footer>
                )}
            </div>
        </aside>
    );
}
