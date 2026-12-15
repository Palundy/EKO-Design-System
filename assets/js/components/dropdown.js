/*
 * Dropdown: turns a native `<select class="field-input">` inside `.field .dropdown` into the styled dropdown
 * (assets/css/components/dropdown.css). The select is hidden visually and stays the source of truth: it holds the value
 * and takes part in forms, `required` and reset. Next to it this builds an ARIA combobox trigger and a listbox menu:
 *
 *     <div class="dropdown">
 *         <select class="field-input dropdown-native" id="product" aria-hidden="true" tabindex="-1">…</select>
 *         <button class="field-input dropdown-trigger" id="product-trigger" role="combobox">…</button>
 *         <div class="dropdown-menu" id="product-options" role="listbox">
 *             <div class="dropdown-option" id="product-option-0" role="option">…</div>
 *         </div>
 *     </div>
 *
 * This file is an ES module with no side effects. Pages built with the PHP or Python components load
 * assets/js/dropdowns.js, which enhances every dropdown on the page. Apps that render the page themselves
 * (React, Vue, …) import the function and call it per select:
 *
 *     import { enhanceDropdown } from "@eko-instruments/design-system/js/components/dropdown.js";
 *     const dropdown = enhanceDropdown(select);   // once the select is in the page
 *     dropdown.update();                         // after the app changed the options, value, disabled or required
 *     dropdown.destroy();                        // before the app removes the select
 *
 * Every select needs an `id`: the trigger, menu and option ids are built from it.
 * A pick is passed on to the select as bubbling `input` and `change` events, so React's `onChange` fires as well.
 */


/** The enhanced selects and their dropdowns, so a select is never enhanced twice. */
const instances = new WeakMap();


/**
 * Enhances every dropdown select inside `root` that is not enhanced yet.
 *
 * @param {ParentNode} [root=document] Where to look for `.dropdown select` elements.
 * @returns {object[]} The dropdowns, as returned by `enhanceDropdown()`.
 */
export function enhanceDropdowns(root = document) {
    return Array.from(root.querySelectorAll(".dropdown select"), (select) => enhanceDropdown(select));
}


/**
 * Turns one native select into the styled dropdown. Calling it again for the same select returns the same dropdown.
 *
 * @param {HTMLSelectElement} select A select with an `id`, inside a `.dropdown` element.
 * @returns {{update: function(): void, open: function(): void, close: function(): void, destroy: function(): void}}
 * - `update()` rebuilds the menu from the select's options and shows its current value and state;
 * - `open()` and `close()` open and close the menu;
 * - `destroy()` removes the trigger and menu and gives the select back its native look.
 */
