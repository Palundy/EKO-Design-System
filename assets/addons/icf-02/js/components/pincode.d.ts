// Types for pincode.js, for TypeScript apps (e.g. React wrappers). See pincode.js for the full description.

/** A working ICF-02 pincode card. */
export interface Pincode {
    /** The digits entered so far. */
    readonly value: string;
    /** Submits the pincode when it is complete (fires `icf02-pincode-submit`). */
    submit(): void;
    /** Shows the unlocked state; fires `icf02-pincode-unlocked` after the animation. */
    unlock(message?: string): void;
    /** Shows the error state and empties the dots after the shake. */
    reject(message?: string): void;
    /** Back to the empty, locked state. */
    reset(): void;
    /** Removes the listeners, timers and `root.icf02Pincode`. */
    destroy(): void;
}

/** The detail of the `icf02-pincode-submit` event. */
export interface PincodeSubmitDetail {
    pincode: string;
    unlock(message?: string): void;
    reject(message?: string): void;
    reset(): void;
}

/** Makes one `.icf02-pincode` card work. Returns the same controls when called again. */
export function enhancePincode(root: HTMLElement): Pincode;

/** Enhances every `.icf02-pincode` inside `root` (default: the document) that is not enhanced yet. */
export function enhancePincodes(root?: ParentNode): Pincode[];

declare global {
    interface HTMLElementEventMap {
        "icf02-pincode-submit": CustomEvent<PincodeSubmitDetail>;
        "icf02-pincode-unlocked": CustomEvent<undefined>;
    }
}
