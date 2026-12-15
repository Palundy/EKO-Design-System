/*
 * EKO Q table (assets/addons/eko-q/css/components/table.css): sorts the rows of a `[data-ekoq-table]`.
 *
 * - A click on a column's `.ekoq-table-sort` button sorts by that column, ascending first; the next click reverses it.
 *   The header of the sorted column gets `aria-sort`, which also turns its arrow.
 * - Values: a cell's `data-sort-value` when it has one, otherwise its text. A column sorts as numbers when every value
 *   starts with one ("1,284 m", "-3.5", "34.12° N"), otherwise as text in natural order ("Sensor 2" before "Sensor 10").
 *   `data-sort-type="number"` or `"text"` on the header forces one of the two. Empty values always go last,
 *   and rows with equal values keep their order.
 * - Before sorting, the table fires a cancelable `ekoq-table-sort` event, detail: `column` (the column's key),
 *   `index`, `label` and `direction`. Call `event.preventDefault()` to sort somewhere else (e.g. on the server);
 *   the header still shows the new direction.
 * - A table rendered with a sorted column is sorted to match when it is enhanced.
 * - Script API: `table.ekoqTable.sort(column, direction)`, with the column's key or index and "ascending" or "descending".
 *
 * This file is an ES module with no side effects. Pages built with the PHP or Python components load
 * assets/addons/eko-q/js/table.js, which enhances every table on the page. Apps that render the page themselves
 * (React, Vue, …) import the function and call it per table. They render the rows themselves, so they pass
 * `sortRows: false`: the script then never moves a row, and only fires `ekoq-table-sort` for the app to sort its data,
 * with `sortByColumn()` for the same order as the script:
 *
 *     import { enhanceTable, sortByColumn } from "@eko-instruments/design-system/addons/eko-q/js/components/table.js";
 *     table.addEventListener("ekoq-table-sort", (event) => setSort(event.detail));
 *     const ekoqTable = enhanceTable(table, { sortRows: false });
 *     const sorted = sortByColumn(rows, (row) => row.location, "ascending");
 *     ekoqTable.destroy();                  // before the app removes the table
 */