export function enhanceDropdown(select) {
    const existing = instances.get(select);
    if (existing) return existing;

    const dropdown = select.closest(".dropdown");
    if (!dropdown) throw new Error("enhanceDropdown() needs a <select> inside a .dropdown element");
    if (!select.id) throw new Error("enhanceDropdown() needs a <select> with an id");

    const label = select.labels[0] ?? null;
    const form = select.form;
    const trigger = document.createElement("button");
    const value = document.createElement("span");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const menu = document.createElement("div");
    let options = [];
    let items = [];
    let optionsKey = null;
    let activeIndex = -1;

    // What destroy() puts back on the select and label
    const original = {
        nativeClass: select.classList.contains("dropdown-native"),
        ariaHidden: select.getAttribute("aria-hidden"),
        tabIndex: select.getAttribute("tabindex"),
        labelFor: label ? label.getAttribute("for") : null,
        labelId: label ? label.getAttribute("id") : null,
    };


    // Build the trigger and the (empty) menu
    trigger.type = "button";
    trigger.id = `${select.id}-trigger`;
    trigger.className = "field-input dropdown-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-controls", `${select.id}-options`);
    if (label) {
        label.htmlFor = trigger.id;
        if (!label.id) label.id = `${select.id}-label`;
        trigger.setAttribute("aria-labelledby", label.id);
        menu.setAttribute("aria-labelledby", label.id);
    }

    value.className = "dropdown-value";
    icon.classList.add("dropdown-icon");
    icon.setAttribute("viewBox", "0 0 16 16");
    icon.setAttribute("aria-hidden", "true");
    path.setAttribute("d", "M4 6l4 4 4-4");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    icon.append(path);
    trigger.append(value, icon);

    menu.id = `${select.id}-options`;
    menu.className = "dropdown-menu";
    menu.setAttribute("role", "listbox");
    menu.hidden = true;


    /** Rebuilds the menu items when the select's options changed (the empty placeholder option is left out). */
    function buildItems() {
        const current = Array.from(select.options).filter((option) => !(option.disabled && option.value === ""));
        const key = JSON.stringify(current.map((option) => [option.value, option.textContent, option.disabled || option.parentElement.disabled]));
        if (key === optionsKey) return;
        optionsKey = key;
        options = current;
        items = options.map((option, index) => {
            const item = document.createElement("div");
            item.id = `${select.id}-option-${index}`;
            item.className = "dropdown-option";
            item.setAttribute("role", "option");
            item.textContent = option.textContent;
            if (option.disabled || option.parentElement.disabled) {
                item.setAttribute("aria-disabled", "true");
            }
            return item;
        });
        menu.replaceChildren(...items);
        if (activeIndex >= items.length) setActive(-1);
    }

    /** Shows the select's value and state on the trigger and the menu. */
    function sync() {
        const selected = select.selectedOptions[0];
        value.textContent = selected ? selected.textContent : "";
        value.classList.toggle("is-placeholder", !selected || (selected.disabled && selected.value === ""));
        trigger.disabled = select.disabled;
        toggleAttribute(trigger, "aria-required", select.required ? "true" : null);
        toggleAttribute(trigger, "aria-describedby", select.getAttribute("aria-describedby"));
        items.forEach((item, index) => {
            item.setAttribute("aria-selected", String(options[index].selected));
        });
        if (trigger.disabled) close();
    }

    function setActive(index) {
        activeIndex = index;
        items.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === index));
        if (index >= 0) {
            trigger.setAttribute("aria-activedescendant", items[index].id);
            items[index].scrollIntoView({ block: "nearest" });
        } else {
            trigger.removeAttribute("aria-activedescendant");
        }
    }

    function isEnabled(index) {
        return items[index].getAttribute("aria-disabled") !== "true";
    }

    function close() {
        menu.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        setActive(-1);
    }

    function open() {
        if (trigger.disabled) return;
        menu.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        const selectedIndex = options.findIndex((option, index) => option.selected && isEnabled(index));
        setActive(selectedIndex >= 0 ? selectedIndex : items.findIndex((item, index) => isEnabled(index)));
    }

    function choose(index) {
        if (select.selectedIndex !== options[index].index) {
            select.selectedIndex = options[index].index;
            select.dispatchEvent(new Event("input", { bubbles: true }));
            select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        sync();
        close();
        trigger.focus();
    }


    // Event handlers, kept as named functions so destroy() can remove them
    function onTriggerClick() {
        if (menu.hidden) open();
        else close();
    }

    function onTriggerKeydown(event) {
        if (event.key === "Escape") {
            if (!menu.hidden) {
                event.preventDefault();
                close();
            }
        } else if (event.key === "Tab") {
            close();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Home" || event.key === "End") {
            event.preventDefault();
            if (menu.hidden) {
                open();
                return;
            }
            const step = event.key === "ArrowUp" || event.key === "End" ? -1 : 1;
            let index = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : activeIndex + step;
            while (index >= 0 && index < items.length && !isEnabled(index)) index += step;
            if (index >= 0 && index < items.length) setActive(index);
        } else if ((event.key === "Enter" || event.key === " ") && !menu.hidden) {
            event.preventDefault();
            if (activeIndex >= 0) choose(activeIndex);
        }
    }

    function onMenuMousedown(event) {
        // Keep the focus on the trigger while an option is clicked
        event.preventDefault();
    }

    function onMenuClick(event) {
        const index = items.indexOf(event.target.closest(".dropdown-option"));
        if (index >= 0 && isEnabled(index)) choose(index);
    }

    function onDocumentClick(event) {
        if (!dropdown.contains(event.target)) close();
    }

    function onInvalid() {
        trigger.focus();
    }

    function onReset() {
        setTimeout(sync, 0);
    }

    trigger.addEventListener("click", onTriggerClick);
    trigger.addEventListener("keydown", onTriggerKeydown);
    menu.addEventListener("mousedown", onMenuMousedown);
    menu.addEventListener("click", onMenuClick);
    document.addEventListener("click", onDocumentClick);
    select.addEventListener("change", sync);
    select.addEventListener("invalid", onInvalid);
    if (form) form.addEventListener("reset", onReset);


    // Hide the native select and put the trigger and menu after it
    select.classList.add("dropdown-native");
    select.setAttribute("aria-hidden", "true");
    select.tabIndex = -1;
    dropdown.append(trigger, menu);
    buildItems();
    sync();


    const instance = {
        update() {
            buildItems();
            sync();
        },
        open,
        close,
        destroy() {
            document.removeEventListener("click", onDocumentClick);
            select.removeEventListener("change", sync);
            select.removeEventListener("invalid", onInvalid);
            if (form) form.removeEventListener("reset", onReset);
            trigger.remove();
            menu.remove();

            if (!original.nativeClass) select.classList.remove("dropdown-native");
            toggleAttribute(select, "aria-hidden", original.ariaHidden);
            toggleAttribute(select, "tabindex", original.tabIndex);
            if (label) {
                toggleAttribute(label, "for", original.labelFor);
                toggleAttribute(label, "id", original.labelId);
            }
            instances.delete(select);
        },
    };
    instances.set(select, instance);
    return instance;
}


/** Sets an attribute, or removes it when the value is `null`. */
function toggleAttribute(element, name, value) {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
}
