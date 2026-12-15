// The React twin of php/SpecTable.php: same arguments, same HTML.

import { createElement, type ReactElement } from "react";
import { isFilled, toText } from "./internal";


/** The heading levels accepted by `headingLevel`. */
const VALID_HEADING_LEVELS = [2, 3, 4, 5, 6];


/** A cell's content. */
export type SpecTableCell = string | number | boolean;

export type SpecTableProps = {
    /**
     * The table rows. An object holds label: value (`{ "Warranty": "5 years" }`) or label: list of values
     * (`{ "Response time 95%": ["< 10s", "< 0.5s"] }`). An array holds rows with the label first (`[["Warranty", "5 years"]]`).
     * Every row must have the same number of cells.
     */
    rows: Record<string, SpecTableCell | readonly SpecTableCell[]> | readonly (readonly SpecTableCell[])[];
    /** The title above the table. Without it, the title and its line are left out. */
    title?: string | null;
    /** The cells of the header row, including the first (label) column. Without it, the table has no header row. */
    header?: readonly SpecTableCell[] | null;
    /** The heading element used for the title: 2 (default) to 6. It must be an integer. */
    headingLevel?: number;
};


/** Whether a value is a PHP array: an array or a plain object. */
function isArrayLike(value: unknown): value is Record<string, unknown> | unknown[] {
    return typeof value === "object" && value !== null;
}

/** Turns one entry of `rows` into a list of cells with the label first. */
function toCells(label: unknown, value: unknown, isListRow: boolean): unknown[] {
    // A list row: the whole row is given, with the label first
    if (isListRow && isArrayLike(value)) {
        const values = Object.values(value);
        if (values.length < 2) {
            throw new Error("A spec table row needs a label and at least one value");
        }
        return values;
    }

    // A label with one value, or with a list of values
    if (isArrayLike(value)) {
        const values = Object.values(value);
        if (values.length === 0) {
            throw new Error(`A spec table row needs at least one value: ${toText(label)}`);
        }
        return [label, ...values];
    }
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return [label, value];
    }
    throw new Error(`Invalid spec table row: ${toText(label)}`);
}


/**
 * A table of specifications (`.spec-table`, see assets/css/components/spec-table.css): key/value with one value per
 * row, a comparison table with more.
 *
 *     <SpecTable title="Specifications" rows={{ "Warranty": "5 years", "Response time 95%": "< 0.5s" }} />
 *
 * @throws Error if `rows` is empty, a row or the header is not valid, the rows and header do not all have the same
 * number of cells, or `headingLevel` is not accepted.
 */
export function SpecTable({ rows, title = null, header = [], headingLevel = 2 }: SpecTableProps): ReactElement {
    // Validate the arguments before building anything
    if (!VALID_HEADING_LEVELS.includes(headingLevel) || !Number.isInteger(headingLevel)) {
        throw new Error(`Invalid spec table heading level: ${toText(headingLevel)}`);
    }
    const entries: [unknown, unknown][] = Array.isArray(rows)
        ? rows.map((row, index) => [index, row])
        : isArrayLike(rows) ? Object.entries(rows) : [];
    if (entries.length === 0) {
        throw new Error("A spec table needs at least one row");
    }


    // Turn every row into a list of cells, with the label first
    const bodyRows = entries.map(([label, value]) => toCells(label, value, Array.isArray(rows)));

    // Every row, and the header if given, must have the same number of cells
    const columnCount = bodyRows[0].length;
    for (const cells of bodyRows) {
        if (cells.length !== columnCount) {
            throw new Error(`Every spec table row needs ${columnCount} cells: ${toText(cells[0])}`);
        }
    }
    const headerCells: unknown[] = isArrayLike(header) ? Object.values(header) : [];
    if (headerCells.length > 0 && headerCells.length !== columnCount) {
        throw new Error(`The spec table header needs ${columnCount} cells`);
    }


    // Build the section: the optional title, then the table inside its panel
    return (
        <section className="spec-table">
            {isFilled(title) && createElement(`h${headingLevel}`, { className: "spec-table-title" }, toText(title))}
            <div className="spec-table-panel">
                <table>
                    {headerCells.length > 0 && (
                        <thead><tr>{headerCells.map((cell, index) => <th key={index}>{toText(cell)}</th>)}</tr></thead>
                    )}
                    <tbody>
                        {bodyRows.map(([label, ...values], row) => (
                            <tr key={row}>
                                <th scope="row">{toText(label)}</th>
                                {values.map((cell, index) => <td key={index}>{toText(cell)}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
