/*
 * Docs navigation (assets/css/components/docs-nav.css): folds the groups, filters them, marks the section in view
 * and opens the panel from the menu button on small screens.
 *
 * - Disclosure buttons fold and unfold their group (`aria-expanded`).
 * - "Collapse all" / "Expand all" folds or unfolds every group; its text follows the state.
 *   Override the texts with `data-collapse-text` and `data-expand-text` on the button.
 * - The filter hides groups whose heading and links don't contain the text, unfolds the ones that do,
 *   and Enter goes to the first match. The empty message comes from `data-empty-text` on the navigation,
 *   where `{query}` is replaced by the text typed.
 * - Scroll spy: links to `#sections` on this page get `aria-current="location"` while their section is in view.
 *   Sections may be nested (e.g. figures inside chapters): the innermost one in view is marked. The column scrolls
 *   by itself to keep the marked link visible. A link with `aria-current="page"` (the current page, marked on the
 *   server) keeps that mark: mark the page's group that way and its `#` sections are still marked while they are read.
 *   Switch it off with `data-scroll-spy="false"`.
 * - Small screens: the menu button opens the panel; a link click, Escape or a click outside closes it again.
 *
 * This file is an ES module with no side effects. Pages built with the PHP or Python components load
 * assets/js/docs-nav.js, which enhances every `[data-docs-nav]` on the page. Apps that render the page themselves
 * (React, Vue, …) import the function and call it per navigation:
 *
 *     import { enhanceDocsNav } from "@eko-instruments/design-system/js/components/docs-nav.js";
 *     const docsNav = enhanceDocsNav(nav);   // once the navigation is in the page
 *     docsNav.update();                      // after the app changed its groups, links or sections
 *     docsNav.destroy();                     // before the app removes it
 *
 * The script keeps the folding (`aria-expanded`), the filter results (`hidden`), the "Collapse all" text and the
 * scroll spy marks in the HTML itself, so an app renders them once and leaves them to the script afterwards.
 */


const DEFAULT_EMPTY_TEXT = "No section matches “{query}”.";

/** The enhanced navigations, so a navigation is never enhanced twice. */
const instances = new WeakMap();


/**
 * Enhances every `[data-docs-nav]` inside `root` that is not enhanced yet.
 *
 * @param {ParentNode} [root=document] Where to look for docs navigations.
 * @returns {object[]} The navigations, as returned by `enhanceDocsNav()`.
 */
export function enhanceDocsNavs(root = document) {
    return Array.from(root.querySelectorAll("[data-docs-nav]"), (nav) => enhanceDocsNav(nav));
}


/**
 * Makes one docs navigation work. Calling it again for the same navigation returns the same controls.
 *
 * @param {HTMLElement} nav The `[data-docs-nav]` element.
 * @returns {{update: function(): void, destroy: function(): void}}
 * - `update()` picks up groups, links and sections the app added or removed;
 * - `destroy()` removes the listeners and the scroll spy marks.
 */
