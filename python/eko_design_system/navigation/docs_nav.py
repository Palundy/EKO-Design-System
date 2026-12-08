from typing import Any

from eko_design_system.component import Component


class DocsNav(Component):
    """
    `DocsNav` renders the contents column of a documentation page: numbered sections that fold open and closed,
    a filter, a "Collapse all" button and a footer with metadata such as the version, source and contact
    (`.docs-nav`, see assets/css/components/docs-nav.css). It needs assets/js/docs-nav.js, which `DesignSystem.scripts()` renders.
    It returns its HTML instead of printing it: use it as a string with `str(DocsNav(...))`,
    or print it in a Jinja template with `{{ docs_nav }}`.
    Import it with `from eko_design_system.navigation import DocsNav`.

    Example:
    ```python
    DocsNav(
        logo = "/images/eko-q.svg",
        title = "Dev handoff · EKO Library 2027",
        items = [
            {"label": "Getting started", "url": "#s1", "number": "1.0", "items": [
                {"label": "How to use", "url": "#s1-1", "number": "1.1"},
                {"label": "Files", "url": "#s1-2", "number": "1.2"},
            ]},
        ],
        metadata = {
            0: "v04 · 30 Nov 2026",
            "Source": "EKO Library 2027 (Figma)",
            "Contact": {"text": "design@eko-instruments.com", "url": "mailto:design@eko-instruments.com"},
        }
    )
    ```

    Links to sections on the same page (`#…`) are marked while their section is in view. For a navigation across pages,
    mark the link of the current page with `"active": True`: when that is a group whose items link to `#` sections on
    the page, the sections are still marked while they are read, and the group's heading then keeps only its bar.
    The column sticks to the top of the viewport and is as tall as it. Under an app's own sticky header, set the
    `--docs-nav-top` token to the header's height.
    All text and attribute values are HTML-escaped.
    The output is identical to the PHP `EKO\\DesignSystem\\Navigation\\DocsNav`.
    """


    _VALID_GROUP_KEYS: tuple[str, ...] = ("label", "url", "number", "active", "open", "items")
    """The keys a top-level item (a group) accepts."""

    _VALID_LINK_KEYS: tuple[str, ...] = ("label", "url", "number", "active")
    """The keys a link inside a group accepts."""

    _VALID_METADATA_KEYS: tuple[str, ...] = ("text", "url")
    """The keys a metadata value given as a dict accepts."""

    _CHEVRON: str = "<svg class=\"docs-nav-chevron\" viewBox=\"0 0 12 12\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M2 4l4 4 4-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/></svg>"
    """The chevron of the disclosure buttons, pointing down; the CSS turns it to the right for a folded group."""


    def __init__(
        self,
        items: list[dict[str, Any]],
        logo: str | None = None,
        logo_alt: str = "EKO",
        url: str = "/",
        title: str | None = None,
        metadata: dict[Any, Any] | list[Any] | None = None,
        search: bool = True,
        search_placeholder: str = "Find a section",
        collapse_all: bool = True,
        scroll_spy: bool = True,
        label: str = "Contents",
        id: str = "docs-nav",
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the navigation HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - items (`list[dict[str, Any]]`): The sections, in order. Each one is a dict with:
          - `"label"` (required): the section's name (e.g., "Getting started").
          - `"url"` (required): where the link goes, usually a section on the page (e.g., "#getting-started").
          - `"number"`: a number shown before the label (e.g., "1.0").
          - `"active"`: `True` for the link of the current page, which gets `aria-current="page"`.
          - `"items"`: the section's sub-sections, each with "label", "url", "number" and "active".
            A section with items gets a button that folds them.
          - `"open"`: `False` to start with the section folded. Sections start open.
        - logo (`str`, optional): The URL of a logo image at the top. It is used as given.
        - logo_alt (`str`, optional): The logo's alternative text, "EKO" by default.
        - url (`str`, optional): Where the logo links to, "/" by default.
        - title (`str`, optional): A small title under the logo (e.g., "Dev handoff · EKO Library 2027").
        - metadata (`dict | list`, optional): The footer lines, in order, as label: value (shown as "Label: value").
        An `int` key, or a list entry, gives a line without a label.
        A value is text, or a dict with "text" and "url" for a link (e.g., a `mailto:` link).
        - search (`bool`, optional): `False` to leave out the filter. It is shown by default.
        - search_placeholder (`str`, optional): The filter's placeholder and accessible name, "Find a section" by default.
        - collapse_all (`bool`, optional): `False` to leave out the "Collapse all" button.
        It is shown by default when a section has sub-sections.
        - scroll_spy (`bool`, optional): `False` to stop marking the link of the section in view.
        - label (`str`, optional): The accessible name of the navigation and the text of the menu button on small screens,
        "Contents" by default.
        - id (`str`, optional): The id of the navigation, "docs-nav" by default. The ids of its parts are built from it,
        so give every navigation on a page its own id.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the `<aside>` as name: value.
        A `"class"` is added after `docs-nav`. `True` writes a bare attribute, `False` or `None` leaves it out.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If `items` is empty, an item has no label or url or an unknown key,
        a metadata entry has no text or an unknown key, or `id` is empty.
        """
        # Validate the arguments before building anything
        if not isinstance(items, (list, tuple)) or len(items) == 0:
            raise ValueError("A docs navigation needs at least one item")
        if not self._is_filled(id):
            raise ValueError("A docs navigation needs an id")
        if metadata is None:
            metadata = []
        if not isinstance(metadata, (dict, list, tuple)):
            raise ValueError("The docs navigation metadata must be a list")


        # Collect the aside's attributes: ours first, then the caller's, with their class added to ours
        all_attributes: dict[str, Any] = {
            "class": "docs-nav",
            "id": id,
            "data-docs-nav": True,
            "data-scroll-spy": None if scroll_spy is True else "false",
        }
        for key, attribute_value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(attribute_value):
                    all_attributes["class"] = f"docs-nav {self._to_string(attribute_value)}"
                continue
            all_attributes[key] = attribute_value


        # Build the menu button for small screens and open the panel
        panel_id = f"{self._to_string(id)}-panel"
        list_id = f"{self._to_string(id)}-list"
        html = "<aside" + self._attributes_to_html(all_attributes) + ">"
        html += f"<button type=\"button\" class=\"docs-nav-menu-button\" aria-controls=\"{self._escape(panel_id)}\" aria-expanded=\"false\">{self._escape(label)}</button>"
        html += f"<div class=\"docs-nav-panel\" id=\"{self._escape(panel_id)}\">"

        # Build the header: the logo and the title, when given
        if self._is_filled(logo) or self._is_filled(title):
            html += "<div class=\"docs-nav-header\">"
            if self._is_filled(logo):
                html += f"<a class=\"docs-nav-logo\" href=\"{self._escape(url)}\"><img src=\"{self._escape(logo)}\" alt=\"{self._escape(logo_alt)}\"></a>"
            if self._is_filled(title):
                html += f"<span class=\"docs-nav-title\">{self._escape(title)}</span>"
            html += "</div>"

        # Build the filter and the "Collapse all" button
        if search is True:
            html += f"<div class=\"docs-nav-search\"><input type=\"search\" class=\"docs-nav-filter\" placeholder=\"{self._escape(search_placeholder)}\" aria-label=\"{self._escape(search_placeholder)}\" aria-controls=\"{self._escape(list_id)}\"></div>"
        has_groups = any(isinstance(item, dict) and self._is_filled(item.get("items")) for item in items)
        if collapse_all is True and has_groups:
            html += "<div class=\"docs-nav-tools\"><button type=\"button\" class=\"docs-nav-toggle-all\">Collapse all</button></div>"

        # Build the sections
        html += f"<nav class=\"docs-nav-groups\" id=\"{self._escape(list_id)}\" aria-label=\"{self._escape(label)}\">"
        html += "<ul class=\"docs-nav-list\">"
        for group_index, item in enumerate(items, start = 1):
            html += self._render_group(
                item = item,
                body_id = f"{self._to_string(id)}-group-{group_index}"
            )
            # Raises a ValueError on an invalid section
        html += "</ul>"
        html += "<p class=\"docs-nav-empty\" hidden></p>"
        html += "</nav>"

        # Build the footer, only when there is metadata, read like PHP's foreach (a list gives its index as the key)
        entries = metadata.items() if isinstance(metadata, dict) else enumerate(metadata)
        entries = list(entries)
        if len(entries) > 0:
            html += "<footer class=\"docs-nav-footer\"><ul class=\"docs-nav-meta\">"
            for meta_label, value in entries:
                is_int_key = isinstance(meta_label, int) and not isinstance(meta_label, bool)
                html += self._render_metadata(
                    meta_label = None if is_int_key else meta_label,
                    value = value
                )
                # Raises a ValueError on an entry without text
            html += "</ul></footer>"
        html += "</div></aside>"


        # Store the HTML
        self.html = html


    @staticmethod
    def _render_group(
        item: Any,
        body_id: str
    )-> str:
        """
        Build one section: its heading link, and its folding list of sub-sections when it has them.

        ### Parameters
        - item (`Any`): The section, as described at `__init__()`.
        - body_id (`str`): The id of the section's list of sub-sections.

        ### Returns
        - `str`: The section's `<li>`.

        ### Raises
        - `ValueError`: If the section or one of its sub-sections is invalid.
        """
        DocsNav._validate_item(item, DocsNav._VALID_GROUP_KEYS)
        children = item.get("items")
        if children is None:
            children = []
        if not isinstance(children, (list, tuple)):
            raise ValueError("The items of a docs navigation item must be a list")

        html = "<li class=\"docs-nav-group\"><div class=\"docs-nav-group-head\">"
        html += DocsNav._render_link(item)
        if len(children) > 0:
            is_open = item.get("open", True) is not False
            html += f"<button type=\"button\" class=\"docs-nav-disclosure\" aria-expanded=\"{'true' if is_open else 'false'}\" aria-controls=\"{DocsNav._escape(body_id)}\" aria-label=\"{DocsNav._escape(item['label'])}\">{DocsNav._CHEVRON}</button>"
        html += "</div>"
        if len(children) > 0:
            html += f"<div class=\"docs-nav-group-body\" id=\"{DocsNav._escape(body_id)}\"><ul class=\"docs-nav-sublist\">"
            for child in children:
                DocsNav._validate_item(child, DocsNav._VALID_LINK_KEYS)
                html += "<li>" + DocsNav._render_link(child) + "</li>"
            html += "</ul></div>"
        html += "</li>"
        return html


    @staticmethod
    def _render_link(item: dict[str, Any])-> str:
        """
        Build one link: its optional number and its label, marked as the current page when it is active.

        ### Parameters
        - item (`dict[str, Any]`): A validated section or sub-section.

        ### Returns
        - `str`: The link's `<a>`.
        """
        current = " aria-current=\"page\"" if item.get("active", False) is True else ""
        html = f"<a class=\"docs-nav-link\" href=\"{DocsNav._escape(item['url'])}\"{current}>"
        if DocsNav._is_filled(item.get("number")):
            html += f"<span class=\"docs-nav-number\">{DocsNav._escape(item['number'])}</span>"
        html += f"<span class=\"docs-nav-label\">{DocsNav._escape(item['label'])}</span>"
        html += "</a>"
        return html


    @staticmethod
    def _render_metadata(
        meta_label: Any,
        value: Any
    )-> str:
        """
        Build one footer line: an optional label and a text or a link.

        ### Parameters
        - meta_label (`Any`): The line's label, or `None` for a line without one.
        - value (`Any`): The text, or a dict with "text" and an optional "url".

        ### Returns
        - `str`: The line's `<li>`.

        ### Raises
        - `ValueError`: If the line has no text or an unknown key.
        """
        if isinstance(value, dict):
            for key in value:
                if key not in DocsNav._VALID_METADATA_KEYS:
                    raise ValueError(f"Unknown docs navigation metadata key: {DocsNav._to_string(key)}")
            text = value.get("text")
            link = value.get("url")
        else:
            text = value
            link = None
        if not DocsNav._is_filled(text):
            raise ValueError("Every docs navigation metadata entry needs a text")

        html = "<li>"
        if DocsNav._is_filled(meta_label):
            html += f"<span class=\"docs-nav-meta-label\">{DocsNav._escape(meta_label)}</span> "
        if DocsNav._is_filled(link):
            html += f"<a class=\"docs-nav-meta-link\" href=\"{DocsNav._escape(link)}\">{DocsNav._escape(text)}</a>"
        else:
            html += DocsNav._escape(text)
        html += "</li>"
        return html


    @staticmethod
    def _validate_item(
        item: Any,
        valid_keys: tuple[str, ...]
    )-> None:
        """
        Check that a section or sub-section has a label and a url, and only known keys.

        ### Parameters
        - item (`Any`): The section or sub-section.
        - valid_keys (`tuple[str, ...]`): The keys it may have.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the item is not a dict, has no label or url, or has an unknown key.
        """
        if not isinstance(item, dict) or not DocsNav._is_filled(item.get("label")):
            raise ValueError("Every docs navigation item needs a label")
        if not DocsNav._is_filled(item.get("url")):
            raise ValueError("Every docs navigation item needs a url")
        for key in item:
            if key not in valid_keys:
                raise ValueError(f"Unknown docs navigation item key: {DocsNav._to_string(key)}")


    @staticmethod
    def _is_filled(value: Any)-> bool:
        """
        Tell whether a value counts as given: not `None`, not an empty string and not an empty list.

        ### Parameters
        - value (`Any`): The value to check.

        ### Returns
        - `bool`: `True` when the value is given.
        """
        return value is not None and value != "" and not (isinstance(value, (list, tuple, dict)) and len(value) == 0)


    @staticmethod
    def _attributes_to_html(attributes: dict[str, Any])-> str:
        """
        Turn name: value pairs into an escaped attribute string with a leading space.

        ### Parameters
        - attributes (`dict[str, Any]`): The attributes as name: value.
        `True` writes a bare attribute (e.g., ` data-docs-nav`), `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="docs-nav" id="docs-nav"`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + DocsNav._escape(key)
            if value is not True:
                html += f"=\"{DocsNav._escape(value)}\""
        return html


    @staticmethod
    def _escape(value: Any)-> str:
        """
        Escape a value for use in HTML text or a quoted attribute, like PHP's `htmlspecialchars($value, ENT_QUOTES)`.

        ### Parameters
        - value (`Any`): The value to escape. It is converted to a string first, like PHP does (see `_to_string()`).

        ### Returns
        - `str`: The escaped value.
        """
        return (
            DocsNav._to_string(value)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&#039;")
        )


    @staticmethod
    def _to_string(value: Any)-> str:
        """
        Convert a value to a string the way PHP's `(string)` cast does, so the output matches the PHP component.

        ### Parameters
        - value (`Any`): The value to convert.

        ### Returns
        - `str`: "" for `None` and `False`, "1" for `True`, "2" for a whole float such as `2.0`,
        and `str(value)` for anything else.
        """
        if value is None or value is False:
            return ""
        if value is True:
            return "1"
        if isinstance(value, float) and value.is_integer() and abs(value) < 1e15:
            return str(int(value))
        return str(value)
