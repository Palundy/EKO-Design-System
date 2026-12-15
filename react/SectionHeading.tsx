// The React twin of php/SectionHeading.php: same arguments, same HTML.

import { createElement, type ReactElement } from "react";
import { isFilled, toText } from "./internal";


/** The heading levels accepted by `headingLevel`. */
const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


export type SectionHeadingProps = {
    /** The heading text. */
    title: string;
    /** The text of an optional "Learn more →" style link next to the title. Needs `linkUrl`. */
    link?: string | null;
    /** Where the link goes. */
    linkUrl?: string | null;
    /** The heading element: 1 to 6 for `<h1>` to `<h6>`, 2 by default. It must be an integer. */
    headingLevel?: number;
};


/**
 * A section title with an optional action link (`.section-heading`, see assets/css/components/section-heading.css).
 *
 *     <SectionHeading title="Products" link="View all" linkUrl="/products" />
 *
 * @throws Error if `title` is empty, `headingLevel` is not accepted, or `link` is given without `linkUrl`.
 */
export function SectionHeading({ title, link = null, linkUrl = null, headingLevel = 2 }: SectionHeadingProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(title)) {
        throw new Error("A section heading needs a title");
    }
    if (!VALID_HEADING_LEVELS.includes(headingLevel) || !Number.isInteger(headingLevel)) {
        throw new Error(`Invalid section heading level: ${toText(headingLevel)}`);
    }
    const hasLink = isFilled(link);
    if (hasLink && !isFilled(linkUrl)) {
        throw new Error(`The section heading link needs a linkUrl: ${toText(link)}`);
    }


    // Build the title, followed by the optional link
    return (
        <div className="section-heading">
            {createElement(`h${headingLevel}`, { className: "section-heading-title" }, toText(title))}
            {hasLink && (
                <a className="link link-action" href={toText(linkUrl)}>{toText(link)} <span aria-hidden="true">→</span></a>
            )}
        </div>
    );
}
