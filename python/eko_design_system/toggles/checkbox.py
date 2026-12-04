from typing import Any

from eko_design_system.component import Component


class Checkbox(Component):
    """
    `Checkbox` renders a native checkbox with a drawn box and a label
    (`.checkbox`, see assets/css/components/checkbox.css).
    The native input stays in the page (hidden visually), so the checkbox works without a script, with the keyboard and in forms.
    It returns its HTML instead of printing it: use it as a string with `str(Checkbox(...))`,
    or print it in a Jinja template with `{{ checkbox }}`.
    Import it with `from eko_design_system.toggles import Checkbox`.

    Example:
    ```python
    Checkbox("Sensor #12 Northeast", name = "sensors[]", value = "12", checked = True)
    ```

    A checkbox can start an action: put an event attribute such as `onchange` in `attributes`,
    and read `this.checked` in it. `change` also bubbles, so one listener on a form or list handles every checkbox.

    All text and attribute values are HTML-escaped.
    The output is identical to the PHP `EKO\\DesignSystem\\Toggles\\Checkbox`.
    """


    def __init__(
        self,
        label: str,
        name: str | None = None,
        value: str | None = None,
        checked: bool = False,
        disabled: bool = False,
        id: str | None = None,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the checkbox HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - label (`str`): The visible text next to the box.
        - name (`str`, optional): The form field name. Use `name[]` to collect several checkboxes into one list.
        - value (`str`, optional): The value submitted when the box is checked. Without it the browser submits "on".
        - checked (`bool`, optional): `True` to start checked.
        - disabled (`bool`, optional): `True` to make the checkbox impossible to change.
        - id (`str`, optional): The id of the input.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the input as name: value
        (e.g., `{"onchange": "toggleSensor(this)"}`). `True` writes a bare attribute, `False` or `None` leaves it out.
        A `"class"` is added after `checkbox-input`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the label is missing.
        """
        # Validate the arguments before building anything
        if not self._is_filled(label):
            raise ValueError("A checkbox needs a label")


        # Collect the input's attributes: ours first, then the caller's, with their class added to ours
        input_attributes: dict[str, Any] = {
            "type": "checkbox",
            "class": "checkbox-input",
            "id": id if self._is_filled(id) else None,
            "name": name if self._is_filled(name) else None,
            "value": value,
            "checked": checked is True,
            "disabled": disabled is True,
        }
        for key, attribute_value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(attribute_value):
                    input_attributes["class"] = f"checkbox-input {self._to_string(attribute_value)}"
                continue
            input_attributes[key] = attribute_value


        # Build the label with the hidden input, the drawn box and the text
        html = "<label class=\"checkbox\">"
        html += "<input" + self._attributes_to_html(input_attributes) + " />"
        html += "<span class=\"checkbox-box\" aria-hidden=\"true\"></span>"
        html += f"<span class=\"checkbox-label\">{self._escape(label)}</span>"
        html += "</label>"


        # Store the HTML
        self.html = html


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
        - `str`: The attributes as HTML (e.g., ` type="checkbox" checked`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + Checkbox._escape(key)
            if value is not True:
                html += f"=\"{Checkbox._escape(value)}\""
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
            Checkbox._to_string(value)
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
