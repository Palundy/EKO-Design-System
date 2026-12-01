from typing import Any

from eko_design_system.component import Component


class Accordion(Component):
    """
    `Accordion` renders a list of collapsible items, such as frequently asked questions
    (`.accordion`, see assets/css/components/accordion.css). Each item is a native `<details>` element,
    so it opens and closes without a script.
    It returns its HTML instead of printing it: use it as a string with `str(Accordion(...))`,
    or print it in a Jinja template with `{{ accordion }}`.
    Import it with `from eko_design_system import Accordion`.

    Examples:
    - `Accordion([{"title": "What is a pyranometer?", "content": "A sensor that measures solar radiation."}])`
    - `Accordion(questions, numbered = True, name = "faq")`

    All text and attribute values are HTML-escaped, except an item's `html`, which is inserted as given.
    The output is identical to the PHP `EKO\\DesignSystem\\Accordion`.
    """


    def __init__(
        self,
        items: list[dict[str, Any]],
        numbered: bool = False,
        name: str | None = None,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the accordion HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - items (`list[dict[str, Any]]`): The items, in order. Each item is a dict with:
          - `"title"` (required): the text of the clickable row.
          - `"content"`: the panel text, escaped. A string gives one paragraph, a list of strings one paragraph each.
          - `"html"`: trusted panel HTML (e.g., a list or links), inserted as given after `"content"`.
            Never pass user input here.
          - `"open"`: `True` to show the item opened when the page loads.
          Every item needs `"content"`, `"html"` or both.
        - numbered (`bool`, optional): Puts "1.", "2.", … in front of the titles (`.accordion-numbered`).
        - name (`str`, optional): A name shared by all items, so only one of them can be open at a time
        (the native `name` of `<details>`). Use a different name for each accordion on the page.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the wrapper as name: value (e.g., `{"id": "faq"}`).
        `True` writes a bare attribute, `False` or `None` leaves it out. A `"class"` is added after `accordion`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If `items` is empty, or an item has no title or no content.
        """
        # Validate the items before building anything
        if not isinstance(items, (list, tuple)) or len(items) == 0:
            raise ValueError("An accordion needs at least one item")
        for item in items:
            if not isinstance(item, dict) or not self._is_filled(item.get("title")):
                raise ValueError("Every accordion item needs a title")
            if not self._is_filled(item.get("content")) and not self._is_filled(item.get("html")):
                raise ValueError("The accordion item needs content or html: " + self._to_string(item["title"]))


        # Collect the wrapper's attributes: the class list first, then the caller's, with their class added to ours
        css_class = "accordion accordion-numbered" if numbered is True else "accordion"
        all_attributes: dict[str, Any] = {"class": css_class}
        for key, value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(value):
                    all_attributes["class"] = f"{css_class} {self._to_string(value)}"
                continue
            all_attributes[key] = value


        # Build the wrapper with one `<details>` per item
        html = "<div" + self._attributes_to_html(all_attributes) + ">"
        for item in items:
            html += self._render_item(
                item = item,
                name = name
            )
        html += "</div>"


        # Store the HTML
        self.html = html


    @staticmethod
    def _render_item(
        item: dict[str, Any],
        name: str | None
    )-> str:
        """
        Build one item: the summary with the title and icon, and the panel.

        ### Parameters
        - item (`dict[str, Any]`): The item, as described at `__init__()`.
        - name (`str | None`): The shared name of the items, or `None` when several items may be open.

        ### Returns
        - `str`: The item's HTML.
        """
        details_attributes: dict[str, Any] = {
            "class": "accordion-item",
            "name": name if Accordion._is_filled(name) else None,
            "open": item.get("open", False) is True,
        }
        html = "<details" + Accordion._attributes_to_html(details_attributes) + ">"
        html += "<summary class=\"accordion-trigger\">"
        html += f"<span class=\"accordion-title\">{Accordion._escape(item['title'])}</span>"
        html += "<span class=\"accordion-icon\" aria-hidden=\"true\"></span>"
        html += "</summary>"
        html += f"<div class=\"accordion-panel\">{Accordion._render_content(item)}</div>"
        html += "</details>"
        return html


    @staticmethod
    def _render_content(item: dict[str, Any])-> str:
        """
        Build the panel content: the escaped paragraphs from `"content"`, followed by the trusted `"html"`.

        ### Parameters
        - item (`dict[str, Any]`): The item, as described at `__init__()`.

        ### Returns
        - `str`: The panel's inner HTML.
        """
        content = item.get("content")
        paragraphs = list(content) if isinstance(content, (list, tuple)) else [content]

        html = ""
        for paragraph in paragraphs:
            if Accordion._is_filled(paragraph):
                html += f"<p>{Accordion._escape(paragraph)}</p>"
        if Accordion._is_filled(item.get("html")):
            html += Accordion._to_string(item["html"])
        return html


    @staticmethod
    def _is_filled(value: Any)-> bool:
        """
        Tell whether a value counts as given: not `None`, not an empty string and not an empty list.

        ### Parameters
        - value (`Any`): The value to check.

        ### Returns
        - `bool`: `True` when the value is given.
        """
        return value is not None and value != "" and not (isinstance(value, (list, tuple)) and len(value) == 0)


    @staticmethod
    def _attributes_to_html(attributes: dict[str, Any])-> str:
        """
        Turn name: value pairs into an escaped attribute string with a leading space.

        ### Parameters
        - attributes (`dict[str, Any]`): The attributes as name: value.
        `True` writes a bare attribute (e.g., ` open`), `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="accordion-item" open`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + Accordion._escape(key)
            if value is not True:
                html += f"=\"{Accordion._escape(value)}\""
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
            Accordion._to_string(value)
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
