/*
 * Makes every EKO Q modal on the page (`dialog[data-ekoq-modal]`) work when the page has loaded, and the buttons that
 * open them (`[data-ekoq-modal-open]`), also for modals added later.
 * Load it as a module: once the EKO Q addon is enabled, `DesignSystem::scripts()` (PHP) and `DesignSystem.scripts()`
 * (Python) print `<script type="module" src="…/assets/addons/eko-q/js/modal.js">`. The logic lives in
 * components/modal.js, which apps that render the page themselves (React) import instead of this file.
 */
import { enhanceModals } from "./components/modal.js";

enhanceModals();
