import datetime
from typing import Any

from eko_design_system.component import Component

from .date_field import DateField


class DateRange(Component):
    """
    `DateRange` renders a period (e.g., "Period of Analysis"): a start date and an end date side by side,
    which share one picker that shows the whole range (see assets/css/components/datefield.css and assets/js/datefields.js).
    It returns its HTML instead of printing it: use it as a string with `str(DateRange(...))`,
    or print it in a Jinja template with `{{ period }}`.
    Import it with `from eko_design_system.fields import DateRange`.

    Examples:
    - `DateRange("Period of Analysis", name = "period", start_value = "2025-03-03", end_value = "2025-03-14")`
    - `DateRange("Measurement period", name = "period", max = datetime.date.today(), required = True, label_hidden = False)`

    ```html
    <div class="field daterange [error|success] [daterange-label-hidden]" role="group" aria-labelledby="{id}-label" data-daterange>
        <span class="field-label" id="{id}-label">{label}</span>
        <div class="daterange-fields">{start date field}{end date field}</div>
        <div id="{id}-info" class="field-info">{info}</div>
    </div>
    ```
    The two dates are ordinary `DateField`s, so each submits its own value as YYYY-MM-DD: by default under
    "{name}_start" and "{name}_end". In the picker, the first click sets the start and the second the end.
    The output is identical to the PHP `EKO\\DesignSystem\\Fields\\DateRange`.
    """


    _VALID_STATES: tuple[str, ...] = (
        "error",
        "success",
        "disabled"
    )
    """
    States accepted by the `state` argument, as for every field:
    "error" and "success" colour both dates and the info text, "disabled" disables both dates.
    """


    def __init__(
        self,
        label: str,
        name: str | None = None,
        id: str | None = None,
        state: str | None = None,
        info: str | None = None,
        required: bool = False,
        start_label: str = "Start date",
        end_label: str = "End date",
        start_value: str | datetime.date | None = None,
        end_value: str | datetime.date | None = None,
        min: str | datetime.date | None = None,
        max: str | datetime.date | None = None,
        start_name: str | None = None,
        end_name: str | None = None,
        label_hidden: bool = True,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the date range and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - label (`str`): The name of the period (e.g., "Period of Analysis"). Screen readers announce it for both dates;
        it is only visible with `label_hidden = False`.
        - name (`str`, optional): The base of the form field names: the dates are submitted as "{name}_start" and "{name}_end",
        unless `start_name` and `end_name` are given. Also used as the id when `id` is not given.
        - id (`str`, optional): The group's id. The dates get the ids "{id}-start" and "{id}-end". Defaults to `name`.
        - state (`str`, optional): "error", "success", "disabled", or `None` for the default state.
        - info (`str`, optional): Help or validation text shown under both dates, and read out with each of them.
        - required (`bool`, optional): If set to `True`, both dates are required.
        - start_label (`str`, optional): The label of the first date. Defaults to "Start date".
        - end_label (`str`, optional): The label of the second date. Defaults to "End date".
        - start_value (`str | datetime.date`, optional): The start date, as "YYYY-MM-DD" or a `datetime.date`. `None` leaves it empty.
        - end_value (`str | datetime.date`, optional): The end date, as "YYYY-MM-DD" or a `datetime.date`. `None` leaves it empty.
        - min (`str | datetime.date`, optional): The earliest date that can be picked, for both dates.
        - max (`str | datetime.date`, optional): The latest date that can be picked, for both dates.
        - start_name (`str`, optional): The form field name of the start date. Defaults to "{name}_start".
        - end_name (`str`, optional): The form field name of the end date. Defaults to "{name}_end".
        - label_hidden (`bool`, optional): If set to `True` (default), the period's label is hidden visually
        but still read by screen readers.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the group as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after the group's own classes.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the label is missing, `state` is not an accepted value, neither `id` nor `name` is given,
        a date is not a real date written as YYYY-MM-DD, or the start date comes after the end date.
        """
        # Validate the arguments before building anything
        if not self._is_filled(label):
            raise ValueError("A date range needs a label")
        if state and state not in self._VALID_STATES:
            raise ValueError(f"Invalid field state: {state}")
        id = id if self._is_filled(id) else name
        if not self._is_filled(id):
            raise ValueError(f"A date range needs an id or a name: {self._to_string(label)}")
        start_value = DateField.normalize_date(start_value)
        end_value = DateField.normalize_date(end_value)
        # Raises a ValueError on a date that is not YYYY-MM-DD
        if start_value is not None and end_value is not None and start_value > end_value:
            raise ValueError(f"The start date of a date range must not come after its end date: {start_value} > {end_value}")
        id = self._to_string(id)


        # Build the two dates: plain date fields, described by the shared info text
        has_info = info is not None and info != ""
        date_attributes = {"aria-describedby": f"{id}-info" if has_info else None}
        fields = [
            ("start", start_label, start_name if start_name is not None else (f"{self._to_string(name)}_start" if self._is_filled(name) else None), start_value),
            ("end", end_label, end_name if end_name is not None else (f"{self._to_string(name)}_end" if self._is_filled(name) else None), end_value),
        ]
        fields_html = ""
        for role, field_label, field_name, field_value in fields:
            fields_html += str(DateField(
                field_label,
                name = field_name,
                id = f"{id}-{role}",
                state = "disabled" if state == "disabled" else None,
                required = required is True,
                attributes = date_attributes,
                value = field_value,
                min = min,
                max = max
            ))
            # Raises a ValueError on an invalid min or max


        # Collect the group's attributes: ours first, then the caller's, with their class added to ours
        css_class = "field daterange"
        if state and state != "disabled":
            css_class += f" {state}"
        if label_hidden:
            css_class += " daterange-label-hidden"
        group_attributes: dict[str, Any] = {
            "class": css_class,
            "role": "group",
            "aria-labelledby": f"{id}-label",
            "data-daterange": True,
        }
        for key, value in (attributes or {}).items():
            if key == "class":
                if self._is_filled(value):
                    group_attributes["class"] = f"{css_class} {self._to_string(value)}"
                continue
            group_attributes[key] = value


        # Create and store the HTML
        html = "<div" + self._attributes_to_html(group_attributes) + ">"
        html += f"<span class=\"field-label\" id=\"{self._escape(f'{id}-label')}\">{self._escape(label)}</span>"
        html += f"<div class=\"daterange-fields\">{fields_html}</div>"
        if has_info:
            html += f"<div id=\"{self._escape(f'{id}-info')}\" class=\"field-info\">{self._escape(info)}</div>"
        html += "</div>"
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
        `True` writes a bare attribute (e.g., ` data-daterange`), `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="field daterange" data-daterange`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + DateRange._escape(key)
            if value is not True:
                html += f"=\"{DateRange._escape(value)}\""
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
            DateRange._to_string(value)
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
