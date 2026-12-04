from typing import Any

from eko_design_system.component import Component
from eko_design_system.design_system import DesignSystem


class Toggle(Component):
    """
    `Toggle` renders a row of two or more joined options, of which exactly one is selected,
    such as "Map View" / "List View" (`.toggle`, see assets/css/components/toggle.css).
    Every option is a native radio button, so the toggle works without a script, with the arrow keys and in forms.
    It returns its HTML instead of printing it: use it as a string with `str(Toggle(...))`,
    or print it in a Jinja template with `{{ toggle }}`.
    Import it with `from eko_design_system.toggles import Toggle`.

    Example:
    ```python
    Toggle(name = "view", label = "View", value = "list", options = [
        {"label": "Map View", "value": "map", "icon": "map-outline", "attributes": {"onchange": "showMap()"}},
        {"label": "List View", "value": "list", "icon": "list-ul-solid", "attributes": {"onchange": "showList()"}},
    ])
    ```

    Every option can start its own action: put an event attribute such as `onchange` in its `"attributes"`.
    `change` fires when the option becomes selected, by click, touch or keyboard. Or listen once on the whole toggle:
    `change` bubbles up from the radio, and `event.target.value` is the chosen option's value.

    All text and attribute values are HTML-escaped.
    The output is identical to the PHP `EKO\\DesignSystem\\Toggles\\Toggle`.
    """


    def __init__(
        self,
        options: list[dict[str, Any]],
        name: str,
        value: str | None = None,
        label: str | None = None,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the toggle HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - options (`list[dict[str, Any]]`): The options, in order, at least two. Each option is a dict with:
          - `"label"` (required): the visible text.
          - `"value"`: the value submitted with a form and passed to the events. Defaults to the label.
          - `"icon"`: a bundled icon's name (e.g., "map-outline") or the URL of your own SVG icon, shown before the label.
            See `DesignSystem.resolve_icon()`.
          - `"disabled"`: `True` to make the option impossible to choose.
          - `"attributes"`: extra attributes for the option's radio as name: value (e.g., `{"onchange": "showMap()"}`).
            `True` writes a bare attribute, `False` or `None` leaves it out.
        - name (`str`): The name shared by the radios, which groups them. Also the form field name.
        Use a different name for each toggle on the page.
        - value (`str`, optional): The value of the option that starts selected. Defaults to the first option.
        - label (`str`, optional): The accessible name of the whole toggle (e.g., "View"), read by screen readers but not shown.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the wrapper as name: value (e.g., `{"id": "view-toggle"}`).
        `True` writes a bare attribute, `False` or `None` leaves it out. A `"class"` is added after `toggle`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If there are fewer than two options, an option has no label, two options share a value,
        `name` is missing, `value` matches no option, or an icon name is unknown.
        """
        # Validate the arguments before building anything
        if not isinstance(options, (list, tuple)) or len(options) < 2:
            raise ValueError("A toggle needs at least two options")
        if not self._is_filled(name):
            raise ValueError("A toggle needs a name")
        values: list[str] = []
        for option in options:
            if not isinstance(option, dict) or not self._is_filled(option.get("label")):
                raise ValueError("Every toggle option needs a label")
            option_value = self._option_value(option)
            if option_value in values:
                raise ValueError(f"Every toggle option needs its own value: {option_value}")
            values.append(option_value)
        if value is not None and self._to_string(value) not in values:
            raise ValueError(f"The toggle has no option with the value: {self._to_string(value)}")
        selected = self._to_string(value) if value is not None else values[0]


        # Collect the wrapper's attributes: ours first, then the caller's, with their class added to ours
        all_attributes: dict[str, Any] = {
            "class": "toggle",
            "role": "radiogroup",
            "aria-label": label if self._is_filled(label) else None,
        }
        for key, attribute_value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(attribute_value):
                    all_attributes["class"] = f"toggle {self._to_string(attribute_value)}"
                continue
            all_attributes[key] = attribute_value


        # Build the wrapper with one option per entry
        html = "<div" + self._attributes_to_html(all_attributes) + ">"
        for option in options:
            html += self._render_option(
                option = option,
                name = name,
                checked = self._option_value(option) == selected
            )
            # Raises a ValueError on an unknown icon name
        html += "</div>"


        # Store the HTML
        self.html = html


    @staticmethod
    def _render_option(
        option: dict[str, Any],
        name: str,
        checked: bool
    )-> str:
        """
        Build one option: the label with the hidden radio, the icon and the text.

        ### Parameters
        - option (`dict[str, Any]`): The option, as described at `__init__()`.
        - name (`str`): The name shared by the radios.
        - checked (`bool`): `True` for the selected option.

        ### Returns
        - `str`: The option's HTML.

        ### Raises
        - `ValueError`: If the option's icon name is unknown.
        """
        input_attributes: dict[str, Any] = {
            "type": "radio",
            "class": "toggle-input",
            "name": name,
            "value": Toggle._option_value(option),
            "checked": checked,
            "disabled": option.get("disabled", False) is True,
            **(option.get("attributes") or {}),
        }

        html = "<label class=\"toggle-option\">"
        html += "<input" + Toggle._attributes_to_html(input_attributes) + " />"
        if Toggle._is_filled(option.get("icon")):
            icon_url = DesignSystem.resolve_icon(option["icon"])
            # Raises a ValueError on an unknown icon name
            icon_style = "--icon-url: url('" + Toggle._escape_css_string(icon_url) + "')"
            html += f"<span class=\"icon\" style=\"{Toggle._escape(icon_style)}\" aria-hidden=\"true\"></span>"
        html += f"<span class=\"toggle-label\">{Toggle._escape(option['label'])}</span>"
        html += "</label>"
        return html


    @staticmethod
    def _option_value(option: dict[str, Any])-> str:
        """
        Give an option's value as a string: its `"value"`, or its label when it has none.

        ### Parameters
        - option (`dict[str, Any]`): The option, as described at `__init__()`.

        ### Returns
        - `str`: The option's value.
        """
        return Toggle._to_string(option["value"] if Toggle._is_filled(option.get("value")) else option["label"])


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
        `True` writes a bare attribute (e.g., ` checked`), `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` type="radio" checked`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + Toggle._escape(key)
            if value is not True:
                html += f"=\"{Toggle._escape(value)}\""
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
            Toggle._to_string(value)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&#039;")
        )


    @staticmethod
    def _escape_css_string(value: Any)-> str:
        """
        Escape a value for use inside a single-quoted CSS string, such as `url('...')`.

        Quotes, backslashes and line breaks are replaced by CSS escapes so the value cannot end the string.
        The result still needs `_escape()` when it is placed in an HTML attribute.

        ### Parameters
        - value (`Any`): The value to escape. It is converted to a string first.

        ### Returns
        - `str`: The escaped value.
        """
        # The backslash goes first, so the backslashes of the other escapes are not escaped again
        return (
            Toggle._to_string(value)
            .replace("\\", "\\5c ")
            .replace("'", "\\27 ")
            .replace("\"", "\\22 ")
            .replace("\n", "\\a ")
            .replace("\r", "\\d ")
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
