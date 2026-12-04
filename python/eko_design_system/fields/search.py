from typing import Any

from eko_design_system.design_system import DesignSystem

from .field import Field


class Search(Field):
    """
    `Search` renders a search field: an `<input type="search">` with a magnifier button at its right end
    (see assets/css/components/search.css). The label is hidden visually by default, but screen readers still read it.
    It returns its HTML instead of printing it: use it as a string with `str(Search(...))`,
    or print it in a Jinja template with `{{ field }}`.
    Import it with `from eko_design_system.fields import Search`.

    Examples:
    - `Search(name = "q")`
    - `Search("Search products", name = "q", placeholder = "Product name or model", label_hidden = False)`

    Place it in a `<form>`: the magnifier is a submit button. Pass `button = False` when there is no form to submit
    (e.g., a filter that reacts to `oninput`), and the magnifier becomes a decorative icon.
    """


    _DEFAULT_ICON: str = "magnifier-outline"
    """The bundled icon shown when no `icon` is given."""


    def __init__(
        self,
        label: str = "Search",
        name: str | None = None,
        id: str | None = None,
        state: str | None = None,
        info: str | None = None,
        required: bool = False,
        attributes: dict[str, Any] | None = None,
        placeholder: str | None = "Search",
        value: str | None = None,
        label_hidden: bool = True,
        button: bool = True,
        icon: str | None = _DEFAULT_ICON
    )-> None:
        """
        Build the search field and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - label (`str`, optional): The label text, also the accessible name of the button. Defaults to "Search".
        " *" is added when `required` is `True`.
        - name (`str`, optional): The form field name (e.g., "q"). Also used as the id when `id` is not given.
        - id (`str`, optional): The element id, linked to the label and the info text. Defaults to `name`.
        - state (`str`, optional): "error", "success", "disabled", or `None` for the default state.
        "disabled" also disables the button.
        - info (`str`, optional): Help or validation text shown under the input.
        - required (`bool`, optional): If set to `True`, adds the `required` attribute.
        - attributes (`dict[str, Any]`, optional): Extra attributes for the input as name: value
        (e.g., `{"oninput": "filterList(this.value)"}`). `True` writes a bare attribute, `False` or `None` leaves it out.
        - placeholder (`str`, optional): The placeholder text. Defaults to "Search".
        - value (`str`, optional): The initial value (e.g., the current query on a results page).
        - label_hidden (`bool`, optional): If set to `True` (default), the label is hidden visually but still read by screen readers.
        - button (`bool`, optional): If set to `True` (default), the magnifier is a submit button. If set to `False`, it is a decorative icon.
        - icon (`str`, optional): A bundled icon's name or the URL of your own SVG icon. Defaults to "magnifier-outline".
        See `DesignSystem.resolve_icon()`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If `state` is not an accepted value, neither `id` nor `name` is given,
        or `icon` is an unknown icon name.
        """
        # Store the search field's own arguments first: the base class renders the control while it is created
        self._placeholder = placeholder
        self._value = value
        self._label_hidden = label_hidden
        self._button = button
        self._icon = icon

        super().__init__(
            label = label,
            name = name,
            id = id,
            state = state,
            info = info,
            required = required,
            attributes = attributes
        )
        # Raises a ValueError on an invalid state, a missing id and name, or an unknown icon name


    def _render_control(self)-> str:
        """
        Build the `.search` wrapper with the `<input>` and the magnifier.

        ### Returns
        - `str`: The search control's HTML.

        ### Raises
        - `ValueError`: If `icon` is an unknown icon name.
        """
        attributes = {
            "type": "search",
            "placeholder": self._placeholder,
            "value": self._value,
            **self._base_attributes(),
        }

        # Build the icon, a mask over the text colour like every other icon
        icon_url = DesignSystem.resolve_icon(self._icon if self._icon is not None else self._DEFAULT_ICON)
        # Raises a ValueError on an unknown icon name
        icon_style = "--icon-url: url('" + self._escape_css_string(icon_url) + "')"
        icon_html = f"<span class=\"icon\" style=\"{self._escape(icon_style)}\" aria-hidden=\"true\"></span>"

        # Build the magnifier: a submit button named after the label, or a decorative icon
        if self._button:
            button_attributes = self._attributes_to_html({
                "type": "submit",
                "class": "search-button",
                "aria-label": self._label,
                "disabled": self._state == "disabled",
            })
            button_html = f"<button{button_attributes}>{icon_html}</button>"
        else:
            button_html = f"<span class=\"search-button\" aria-hidden=\"true\">{icon_html}</span>"

        css_class = "search" + (" search-label-hidden" if self._label_hidden else "")
        return f"<div class=\"{css_class}\"><input" + self._attributes_to_html(attributes) + f" />{button_html}</div>"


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
            Search._to_string(value)
            .replace("\\", "\\5c ")
            .replace("'", "\\27 ")
            .replace("\"", "\\22 ")
            .replace("\n", "\\a ")
            .replace("\r", "\\d ")
        )
