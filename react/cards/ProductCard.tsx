// The React twin of php/Cards/ProductCard.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";


/** A table cell's value. */
type Cell = string | number | boolean;

/** One table row: a value (shown next to its name or index) or a list of cells. */
type TableRow = Cell | Cell[];


export type ProductCardProps = {
    /** The product name, shown in large bold text. */
    title: string;
    /** A short tag shown above the title (e.g., "Class A"). */
    label?: string | null;
    /** A short text shown under the title. */
    description?: string | null;
    /** The image URL (e.g., "assets/images/ms80sh.png"). Without it, the card has no image area. */
    image?: string | null;
    /** The image's alt text. Defaults to `title`. */
    imageAlt?: string | null;
    /**
     * The specification rows, as an object of name => value (e.g., `{ "Warranty": "5 years" }`) or as a list of rows,
     * each a list of cells (e.g., `[["Warranty", "5 years"], ["Warranty", "10 years (extended)"]]`).
     * An object value that is a list is used as the row's cells. Without rows, the table is left out.
     */
    table?: Record<string, TableRow> | TableRow[] | null;
    /** The call-to-action text shown at the bottom of the card. */
    cta?: string | null;
    /** Where the call to action links to. With a URL the call to action is an `<a>`, without one a `<div>`. */
    ctaUrl?: string | null;
};


/**
 * A product card (`.product-card`, see assets/css/components/product-card.css). Every part except the title is
 * optional and is left out when not given.
 *
 *     <ProductCard title="MS-80SH" label="Class A" image="assets/images/ms80sh.png"
 *         table={{ "ISO 9060:2018": "spectrally flat, Class A", "Warranty": "5 years" }}
 *         cta="View product" ctaUrl="/products/ms-80sh" />
 *
 * @throws Error if `title` is empty, or a table row is not a string, number or list of cells.
 */
export function ProductCard({ title, label = null, description = null, image = null, imageAlt = null, table = [], cta = null, ctaUrl = null }: ProductCardProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(title)) {
        throw new Error("A product card needs a title");
    }

    // Build the table first, as it may throw on an invalid row
    const rows = table ? (Array.isArray(table) ? [...table.entries()] : Object.entries(table)) : [];
    const tableElement = rows.length > 0 ? renderTable(rows) : null;

    // Build the card from top to bottom, skipping the parts that were not given
    return (
        <div className="product-card">
            {isFilled(image) && (
                <div className="card-image"><img src={toText(image)} alt={toText(imageAlt ?? title)} /></div>
            )}
            {isFilled(label) && <div className="card-label">{label}</div>}
            <div className="card-title">{title}</div>
            {isFilled(description) && <div className="card-description">{description}</div>}
            {tableElement}
            {isFilled(cta) && renderCta(toText(cta), ctaUrl)}
        </div>
    );
}


/**
 * Builds the specification table from its rows, read like PHP's `foreach ($table as $name => $value)`.
 *
 * @throws Error if a row is not a string, number or list of cells.
 */
function renderTable(rows: [string | number, unknown][]): ReactElement {
    const body = rows.map(([name, value], index) => {
        // A list row gives its own cells, a name => value row gives two cells
        // (an object counts as a list of its values, as PHP's is_array() accepts any array)
        let cells: unknown[];
        if (Array.isArray(value)) {
            cells = value;
        } else if (typeof value === "object" && value !== null) {
            cells = Object.values(value);
        } else if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
            cells = [name, value];
        } else {
            throw new Error(`Invalid product card table row: ${toText(name)}`);
        }
        return <tr key={index}>{cells.map((cell, cellIndex) => <td key={cellIndex}>{toText(cell)}</td>)}</tr>;
    });
    return <table className="card-table">{body}</table>;
}

/** Builds the call to action: a link when a URL is given, otherwise plain text. The arrow is decorative. */
function renderCta(cta: string, ctaUrl: string | null): ReactElement {
    const arrow = <span aria-hidden="true">→</span>;
    if (isFilled(ctaUrl)) {
        return <a className="card-cta" href={toText(ctaUrl)}>{`${cta} `}{arrow}</a>;
    }
    return <div className="card-cta">{`${cta} `}{arrow}</div>;
}
