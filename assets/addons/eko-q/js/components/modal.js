/*
 * EKO Q modal (assets/addons/eko-q/css/components/modal.css): opens and closes a `dialog[data-ekoq-modal]`.
 *
 * - A click on `[data-ekoq-modal-open="{id}"]` opens the modal with that id as a modal dialog (`showModal()`):
 *   the browser keeps the focus inside it and greys out the page. The focus starts on its first button.
 * - A click on `[data-ekoq-modal-close]` inside it closes it, with the attribute's value as the result
 *   ("yes", "ok"…; the close icon has none). Escape and a click on the backdrop close it without a result.
 * - After closing, the focus goes back to the element that opened it, and the modal fires `ekoq-modal-close`
 *   (bubbles; detail: `result`, "" when it was dismissed). `dialog.returnValue` holds the same result.
 * - Before opening, the modal fires a cancelable `ekoq-modal-open` (detail: `opener`); `preventDefault()` keeps it closed.
 * - A modal rendered with `data-ekoq-modal-show` opens as soon as it is enhanced.
 * - Script API: `dialog.ekoqModal.open()` and `dialog.ekoqModal.close(result)`.
 *
 * This file is an ES module with no side effects. Pages built with the PHP or Python components load
 * assets/addons/eko-q/js/modal.js, which enhances every modal on the page. Apps that render the page themselves
 * (React, Vue, …) import the function and call it per dialog:
 *
 *     import { enhanceModal } from "@eko-instruments/design-system/addons/eko-q/js/components/modal.js";
 *     dialog.addEventListener("ekoq-modal-close", (event) => handle(event.detail.result));
 *     const modal = enhanceModal(dialog);   // once the dialog is in the page
 *     modal.open();                         // or a click on a [data-ekoq-modal-open] button
 *     modal.destroy();                      // before the app removes the dialog
 *
 * Don't render the dialog's `open` attribute from the app: the script opens it with `showModal()`.
 */


/** The enhanced dialogs and their controls, so a dialog is never enhanced twice. */
const instances = new WeakMap();

/** The element that opened each dialog, to give the focus back to when it closes. */
const openers = new WeakMap();

/** How many dialogs are enhanced, and whether a page script asked to keep listening: the page-wide listener is only there while needed. */
let enhancedCount = 0;
let keepListening = false;
let listening = false;


/**
 * Enhances every `dialog[data-ekoq-modal]` inside `root` that is not enhanced yet, and keeps listening for openers
 * on the whole page, also for modals that are added later.
 *
 * @param {ParentNode} [root=document] Where to look for modals.
 * @returns {object[]} The modals, as returned by `enhanceModal()`.
 */
export function enhanceModals(root = document) {
    keepListening = true;
    listen(true);
    return Array.from(root.querySelectorAll("dialog[data-ekoq-modal]"), (dialog) => enhanceModal(dialog));
}


/**
 * Makes one modal work. Calling it again for the same dialog returns the same controls.
 *
 * @param {HTMLDialogElement} dialog A `dialog[data-ekoq-modal]`.
 * @returns {{open: function(): void, close: function(string=): void, destroy: function(): void}}
 * - `open()` opens it (the focus goes back to the element that had it, when it closes);
 * - `close(result)` closes it with a result ("" when left out);
 * - `destroy()` closes it without events and removes its listeners and `dialog.ekoqModal`.
 */
export function enhanceModal(dialog) {
    const existing = instances.get(dialog);
    if (existing) return existing;

    // "close" also follows Escape, so the result and the focus are handled in one place
    function onClose() {
        const opener = openers.get(dialog);
        openers.delete(dialog);
        if (opener && opener.isConnected && typeof opener.focus === "function") opener.focus();
        dialog.dispatchEvent(new CustomEvent("ekoq-modal-close", { bubbles: true, detail: { result: dialog.returnValue } }));
    }

    // A click on the backdrop lands on the dialog itself, outside its box
    function onBackdropClick(event) {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right
            && event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) close(dialog);
    }

    dialog.addEventListener("close", onClose);
    dialog.addEventListener("click", onBackdropClick);

    const instance = {
        open: () => open(dialog, document.activeElement),
        close: (result) => close(dialog, result === undefined ? "" : String(result)),
        destroy() {
            dialog.removeEventListener("close", onClose);
            dialog.removeEventListener("click", onBackdropClick);
            if (dialog.open) dialog.close();
            openers.delete(dialog);
            if (dialog.ekoqModal === instance) delete dialog.ekoqModal;
            instances.delete(dialog);
            enhancedCount -= 1;
            if (enhancedCount === 0 && !keepListening) listen(false);
        },
    };
    instances.set(dialog, instance);
    dialog.ekoqModal = instance;
    enhancedCount += 1;
    listen(true);

    if (dialog.hasAttribute("data-ekoq-modal-show")) open(dialog, null);
    return instance;
}



/** Opens a modal; the browser traps the focus, we start it on the first button. */
function open(dialog, opener = document.activeElement) {
    if (dialog.open) return;
    const event = new CustomEvent("ekoq-modal-open", { bubbles: true, cancelable: true, detail: { opener } });
    if (!dialog.dispatchEvent(event)) return;

    openers.set(dialog, opener);
    dialog.returnValue = "";
    dialog.showModal();
    const first = dialog.querySelector(".ekoq-modal-actions button, .ekoq-modal-actions a") || dialog.querySelector(".ekoq-modal-close");
    if (first) first.focus();
}

function close(dialog, result = "") {
    if (dialog.open) dialog.close(result);
}


/** Adds or removes the page-wide listener for the open and close buttons. */
function listen(on) {
    if (on === listening) return;
    listening = on;
    if (on) document.addEventListener("click", onDocumentClick);
    else document.removeEventListener("click", onDocumentClick);
}

function onDocumentClick(event) {
    const opener = event.target.closest("[data-ekoq-modal-open]");
    if (opener) {
        const dialog = document.getElementById(opener.getAttribute("data-ekoq-modal-open"));
        if (dialog && dialog.matches("dialog[data-ekoq-modal]")) {
            event.preventDefault();
            enhanceModal(dialog);
            open(dialog, opener);
        }
        return;
    }

    const closer = event.target.closest("[data-ekoq-modal-close]");
    const dialog = closer && closer.closest("dialog[data-ekoq-modal]");
    if (dialog) close(dialog, closer.getAttribute("data-ekoq-modal-close") || "");
}
