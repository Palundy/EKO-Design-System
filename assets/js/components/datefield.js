/*
 * Date fields (assets/css/components/datefield.css, EKO/Date field + EKO/Date picker).
 * Turns a native `<input type="date">` inside `.datefield` into a button showing the date as YYYY-MMM-DD
 * (2025-Mar-01) and a calendar picker. Weeks start on Monday.
 *
 * - The native input stays the source of truth: it holds the value (YYYY-MM-DD), is submitted with the form,
 *   checks `required`, `min` and `max`, and resets with it. Every pick is passed on to it as an `input` and a
 *   `change` event (with the browser's own value setter, so React's `onChange` fires as well).
 * - Single date: picking a day fills the field straight away; Apply closes the picker, Clear empties the field.
 * - Date range (`[data-daterange]` with two date fields): both fields open a picker that shows the whole period.
 *   From the start field, the first click sets the start and the next the end; from the end field, a click sets the end.
 *   Apply with only a start date makes it a one-day period. Both inputs of a range must be enhanced.
 * - Keyboard: the arrow keys move a day or a week, Home and End go to the start and end of the week,
 *   Page Up and Page Down change the month (with Shift: the year), Enter or Space picks, Escape closes.
 * - Days before `min` or after `max` can't be picked.
 *
 * This file is an ES module with no side effects. Pages built with the PHP or Python components load
 * assets/js/datefields.js, which enhances every date field on the page. Apps that render the page themselves
 * (React, Vue, …) import the function and call it per input:
 *
 *     import { enhanceDateField } from "@eko-instruments/design-system/js/components/datefield.js";
 *     const dateField = enhanceDateField(input);   // once the input is in the page
 *     dateField.update();                          // after the app changed the value, min, max, disabled or required
 *     dateField.destroy();                         // before the app removes the input
 *
 * Every input needs an `id`: the trigger's ids are built from it.
 */


const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const EMPTY_TEXT = "YYYY-MMM-DD";
const NO_DATE_TEXT = "No date selected";
const CHEVRONS = { "-1": "M10 4l-4 4 4 4", "1": "M6 4l4 4-4 4" };


/** The enhanced inputs and their state, so an input is never enhanced twice. */
const instances = new WeakMap();

/** How many inputs are enhanced: the page-wide listeners are only there while it is more than 0. */
let enhancedCount = 0;

/** The one picker that is open, if any: { input, trigger, wrapper, picker, start, end, range, next, view, focus, rendered } */
let current = null;


/**
 * Enhances every date field inside `root` that is not enhanced yet.
 *
 * @param {ParentNode} [root=document] Where to look for `.datefield input[type="date"]` elements.
 * @returns {object[]} The date fields, as returned by `enhanceDateField()`.
 */
export function enhanceDateFields(root = document) {
    return Array.from(root.querySelectorAll(".datefield input[type='date']"), (input) => enhanceDateField(input));
}


/**
 * Turns one native date input into the date field with its picker. Calling it again for the same input returns the same date field.
 *
 * @param {HTMLInputElement} input An `<input type="date">` with an `id`, inside a `.datefield` element.
 * @returns {{update: function(): void, open: function(): void, close: function(): void, destroy: function(): void}}
 * - `update()` shows the input's current value and state, also in the picker when it is open;
 * - `open()` and `close()` open and close the picker;
 * - `destroy()` removes the trigger (and the picker) and gives the input back its native look.
 */
