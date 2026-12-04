import calendar
import datetime
import re
from typing import Any

from .field import Field


class DateField(Field):
    """
    `DateField` renders a date field (EKO/Date field): a native `<input type="date">` inside `.datefield`,
    which assets/js/datefields.js turns into a button showing the date as YYYY-MMM-DD (2025-Mar-01) and a calendar picker
    (EKO/Date picker). Include that script on the page (see `DesignSystem.scripts()`).
    It returns its HTML instead of printing it: use it as a string with `str(DateField(...))`,
    or print it in a Jinja template with `{{ field }}`.
    Import it with `from eko_design_system.fields import DateField`.

    Examples:
    - `DateField("Installation date", name = "installed", value = "2020-08-15")`
    - `DateField("Calibration date", name = "calibrated", max = datetime.date.today(), required = True)`

    The native input stays the source of truth: it holds the value as YYYY-MM-DD, is submitted with the form,
    checks `required`, `min` and `max`, and resets with it. Without the script it still works as the browser's own date field.
    For a start and an end date that share one picker, use `DateRange`.
    """


    _DATE_PATTERN: re.Pattern[str] = re.compile(r"([0-9]{4})-([0-9]{2})-([0-9]{2})")
    """The form of every date argument and of the submitted value (ISO 8601, e.g. "2025-03-01")."""


    def __init__(
        self,
        label: str,
        name: str | None = None,
        id: str | None = None,
        state: str | None = None,
        info: str | None = None,
        required: bool = False,
        attributes: dict[str, Any] | None = None,
        value: str | datetime.date | None = None,
        min: str | datetime.date | None = None,
        max: str | datetime.date | None = None
    )-> None:
        """
        Build the date field and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - label (`str`): The visible label text. " *" is added when `required` is `True`.
        - name (`str`, optional): The form field name. Also used as the id when `id` is not given.
        - id (`str`, optional): The element id, linked to the label and the info text. Defaults to `name`.
        - state (`str`, optional): "error", "success", "disabled", or `None` for the default state.
        - info (`str`, optional): Help or validation text shown under the field.
        - required (`bool`, optional): If set to `True`, adds the `required` attribute.
        - attributes (`dict[str, Any]`, optional): Extra attributes for the native input as name: value
        (e.g., `{"onchange": "reload(this.value)"}`). `True` writes a bare attribute, `False` or `None` leaves it out.
        - value (`str | datetime.date`, optional): The date that starts selected, as "YYYY-MM-DD" or a `datetime.date`.
        `None` leaves the field empty.
        - min (`str | datetime.date`, optional): The earliest date that can be picked. Earlier days are disabled in the picker.
        - max (`str | datetime.date`, optional): The latest date that can be picked. Later days are disabled in the picker.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If `state` is not an accepted value, neither `id` nor `name` is given,
        or a date is not a real date written as YYYY-MM-DD.
        """
        # Check the dates and store them first, so a typo fails loudly and the base class can render the control
        self._value = self.normalize_date(value)
        self._min = self.normalize_date(min)
        self._max = self.normalize_date(max)
        # Raises a ValueError on a date that is not YYYY-MM-DD

        super().__init__(
            label = label,
            name = name,
            id = id,
            state = state,
            info = info,
            required = required,
            attributes = attributes
        )
        # Raises a ValueError on an invalid state or a missing id and name


    def _render_control(self)-> str:
        """
        Build the `.datefield` wrapper with the native date input.

        ### Returns
        - `str`: The date field's HTML.
        """
        attributes = {
            "type": "date",
            "value": self._value,
            "min": self._min,
            "max": self._max,
            **self._base_attributes(),
        }
        return "<div class=\"datefield\"><input" + self._attributes_to_html(attributes) + " /></div>"


    @staticmethod
    def normalize_date(date: str | datetime.date | None)-> str | None:
        """
        Turn a date argument into "YYYY-MM-DD", checking that it is a real date.
        Used by `DateRange` too, so both components accept the same dates.

        ### Parameters
        - date (`str | datetime.date`, optional): The date as "YYYY-MM-DD" or a `datetime.date` (a `datetime.datetime` gives its date).

        ### Returns
        - `str | None`: The date as "YYYY-MM-DD", or `None` when `date` is `None` or "".

        ### Raises
        - `ValueError`: If `date` is not a real date written as YYYY-MM-DD.
        """
        if date is None or date == "":
            return None
        if isinstance(date, datetime.date):
            # Not strftime(): it does not pad years before 1000 on every platform, while PHP's "Y" always gives four digits
            return f"{date.year:04d}-{date.month:02d}-{date.day:02d}"

        text = Field._to_string(date)
        parts = DateField._DATE_PATTERN.fullmatch(text)
        year, month, day = (int(part) for part in parts.groups()) if parts else (0, 0, 0)
        # The same check as PHP's checkdate(): a year from 1, a month from 1 to 12, and a day that exists in that month
        if not parts or not (1 <= year and 1 <= month <= 12 and 1 <= day <= calendar.monthrange(year, month)[1]):
            raise ValueError(f"A date must be a real date written as YYYY-MM-DD: {text}")
        return text
