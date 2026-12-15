// The React twin of php/Addons/EkoQ/Modal.php: same arguments, same HTML.
"use client";

import { Fragment, useEffect, useRef, type ReactElement, type ReactNode } from "react";
import { enhanceModal } from "../../../assets/addons/eko-q/js/components/modal.js";
import { Button, type ButtonProps } from "../../Button";
import type { IconSource } from "../../DesignSystem";
import { escapeHtml, IconSpan, isFilled, toReactProps, toText, type Attributes } from "../../internal";


/**
 * The types accepted by `type`, each with its status icon and default buttons: "warning" (needs confirming;
 * "No" and "Yes", an `alertdialog`), "error" (could not be completed; "OK") and "success" (worked; "OK").
 */
const VALID_TYPES = ["warning", "error", "success"] as const;

type ModalType = (typeof VALID_TYPES)[number];

/** The status icon of each type. */
const TYPE_ICONS: Record<ModalType, IconSource> = {
    warning: "exclamation-triangle-solid",
    error: "exclamation-triangle-solid",
    success: "check-circle-solid",
};

/** The buttons of each type when `actions` is not given. */
const TYPE_ACTIONS: Record<ModalType, ModalAction[]> = {
    warning: [
        { label: "No", value: "no" },
        { label: "Yes", value: "yes", state: "negative" },
    ],
    error: [{ label: "OK", value: "ok", state: "negative" }],
    success: [{ label: "OK", value: "ok", state: "negative" }],
};

/** The keys an action may have: "label" (required), "value", "style", "state", "icon" and "attributes". */
const VALID_ACTION_KEYS = ["label", "value", "style", "state", "icon", "attributes"];

/** The icon of the close button in the top right corner. */
const CLOSE_ICON = "close-outline";

/** The heading levels accepted by `headingLevel` (`<h1>` to `<h6>`). */
const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


/** A button of the modal: a core `Button` that closes the modal, with `value` as the close result. */
export type ModalAction = {
    /** The button text. */
    label: string;
    /** The `result` of the close (empty without one). */
    value?: string | null;
    /** Passed to the core `Button`. */
    style?: ButtonProps["style"];
    /** Passed to the core `Button`. */
    state?: ButtonProps["state"];
    /** Passed to the core `Button`. */
    icon?: ButtonProps["icon"];
    /** Passed to the core `Button` (a `class` replaces the button's classes, as it does there). */
    attributes?: Attributes;
};

export type ModalProps = {
    /** The dialog's id. Openers point at it with `data-ekoq-modal-open="{id}"`. */
    id: string;
    /** The title (e.g. "Delete this sensor?"). */
    title: string;
    /** "warning" (default), "error" or "success". */
    type?: ModalType;
    /** The message: a string is one paragraph, a list gives one paragraph each. */
    message?: string | string[] | null;
    /** Trusted markup after the message: a string is inserted as given (not escaped), or a React node. */
    html?: string | ReactNode;
    /** The buttons. `null` (default) gives the type's buttons ("No" and "Yes", or "OK"); `[]` gives none. */
    actions?: ModalAction[] | null;
    /** Another status icon, as an icon name or URL. Defaults to the type's icon. */
    icon?: IconSource | null;
    /** The name of the close icon for screen readers and its tooltip. "Close" by default. */
    closeLabel?: string;
    /** `true` opens the modal as soon as it is enhanced (writes `data-ekoq-modal-show`, never the `open` attribute). */
    open?: boolean;
    /** The heading element of the title: 2 (default), or 1 to 6. */
    headingLevel?: number;
    /** Extra attributes for the `<dialog>`. A "class" is added after the modal's own classes. */
    attributes?: Attributes;
    /** React only: the modal closed (`ekoq-modal-close`), with the button's value, or "" when it was dismissed. */
    onClose?: (result: string) => void;
};


/**
 * The EKO Q modal (EKO Q/Modal: Warning, Error, Success), a native `<dialog>` (see
 * assets/addons/eko-q/css/components/modal.css). The script (assets/addons/eko-q/js/components/modal.js) opens it from
 * any `[data-ekoq-modal-open="{id}"]` element and closes it from its buttons, Escape or the backdrop.
 *
 *     <Button label="Delete sensor" attributes={{ "data-ekoq-modal-open": "delete-sensor" }} />
 *     <Modal id="delete-sensor" title="Delete this sensor?" message="This can't be undone." onClose={(result) => …} />
 *
 * @throws Error if the id or title is missing, the type or heading level is not accepted, or an action is invalid.
 */
