/*
 * Enhances every dropdown on the page (`.field .dropdown select`) when the page has loaded.
 * Load it as a module: `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()` (Python) print
 * `<script type="module" src="…/assets/js/dropdowns.js">`. The logic lives in components/dropdown.js,
 * which apps that render the page themselves (React) import instead of this file.
 */
import { enhanceDropdowns } from "./components/dropdown.js";

enhanceDropdowns();
