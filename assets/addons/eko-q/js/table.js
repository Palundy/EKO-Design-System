/*
 * Makes every EKO Q table on the page (`[data-ekoq-table]`) sortable when the page has loaded.
 * Load it as a module: once the EKO Q addon is enabled, `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()`
 * (Python) print `<script type="module" src="…/assets/addons/eko-q/js/table.js">`. The logic lives in
 * components/table.js, which apps that render the page themselves (React) import instead of this file.
 */
import { enhanceTables } from "./components/table.js";

enhanceTables();
