/*
 * Enhances every date field on the page (`.datefield input[type="date"]`, also inside a date range) when the page has loaded.
 * Load it as a module: `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()` (Python) print
 * `<script type="module" src="…/assets/js/datefields.js">`. The logic lives in components/datefield.js,
 * which apps that render the page themselves (React) import instead of this file.
 */
import { enhanceDateFields } from "./components/datefield.js";

enhanceDateFields();
