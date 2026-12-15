// The React twin of php/Cards/ArticleCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { IconSpan, isFilled, toText } from "../internal";
import { CardDescription, CardImage, CardTitle, validateImageCard, type ImageCardHeadingLevel } from "./ImageCard";


/**
 * The share buttons, in display order: [label, share URL pattern, icon].
 * In the pattern, `{url}` is replaced by the article URL and `{title}` by the title, both URL-encoded.
 */
const SHARE_TARGETS = [
    ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url={url}", "linkedin-alt-monochrome"],
    ["X", "https://twitter.com/intent/tweet?url={url}&text={title}", "twitter-monochrome"],
    ["Facebook", "https://www.facebook.com/sharer/sharer.php?u={url}", "facebook-f-monochrome"],
    ["email", "mailto:?subject={title}&body={url}", "envelope-outline"],
] as const;

/** The accepted values of `link`: what links to the article. */
const LINKS = ["title", "card"] as const;


export type ArticleCardProps = {
    /** The article title. It is cut off after three lines. */
    title: string;
    /** The article URL. The title links to it, and the share buttons share it (use a full URL with `https://` then). */
    url?: string | null;
    /** The category shown above the title (e.g., "Instruments"). It is shown in capitals. */
    tag?: string | null;
    /** A short text under the title. It is cut off after three lines. */
    description?: string | null;
    /** The image URL. `null` (default) shows the grey placeholder, `false` leaves the image area out (a text-only card). */
    image?: string | null | false;
    /** The image's alt text. Defaults to empty, because the title already describes the image. */
    imageAlt?: string | null;
    /** The reading time, shown as written (e.g., "6 minutes read"). */
    readTime?: string | null;
    /** `true` adds share buttons for LinkedIn, X, Facebook and email. Requires `url`. */
    share?: boolean;
    /** The heading level of the title: 3 (default), or 2 to 6 to fit the page outline. */
    headingLevel?: ImageCardHeadingLevel;
    /** What links to the article: "title" (default) or "card" (the whole card, `.article-card-clickable`). "card" requires `url`. */
    link?: (typeof LINKS)[number];
};


/**
 * A blog or news card (`.article-card`, see assets/css/components/image-card.css): a photo, a category tag, a title,
 * a description, and a footer with the reading time and share buttons.
 *
 *     <ArticleCard title="How to choose the right pyranometer" url="https://www.eko-instruments.com/blog/…"
 *         tag="Instruments" readTime="6 minutes read" share />
 *
 * @throws Error if `title` is empty, `headingLevel` or `link` is not accepted, or `share` or `link: "card"` is used without a `url`.
 */
export function ArticleCard({
    title, url = null, tag = null, description = null, image = null, imageAlt = null, readTime = null,
    share = false, headingLevel = 3, link = "title",
}: ArticleCardProps): ReactElement {
    // Validate the arguments before building anything
    validateImageCard(title, headingLevel);
    if (share && !isFilled(url)) {
        throw new Error(`Sharing an article card needs its url: ${toText(title)}`);
    }
    if (!(LINKS as readonly unknown[]).includes(link)) {
        throw new Error(`Invalid article card link: ${toText(link)}`);
    }
    if (link === "card" && !isFilled(url)) {
        throw new Error(`A clickable article card needs its url: ${toText(title)}`);
    }

    // Build the card: image, then the body with the tag, title and description,
    // and the footer with the reading time and the share buttons when there is something to show
    return (
        <article className={link === "card" ? "article-card article-card-clickable" : "article-card"}>
            <CardImage image={image} imageAlt={imageAlt} />
            <div className="card-body">
                {isFilled(tag) && <span className="card-tag">{tag}</span>}
                <CardTitle title={title} headingLevel={headingLevel} url={url} />
                <CardDescription description={description} />
                {(isFilled(readTime) || share) && (
                    <div className="card-footer">
                        <span className="card-read-time">{readTime ?? ""}</span>
                        {share && <ShareButtons url={toText(url)} title={toText(title)} />}
                    </div>
                )}
            </div>
        </article>
    );
}


/** The list of share buttons. */
function ShareButtons({ url, title }: { url: string; title: string }): ReactElement {
    return (
        <ul className="card-share" aria-label="Share this article">
            {SHARE_TARGETS.map(([label, pattern, icon]) => {
                const href = pattern.replace("{url}", rawUrlEncode(url)).replace("{title}", rawUrlEncode(title));
                const isEmail = label === "email";
                return (
                    <li key={label}>
                        <a
                            className="card-share-button"
                            href={href}
                            aria-label={isEmail ? "Share by email" : `Share on ${label}`}
                            target={isEmail ? undefined : "_blank"}
                            rel={isEmail ? undefined : "noopener"}
                        >
                            <IconSpan icon={icon} />
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}

/** URL-encodes a value as PHP's `rawurlencode()` does: everything except letters, digits and `-_.~`. */
function rawUrlEncode(value: string): string {
    return encodeURIComponent(value).replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}
