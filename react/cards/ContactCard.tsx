// The React twin of php/Cards/ContactCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import type { IconSource } from "../DesignSystem";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../internal";


/** The icon shown before the email address. */
const EMAIL_ICON = "envelope-outline";

/** The icon shown before the phone number. */
const PHONE_ICON = "call-outline";

/** The icon shown before the website. */
const WEBSITE_ICON = "internet-outline";


export type ContactCardProps = {
    /** The first line, shown in bold (usually the person's name). */
    first: string;
    /** The second line (e.g., the company). */
    second?: string | null;
    /** The third line (e.g., the job title). */
    third?: string | null;
    /** The email address. Without it, the email row and its icon are left out. */
    email?: string | null;
    /** The phone number. Without it, the phone row and its icon are left out. */
    phone?: string | null;
    /** The website, shown as text (e.g., "www.eko-instruments.com"). Without it, the website row is left out. */
    website?: string | null;
    /** The URL of a photo, shown left of the details. Without it, the card has no image. */
    image?: string | null;
    /** The image's alt text. Defaults to `first`. */
    imageAlt?: string | null;
    /** The label of the outlined button at the bottom of the card. Without it, the card has no button. */
    button?: string | null;
    /** A bundled icon's name or the URL of your own SVG icon, shown before the button label. Only used with `button`. */
    buttonIcon?: IconSource | null;
    /** Extra attributes for the button, e.g. `{ id: "contact-palau", onClick: call }`. `class` and `type` cannot be changed. */
    buttonAttributes?: Attributes;
};


/**
 * A contact card (`.contact-card`, see assets/css/components/contact-card.css). Every part except the first line is
 * optional and is left out when not given.
 *
 *     <ContactCard first="Palau van Helden" second="EKO Instruments B.V." email="info@eko-instruments.com" />
 *     <ContactCard first="Sales" phone="+31 70 3050117" button="Call us" buttonIcon="call-outline" />
 *
 * @throws Error if `first` is empty.
 */
export function ContactCard({
    first, second = null, third = null, email = null, phone = null, website = null, image = null, imageAlt = null,
    button = null, buttonIcon = null, buttonAttributes = {},
}: ContactCardProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(first)) {
        throw new Error("A contact card needs a first line");
    }

    // The secondary details (email, phone and website): rows without a value are left out,
    // and so is the whole block when no row has a value
    const secondaryDetails = ([
        ["email", email, EMAIL_ICON],
        ["phone", phone, PHONE_ICON],
        ["website", website, WEBSITE_ICON],
    ] as const).filter(([, value]) => isFilled(value));

    return (
        <div className="contact-card">
            <div className="card-header">
                {isFilled(image) && (
                    <div className="card-image"><img src={toText(image)} alt={toText(imageAlt ?? first)} /></div>
                )}
                <div className="card-contact-details">
                    <div className="card-contact-details-primary">
                        <div className="card-contact-details-first">{first}</div>
                        {isFilled(second) && <div className="card-contact-details-second">{second}</div>}
                        {isFilled(third) && <div className="card-contact-details-third">{third}</div>}
                    </div>
                    {secondaryDetails.length > 0 && (
                        <div className="card-contact-details-secondary">
                            {secondaryDetails.map(([kind, value, icon]) => {
                                // Websites open in a new tab, `noopener` keeps that page from controlling this one
                                const isWebsite = kind === "website";
                                return (
                                    <div key={kind} className={`card-contact-details-${kind}`}>
                                        <IconSpan icon={icon} />
                                        {" "}
                                        <a
                                            className="link"
                                            href={detailHref(kind, toText(value))}
                                            target={isWebsite ? "_blank" : undefined}
                                            rel={isWebsite ? "noopener" : undefined}
                                        >
                                            {value}
                                        </a>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            {isFilled(button) && renderButton(toText(button), buttonIcon, buttonAttributes)}
        </div>
    );
}


/**
 * Builds the link target of a secondary detail, so the shown text can stay as the caller wrote it.
 * - "email": `mailto:` followed by the address.
 * - "phone": `tel:` followed by the number without spaces, dashes or brackets; for international numbers the "(0)"
 *   trunk prefix is dropped (e.g., "+31 (0)6 1234" becomes "tel:+3161234").
 * - "website": the URL as given when it starts with "http://" or "https://", otherwise "https://" is put in front.
 */
function detailHref(kind: "email" | "phone" | "website", value: string): string {
    // Strip the same characters as PHP's trim(), so the link targets stay identical
    value = value.replace(/^[ \t\n\r\0\x0B]+|[ \t\n\r\0\x0B]+$/g, "");
    switch (kind) {
        case "email":
            return `mailto:${value}`;
        case "phone":
            if (value.startsWith("+")) {
                value = value.split("(0)").join("");
            }
            return "tel:" + value.replace(/(?!^\+)[^0-9]/g, "");
        default:
            return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    }
}

/** Builds the outlined button at the bottom of the card. `class` and `type` in `attributes` are ignored. */
function renderButton(label: string, icon: IconSource | null, attributes: Attributes | null | undefined): ReactElement {
    const extra = Object.fromEntries(
        Object.entries(attributes ?? {}).filter(([key]) => key !== "class" && key !== "type")
    );
    const showIcon = isFilled(icon);
    return (
        <button {...toReactProps(extra)} type="button" className="card-button btn negative">
            {showIcon && <IconSpan icon={icon!} />}
            {showIcon ? ` ${label}` : label}
        </button>
    );
}