export function Modal({
    id,
    title,
    type = "warning",
    message = null,
    html = null,
    actions = null,
    icon = null,
    closeLabel = "Close",
    open = false,
    headingLevel = 2,
    attributes = {},
    onClose,
}: ModalProps): ReactElement {
    // The script makes the dialog work; the latest onClose is read through a ref, so it is enhanced only once
    const dialogRef = useRef<HTMLDialogElement>(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });
    useEffect(() => {
        const dialog = dialogRef.current!;
        const handleClose = (event: CustomEvent<{ result: string }>) => onCloseRef.current?.(event.detail.result);
        dialog.addEventListener("ekoq-modal-close", handleClose);
        const modal = enhanceModal(dialog);
        return () => {
            dialog.removeEventListener("ekoq-modal-close", handleClose);
            modal.destroy();
        };
    }, []);


    // Validate the arguments before building anything
    if (!isFilled(id)) {
        throw new Error("A modal needs an id");
    }
    if (!isFilled(title)) {
        throw new Error("A modal needs a title");
    }
    if (!(VALID_TYPES as readonly unknown[]).includes(type)) {
        throw new Error(`Invalid modal type: ${toText(type)}`);
    }
    if (typeof headingLevel !== "number" || !VALID_HEADING_LEVELS.includes(headingLevel)) {
        throw new Error(`Invalid modal heading level: ${toText(headingLevel)}`);
    }
    const actionList = actions ?? TYPE_ACTIONS[type];
    if (typeof actionList !== "object" || actionList === null) {
        throw new Error("The actions of a modal must be a list");
    }


    // The text: the message paragraphs, then the trusted html
    const paragraphs: unknown[] = Array.isArray(message) ? message : isFilled(message) ? [message] : [];
    const hasHtml = html !== null && html !== undefined && html !== "" && html !== false;
    const hasMessage = paragraphs.length > 0 || hasHtml;
    let messageElement: ReactElement | null = null;
    if (hasMessage) {
        const messageId = `${id}-message`;
        // Markup given as a string sits next to the escaped paragraphs in one element, so that element's HTML is built here
        messageElement = typeof html === "string"
            ? <div className="ekoq-modal-message" id={messageId} dangerouslySetInnerHTML={{ __html: paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("") + html }}></div>
            : (
                <div className="ekoq-modal-message" id={messageId}>
                    {paragraphs.map((paragraph, index) => <p key={index}>{toText(paragraph)}</p>)}
                    {hasHtml && html}
                </div>
            );
    }

    // The buttons: core buttons that close the modal with their value
    const actionValues = Object.values(actionList as unknown as Record<string, unknown>);
    const actionElements = actionValues.map((action, index) => renderAction(action, index));


    // Collect the dialog's attributes: ours first, then the caller's, with their class added to ours
    const dialogAttributes: Attributes = {
        "class": `ekoq-modal ekoq-modal-${type}`,
        "id": id,
        "role": type === "warning" ? "alertdialog" : null,
        "aria-labelledby": `${id}-title`,
        "aria-describedby": hasMessage ? `${id}-message` : null,
        "data-ekoq-modal": true,
        "data-ekoq-modal-show": open === true,
    };
    for (const [key, value] of Object.entries(attributes ?? {})) {
        if (key === "class") {
            if (isFilled(value)) dialogAttributes.class += ` ${toText(value)}`;
            continue;
        }
        dialogAttributes[key] = value;
    }
    // The script owns the open state: never render the `open` attribute
    const { open: _open, ...dialogProps } = toReactProps(dialogAttributes);

    const Heading = `h${headingLevel}` as "h2";
    return (
        <dialog {...dialogProps} ref={dialogRef}>
            <button type="button" className="ekoq-modal-close" data-ekoq-modal-close="" aria-label={toText(closeLabel)} title={toText(closeLabel)}>
                <IconSpan icon={CLOSE_ICON} />
            </button>
            <div className="ekoq-modal-status">
                <IconSpan icon={isFilled(icon) ? icon! : TYPE_ICONS[type]} />
            </div>
            <hr className="ekoq-modal-divider" />
            <Heading className="ekoq-modal-title" id={`${id}-title`}>{toText(title)}</Heading>
            {messageElement}
            {actionValues.length > 0 && <div className="ekoq-modal-actions">{actionElements}</div>}
        </dialog>
    );
}


/**
 * One button: a core `Button` that closes the modal with its value (in `data-ekoq-modal-close`).
 *
 * @throws Error if the action has no label or an unknown key, or the `Button` rejects it.
 */
function renderAction(action: unknown, index: number): ReactNode {
    const values = typeof action === "object" && action !== null ? action as Record<string, unknown> : null;
    const actionLabel = values?.label;
    if (!isFilled(actionLabel)) {
        throw new Error("Every modal action needs a label");
    }
    for (const key of Object.keys(values!)) {
        if (!VALID_ACTION_KEYS.includes(key)) {
            throw new Error(`Unknown modal action key: ${key}`);
        }
    }

    // The value goes in data-ekoq-modal-close, which the script reads as the result
    const value = values!.value;
    const buttonAttributes: Attributes = { "data-ekoq-modal-close": isFilled(value) ? toText(value) : true };
    for (const [key, attributeValue] of Object.entries((values!.attributes as Attributes | null | undefined) ?? {})) {
        buttonAttributes[key] = attributeValue;
    }
    // Called as a function, so an invalid style, state or icon throws while the modal renders, as in PHP
    // (Button has no hooks), and the actions are checked one after the other
    return (
        <Fragment key={index}>
            {Button({
                label: toText(actionLabel),
                style: (values!.style ?? null) as ButtonProps["style"],
                icon: (values!.icon ?? null) as ButtonProps["icon"],
                state: (values!.state ?? null) as ButtonProps["state"],
                attributes: buttonAttributes,
            })}
        </Fragment>
    );
}
