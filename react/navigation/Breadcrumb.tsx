// The React twin of php/Navigation/Breadcrumb.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";


export type BreadcrumbProps = {
    /**
     * The trail, in order. In an object, each entry is label: URL (a link), or label: `null` (no link).
     * An array holds labels without links. The last entry is marked as the current page, with or without a URL.
     */
    items: Record<string, string | null> | readonly string[];
    /** The accessible name of the navigation landmark, read out by screen readers. Defaults to "Breadcrumb". */
    label?: string;
};


/**
 * The trail to the current page (`.breadcrumb`, see assets/css/components/breadcrumb.css).
 *
 *     <Breadcrumb items={{ "Home": "/", "Pyranometers": "/pyranometers", "MS-80SH": "/products/ms-80sh", "Talk to an Expert": null }} />
 *
 * @throws Error if `items` is empty.
 */
export function Breadcrumb({ items, label = "Breadcrumb" }: BreadcrumbProps): ReactElement {
    // Read the trail like PHP's foreach: an object gives label => URL, an array gives labels without a URL
    const entries: [unknown, unknown][] = Array.isArray(items)
        ? items.map((text) => [text, null])
        : Object.entries(items ?? {});

    // Validate the arguments before building anything
    if (entries.length === 0) {
        throw new Error("A breadcrumb needs at least one item");
    }


    // Build the list: links for the trail, the last item marked as the current page
    const lastIndex = entries.length - 1;
    return (
        <nav className="breadcrumb" aria-label={toText(label)}>
            <ol>
                {entries.map(([text, url], index) => {
                    const current = index === lastIndex ? "page" : undefined;
                    return isFilled(url)
                        ? <li key={index}><a href={toText(url)} aria-current={current}>{toText(text)}</a></li>
                        : <li key={index} aria-current={current}>{toText(text)}</li>;
                })}
            </ol>
        </nav>
    );
}