export function enhanceDateField(input) {
    const existing = instances.get(input);
    if (existing) return existing.api;

    const wrapper = input.closest(".datefield");
    if (!wrapper) throw new Error("enhanceDateField() needs an <input type=\"date\"> inside a .datefield element");
    if (!input.id) throw new Error("enhanceDateField() needs an <input type=\"date\"> with an id");

    const label = input.labels[0] ?? null;
    const form = input.form;
    const trigger = document.createElement("button");
    const value = document.createElement("span");
    const icon = document.createElement("span");

    // What destroy() puts back on the input and label
    const original = {
        nativeClass: input.classList.contains("datefield-native"),
        ariaHidden: input.getAttribute("aria-hidden"),
        tabIndex: input.getAttribute("tabindex"),
        labelFor: label ? label.getAttribute("for") : null,
        labelId: label ? label.getAttribute("id") : null,
    };


    // Build the trigger: it is named after the label, followed by the date it shows
    trigger.type = "button";
    trigger.id = `${input.id}-trigger`;
    trigger.className = "field-input datefield-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    value.id = `${input.id}-value`;
    value.className = "datefield-value";
    if (label) {
        label.htmlFor = trigger.id;
        if (!label.id) label.id = `${input.id}-label`;
        trigger.setAttribute("aria-labelledby", `${label.id} ${value.id}`);
    }
    icon.className = "datefield-icon";
    icon.setAttribute("aria-hidden", "true");
    trigger.append(value, icon);


    // Event handlers, kept as named functions so destroy() can remove them
    function onTriggerClick() {
        if (current && current.input === input) close(true);
        else openPicker(input);
    }

    function onTriggerKeydown(event) {
        if (event.key === "ArrowDown" && !(current && current.input === input)) {
            event.preventDefault();
            openPicker(input);
        }
    }

    function onChange() {
        sync(input);
    }

    function onInvalid() {
        trigger.focus();
    }

    function onReset() {
        setTimeout(() => sync(input), 0);
    }

    trigger.addEventListener("click", onTriggerClick);
    trigger.addEventListener("keydown", onTriggerKeydown);
    input.addEventListener("change", onChange);
    input.addEventListener("invalid", onInvalid);
    if (form) form.addEventListener("reset", onReset);


    const api = {
        update() {
            sync(input);
            // Show a value the app changed in the open picker too, keeping the keyboard focus in it
            if (current && (current.start === input || current.end === input) && renderedKey() !== current.rendered) {
                render(current.picker.contains(document.activeElement));
            }
        },
        open() {
            if (!(current && current.input === input)) openPicker(input);
        },
        close() {
            if (current && current.input === input) close(false);
        },
        destroy() {
            if (current && (current.start === input || current.end === input)) close(false);
            input.removeEventListener("change", onChange);
            input.removeEventListener("invalid", onInvalid);
            if (form) form.removeEventListener("reset", onReset);
            trigger.remove();

            if (!original.nativeClass) input.classList.remove("datefield-native");
            toggleAttribute(input, "aria-hidden", original.ariaHidden);
            toggleAttribute(input, "tabindex", original.tabIndex);
            if (label) {
                toggleAttribute(label, "for", original.labelFor);
                toggleAttribute(label, "id", original.labelId);
            }
            instances.delete(input);
            enhancedCount -= 1;
            if (enhancedCount === 0) listenToDocument(false);
        },
    };


    // Hide the native input and put the trigger after it
    instances.set(input, { wrapper, trigger, value, label, api });
    input.classList.add("datefield-native");
    input.setAttribute("aria-hidden", "true");
    input.tabIndex = -1;
    wrapper.append(trigger);
    if (enhancedCount === 0) listenToDocument(true);
    enhancedCount += 1;
    sync(input);
    return api;
}



// Dates are handled as YYYY-MM-DD strings, which sort and compare in date order
function toIso(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseIso(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text || "")) return null;
    const [year, month, day] = text.split("-").map(Number);
    return new Date(year, month - 1, day);
}

function formatIso(text) {
    const date = parseIso(text);
    return date ? `${date.getFullYear()}-${MONTHS[date.getMonth()].slice(0, 3)}-${String(date.getDate()).padStart(2, "0")}` : "";
}

function addDays(text, days) {
    const date = parseIso(text);
    date.setDate(date.getDate() + days);
    return toIso(date);
}

function addMonths(text, months) {
    const date = parseIso(text);
    const day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + months);
    // Stay inside the new month: 31 January + 1 month is 28 or 29 February
    date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
    return toIso(date);
}


/**
 * Passes a new value on to the native input, as the browser would after typing.
 * The value goes through the browser's own setter: React watches `input.value` and would otherwise not see the change.
 */
