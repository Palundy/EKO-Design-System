/*
 * Makes every ICF-02 pincode card on the page (`.icf02-pincode`) work when the page has loaded.
 * Load it as a module: once the ICF-02 addon is enabled, `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()`
 * (Python) print `<script type="module" src="…/assets/addons/icf-02/js/pincode.js">`. The logic lives in
 * components/pincode.js, which apps that render the page themselves (React) import instead of this file.
 */
import { enhancePincodes } from "./components/pincode.js";

enhancePincodes();
