// The React twin of php/Accordion.php: same arguments, same HTML.

import type { ReactElement, ReactNode } from "react";
import { escapeHtml, isFilled, toReactProps, toText, type Attributes } from "./internal";


/** One collapsible item. */
export type AccordionItem = {
    /** The text of the item's trigger. */
    title: string;
    /** The panel's text, escaped: a string is one paragraph, a list one paragraph each. */
    content?: string | number | readonly (string | number)[] | null;
    /** Trusted markup inserted as given after the content: an HTML string or a React node. */
    html?: string | ReactNode;
    /** `true` to start with the item open. */
    open?: boolean;
};

export type AccordionProps = {
    /** The items, in order; at least one. Every item needs `content` or `html`. */
    items: AccordionItem[];
    /** `true` numbers the items ("1.", "2.", …). */
    numbered?: boolean;
    /** A name shared by every `<details>`, so only one item is open at a time. */
    name?: string | null;
    /** Extra attributes for the wrapper `<div>`. A "class" is added after `accordion`. */
    attributes?: Attributes;
};


/** Whether a value counts as given, as PHP's `isFilled()` here checks it: not `null`, "" or an empty array. */
function isGiven(value: unknown): boolean {
    return isFilled(value) && !(Array.isArray(value) && value.length === 0);
}


/**
 * A collapsible list, such as an FAQ (`.accordion`, see assets/css/components/accordion.css). Native `<details>`, no script.
 *
 *     <Accordion name="faq" items={[
 *         { title: "What is a pyranometer?", content: "An instrument that measures solar radiation.", open: true },
 *         { title: "Where can I buy one?", html: <p>Ask <a href="/contact">our team</a>.</p> },
 *     ]} />
 *
 * @throws Error if `items` is empty, or an item has no title or neither content nor html.
 */
export function Accordion({ items, numbered = false, name = null, attributes = {} }: AccordionProps): ReactElement {
    // Validate the items before building anything
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("An accordion needs at least one item");
    }
    for (const item of items) {
        if (typeof item !== "object" || item === null || Array.isArray(item) || !isGiven(item.title)) {
            throw new Error("Every accordion item needs a title");
        }
        if (!isGiven(item.content) && !isGiven(item.html)) {
            throw new Error(`The accordion item needs content or html: ${toText(item.title)}`);
        }
    }


    // Collect the wrapper's attributes: ours first, then the caller's, with their class added to ours
    const className = numbered === true ? "accordion accordion-numbered" : "accordion";
    const { className: extraClass, ...extra } = toReactProps(attributes);
    const wrapperProps = { ...extra, className: isGiven(extraClass) ? `${className} ${toText(extraClass)}` : className };

    // Build the wrapper with one `<details>` per item
    return (
        <div {...wrapperProps}>
            {items.map((item, index) => (
                <details className="accordion-item" name={isGiven(name) ? toText(name) : undefined} open={item.open === true} key={index}>
                    <summary className="accordion-trigger">
                        <span className="accordion-title">{toText(item.title)}</span>
                        <span className="accordion-icon" aria-hidden="true"></span>
                    </summary>
                    <Panel item={item} />
                </details>
            ))}
        </div>
    );
}


/** The panel of one item: the escaped paragraphs, then the trusted markup. */
function Panel({ item }: { item: AccordionItem }): ReactElement {
    const content = item.content ?? null;
    const paragraphs = (Array.isArray(content) ? content : [content]).filter(isGiven);
    const html = item.html;

    // An HTML string sits next to the escaped paragraphs, so the panel's inner HTML is built as a string
    if (typeof html === "string") {
        const inner = paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("") + html;
        return <div className="accordion-panel" dangerouslySetInnerHTML={{ __html: inner }} />;
    }
    return (
        <div className="accordion-panel">
            {paragraphs.map((paragraph, index) => <p key={index}>{toText(paragraph)}</p>)}
            {isGiven(html) && html}
        </div>
    );
}
