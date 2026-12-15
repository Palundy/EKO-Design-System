// Types for modal.js, for TypeScript apps (e.g. React wrappers). See modal.js for the full description.

/** A working EKO Q modal. */
export interface Modal {
    /** Opens it; the focus goes back to the element that had it, when it closes. */
    open(): void;
    /** Closes it with a result ("" when left out). */
    close(result?: string): void;
    /** Closes it without events and removes its listeners and `dialog.ekoqModal`. */
    destroy(): void;
}

/** Makes one `dialog[data-ekoq-modal]` work. Returns the same controls when called again. */
export function enhanceModal(dialog: HTMLDialogElement): Modal;

/** Enhances every `dialog[data-ekoq-modal]` inside `root` (default: the document) and keeps listening for openers. */
export function enhanceModals(root?: ParentNode): Modal[];

declare global {
    interface HTMLElementEventMap {
        "ekoq-modal-open": CustomEvent<{ opener: Element | null }>;
        "ekoq-modal-close": CustomEvent<{ result: string }>;
    }
}
