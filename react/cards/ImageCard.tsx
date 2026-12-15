// The React twin of php/Cards/ImageCard.php: same arguments, same HTML.
// Shared parts of the image cards (ApplicationCard, IndustryCard, ArticleCard). Not exported from react/index.ts.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";


/** Heading levels accepted for the card title (`<h2>` to `<h6>`). */
const VALID_HEADING_LEVELS = [2, 3, 4, 5, 6];

/** A heading level accepted for an image card's title. */
export type ImageCardHeadingLevel = 2 | 3 | 4 | 5 | 6;


/**
 * Checks the arguments every image card shares, as PHP's `ImageCard::validate()`.
 *
 * @throws Error if `title` is empty or `headingLevel` is not an integer from 2 to 6.
 */
export function validateImageCard(title: unknown, headingLevel: unknown): void {
    if (!isFilled(title)) {
        throw new Error("An image card needs a title");
    }
    // Strict, like PHP's in_array(…, true): only the integers themselves
    if (typeof headingLevel !== "number" || !VALID_HEADING_LEVELS.includes(headingLevel)) {
        throw new Error(`Invalid image card heading level: ${toText(headingLevel)}`);
    }
}


/**
 * The image area. `image: null` shows the grey placeholder, `image: false` leaves the area out (a text-only card).
 * The alt text defaults to empty, because the title next to the image already says what it shows.
 */
export function CardImage({ image, imageAlt }: { image: string | null | false | undefined; imageAlt: string | null | undefined }): ReactElement | null {
    if (image === false) return null;
    return (
        <div className="card-image">
            {isFilled(image) && <img src={toText(image)} alt={imageAlt ?? ""} loading="lazy" />}
        </div>
    );
}

/** The title as an `<h2>`–`<h6>`, its text a link when `url` is given. */
export function CardTitle({ title, headingLevel, url = null }: { title: string; headingLevel: number; url?: string | null }): ReactElement {
    const Heading = `h${headingLevel}` as "h3";
    return (
        <Heading className="card-title">
            {isFilled(url) ? <a href={toText(url)}>{title}</a> : title}
        </Heading>
    );
}

/** The description, or nothing when there is none. */
export function CardDescription({ description }: { description: string | null | undefined }): ReactElement | null {
    if (!isFilled(description)) return null;
    return <p className="card-description">{description}</p>;
}
