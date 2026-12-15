// The React components of the EKO Q addon: `import { Table } from "@eko-instruments/design-system/react/eko-q";`
// Each one is the twin of a PHP class in php/Addons/EkoQ/: same arguments, same HTML.
// Import the addon's CSS yourself: "@eko-instruments/design-system/addons/eko-q/css/eko-q.css".

export { LocationCard } from "./LocationCard";
export type { LocationCardProps, LocationCardAction } from "./LocationCard";

export { Modal } from "./Modal";
export type { ModalProps, ModalAction } from "./Modal";

export { Table } from "./Table";
export type { TableProps, TableColumn, TableCell, TableAction } from "./Table";
export type { TableSortDetail, SortDirection } from "../../../assets/addons/eko-q/js/components/table.js";
