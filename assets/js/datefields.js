/*
 * Date fields (assets/css/components/datefield.css, EKO/Date field + EKO/Date picker).
 * Turns every native `<input type="date">` inside `.datefield` into a button showing the date as YYYY-MMM-DD
 * (2025-Mar-01) and a calendar picker. Weeks start on Monday.
 *
 * - The native input stays the source of truth: it holds the value (YYYY-MM-DD), is submitted with the form,
 *   checks `required`, `min` and `max`, and resets with it. Every pick is passed on to it as an `input` and a
 *   `change` event, so listen there (e.g. `onchange` through the component's `attributes`).
 * - Single date: picking a day fills the field straight away; Apply closes the picker, Clear empties the field.
 * - Date range (`[data-daterange]` with two date fields): both fields open a picker that shows the whole period.
 *   From the start field, the first click sets the start and the next the end; from the end field, a click sets the end.
 *   Apply with only a start date makes it a one-day period.
 * - Keyboard: the arrow keys move a day or a week, Home and End go to the start and end of the week,
 *   Page Up and Page Down change the month (with Shift: the year), Enter or Space picks, Escape closes.
 * - Days before `min` or after `max` can't be picked.
 */
(() => {
    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const EMPTY_TEXT = "YYYY-MMM-DD";
    const NO_DATE_TEXT = "No date selected";
    const CHEVRONS = { "-1": "M10 4l-4 4 4 4", "1": "M6 4l4 4-4 4" };


    // Dates are handled as YYYY-MM-DD strings, which sort and compare in date order
    const toIso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const parseIso = (text) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(text || "")) return null;
        const [year, month, day] = text.split("-").map(Number);
        return new Date(year, month - 1, day);
    };
    const formatIso = (text) => {
        const date = parseIso(text);
        return date ? `${date.getFullYear()}-${MONTHS[date.getMonth()].slice(0, 3)}-${String(date.getDate()).padStart(2, "0")}` : "";
    };
    const addDays = (text, days) => {
        const date = parseIso(text);
        date.setDate(date.getDate() + days);
        return toIso(date);
    };
    const addMonths = (text, months) => {
        const date = parseIso(text);
        const day = date.getDate();
        date.setDate(1);
        date.setMonth(date.getMonth() + months);
        // Stay inside the new month: 31 January + 1 month is 28 or 29 February
        date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
        return toIso(date);
    };


    // Pass a new value on to the native input, as the browser would after typing
    const setValue = (input, value) => {
        if (input.value === value) return;
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    };


    // The one picker that is open, if any: { input, trigger, wrapper, picker, start, end, range, next, view, focus }
    let open = null;

    function close(returnFocus) {
        if (!open) return;
        const { trigger, picker } = open;
        open = null;
        picker.remove();
        trigger.setAttribute("aria-expanded", "false");
        if (returnFocus) trigger.focus();
    }

    function openPicker(input) {
        close(false);
        const group = input.closest("[data-daterange]");
        const inputs = group ? Array.from(group.querySelectorAll(".datefield-native")) : [input];
        const [start, end] = inputs;
        const range = Boolean(group && end);
        const trigger = input.datefield.trigger;
        const picker = document.createElement("div");
        picker.className = "datepicker";
        picker.setAttribute("role", "dialog");
        picker.setAttribute("aria-label", input.datefield.labelText ? `${input.datefield.labelText}: choose a date` : "Choose a date");

        const today = toIso(new Date());
        const own = input.value || (range && input === end ? start.value : "") || "";
        open = {
            input,
            trigger,
            wrapper: input.datefield.wrapper,
            picker,
            start,
            end: range ? end : null,
            range,
            next: range && input === end && start.value ? "end" : "start",
            focus: own || today,
            view: (own || today).slice(0, 7)
        };
        open.focus = clampToLimits(open.focus);
        open.view = open.focus.slice(0, 7);

        open.wrapper.append(picker);
        trigger.setAttribute("aria-expanded", "true");
        render(true);

        // Open above the field when there is no room below it, but room above
        const pickerBox = picker.getBoundingClientRect();
        if (pickerBox.bottom > window.innerHeight && trigger.getBoundingClientRect().top > pickerBox.height + 8) {
            picker.classList.add("is-up");
        }
    }

    function clampToLimits(day) {
        const { min, max } = open.start;
        if (min && day < min) return min;
        if (max && day > max) return max;
        return day;
    }

    function isOutsideLimits(day) {
        const { min, max } = open.start;
        return Boolean((min && day < min) || (max && day > max));
    }


    // Build the picker for the month in view; `focusDay` moves the keyboard focus to the focused day
    function render(focusDay) {
        const { picker, start, end, range, view } = open;
        const [year, month] = view.split("-").map(Number);
        const first = new Date(year, month - 1, 1);
        const gridStart = new Date(year, month - 1, 1 - ((first.getDay() + 6) % 7));
        const today = toIso(new Date());
        const a = start.value;
        const b = range ? end.value : "";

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
            day.tabIndex = key === open.focus ? 0 : -1;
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
        if (focusDay) picker.querySelector(`[data-date="${open.focus}"]`)?.focus();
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


    // Picking a day: a single date is set straight away; a range fills its start or its end
    function pick(day) {
        const { start, end, range } = open;
        if (!range) {
            setValue(start, day);
        } else if (open.next === "start") {
            setValue(start, day);
            if (end.value && end.value < day) setValue(end, "");
            open.next = "end";
        } else if (day < start.value) {
            setValue(start, day);
        } else {
            setValue(end, day);
            open.next = "start";
        }
        open.focus = day;
        open.view = day.slice(0, 7);
        render(true);
    }

    // Moving the keyboard focus, into another month when needed
    function moveFocus(day) {
        open.focus = day;
        open.view = day.slice(0, 7);
        render(true);
    }

    function onPickerClick(event) {
        const nav = event.target.closest("[data-step]");
        const day = event.target.closest("[data-date]");
        const action = event.target.closest("[data-action]");
        if (nav) {
            open.focus = clampToLimits(addMonths(open.focus, Number(nav.dataset.step)));
            open.view = addMonths(`${open.view}-01`, Number(nav.dataset.step)).slice(0, 7);
            render(false);
            // The buttons are rebuilt, so give the focus back to the new one for keyboard users
            open.picker.querySelector(`[data-step="${nav.dataset.step}"]`).focus();
        } else if (day) {
            if (day.getAttribute("aria-disabled") !== "true") pick(day.dataset.date);
        } else if (action) {
            const { start, end, range } = open;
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
            PageDown: () => addMonths(day, event.shiftKey ? 12 : 1)
        };
        if (moves[event.key]) {
            event.preventDefault();
            moveFocus(moves[event.key]());
        }
    }


    // Keep the trigger in step with the native input: its text, its placeholder look and its disabled state
    function sync(input) {
        const { trigger, value } = input.datefield;
        value.textContent = formatIso(input.value) || EMPTY_TEXT;
        value.classList.toggle("is-placeholder", !input.value);
        trigger.disabled = input.disabled;
        if (input.disabled && open && open.input === input) close(false);
    }

    function enhance(input) {
        if (input.datefield || !input.id) return;
        const wrapper = input.closest(".datefield");
        const label = input.labels[0];
        const trigger = document.createElement("button");
        const value = document.createElement("span");
        const icon = document.createElement("span");

        trigger.type = "button";
        trigger.id = `${input.id}-trigger`;
        trigger.className = "field-input datefield-trigger";
        trigger.setAttribute("aria-haspopup", "dialog");
        trigger.setAttribute("aria-expanded", "false");
        if (input.required) trigger.setAttribute("aria-required", "true");
        if (input.hasAttribute("aria-describedby")) {
            trigger.setAttribute("aria-describedby", input.getAttribute("aria-describedby"));
        }

        // The button is named after the label, followed by the date it shows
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

        input.datefield = { wrapper, trigger, value, labelText: label ? label.textContent.replace(/\s*\*$/, "").trim() : "" };
        input.classList.add("datefield-native");
        input.setAttribute("aria-hidden", "true");
        input.tabIndex = -1;
        wrapper.append(trigger);

        trigger.addEventListener("click", () => {
            if (open && open.input === input) close(true);
            else openPicker(input);
        });
        trigger.addEventListener("keydown", (event) => {
            if (event.key === "ArrowDown" && !(open && open.input === input)) {
                event.preventDefault();
                openPicker(input);
            }
        });
        input.addEventListener("change", () => sync(input));
        input.addEventListener("invalid", () => trigger.focus());
        if (input.form) input.form.addEventListener("reset", () => setTimeout(() => sync(input), 0));
        sync(input);
    }


    document.querySelectorAll(".datefield input[type='date']").forEach(enhance);

    // One set of listeners for every picker: clicks and keys inside it, and closing it from outside
    document.addEventListener("click", (event) => {
        if (!open) return;
        if (open.picker.contains(event.target)) onPickerClick(event);
        else if (!open.trigger.contains(event.target)) close(false);
    });
    document.addEventListener("keydown", (event) => {
        if (open && open.picker.contains(event.target)) onPickerKeydown(event);
        else if (open && event.key === "Escape") close(true);
    });
    document.addEventListener("focusin", (event) => {
        if (open && !open.picker.contains(event.target) && !open.trigger.contains(event.target)) close(false);
    });
})();
