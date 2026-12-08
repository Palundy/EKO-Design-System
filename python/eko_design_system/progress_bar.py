import math
from typing import Any

from eko_design_system.component import Component


class ProgressBar(Component):
    """
    `ProgressBar` renders a small horizontal bar that shows how much of a known total is done, such as the calibrated
    sensors of an order, followed by the count (e.g., "3 / 5") (`.progress`, see assets/css/components/progress.css).
    It is compact enough for a table cell. It returns its HTML instead of printing it: use it as a string with
    `str(ProgressBar(...))`, or print it in a Jinja template with `{{ progress_bar }}`.
    Import it with `from eko_design_system import ProgressBar` (Flask: `{{ eko.ProgressBar(...) }}`).

    Example:
    ```python
    ProgressBar(value = 3, max = 5, label = "Sensors calibrated")
    ```

    The output, which a script can also build to update a bar live:
    ```html
    <div class="progress">
        <div class="progress-track" role="progressbar" aria-label="Sensors calibrated" aria-valuemin="0" aria-valuemax="5"
             aria-valuenow="3" aria-valuetext="3 of 5" style="--progress-value: 60%"><div class="progress-fill"></div></div>
        <span class="progress-count" aria-hidden="true">3 / 5</span>
    </div>
    ```

    With `max = 0` the bar is empty. Set the bar's width with the `--progress-width` token (e.g., 80px in a table cell).
    In an auto-sized table column, also set `--progress-min-width` to that width, or the bar shrinks to nothing.
    All text and attribute values are HTML-escaped.
    The output is identical to the PHP `EKO\\DesignSystem\\ProgressBar`.
    """


    _VALID_STATUSES: tuple[str, ...] = (
        "default",
        "error",
    )
    """The statuses accepted by the `status` argument: "default" (the brand gradient) or "error" (the destructive colour)."""


    def __init__(
        self,
        value: int | float,
        max: int | float,
        label: str,
        show_count: bool = True,
        status: str = "default",
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the progress bar HTML and store it in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - value (`int | float`): How much is done, from 0 to `max`.
        - max (`int | float`): The total, 0 or more. With 0 the bar is empty.
        - label (`str`): What the bar measures (e.g., "Sensors calibrated"), read by screen readers as the bar's name.
        - show_count (`bool`, optional): `False` to leave out the count after the bar. It is shown by default.
        - status (`str`, optional): "default" (the brand gradient) or "error" (the destructive colour, e.g. for a failed run).
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the outer `<div>` as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after `progress`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the label is missing, `max` is not a number of 0 or more,
        `value` is not a number between 0 and `max`, or `status` is unknown.
        """
        # Validate the arguments before building anything
        if not self._is_filled(label):
            raise ValueError("A progress bar needs a label")
        if not self._is_number(max) or max < 0:
            raise ValueError("The max of a progress bar must be a number of 0 or more")
        if not self._is_number(value) or value < 0 or value > max:
            raise ValueError("The value of a progress bar must be a number from 0 to its max")
        if status not in self._VALID_STATUSES:
            raise ValueError(f"Invalid progress bar status: {self._to_string(status)}")


        # The filled share as a percentage with at most two decimals; an empty total gives an empty bar
        percentage = round(value / max * 100, 2) if max > 0 else 0
        value_text = self._to_string(value)
        max_text = self._to_string(max)


        # Collect the outer element's attributes: ours first, then the caller's, with their class added to ours
        outer_attributes: dict[str, Any] = {
            "class": "progress error" if status == "error" else "progress",
        }
        for key, attribute_value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(attribute_value):
                    outer_attributes["class"] += f" {self._to_string(attribute_value)}"
                continue
            outer_attributes[key] = attribute_value
        track_attributes: dict[str, Any] = {
            "class": "progress-track",
            "role": "progressbar",
            "aria-label": label,
            "aria-valuemin": "0",
            "aria-valuemax": max_text,
            "aria-valuenow": value_text,
            "aria-valuetext": f"{value_text} of {max_text}",
            "style": f"--progress-value: {self._to_string(percentage)}%",
        }


        # Build the bar, then the count, which screen readers skip because the bar already says it
        html = "<div" + self._attributes_to_html(outer_attributes) + ">"
        html += "<div" + self._attributes_to_html(track_attributes) + "><div class=\"progress-fill\"></div></div>"
        if show_count is not False:
            html += f"<span class=\"progress-count\" aria-hidden=\"true\">{self._escape(f'{value_text} / {max_text}')}</span>"
        html += "</div>"


        # Store the HTML
        self.html = html


    @staticmethod
    def _is_number(value: Any)-> bool:
        """
        Tell whether a value is a finite number: an int or a float, not a numeric string or a boolean.

        ### Parameters
        - value (`Any`): The value to check.

        ### Returns
        - `bool`: `True` when the value is a finite number.
        """
        return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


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
        - `str`: The attributes as HTML (e.g., ` class="progress" role="progressbar"`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + ProgressBar._escape(key)
            if value is not True:
                html += f"=\"{ProgressBar._escape(value)}\""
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
            ProgressBar._to_string(value)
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
