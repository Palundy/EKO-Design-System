// The React twin of php/Addons/EkoQ/Table.php: same arguments, same HTML.
"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import {
    enhanceTable,
    sortByColumn,
    type SortDirection,
    type TableSortDetail,
} from "../../../assets/addons/eko-q/js/components/table.js";
import { DesignSystem, type IconSource } from "../../DesignSystem";
import { escapeCssString, escapeHtml, IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/** The keys a column may have: "label" (required), "sortable" (default `true`) and "type". */
const VALID_COLUMN_KEYS = ["label", "sortable", "type"];

/**
 * The sort types of a column: "auto" (numbers when every value starts with one, text otherwise; the default),
 * "text" (always text, in natural order) and "number" (always numbers; values without one go last).
 */
const VALID_TYPES = ["auto", "text", "number"] as const;

/** The keys a cell may have: "text" or "html", "url", "sort" and "actions". */
const VALID_CELL_KEYS = ["text", "html", "url", "sort", "actions"];

/** The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes". */
const VALID_ACTION_KEYS = ["label", "icon", "url", "attributes"];

/** The directions accepted by `sortDirection`. */
const VALID_DIRECTIONS = ["ascending", "descending"] as const;


/** A column: its label, whether it can be sorted, and how its values sort. */
export type TableColumn = {
    /** The header text. */
    label: string;
    /** `false` for a column that can't be sorted (e.g. actions). Default `true`. */
    sortable?: boolean;
    /** "auto" (default), "text" or "number". */
    type?: (typeof VALID_TYPES)[number];
};

/** An icon-only control in a cell: a link with a `url`, otherwise a `<button type="button">`. */
export type TableAction = {
    /** What the action does; names the control for screen readers and shows as a tooltip. */
    label: string;
    /** A bundled icon's name or the URL of your own SVG icon. */
    icon: IconSource;
    /** Makes the action a link. */
    url?: string | null;
    /**
     * Extra attributes. A "class" is added to the action's own. In a cell whose `html` is a string, the cell is
     * written as HTML, so only text attributes are kept there (no `onClick`).
     */
    attributes?: Attributes;
};

/** A cell: text or a number, or an object. */
export type TableCell = string | number | null | {
    /** The text, escaped. */
    text?: string | number | null;
    /** Trusted markup instead of `text`: a string is inserted as given (not escaped), or a React node. */
    html?: string | ReactNode;
    /** Makes the content a link. */
    url?: string | null;
    /** The value to sort by instead of the text (e.g. a latitude as a signed number). */
    sort?: string | number | null;
    /** Icon-only controls after the content. */
    actions?: TableAction[];
};

export type TableProps = {
    /** The columns in display order: an object of key → label or column, or a list (keys 0, 1, 2…). */
    columns: Record<string, string | TableColumn> | (string | TableColumn)[];
    /** The rows, each an object of column key → cell, or a list of cells matched to a list of columns by position. */
    rows?: (Record<string, TableCell> | TableCell[])[];
    /** The key of the column the rows are sorted by at first. */
    sort?: string | number | null;
    /** "ascending" (default) or "descending". */
    sortDirection?: SortDirection;
    /** What the table shows (e.g. "Sensors"), the table's accessible name. */
    label?: string | null;
    /** The text of the single row shown when there are no rows. "No rows to show" by default; `null` shows no row. */
    emptyText?: string | null;
    /** Trusted markup for the empty row, used instead of `emptyText`: a string (not escaped) or a React node. */
    emptyHtml?: string | ReactNode;
    /** The table's id. */
    id?: string | null;
    /** Extra attributes for the `<table>`. A "class" is added after `ekoq-table`. */
    attributes?: Attributes;
    /** React only: a column header was clicked (`ekoq-table-sort`); the rows are already sorted by React. */
    onSort?: (detail: TableSortDetail) => void;
};


/** A column after `normalizeColumn()`. */
type NormalizedColumn = { label: unknown; sortable: boolean; type: (typeof VALID_TYPES)[number] };


/**
 * The EKO Q data table (EKO Q/Table): a tinted header row, sortable columns, links in the cells and icon-only actions
 * (see assets/addons/eko-q/css/components/table.css).
 *
 *     <Table
 *         columns={{ name: "Sensor Name", altitude: { label: "Altitude", type: "number" }, actions: { label: "Actions", sortable: false } }}
 *         rows={[{ name: { text: "Sensor #34", url: "/sensors/34" }, altitude: "184 m",
 *                  actions: { actions: [{ label: "Sensor information", icon: "info-outline", url: "/sensors/34" }] } }]}
 *         sort="name"
 *         label="Sensors"
 *     />
 *
 * Sorting differs from PHP in one way: PHP writes the rows in the given order and its script sorts them in the browser,
 * while React renders them already sorted (by `sort`/`sortDirection` at first, then by the clicked column), with the
 * script's `sortByColumn()`, so the order is the same. A cell sorts by its `sort` value, else its text (for `html`:
 * the text of a string without its tags; a React node sorts as empty). The script (`sortRows: false`) only reports
 * the clicks and shows the direction.
 *
 * @throws Error if there are no columns, a column, row, cell or action is invalid, `sort` is not a sortable column
 * or `sortDirection` is unknown.
 */
export function Table({
    columns,
    rows = [],
    sort = null,
    sortDirection = "ascending",
    label = null,
    emptyText = "No rows to show",
    emptyHtml = null,
    id = null,
    attributes = {},
    onSort,
}: TableProps): ReactElement {
    // React sorts the rows; the script reports the clicks. The latest onSort is read through a ref
    const tableRef = useRef<HTMLTableElement>(null);
    const [sorting, setSorting] = useState<{ column: string | null; direction: SortDirection }>({
        column: sort === null || sort === undefined ? null : String(sort),
        direction: sortDirection,
    });
    const onSortRef = useRef(onSort);
    useEffect(() => {
        onSortRef.current = onSort;
    });
    const tableControlsRef = useRef<ReturnType<typeof enhanceTable>>(null);
    useEffect(() => {
        const table = tableRef.current!;
        const handleSort = (event: CustomEvent<TableSortDetail>) => {
            setSorting({ column: event.detail.column, direction: event.detail.direction });
            onSortRef.current?.(event.detail);
        };
        table.addEventListener("ekoq-table-sort", handleSort);
        const controls = enhanceTable(table, { sortRows: false });
        tableControlsRef.current = controls;
        return () => {
            table.removeEventListener("ekoq-table-sort", handleSort);
            controls?.destroy();
            tableControlsRef.current = null;
        };
    }, []);
    useEffect(() => {
        tableControlsRef.current?.update();
    });


    // Validate the columns and the sorting before building anything
    const columnEntries: [string, unknown][] = Array.isArray(columns)
        ? columns.map((column, index) => [String(index), column])
        : typeof columns === "object" && columns !== null ? Object.entries(columns) : [];
    if (columnEntries.length === 0) {
        throw new Error("A table needs at least one column");
    }
    const normalized = new Map<string, NormalizedColumn>(columnEntries.map(([key, column]) => [key, normalizeColumn(column)]));
    if (!(VALID_DIRECTIONS as readonly unknown[]).includes(sortDirection)) {
        throw new Error(`Invalid table sort direction: ${toText(sortDirection)}`);
    }
    if (sort !== null && sort !== undefined && !normalized.has(String(sort))) {
        throw new Error(`Unknown table sort column: ${toText(sort)}`);
    }
    if (sort !== null && sort !== undefined && !normalized.get(String(sort))!.sortable) {
        throw new Error(`A table can only be sorted by a sortable column: ${toText(sort)}`);
    }
    if (typeof rows !== "object" || rows === null) {
        throw new Error("The rows of a table must be a list");
    }
    const keys = [...normalized.keys()];


    // The body: the cells of each row in column order, checked in the given order
    const rowList = Object.values(rows as unknown as Record<string, unknown>);
    const rowElements = rowList.map((row, index) => {
        if (typeof row !== "object" || row === null) {
            throw new Error("Every table row must be a list of cells");
        }
        for (const key of Object.keys(row)) {
            if (!normalized.has(key)) {
                throw new Error(`Unknown table column: ${key}`);
            }
        }
        const cells = row as Record<string, unknown>;
        return <tr key={index}>{keys.map((key) => renderCell(cells[key] ?? null, key))}</tr>;
    });

    // Then sorted, by the same rules as the script
    let orderedRows = rowElements;
    const sortedColumn = sorting.column === null ? undefined : normalized.get(sorting.column);
    if (sortedColumn && sortedColumn.sortable) {
        const order = sortByColumn(
            rowList.map((_, index) => index),
            (index) => sortValue((rowList[index] as Record<string, unknown>)[sorting.column!]),
            sorting.direction,
            sortedColumn.type === "auto" ? null : sortedColumn.type
        );
        orderedRows = order.map((index) => rowElements[index]);
    }

    // The empty row: trusted html first, otherwise the escaped text
    let emptyRow: ReactElement | null = null;
    if (rowList.length === 0) {
        if (emptyHtml !== null && emptyHtml !== undefined && emptyHtml !== "" && emptyHtml !== false) {
            emptyRow = typeof emptyHtml === "string"
                ? <tr className="ekoq-table-empty"><td colSpan={keys.length} dangerouslySetInnerHTML={{ __html: emptyHtml }}></td></tr>
                : <tr className="ekoq-table-empty"><td colSpan={keys.length}>{emptyHtml}</td></tr>;
        } else if (isFilled(emptyText)) {
            emptyRow = <tr className="ekoq-table-empty"><td colSpan={keys.length}>{toText(emptyText)}</td></tr>;
        }
    }


    // Collect the table's attributes: ours first, then the caller's, with their class added to ours
    const tableAttributes: Attributes = {
        "class": "ekoq-table",
        "id": isFilled(id) ? id : null,
        "aria-label": isFilled(label) ? label : null,
        "data-ekoq-table": true,
    };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") {
            if (isFilled(value)) tableAttributes.class = `ekoq-table ${toText(value)}`;
            continue;
        }
        tableAttributes[key] = value;
    }

    return (
        <div className="ekoq-table-scroll">
            <table {...toReactProps(tableAttributes)} ref={tableRef}>
                <thead>
                    <tr>
                        {keys.map((key) => {
                            const column = normalized.get(key)!;
                            return (
                                <th
                                    key={key}
                                    scope="col"
                                    data-column={key}
                                    aria-sort={sorting.column === key ? sorting.direction : undefined}
                                    data-sort-type={column.type !== "auto" ? column.type : undefined}
                                >
                                    {column.sortable
                                        ? (
                                            <button type="button" className="ekoq-table-sort">
                                                {toText(column.label)}
                                                <svg className="ekoq-table-sort-icon" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path d="M16.9 9.2a1 1 0 0 0-1.4 0L12 12.7 8.5 9.2a1 1 0 0 0-1.4 1.4l4.2 4.2a1 1 0 0 0 1.4 0l4.2-4.2a1 1 0 0 0 0-1.4z" />
                                                </svg>
                                            </button>
                                        )
                                        : toText(column.label)}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {orderedRows}
                    {emptyRow}
                </tbody>
            </table>
        </div>
    );
}


/**
 * Checks a column and fills in its defaults.
 *
 * @throws Error if the column has no label, an unknown key or an unknown type.
 */
function normalizeColumn(column: unknown): NormalizedColumn {
    const values = (typeof column === "object" && column !== null ? column : { label: column }) as Record<string, unknown>;
    for (const key of Object.keys(values)) {
        if (!VALID_COLUMN_KEYS.includes(key)) {
            throw new Error(`Unknown table column key: ${key}`);
        }
    }
    const label = values.label;
    if (!isFilled(label) || (typeof label === "object" && label !== null)) {
        throw new Error("Every table column needs a label");
    }
    const type = values.type ?? "auto";
    if (!(VALID_TYPES as readonly unknown[]).includes(type)) {
        throw new Error(`Invalid table column type: ${toText(type)}`);
    }
    return { label, sortable: (values.sortable ?? true) !== false, type: type as NormalizedColumn["type"] };
}


/**
 * One cell's `<td>`.
 *
 * @throws Error if the cell has an unknown key, both text and html, or an invalid action.
 */
function renderCell(cell: unknown, key: string): ReactElement {
    if (typeof cell !== "object" || cell === null) {
        return <td key={key}>{toText(cell)}</td>;
    }
    const values = cell as Record<string, unknown>;
    for (const cellKey of Object.keys(values)) {
        if (!VALID_CELL_KEYS.includes(cellKey)) {
            throw new Error(`Unknown table cell key: ${cellKey}`);
        }
    }
    const hasHtml = values.html !== null && values.html !== undefined;
    if (values.text !== null && values.text !== undefined && hasHtml) {
        throw new Error("A table cell takes text or html, not both");
    }

    // The actions: icon-only buttons or links, after the content
    const actions = values.actions;
    if (actions !== null && actions !== undefined && (typeof actions !== "object")) {
        throw new Error("The actions of a table cell must be a list");
    }
    const actionList = actions === null || actions === undefined ? null : Object.values(actions as Record<string, unknown>);
    actionList?.forEach(validateAction);

    const url = values.url;
    const sort = values.sort;
    const tdProps = { "data-sort-value": sort === null || sort === undefined ? undefined : toText(sort) };

    // Markup given as a string: the element that holds it (the link, or the cell itself) gets its HTML from a string
    if (hasHtml && typeof values.html === "string") {
        const html = values.html;
        if (isFilled(url)) {
            return (
                <td key={key} {...tdProps}>
                    <a className="ekoq-table-link" href={toText(url)} dangerouslySetInnerHTML={{ __html: html }}></a>
                    {actionList && <div className="ekoq-table-actions">{actionList.map(renderAction)}</div>}
                </td>
            );
        }
        const actionsHtml = actionList ? `<div class="ekoq-table-actions">${actionList.map(actionHtml).join("")}</div>` : "";
        return <td key={key} {...tdProps} dangerouslySetInnerHTML={{ __html: html + actionsHtml }}></td>;
    }

    // Escaped text (or a React node as html), as a link when there is a url
    const content: ReactNode = hasHtml ? values.html as ReactNode : toText(values.text ?? "");
    return (
        <td key={key} {...tdProps}>
            {isFilled(url) ? <a className="ekoq-table-link" href={toText(url)}>{content}</a> : content}
            {actionList && <div className="ekoq-table-actions">{actionList.map(renderAction)}</div>}
        </td>
    );
}


/** The value a cell sorts by, as the script reads it: its `sort` value, else its text. */
function sortValue(cell: unknown): string {
    if (typeof cell !== "object" || cell === null) return toText(cell);
    const values = cell as Record<string, unknown>;
    if (values.sort !== null && values.sort !== undefined) return toText(values.sort);
    if (values.html !== null && values.html !== undefined) {
        return typeof values.html === "string" ? values.html.replace(/<[^>]*>/g, "") : "";
    }
    return toText(values.text ?? "");
}


/**
 * Checks an action.
 *
 * @throws Error if the action has no label or icon, or has an unknown key.
 */
function validateAction(action: unknown): void {
    const values = typeof action === "object" && action !== null ? action as Record<string, unknown> : null;
    if (!isFilled(values?.label) || !isFilled(values?.icon)) {
        throw new Error("Every table action needs a label and an icon");
    }
    for (const key of Object.keys(values!)) {
        if (!VALID_ACTION_KEYS.includes(key)) {
            throw new Error(`Unknown table action key: ${key}`);
        }
    }
}

/** An action's attributes, in PHP's order: the class, href or type, the label as aria-label and title, then its own. */
function actionAttributes(action: unknown): { tag: "a" | "button"; attributes: Attributes; icon: IconSource } {
    const values = action as Record<string, unknown>;
    const isLink = isFilled(values.url);
    const attributes: Attributes = { class: "ekoq-table-action" };
    if (isLink) attributes.href = values.url;
    else attributes.type = "button";
    attributes["aria-label"] = values.label;
    attributes.title = values.label;
    for (const [key, value] of Object.entries((values.attributes as Attributes | null | undefined) ?? {})) {
        if (key === "class") attributes.class += " " + toText(value);
        else attributes[key] = value;
    }
    return { tag: isLink ? "a" : "button", attributes, icon: values.icon as IconSource };
}

/** One (checked) action: an icon-only link or button, named by its label. */
function renderAction(action: unknown, index: number): ReactElement {
    const { tag: Tag, attributes, icon } = actionAttributes(action);
    return (
        <Tag key={index} {...toReactProps(attributes)}>
            <IconSpan icon={icon} />
        </Tag>
    );
}

/** One (checked) action as an HTML string, for a cell whose content is an HTML string. Functions are left out. */
function actionHtml(action: unknown): string {
    const { tag, attributes, icon } = actionAttributes(action);
    let html = `<${tag}`;
    for (const [key, value] of Object.entries(attributes)) {
        if (value === null || value === undefined || value === false || typeof value === "function") continue;
        html += ` ${escapeHtml(key)}` + (value === true ? "" : `="${escapeHtml(value)}"`);
    }
    const style = `--icon-url: url('${escapeCssString(DesignSystem.resolveIcon(icon))}')`;
    return `${html}><span class="icon" style="${escapeHtml(style)}" aria-hidden="true"></span></${tag}>`;
}
