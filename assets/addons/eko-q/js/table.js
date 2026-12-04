/*
 * EKO Q table (assets/addons/eko-q/css/components/table.css): sorts the rows of every `[data-ekoq-table]`.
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
 * - A table rendered with a sorted column is sorted to match when the page loads.
 * - Script API: `table.ekoqTable.sort(column, direction)`, with the column's key or index and "ascending" or "descending".
 */
(() => {
    const NUMBER = /^[-+−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });


    // The value a cell sorts by, and the number it starts with (or null)
    const valueOf = (cell) => (cell ? (cell.dataset.sortValue ?? cell.textContent) : "").trim();
    const toNumber = (text) => {
        const match = text.replace("−", "-").match(NUMBER);
        return match ? Number(match[0].replace(/,/g, "")) : null;
    };


    // Sort the body rows by one column; the header shows the direction
    function sortRows(table, header, direction) {
        const headers = Array.from(table.tHead.rows[0].cells);
        const index = headers.indexOf(header);
        const body = table.tBodies[0];
        const rows = Array.from(body.rows).filter((row) => !row.classList.contains("ekoq-table-empty"));
        const values = rows.map((row) => valueOf(row.cells[index]));
        const type = header.dataset.sortType
            || (values.filter((value) => value !== "").every((value) => toNumber(value) !== null) ? "number" : "text");
        const factor = direction === "descending" ? -1 : 1;

        const entries = rows.map((row, position) => {
            const number = type === "number" ? toNumber(values[position]) : null;
            const empty = values[position] === "" || (type === "number" && number === null);
            return { row, position, text: values[position], number, empty };
        });
        entries.sort((a, b) => {
            // Empty values go last in both directions, and equal values keep their order
            if (a.empty !== b.empty) return a.empty ? 1 : -1;
            let result = 0;
            if (type === "number" && !a.empty) result = a.number - b.number;
            if (result === 0) result = collator.compare(a.text, b.text);
            return result * factor || a.position - b.position;
        });
        body.append(...entries.map((entry) => entry.row));
        showDirection(headers, header, direction);
    }

    function showDirection(headers, header, direction) {
        headers.forEach((cell) => {
            if (cell !== header) cell.removeAttribute("aria-sort");
        });
        header.setAttribute("aria-sort", direction);
    }


    // Ask the page first: a listener may sort the rows itself and cancel ours
    function requestSort(table, header, direction) {
        const headers = Array.from(table.tHead.rows[0].cells);
        const event = new CustomEvent("ekoq-table-sort", {
            bubbles: true,
            cancelable: true,
            detail: {
                column: header.dataset.column,
                index: headers.indexOf(header),
                label: header.textContent.trim(),
                direction
            }
        });
        if (table.dispatchEvent(event)) sortRows(table, header, direction);
        else showDirection(headers, header, direction);
    }


    document.querySelectorAll("[data-ekoq-table]").forEach((table) => {
        if (!table.tHead || !table.tBodies[0]) return;
        const headers = Array.from(table.tHead.rows[0].cells);

        table.ekoqTable = {
            sort(column, direction = "ascending") {
                const header = typeof column === "number"
                    ? headers[column]
                    : headers.find((cell) => cell.dataset.column === String(column));
                if (header) sortRows(table, header, direction === "descending" ? "descending" : "ascending");
            }
        };

        // Match the rows to the column the table was rendered as sorted by
        const sorted = headers.find((cell) => cell.hasAttribute("aria-sort"));
        if (sorted) sortRows(table, sorted, sorted.getAttribute("aria-sort"));
    });

    document.addEventListener("click", (event) => {
        const button = event.target.closest(".ekoq-table-sort");
        const header = button && button.closest("th");
        const table = header && header.closest("[data-ekoq-table]");
        if (!table) return;
        const direction = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
        requestSort(table, header, direction);
    });
})();
