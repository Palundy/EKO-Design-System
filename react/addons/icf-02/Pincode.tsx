// The React twin of php/Addons/Icf02/Pincode.php: same arguments, same HTML.
"use client";

import { useEffect, useRef, type CSSProperties, type ReactElement } from "react";
import { enhancePincode, type PincodeSubmitDetail } from "../../../assets/addons/icf-02/js/components/pincode.js";
import { IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/**
 * States accepted by `state`: "locked" (waiting for the pincode, the default), "error" (the pincode was wrong)
 * and "unlocked" (an open, green lock and a disabled keypad).
 */
const VALID_STATES = ["locked", "error", "unlocked"] as const;

/** Pincode lengths accepted by `length`. */
const VALID_LENGTHS = [4, 5, 6, 7, 8];

/** The icon on the delete key. */
const DELETE_ICON = "backspace-outline";


export type PincodeProps = {
    /** The bold line at the top (e.g. "ICF-02 · Unit 005"), "ICF-02" by default. */
    title?: string;
    /** The URL of a logo image above the title. It is used as given. */
    logo?: string | null;
    /** The logo's alternative text, "EKO" by default. */
    logoAlt?: string;
    /** The number of digits, 4 (default) to 8. */
    length?: number;
    /** `true` submits the pincode as soon as its last digit is entered (`data-auto-submit`). */
    autoSubmit?: boolean;
    /** The message while waiting; "Enter your 4-digit pincode" by default, with the length filled in. */
    message?: string | null;
    /** The starting state: "locked" (default), "error" or "unlocked". The script changes it afterwards. */
    state?: (typeof VALID_STATES)[number];
    /** The message after a wrong pincode, "Wrong pincode. Try again." by default. */
    errorMessage?: string;
    /** The message once unlocked, "Unlocked" by default. */
    unlockedMessage?: string;
    /** The text of the submit key, "Sign in" by default. */
    submitLabel?: string;
    /** The name of the delete key for screen readers and as a tooltip, "Delete" by default. */
    deleteLabel?: string;
    /** The text of a link under the keypad (e.g. "Change pincode"). */
    link?: string | null;
    /** Where the link goes. Without it, the link is a `<button type="button">` (give it an `onClick` through your own code). */
    linkUrl?: string | null;
    /** The accessible name of the card, "Sign in" by default. */
    label?: string;
    /** Extra attributes for the card's `<div>`. A "class" is added to the component's own classes. */
    attributes?: Attributes;
    /** React only: the pincode was submitted (`icf02-pincode-submit`). Check it and call `detail.unlock()` or `detail.reject()`. */
    onSubmit?: (detail: PincodeSubmitDetail) => void;
    /** React only: the unlock animation has finished (`icf02-pincode-unlocked`). */
    onUnlocked?: () => void;
};


/**
 * The ICF-02 sign-in card: a padlock, a dot per digit, a message and a numeric keypad
 * (`.icf02-pincode`, see assets/addons/icf-02/css/components/pincode.css). The script
 * (assets/addons/icf-02/js/components/pincode.js) handles the keypad, the keyboard and the animations, and owns the
 * state after the first render.
 *
 *     <Pincode title="ICF-02 · Unit 005" onSubmit={(detail) => check(detail.pincode) ? detail.unlock() : detail.reject()} />
 *
 * @throws Error if `title` is empty, `length` or `state` is not accepted, or `linkUrl` is given without `link`.
 */
export function Pincode({
    title = "ICF-02",
    logo = null,
    logoAlt = "EKO",
    length = 4,
    autoSubmit = false,
    message = null,
    state = "locked",
    errorMessage = "Wrong pincode. Try again.",
    unlockedMessage = "Unlocked",
    submitLabel = "Sign in",
    deleteLabel = "Delete",
    link = null,
    linkUrl = null,
    label = "Sign in",
    attributes = {},
    onSubmit,
    onUnlocked,
}: PincodeProps): ReactElement {
    // The script makes the card work; the latest callbacks are read through refs, so it is enhanced only once
    const rootRef = useRef<HTMLDivElement>(null);
    const onSubmitRef = useRef(onSubmit);
    const onUnlockedRef = useRef(onUnlocked);
    useEffect(() => {
        onSubmitRef.current = onSubmit;
        onUnlockedRef.current = onUnlocked;
    });
    useEffect(() => {
        const root = rootRef.current!;
        const handleSubmit = (event: CustomEvent<PincodeSubmitDetail>) => onSubmitRef.current?.(event.detail);
        const handleUnlocked = () => onUnlockedRef.current?.();
        root.addEventListener("icf02-pincode-submit", handleSubmit);
        root.addEventListener("icf02-pincode-unlocked", handleUnlocked);
        const pincode = enhancePincode(root);
        return () => {
            root.removeEventListener("icf02-pincode-submit", handleSubmit);
            root.removeEventListener("icf02-pincode-unlocked", handleUnlocked);
            pincode.destroy();
        };
    }, []);


    // Validate the arguments before building anything
    if (!isFilled(title)) {
        throw new Error("A pincode needs a title");
    }
    if (typeof length !== "number" || !VALID_LENGTHS.includes(length)) {
        throw new Error(`Invalid pincode length: ${toText(length)}`);
    }
    if (!(VALID_STATES as readonly unknown[]).includes(state)) {
        throw new Error(`Invalid pincode state: ${toText(state)}`);
    }
    const hasLink = isFilled(link);
    if (!hasLink && isFilled(linkUrl)) {
        throw new Error("A pincode linkUrl needs a link text");
    }
    const waitingMessage = isFilled(message) ? toText(message) : `Enter your ${length}-digit pincode`;


    // The message and the dots follow the state: a checked pincode shows all its dots
    const messages = { locked: waitingMessage, error: errorMessage, unlocked: unlockedMessage };
    const filled = state === "locked" ? 0 : length;

    // Collect the card's attributes, adding any extra class to the component's own
    const allAttributes: Attributes = {
        "class": "icf02-pincode" + (state === "locked" ? "" : ` ${state}`),
        "role": "group",
        "aria-label": label,
        "data-length": length,
        "data-auto-submit": autoSubmit ? true : null,
        "data-message": waitingMessage,
        "data-error-message": errorMessage,
        "data-unlocked-message": unlockedMessage,
    };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") allAttributes.class += " " + toText(value);
        else allAttributes[key] = value;
    }

    // An unlocked card takes no more input
    const disabled = state === "unlocked";
    const digitKey = (digit: string) => (
        <button key={digit} className="icf02-pincode-key" type="button" data-key={digit} disabled={disabled}>{digit}</button>
    );

    return (
        <div {...toReactProps(allAttributes)} ref={rootRef}>
            {isFilled(logo) && <img className="icf02-pincode-logo" src={toText(logo)} alt={toText(logoAlt)} />}
            <span className="icf02-pincode-title">{toText(title)}</span>
            <span className="icf02-pincode-lock" aria-hidden="true">
                <svg viewBox="0 0 48 48" focusable="false">
                    <path className="icf02-pincode-shackle" d="M16 22v-7a8 8 0 0 1 16 0v7" />
                    <rect className="icf02-pincode-body" x="10" y="21" width="28" height="21" rx="5" />
                    <path className="icf02-pincode-keyhole" d="M24 27.5a3 3 0 0 1 1.5 5.6V36h-3v-2.9a3 3 0 0 1 1.5-5.6z" />
                </svg>
            </span>
            {/* The dots, each with its index so their animations can follow one another */}
            <div className="icf02-pincode-dots" role="img" aria-label={`${filled} of ${length} digits entered`}>
                {Array.from({ length }, (_, index) => (
                    <span
                        key={index}
                        className={"icf02-pincode-dot" + (index < filled ? " filled" : "")}
                        style={{ "--icf02-pincode-dot-index": String(index) } as CSSProperties}
                    ></span>
                ))}
            </div>
            <p className="icf02-pincode-message" role="status">{toText(messages[state])}</p>
            {/* The keypad: 1 to 9, then delete, 0 and submit */}
            <div className="icf02-pincode-keys">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(digitKey)}
                <button
                    className="icf02-pincode-key icf02-pincode-key-delete"
                    type="button"
                    data-key="delete"
                    aria-label={toText(deleteLabel)}
                    title={toText(deleteLabel)}
                    disabled={disabled}
                >
                    <IconSpan icon={DELETE_ICON} />
                </button>
                {digitKey("0")}
                <button className="icf02-pincode-key icf02-pincode-key-submit" type="button" data-key="enter" disabled={disabled}>
                    {toText(submitLabel)}
                </button>
            </div>
            {hasLink && (isFilled(linkUrl)
                ? <a className="link icf02-pincode-link" href={toText(linkUrl)}>{toText(link)}</a>
                : <button className="link icf02-pincode-link" type="button">{toText(link)}</button>)}
        </div>
    );
}
