// The React twin of php/Cards/IndustryCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";
import { CardDescription, CardImage, CardTitle, validateImageCard, type ImageCardHeadingLevel } from "./ImageCard";


export type IndustryCardProps = {
    /** The industry name. */
    title: string;
    /** A short text under the title. */
    description?: string | null;
    /** The image URL. `null` (default) shows the grey placeholder, `false` leaves the image area out (a text-only card). */
    image?: string | null | false;
    /** The image's alt text. Defaults to empty, because the title already describes the image. */
    imageAlt?: string | null;
    /** Where the card links to. With a URL the whole card is clickable (`<a class="industry-card">`). */
    url?: string | null;
    /** The heading level of the title: 3 (default), or 2 to 6 to fit the page outline. */
    headingLevel?: ImageCardHeadingLevel;
};


/**
 * A wide industry card (`.industry-card`, see assets/css/components/image-card.css): a photo, a large title and a
 * blue description. With a `url`, the whole card is a link, otherwise it is an `<article>`.
 *
 *     <IndustryCard title="Solar Energy" image="/assets/images/solar-energy.jpg" url="/industries/solar-energy" />
 *
 * @throws Error if `title` is empty or `headingLevel` is not accepted.
 */
export function IndustryCard({ title, description = null, image = null, imageAlt = null, url = null, headingLevel = 3 }: IndustryCardProps): ReactElement {
    // Validate the arguments before building anything
    validateImageCard(title, headingLevel);

    const content = (
        <>
            <CardImage image={image} imageAlt={imageAlt} />
            <div className="card-body">
                <CardTitle title={title} headingLevel={headingLevel} />
                <CardDescription description={description} />
            </div>
        </>
    );

    // Build the card as a link when there is a URL, otherwise as an article
    return isFilled(url)
        ? <a className="industry-card" href={toText(url)}>{content}</a>
        : <article className="industry-card">{content}</article>;
}
