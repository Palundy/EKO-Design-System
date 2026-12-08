from typing import Any

from eko_design_system.component import Component


class StatusBadge(Component):
    """
    `StatusBadge` renders a short, non-interactive label that shows the state of an item, such as "Expired", "Running"
    or "Connected": a dot in the status colour on a light tint of it (`.icf02-status-badge`,
    see assets/addons/icf-02/css/components/status-badge.css). Part of the ICF-02 addon,
    so enable it first with `DesignSystem.enable_addon(Icf02)` (Flask: `EkoDesignSystem(app, addons = [Icf02])`).
    It returns its HTML instead of printing it: use it as a string with `str(StatusBadge(...))`,
    or print it in a Jinja template with `{{ eko.icf_02.StatusBadge(...) }}`.
    Import it with `from eko_design_system.addons.icf_02 import StatusBadge`.

    Example:
    ```python
    StatusBadge("Expired", status = "error")
    StatusBadge("Running", status = "info", active = True, prefix = "Procedure: ")
    ```

    The output, which a script can also build to update a badge live:
    ```html
    <span class="icf02-status-badge icf02-status-badge-info icf02-status-badge-active">
        <span class="icf02-status-badge-prefix">Procedure: </span>Running
    </span>
    ```

    All text and attribute values are HTML-escaped.
    The output is identical to the PHP `EKO\\DesignSystem\\Addons\\Icf02\\StatusBadge`.
    """


    _VALID_STATUSES: tuple[str, ...] = (
        "neutral",
        "info",
        "success",
        "warning",
        "error",
    )
    """
    The statuses accepted by the `status` argument, each with its colour role:
    "neutral" (muted, e.g. Idle), "info" (primary, e.g. In progress), "success" (e.g. Connected),
    "warning" (e.g. Scan needed) and "error" (e.g. Expired).
    """


    def __init__(
        self,
        label: str,
        status: str = "neutral",
        active: bool = False,
        prefix: str | None = None,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the status badge HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - label (`str`): The visible text (e.g., "Expired").
        - status (`str`, optional): The status: "neutral" (default), "info", "success", "warning" or "error".
        - active (`bool`, optional): `True` for a process that is running: a border with a rotating brand gradient
        (static when the visitor prefers reduced motion). The badge keeps its size.
        - prefix (`str`, optional): Text before the label that only screen readers read (e.g., "Status: "),
        so the badge makes sense on its own.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the `<span>` as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after the badge's own classes.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the label is missing or `status` is unknown.
        """
        # Validate the arguments before building anything
        if not self._is_filled(label):
            raise ValueError("A status badge needs a label")
        if status not in self._VALID_STATUSES:
            raise ValueError(f"Invalid status badge status: {self._to_string(status)}")


        # Collect the badge's attributes: ours first, then the caller's, with their class added to ours
        badge_class = f"icf02-status-badge icf02-status-badge-{status}"
        if active is True:
            badge_class += " icf02-status-badge-active"
        badge_attributes: dict[str, Any] = {"class": badge_class}
        for key, value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(value):
                    badge_attributes["class"] += f" {self._to_string(value)}"
                continue
            badge_attributes[key] = value


        # Build the badge: the hidden prefix, then the label; the dot is drawn by CSS
        html = "<span" + self._attributes_to_html(badge_attributes) + ">"
        if self._is_filled(prefix):
            html += f"<span class=\"icf02-status-badge-prefix\">{self._escape(prefix)}</span>"
        html += self._escape(label) + "</span>"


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
        `True` writes a bare attribute, `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="icf02-status-badge icf02-status-badge-error"`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + StatusBadge._escape(key)
            if value is not True:
                html += f"=\"{StatusBadge._escape(value)}\""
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
            StatusBadge._to_string(value)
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
