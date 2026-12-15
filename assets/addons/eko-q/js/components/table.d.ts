// Types for table.js, for TypeScript apps (e.g. React wrappers). See table.js for the full description.

export type SortDirection = "ascending" | "descending";

/** The detail of the cancelable `ekoq-table-sort` event. */
export interface TableSortDetail {
    /** The column's key (`data-column` on its header). */
    column: string;
    index: number;
    label: string;
    direction: SortDirection;
}

/** A sortable EKO Q table. */
export interface Table {
    /** Sorts by a column's key or index (with `sortRows: false`: fires `ekoq-table-sort` instead of moving rows). */
    sort(column: string | number, direction?: SortDirection): void;
    /** Sorts rows the app added to match the sorted column (does nothing with `sortRows: false`). */
    update(): void;
    /** Removes the listener and `table.ekoqTable`. */
    destroy(): void;
}

export interface TableOptions {
    /** `false` never moves rows: for apps that render the rows themselves (React). Default `true`. */
    sortRows?: boolean;
}

/** Makes one `[data-ekoq-table]` sortable. Returns the same controls when called again, `null` without a head or body. */
export function enhanceTable(table: HTMLTableElement, options?: TableOptions): Table | null;

/** Enhances every `[data-ekoq-table]` inside `root` (default: the document) that is not enhanced yet. */
export function enhanceTables(root?: ParentNode, options?: TableOptions): Table[];

/** Sorts a list by one column in the same order as the table, and returns a new list. */
export function sortByColumn<T>(
    items: readonly T[],
    valueOf: (item: T) => unknown,
    direction?: SortDirection,
    type?: "number" | "text" | null
): T[];

declare global {
    interface HTMLElementEventMap {
        "ekoq-table-sort": CustomEvent<TableSortDetail>;
    }
}
