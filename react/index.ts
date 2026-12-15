// The React components of the EKO design system: `import { Button } from "@eko-instruments/design-system/react";`
// Each one is the twin of a PHP class in php/ and a Python class in python/eko_design_system/: same arguments, same HTML.
// Addons have their own entry points: "@eko-instruments/design-system/react/eko-data", "…/react/eko-q" and "…/react/icf-02".

export { DesignSystem } from "./DesignSystem";
export type { IconName, AddonIconName, IconSource } from "./DesignSystem";
export type { Attributes } from "./internal";

export { Button } from "./Button";
export type { ButtonProps } from "./Button";
export { SectionHeading } from "./SectionHeading";
export type { SectionHeadingProps } from "./SectionHeading";
export { SpecTable } from "./SpecTable";
export type { SpecTableProps, SpecTableCell } from "./SpecTable";
export { Accordion } from "./Accordion";
export type { AccordionProps, AccordionItem } from "./Accordion";
export { ProgressBar } from "./ProgressBar";
export type { ProgressBarProps } from "./ProgressBar";

// Fields (EKO\DesignSystem\Fields)
export type { FieldProps, FieldState } from "./fields/Field";
export { Input } from "./fields/Input";
export type { InputProps } from "./fields/Input";
export { Textarea } from "./fields/Textarea";
export type { TextareaProps } from "./fields/Textarea";
export { Search } from "./fields/Search";
export type { SearchProps } from "./fields/Search";
export { Dropdown } from "./fields/Dropdown";
export type { DropdownProps, DropdownOptions } from "./fields/Dropdown";
export { DateField, normalizeDate } from "./fields/DateField";
export type { DateFieldProps, DateInput } from "./fields/DateField";
export { DateRange } from "./fields/DateRange";
export type { DateRangeProps } from "./fields/DateRange";

// Cards (EKO\DesignSystem\Cards)
export { ProductCard } from "./cards/ProductCard";
export type { ProductCardProps } from "./cards/ProductCard";
export { ContactCard } from "./cards/ContactCard";
export type { ContactCardProps } from "./cards/ContactCard";
export { ApplicationCard } from "./cards/ApplicationCard";
export type { ApplicationCardProps } from "./cards/ApplicationCard";
export { IndustryCard } from "./cards/IndustryCard";
export type { IndustryCardProps } from "./cards/IndustryCard";
export { ArticleCard } from "./cards/ArticleCard";
export type { ArticleCardProps } from "./cards/ArticleCard";

// Navigation (EKO\DesignSystem\Navigation)
export { Breadcrumb } from "./navigation/Breadcrumb";
export type { BreadcrumbProps } from "./navigation/Breadcrumb";
export { NavItem } from "./navigation/NavItem";
export type { NavItemProps } from "./navigation/NavItem";
export { DocsNav } from "./navigation/DocsNav";
export type { DocsNavProps, DocsNavLink, DocsNavGroup, DocsNavMetadataValue } from "./navigation/DocsNav";

// Toggles (EKO\DesignSystem\Toggles)
export { Toggle } from "./toggles/Toggle";
export type { ToggleProps, ToggleOption } from "./toggles/Toggle";
export { Checkbox } from "./toggles/Checkbox";
export type { CheckboxProps } from "./toggles/Checkbox";
