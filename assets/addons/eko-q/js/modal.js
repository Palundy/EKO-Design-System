/*
 * EKO Q modal (assets/addons/eko-q/css/components/modal.css): opens and closes every `dialog[data-ekoq-modal]`.
 *
 * - A click on `[data-ekoq-modal-open="{id}"]` opens the modal with that id as a modal dialog (`showModal()`):
 *   the browser keeps the focus inside it and greys out the page. The focus starts on its first button.
 * - A click on `[data-ekoq-modal-close]` inside it closes it, with the attribute's value as the result
 *   ("yes", "ok"…; the close icon has none). Escape and a click on the backdrop close it without a result.
 * - After closing, the focus goes back to the element that opened it, and the modal fires `ekoq-modal-close`
 *   (bubbles; detail: `result`, "" when it was dismissed). `dialog.returnValue` holds the same result.
 * - Before opening, the modal fires a cancelable `ekoq-modal-open` (detail: `opener`); `preventDefault()` keeps it closed.
 * - A modal rendered with `data-ekoq-modal-show` opens when the page loads.
 * - Script API: `dialog.ekoqModal.open()` and `dialog.ekoqModal.close(result)`.
 */
(() => {
    const openers = new WeakMap();


    // Open a modal; the browser traps the focus, we start it on the first button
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


    // Set up each modal: the API, the close event and opening on load
    function setUp(dialog) {
        if (dialog.ekoqModal) return;
        dialog.ekoqModal = {
            open: () => open(dialog, document.activeElement),
            close: (result) => close(dialog, result === undefined ? "" : String(result))
        };

        // "close" also follows Escape, so the result and the focus are handled in one place
        dialog.addEventListener("close", () => {
            const opener = openers.get(dialog);
            openers.delete(dialog);
            if (opener && opener.isConnected && typeof opener.focus === "function") opener.focus();
            dialog.dispatchEvent(new CustomEvent("ekoq-modal-close", { bubbles: true, detail: { result: dialog.returnValue } }));
        });

        // A click on the backdrop lands on the dialog itself, outside its box
        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;
            const box = dialog.getBoundingClientRect();
            const inside = event.clientX >= box.left && event.clientX <= box.right
                && event.clientY >= box.top && event.clientY <= box.bottom;
            if (!inside) close(dialog);
        });

        if (dialog.hasAttribute("data-ekoq-modal-show")) open(dialog, null);
    }


    document.querySelectorAll("dialog[data-ekoq-modal]").forEach(setUp);

    document.addEventListener("click", (event) => {
        const opener = event.target.closest("[data-ekoq-modal-open]");
        if (opener) {
            const dialog = document.getElementById(opener.getAttribute("data-ekoq-modal-open"));
            if (dialog && dialog.matches("dialog[data-ekoq-modal]")) {
                event.preventDefault();
                setUp(dialog);
                open(dialog, opener);
            }
            return;
        }

        const closer = event.target.closest("[data-ekoq-modal-close]");
        const dialog = closer && closer.closest("dialog[data-ekoq-modal]");
        if (dialog) close(dialog, closer.getAttribute("data-ekoq-modal-close") || "");
    });
})();