const NUMBER = /^[-+−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/;

/** The enhanced tables, so a table is never enhanced twice. */
const instances = new WeakMap();

/** Compares text in natural order ("Sensor 2" before "Sensor 10"); made when first needed. */
let collator = null;


/**
 * Enhances every `[data-ekoq-table]` inside `root` that is not enhanced yet.
 *
 * @param {ParentNode} [root=document] Where to look for tables.
 * @param {{sortRows?: boolean}} [options] Passed on to `enhanceTable()`.
 * @returns {object[]} The tables, as returned by `enhanceTable()`.
 */
export function enhanceTables(root = document, options = {}) {
    return Array.from(root.querySelectorAll("[data-ekoq-table]"), (table) => enhanceTable(table, options))
        .filter(Boolean);
}


/**
 * Makes one table sortable. Calling it again for the same table returns the same controls.
 *
 * @param {HTMLTableElement} table A `[data-ekoq-table]` with a `<thead>` and a `<tbody>`.
 * @param {{sortRows?: boolean}} [options]
 * `sortRows: false` never moves rows: clicks and `sort()` only fire `ekoq-table-sort` and show the direction,
 * for apps that render the rows themselves (React).
 * @returns {{sort: function((string|number), string=): void, update: function(): void, destroy: function(): void}|null}
 * - `sort(column, direction)` sorts by a column's key or index, "ascending" (default) or "descending";
 * - `update()` sorts rows the app added to match the sorted column;
 * - `destroy()` removes the listener and `table.ekoqTable`.
 * `null` when the table has no head or body.
 */
export function enhanceTable(table, { sortRows = true } = {}) {
    const existing = instances.get(table);
    if (existing) return existing;
    if (!table.tHead || !table.tBodies[0]) return null;

    const headers = () => Array.from(table.tHead.rows[0].cells);

    // Ask the page first: a listener may sort the rows itself and cancel ours
    function requestSort(header, direction) {
        const event = new CustomEvent("ekoq-table-sort", {
            bubbles: true,
            cancelable: true,
            detail: {
                column: header.dataset.column,
                index: headers().indexOf(header),
                label: header.textContent.trim(),
                direction,
            },
        });
        if (table.dispatchEvent(event) && sortRows) sortBody(table, header, direction);
        else showDirection(table, header, direction);
    }

    function onClick(event) {
        const button = event.target.closest(".ekoq-table-sort");
        const header = button && button.closest("th");
        if (!header || header.closest("[data-ekoq-table]") !== table) return;
        const direction = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
        requestSort(header, direction);
    }

    function sortedHeader() {
        return headers().find((cell) => cell.hasAttribute("aria-sort"));
    }

    table.addEventListener("click", onClick);


    const instance = {
        sort(column, direction = "ascending") {
            const header = typeof column === "number"
                ? headers()[column]
                : headers().find((cell) => cell.dataset.column === String(column));
            if (!header) return;
            const order = direction === "descending" ? "descending" : "ascending";
            if (sortRows) sortBody(table, header, order);
            else requestSort(header, order);
        },
        update() {
            const header = sortedHeader();
            if (sortRows && header) sortBody(table, header, header.getAttribute("aria-sort"));
        },
        destroy() {
            table.removeEventListener("click", onClick);
            if (table.ekoqTable === instance) delete table.ekoqTable;
            instances.delete(table);
        },
    };
    instances.set(table, instance);
    table.ekoqTable = instance;

    // Match the rows to the column the table was rendered as sorted by
    instance.update();
    return instance;
}


/**
 * Sorts a list by one column, in the same order as the table: numbers when every value starts with one,
 * otherwise text in natural order; empty values last in both directions; equal values keep their order.
 *
 * @param {Array} items The rows (any kind of value); the list itself is not changed.
 * @param {function(*): *} valueOf Returns the value an item sorts by (converted to text).
 * @param {string} [direction="ascending"] "ascending" or "descending".
 * @param {string|null} [type=null] "number" or "text" to force a type; `null` decides from the values.
 * @returns {Array} A new, sorted list.
 */
export function sortByColumn(items, valueOf, direction = "ascending", type = null) {
    collator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
    const values = items.map((item) => String(valueOf(item) ?? "").trim());
    const kind = type
        || (values.filter((value) => value !== "").every((value) => toNumber(value) !== null) ? "number" : "text");
    const factor = direction === "descending" ? -1 : 1;

    const entries = items.map((item, position) => {
        const number = kind === "number" ? toNumber(values[position]) : null;
        const empty = values[position] === "" || (kind === "number" && number === null);
        return { item, position, text: values[position], number, empty };
    });
    entries.sort((a, b) => {
        // Empty values go last in both directions, and equal values keep their order
        if (a.empty !== b.empty) return a.empty ? 1 : -1;
        let result = 0;
        if (kind === "number" && !a.empty) result = a.number - b.number;
        if (result === 0) result = collator.compare(a.text, b.text);
        return result * factor || a.position - b.position;
    });
    return entries.map((entry) => entry.item);
}



/** The number a value starts with ("1,284 m" → 1284), or null. */
function toNumber(text) {
    const match = text.replace("−", "-").match(NUMBER);
    return match ? Number(match[0].replace(/,/g, "")) : null;
}

/** Sorts the body rows by one column (moving the `<tr>` elements) and shows the direction on the header. */
function sortBody(table, header, direction) {
    const headers = Array.from(table.tHead.rows[0].cells);
    const index = headers.indexOf(header);
    const body = table.tBodies[0];
    const rows = Array.from(body.rows).filter((row) => !row.classList.contains("ekoq-table-empty"));
    const cellValue = (row) => {
        const cell = row.cells[index];
        return cell ? (cell.dataset.sortValue ?? cell.textContent) : "";
    };
    body.append(...sortByColumn(rows, cellValue, direction, header.dataset.sortType || null));
    showDirection(table, header, direction);
}

function showDirection(table, header, direction) {
    Array.from(table.tHead.rows[0].cells).forEach((cell) => {
        if (cell !== header) cell.removeAttribute("aria-sort");
    });
    header.setAttribute("aria-sort", direction);
}