export function enhanceDocsNav(nav) {
    const existing = instances.get(nav);
    if (existing) return existing;

    let observer = null;


    // Parts that can change when the app re-renders, so they are looked up when needed
    const menuButton = () => nav.querySelector(".docs-nav-menu-button");
    const panel = () => nav.querySelector(".docs-nav-panel");
    const filter = () => nav.querySelector(".docs-nav-filter");
    const toggleAll = () => nav.querySelector(".docs-nav-toggle-all");
    const disclosures = () => Array.from(nav.querySelectorAll(".docs-nav-disclosure"));


    // Folding: one group, or all of them, and the "Collapse all" text that follows
    function setOpen(disclosure, open) {
        disclosure.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function syncToggleAll() {
        const button = toggleAll();
        if (!button) return;
        const all = disclosures();
        const anyOpen = all.some((disclosure) => disclosure.getAttribute("aria-expanded") === "true");
        button.hidden = all.length === 0;
        button.textContent = anyOpen
            ? (button.dataset.collapseText || "Collapse all")
            : (button.dataset.expandText || "Expand all");
        button.dataset.action = anyOpen ? "collapse" : "expand";
    }


    // Filter: show the groups whose text contains the query, and unfold them
    function applyFilter() {
        const input = filter();
        const empty = nav.querySelector(".docs-nav-empty");
        const query = input.value.trim().toLowerCase();
        let matches = 0;
        nav.querySelectorAll(".docs-nav-group").forEach((group) => {
            const hit = query === "" || group.textContent.replace(/\s+/g, " ").trim().toLowerCase().includes(query);
            group.hidden = !hit;
            if (hit) {
                matches++;
                const disclosure = group.querySelector(".docs-nav-disclosure");
                if (query !== "" && disclosure) setOpen(disclosure, true);
            }
        });
        if (empty) {
            empty.hidden = matches > 0;
            empty.textContent = (nav.dataset.emptyText || DEFAULT_EMPTY_TEXT).replace("{query}", input.value.trim());
        }
        syncToggleAll();
    }


    // Small screens: the menu button opens the panel, a link, Escape or a click outside closes it
    function isMenuOpen() {
        const button = menuButton();
        return Boolean(button) && button.getAttribute("aria-expanded") === "true";
    }

    function setMenu(open, returnFocus) {
        const button = menuButton();
        if (!button) return;
        button.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) (filter() || nav.querySelector(".docs-nav-link"))?.focus();
        else if (returnFocus) button.focus();
    }


    // Event handlers: one listener on the navigation for all its buttons, so new groups work without setting them up
    function onClick(event) {
        const disclosure = event.target.closest(".docs-nav-disclosure");
        const all = event.target.closest(".docs-nav-toggle-all");
        if (event.target.closest(".docs-nav-menu-button")) {
            setMenu(!isMenuOpen(), false);
        } else if (disclosure) {
            setOpen(disclosure, disclosure.getAttribute("aria-expanded") !== "true");
            syncToggleAll();
        } else if (all) {
            const open = all.dataset.action === "expand";
            disclosures().forEach((each) => setOpen(each, open));
            syncToggleAll();
        } else if (event.target.closest(".docs-nav-link") && isMenuOpen()) {
            setMenu(false, false);
        }
    }

    function onInput(event) {
        if (event.target.matches(".docs-nav-filter")) applyFilter();
    }

    function onKeydown(event) {
        if (event.key !== "Enter" || !event.target.matches(".docs-nav-filter")) return;
        const first = nav.querySelector(".docs-nav-group:not([hidden]) .docs-nav-link");
        if (first) {
            event.preventDefault();
            first.click();
        }
    }

    function onDocumentKeydown(event) {
        if (event.key === "Escape" && isMenuOpen()) setMenu(false, true);
    }

    function onDocumentClick(event) {
        if (isMenuOpen() && !nav.contains(event.target)) setMenu(false, false);
    }


    // Scroll spy: mark the link of the section in view, only for links to sections on this page.
    // A link marked as the current page by the server keeps its mark, so a site of several pages shows both
    function startScrollSpy() {
        const links = Array.from(nav.querySelectorAll(".docs-nav-link[href^='#']:not([aria-current='page'])"));
        if (nav.dataset.scrollSpy === "false" || links.length === 0 || !("IntersectionObserver" in window)) return;

        const linksById = new Map();
        links.forEach((link) => {
            const id = decodeURIComponent(link.getAttribute("href").slice(1));
            if (!id) return;
            if (!linksById.has(id)) linksById.set(id, []);
            linksById.get(id).push(link);
        });

        // Keep the marked link visible when the column scrolls on its own; only the panel scrolls, never the page
        const keepInView = (link) => {
            const column = panel();
            if (!column || (link.checkVisibility && !link.checkVisibility({ visibilityProperty: true }))) return;
            const panelBox = column.getBoundingClientRect();
            const linkBox = link.getBoundingClientRect();
            if (linkBox.top < panelBox.top || linkBox.bottom > panelBox.bottom) {
                column.scrollTop += linkBox.top - panelBox.top - panelBox.height / 3;
            }
        };

        // The sections in the band near the top of the window. Sections may be nested (figures inside a chapter):
        // the last one in document order is the innermost, so that one is marked. When none is in the band, the mark stays
        const inView = new Set();
        observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) inView.add(entry.target);
                else inView.delete(entry.target);
            });
            if (inView.size === 0) return;

            const current = Array.from(inView).reduce((last, target) =>
                last.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING ? target : last);
            const currentLinks = linksById.get(current.id) || [];
            if (currentLinks.some((link) => link.hasAttribute("aria-current"))) return;

            links.forEach((link) => link.removeAttribute("aria-current"));
            currentLinks.forEach((link) => link.setAttribute("aria-current", "location"));
            if (currentLinks[0]) keepInView(currentLinks[0]);
        }, { rootMargin: "-20% 0px -70% 0px" });

        linksById.forEach((_, id) => {
            const target = document.getElementById(id);
            if (target) observer.observe(target);
        });
    }

    function stopScrollSpy() {
        if (observer) observer.disconnect();
        observer = null;
    }


    nav.addEventListener("click", onClick);
    nav.addEventListener("input", onInput);
    nav.addEventListener("keydown", onKeydown);
    document.addEventListener("keydown", onDocumentKeydown);
    document.addEventListener("click", onDocumentClick);
    syncToggleAll();
    startScrollSpy();


    const instance = {
        update() {
            syncToggleAll();
            if (filter() && filter().value.trim() !== "") applyFilter();
            stopScrollSpy();
            startScrollSpy();
        },
        destroy() {
            nav.removeEventListener("click", onClick);
            nav.removeEventListener("input", onInput);
            nav.removeEventListener("keydown", onKeydown);
            document.removeEventListener("keydown", onDocumentKeydown);
            document.removeEventListener("click", onDocumentClick);
            stopScrollSpy();
            nav.querySelectorAll(".docs-nav-link[aria-current='location']").forEach((link) => link.removeAttribute("aria-current"));
            instances.delete(nav);
        },
    };
    instances.set(nav, instance);
    return instance;
}