function setValue(input, value) {
    if (input.value === value) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Sets an attribute, or removes it when the value is `null`. */
function toggleAttribute(element, name, value) {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
}


/** Keeps the trigger in step with the native input: its text, its placeholder look and its state. */
function sync(input) {
    const { trigger, value } = instances.get(input);
    value.textContent = formatIso(input.value) || EMPTY_TEXT;
    value.classList.toggle("is-placeholder", !input.value);
    trigger.disabled = input.disabled;
    toggleAttribute(trigger, "aria-required", input.required ? "true" : null);
    toggleAttribute(trigger, "aria-describedby", input.getAttribute("aria-describedby"));
    if (input.disabled && current && current.input === input) close(false);
}


/** Adds (or removes) the page-wide listeners that every picker shares: clicks and keys inside it, and closing it from outside. */
function listenToDocument(on) {
    const method = on ? "addEventListener" : "removeEventListener";
    document[method]("click", onDocumentClick);
    document[method]("keydown", onDocumentKeydown);
    document[method]("focusin", onDocumentFocusin);
}

function onDocumentClick(event) {
    if (!current) return;
    if (current.picker.contains(event.target)) onPickerClick(event);
    else if (!current.trigger.contains(event.target)) close(false);
}

function onDocumentKeydown(event) {
    if (current && current.picker.contains(event.target)) onPickerKeydown(event);
    else if (current && event.key === "Escape") close(true);
}

function onDocumentFocusin(event) {
    if (current && !current.picker.contains(event.target) && !current.trigger.contains(event.target)) close(false);
}


function close(returnFocus) {
    if (!current) return;
    const { trigger, picker } = current;
    current = null;
    picker.remove();
    trigger.setAttribute("aria-expanded", "false");
    if (returnFocus) trigger.focus();
}

function openPicker(input) {
    close(false);
    const { trigger, wrapper, label } = instances.get(input);
    if (trigger.disabled) return;
    const group = input.closest("[data-daterange]");
    const inputs = group ? Array.from(group.querySelectorAll("input[type='date']")).filter((each) => instances.has(each)) : [input];
    const [start, end] = inputs;
    const range = Boolean(group && end);
    const labelText = label ? label.textContent.replace(/\s*\*$/, "").trim() : "";
    const picker = document.createElement("div");
    picker.className = "datepicker";
    picker.setAttribute("role", "dialog");
    picker.setAttribute("aria-label", labelText ? `${labelText}: choose a date` : "Choose a date");

    const today = toIso(new Date());
    const own = input.value || (range && input === end ? start.value : "") || "";
    current = {
        input,
        trigger,
        wrapper,
        picker,
        start,
        end: range ? end : null,
        range,
        next: range && input === end && start.value ? "end" : "start",
        focus: own || today,
        view: (own || today).slice(0, 7),
        rendered: null,
    };
    current.focus = clampToLimits(current.focus);
    current.view = current.focus.slice(0, 7);

    wrapper.append(picker);
    trigger.setAttribute("aria-expanded", "true");
    render(true);

    // Open above the field when there is no room below it, but room above
    const pickerBox = picker.getBoundingClientRect();
    if (pickerBox.bottom > window.innerHeight && trigger.getBoundingClientRect().top > pickerBox.height + 8) {
        picker.classList.add("is-up");
    }
}

function clampToLimits(day) {
    const { min, max } = current.start;
    if (min && day < min) return min;
    if (max && day > max) return max;
    return day;
}

function isOutsideLimits(day) {
    const { min, max } = current.start;
    return Boolean((min && day < min) || (max && day > max));
}

/** The values the open picker shows, to tell whether it needs to be rebuilt. */
function renderedKey() {
    return `${current.start.value}|${current.range ? current.end.value : ""}|${current.start.min}|${current.start.max}`;
}


/** Builds the picker for the month in view; `focusDay` moves the keyboard focus to the focused day. */
function render(focusDay) {
    const { picker, start, end, range, view } = current;
    const [year, month] = view.split("-").map(Number);
    const first = new Date(year, month - 1, 1);
    const gridStart = new Date(year, month - 1, 1 - ((first.getDay() + 6) % 7));
    const today = toIso(new Date());
    const a = start.value;
    const b = range ? end.value : "";

    current.rendered = renderedKey();
    picker.replaceChildren();

    // Head: previous month, the month's name, next month
    const head = document.createElement("div");
    head.className = "datepicker-head";
    const title = document.createElement("span");
    title.className = "datepicker-month";
    title.setAttribute("aria-live", "polite");
    title.textContent = `${MONTHS[month - 1]} ${year}`;
    head.append(navButton(-1, "Previous month"), title, navButton(1, "Next month"));

    // Weekday names
    const weekdays = document.createElement("div");
    weekdays.className = "datepicker-weekdays";
    WEEKDAYS.forEach((name) => {
        const weekday = document.createElement("abbr");
        weekday.className = "datepicker-weekday";
        weekday.title = name;
        weekday.textContent = name.slice(0, 2);
        weekdays.append(weekday);
    });

    // Six weeks of days, so the picker keeps the same height every month
    const days = document.createElement("div");
    days.className = "datepicker-days";
    for (let index = 0; index < 42; index++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + index);
        const key = toIso(date);
        const cell = document.createElement("span");
        cell.className = "datepicker-cell";
        if (range && a && b && key >= a && key <= b) cell.classList.add("in-range");

        const day = document.createElement("button");
        day.type = "button";
        day.className = "datepicker-day";
        day.dataset.date = key;
        day.textContent = String(date.getDate());
        day.tabIndex = key === current.focus ? 0 : -1;
        day.setAttribute("aria-label", `${WEEKDAYS[index % 7]} ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`);
        if (date.getMonth() !== month - 1) day.classList.add("is-other");
        if (key === today) day.setAttribute("aria-current", "date");
        if (key === a || key === b) day.setAttribute("aria-pressed", "true");
        if (isOutsideLimits(key)) day.setAttribute("aria-disabled", "true");
        cell.append(day);
        days.append(cell);
    }

    // Footer: the selection, then Clear and Apply
    const foot = document.createElement("div");
    foot.className = "datepicker-foot";
    const selection = document.createElement("span");
    selection.className = "datepicker-selection";
    selection.setAttribute("aria-live", "polite");
    selection.textContent = range
        ? `${formatIso(a) || EMPTY_TEXT} → ${formatIso(b) || EMPTY_TEXT}`
        : (formatIso(a) || NO_DATE_TEXT);
    const actions = document.createElement("div");
    actions.className = "datepicker-actions";
    actions.append(actionButton("clear", "Clear", "btn negative"), actionButton("apply", "Apply", "btn"));
    foot.append(selection, actions);

    picker.append(head, weekdays, days, foot);
    if (focusDay) picker.querySelector(`[data-date="${current.focus}"]`)?.focus();
}

