// The React twin of php/Navigation/NavItem.php: same arguments, same HTML.

import type { ReactElement } from "react";
import { isFilled, toText } from "../internal";


export type NavItemProps = {
    /** The menu text. */
    label: string;
    /** Where the item links to. */
    url: string;
    /** `true` marks the item as the current section: bold with a blue line underneath (`aria-current="page"`). */
    active?: boolean;
};


/**
 * One link of the main menu, followed by a yellow chevron (`.nav-item`, see assets/css/components/nav-item.css).
 *
 *     <NavItem label="Products" url="/products" active />
 *
 * @throws Error if `label` or `url` is empty.
 */
export function NavItem({ label, url, active = false }: NavItemProps): ReactElement {
    // Validate the arguments before building anything
    if (!isFilled(label) || !isFilled(url)) {
        throw new Error("A navigation item needs a label and a url");
    }

    return (
        <a className="nav-item" href={toText(url)} aria-current={active ? "page" : undefined}>{toText(label)}</a>
    );
}
