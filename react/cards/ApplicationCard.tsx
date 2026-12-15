// The React twin of php/Cards/ApplicationCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";
import { CardDescription, CardImage, CardTitle, validateImageCard, type ImageCardHeadingLevel } from "./ImageCard";


export type ApplicationCardProps = {
    /** The application name. */
    title: string;
    /** A short text under the title. */
    description?: string | null;
    /** The image URL. `null` (default) shows the grey placeholder, `false` leaves the image area out (a text-only card). */
    image?: string | null | false;
    /** The image's alt text. Defaults to empty, because the title already describes the image. */
    imageAlt?: string | null;
    /** The text of the link at the bottom of the card (e.g., "Learn More"). An arrow is added after it. */
    cta?: string | null;
    /** Where the link goes. Required when `cta` is given. */
    ctaUrl?: string | null;
    /** The heading level of the title: 3 (default), or 2 to 6 to fit the page outline. */
    headingLevel?: ImageCardHeadingLevel;
};


/**
 * An application card (`.application-card`, see assets/css/components/image-card.css):
 * a photo, a title, a description and a "Learn More →" link.
 *
 *     <ApplicationCard title="Solar Energy" description="Resource assessment…" image="/assets/images/solar-energy.jpg"
 *         cta="Learn More" ctaUrl="/applications/solar-energy" />
 *
 * @throws Error if `title` is empty, `headingLevel` is not accepted, or `cta` is given without `ctaUrl`.
 */
export function ApplicationCard({ title, description = null, image = null, imageAlt = null, cta = null, ctaUrl = null, headingLevel = 3 }: ApplicationCardProps): ReactElement {
    // Validate the arguments before building anything
    validateImageCard(title, headingLevel);
    if (isFilled(cta) && !isFilled(ctaUrl)) {
        throw new Error(`The application card link needs a ctaUrl: ${toText(cta)}`);
    }

    // Build the card: image, then the body with the title, description and link
    return (
        <article className="application-card">
            <CardImage image={image} imageAlt={imageAlt} />
            <div className="card-body">
                <CardTitle title={title} headingLevel={headingLevel} />
                <CardDescription description={description} />
                {isFilled(cta) && (
                    <a className="card-cta link link-action" href={toText(ctaUrl)}>
                        {`${toText(cta)} `}<span aria-hidden="true">→</span>
                    </a>
                )}
            </div>
        </article>
    );
}