function navButton(step, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "datepicker-nav";
    button.dataset.step = String(step);
    button.setAttribute("aria-label", label);
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    icon.setAttribute("viewBox", "0 0 16 16");
    icon.setAttribute("aria-hidden", "true");
    path.setAttribute("d", CHEVRONS[step]);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    icon.append(path);
    button.append(icon);
    return button;
}

function actionButton(action, text, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.action = action;
    button.textContent = text;
    return button;
}


/** Picking a day: a single date is set straight away; a range fills its start or its end. */
function pick(day) {
    const { start, end, range } = current;
    if (!range) {
        setValue(start, day);
    } else if (current.next === "start") {
        setValue(start, day);
        if (end.value && end.value < day) setValue(end, "");
        current.next = "end";
    } else if (day < start.value) {
        setValue(start, day);
    } else {
        setValue(end, day);
        current.next = "start";
    }
    // A change listener may have closed the picker (e.g. by disabling the field)
    if (!current) return;
    current.focus = day;
    current.view = day.slice(0, 7);
    render(true);
}

/** Moves the keyboard focus, into another month when needed. */
function moveFocus(day) {
    current.focus = day;
    current.view = day.slice(0, 7);
    render(true);
}

function onPickerClick(event) {
    const nav = event.target.closest("[data-step]");
    const day = event.target.closest("[data-date]");
    const action = event.target.closest("[data-action]");
    if (nav) {
        current.focus = clampToLimits(addMonths(current.focus, Number(nav.dataset.step)));
        current.view = addMonths(`${current.view}-01`, Number(nav.dataset.step)).slice(0, 7);
        render(false);
        // The buttons are rebuilt, so give the focus back to the new one for keyboard users
        current.picker.querySelector(`[data-step="${nav.dataset.step}"]`).focus();
    } else if (day) {
        if (day.getAttribute("aria-disabled") !== "true") pick(day.dataset.date);
    } else if (action) {
        const { start, end, range } = current;
        if (action.dataset.action === "clear") {
            setValue(start, "");
            if (range) setValue(end, "");
        } else if (range && start.value && !end.value) {
            setValue(end, start.value);
        }
        close(true);
    }
}

function onPickerKeydown(event) {
    if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
    }
    if (!event.target.matches(".datepicker-day")) return;
    const day = event.target.dataset.date;
    const weekday = (parseIso(day).getDay() + 6) % 7;
    const moves = {
        ArrowLeft: () => addDays(day, -1),
        ArrowRight: () => addDays(day, 1),
        ArrowUp: () => addDays(day, -7),
        ArrowDown: () => addDays(day, 7),
        Home: () => addDays(day, -weekday),
        End: () => addDays(day, 6 - weekday),
        PageUp: () => addMonths(day, event.shiftKey ? -12 : -1),
        PageDown: () => addMonths(day, event.shiftKey ? 12 : 1),
    };
    if (moves[event.key]) {
        event.preventDefault();
        moveFocus(moves[event.key]());
    }
}
