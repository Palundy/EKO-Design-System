/*
 * Makes every docs navigation on the page (`[data-docs-nav]`) work when the page has loaded.
 * Load it as a module: `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()` (Python) print
 * `<script type="module" src="…/assets/js/docs-nav.js">`. The logic lives in components/docs-nav.js,
 * which apps that render the page themselves (React) import instead of this file.
 */
import { enhanceDocsNavs } from "./components/docs-nav.js";

enhanceDocsNavs();
