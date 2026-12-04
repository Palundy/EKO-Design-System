from typing import Any

from eko_design_system.button import Button
from eko_design_system.component import Component
from eko_design_system.design_system import DesignSystem


class Modal(Component):
    """
    `Modal` renders the EKO Q modal (EKO Q/Modal: Warning, Error, Success): a centred window over a dark backdrop
    with a close icon, a status icon, a title, a message and its buttons (see assets/addons/eko-q/css/components/modal.css).
    It is a native `<dialog>`, so the browser traps the focus, closes it with Escape and draws the backdrop.
    The addon's script (assets/addons/eko-q/js/modal.js) opens it from any `[data-ekoq-modal-open="{id}"]` element,
    closes it from its buttons or a click on the backdrop, and fires `ekoq-modal-close` with the button's value.
    It returns its HTML instead of printing it: use it as a string with `str(Modal(...))`,
    or print it in a Jinja template with `{{ modal }}`.
    Import it with `from eko_design_system.addons.eko_q import Modal`, and switch the addon on with
    `DesignSystem.enable_addon(EkoQ)` (Flask: `EkoDesignSystem(app, addons = [EkoQ])`, then `{{ eko.eko_q.Modal(...) }}`).

    Example:
    ```python
    Button("Delete sensor", attributes = {"data-ekoq-modal-open": "delete-sensor"})
    Modal(
        id = "delete-sensor",
        type = "warning",
        title = "Delete this sensor?",
        message = "Deleting the sensor erases all data, analyses and reports for it."
    )
    # The page listens: document.addEventListener("ekoq-modal-close", (e) => { if (e.detail.result === "yes") … });
    ```

    The Python counterpart of the PHP `EKO\\DesignSystem\\Addons\\EkoQ\\Modal`, with the same HTML output.
    """


    _VALID_TYPES: tuple[str, ...] = (
        "warning",
        "error",
        "success"
    )
    """
    The types accepted by the `type` argument, each with its status icon and default buttons:
    - "warning": an action that needs confirming (red triangle; "No" and "Yes"). It is an `alertdialog`.
    - "error": an action that could not be completed (grey triangle; "OK").
    - "success": an action that worked (green check; "OK").
    """

    _TYPE_ICONS: dict[str, str] = {
        "warning": "exclamation-triangle-solid",
        "error": "exclamation-triangle-solid",
        "success": "check-circle-solid"
    }
    """The status icon of each type."""

    _TYPE_ACTIONS: dict[str, list[dict[str, str]]] = {
        "warning": [
            {"label": "No", "value": "no"},
            {"label": "Yes", "value": "yes", "state": "negative"}
        ],
        "error": [
            {"label": "OK", "value": "ok", "state": "negative"}
        ],
        "success": [
            {"label": "OK", "value": "ok", "state": "negative"}
        ]
    }
    """The buttons of each type when `actions` is not given."""

    _VALID_ACTION_KEYS: tuple[str, ...] = (
        "label",
        "value",
        "style",
        "state",
        "icon",
        "attributes"
    )
    """The keys an action may have: "label" (required), "value", "style", "state", "icon" and "attributes"."""

    _CLOSE_ICON: str = "close-outline"
    """The icon of the close button in the top right corner."""

    _VALID_HEADING_LEVELS: tuple[int, ...] = (1, 2, 3, 4, 5, 6)
    """Heading levels accepted by the `heading_level` argument (`<h1>` to `<h6>`)."""


    def __init__(
        self,
        id: str,
        title: str,
        type: str = "warning",
        message: str | list[str] | None = None,
        html: str | None = None,
        actions: list[dict[str, Any]] | None = None,
        icon: str | None = None,
        close_label: str = "Close",
        open: bool = False,
        heading_level: int = 2,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the modal and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - id (`str`): The dialog's id. Openers point at it with `data-ekoq-modal-open="{id}"`;
        the title gets `{id}-title` and the message `{id}-message`.
        - title (`str`): The title (e.g., "Delete this sensor?").
        - type (`str`, optional): One of `_VALID_TYPES`: "warning" (default), "error" or "success".
        - message (`str | list[str]`, optional): The message, escaped: a string is one paragraph, a list gives one paragraph each.
        - html (`str`, optional): Trusted markup inserted as given after the message (e.g., a form or a list). It is not escaped.
        - actions (`list[dict[str, Any]]`, optional): The buttons, each
        `{"label": …, "value": …, "style": …, "state": …, "icon": …, "attributes": {...}}`.
        "style", "state", "icon" and "attributes" are passed to the core `Button` (so a "class" in "attributes" replaces the button's classes,
        as it does there). A click closes the modal,
        and "value" becomes the `result` of the `ekoq-modal-close` event (empty without one).
        `None` (default) gives the type's buttons ("No" and "Yes", or "OK"); `[]` gives none.
        - icon (`str`, optional): Another status icon, as an icon name or URL. Defaults to the type's icon.
        - close_label (`str`, optional): The name of the close icon for screen readers and its tooltip. Defaults to "Close".
        - open (`bool`, optional): `True` opens the modal as soon as the page has loaded (e.g., to show the result of a form post).
        - heading_level (`int`, optional): The heading element of the title: 2 (default), or 1 to 6.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the `<dialog>` as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after the modal's own classes.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the id or title is missing, the type or heading level is not accepted,
        an action is invalid or an icon name is unknown.
        """
        # Validate the arguments before building anything
        if id is None or id == "":
            raise ValueError("A modal needs an id")
        if title is None or title == "":
            raise ValueError("A modal needs a title")
        if type not in self._VALID_TYPES:
            raise ValueError(f"Invalid modal type: {self._to_string(type)}")
        # `type` is an argument here, so the strict int check uses isinstance (a bool is an int subclass, so it is excluded)
        if isinstance(heading_level, bool) or not isinstance(heading_level, int) or heading_level not in self._VALID_HEADING_LEVELS:
            raise ValueError(f"Invalid modal heading level: {self._to_string(heading_level)}")
        actions = self._TYPE_ACTIONS[type] if actions is None else actions
        if not isinstance(actions, (list, tuple, dict)):
            raise ValueError("The actions of a modal must be a list")


        # Build the head: the close icon, the status icon and the divider
        close_html = (
            f"<button type=\"button\" class=\"ekoq-modal-close\" data-ekoq-modal-close aria-label=\"{self._escape(close_label)}\""
            f" title=\"{self._escape(close_label)}\">{self._icon_html(self._CLOSE_ICON)}</button>"
        )
        status_icon = icon if icon is not None and icon != "" else self._TYPE_ICONS[type]
        status_html = f"<div class=\"ekoq-modal-status\">{self._icon_html(status_icon)}</div>"
        # Raises a ValueError on an unknown icon name

        # Build the text: the title, then the message paragraphs and the trusted html
        title_html = (
            f"<h{heading_level} class=\"ekoq-modal-title\" id=\"{self._escape(f'{id}-title')}\">"
            f"{self._escape(title)}</h{heading_level}>"
        )
        if isinstance(message, dict):
            paragraphs = list(message.values())
        elif isinstance(message, (list, tuple)):
            paragraphs = list(message)
        else:
            paragraphs = [] if message is None or message == "" else [message]
        message_html = "".join(f"<p>{self._escape(paragraph)}</p>" for paragraph in paragraphs)
        if html is not None and html != "":
            message_html += self._to_string(html)
        has_message = message_html != ""
        if has_message:
            message_html = f"<div class=\"ekoq-modal-message\" id=\"{self._escape(f'{id}-message')}\">{message_html}</div>"

        # Build the buttons: core buttons that close the modal with their value
        actions_html = ""
        if len(actions) > 0:
            action_list = actions.values() if isinstance(actions, dict) else actions
            actions_html = "<div class=\"ekoq-modal-actions\">" + "".join(self._render_action(action) for action in action_list) + "</div>"
            # Raises a ValueError on an invalid action


        # Collect the dialog's attributes: ours first, then the caller's, with their class added to ours
        dialog_attributes: dict[str, Any] = {
            "class": f"ekoq-modal ekoq-modal-{type}",
            "id": id,
            "role": "alertdialog" if type == "warning" else None,
            "aria-labelledby": f"{id}-title",
            "aria-describedby": f"{id}-message" if has_message else None,
            "data-ekoq-modal": True,
            "data-ekoq-modal-show": open is True,
        }
        for key, value in (attributes or {}).items():
            if key == "class":
                if value is not None and value != "":
                    dialog_attributes["class"] += " " + self._to_string(value)
                continue
            dialog_attributes[key] = value


        # Create and store the HTML
        output = "<dialog" + self._attributes_to_html(dialog_attributes) + ">"
        output += close_html + status_html + "<hr class=\"ekoq-modal-divider\">"
        output += title_html + message_html + actions_html
        output += "</dialog>"
        self.html = output


    @staticmethod
    def _render_action(action: Any)-> str:
        """
        Build one button: a core `Button` that closes the modal with its value.

        ### Parameters
        - action (`Any`): The action, as described for the `actions` argument of `__init__()`.

        ### Returns
        - `str`: The button's HTML.

        ### Raises
        - `ValueError`: If the action has no label or an unknown key, or the `Button` rejects it.
        """
        action_label = action.get("label") if isinstance(action, dict) else None
        if action_label is None or action_label == "":
            raise ValueError("Every modal action needs a label")
        for key in action:
            if key not in Modal._VALID_ACTION_KEYS:
                raise ValueError(f"Unknown modal action key: {Modal._to_string(key)}")

        # The value goes in data-ekoq-modal-close, which the script reads as the result
        value = action.get("value")
        button_attributes: dict[str, Any] = {
            "data-ekoq-modal-close": True if value is None or value == "" else Modal._to_string(value)
        }
        for key, attribute_value in (action.get("attributes") or {}).items():
            button_attributes[key] = attribute_value
        button = Button(
            action_label,
            style = action.get("style"),
            icon = action.get("icon"),
            state = action.get("state"),
            attributes = button_attributes
        )
        # Raises a ValueError on an invalid style, state or icon
        return str(button)


    @staticmethod
    def _icon_html(icon: str)-> str:
        """
        Build a decorative icon.

        ### Parameters
        - icon (`str`): An icon name or URL, see `DesignSystem.resolve_icon()`.

        ### Returns
        - `str`: The icon's `<span>`.

        ### Raises
        - `ValueError`: If the icon name is unknown.
        """
        icon_style = "--icon-url: url('" + Modal._escape_css_string(DesignSystem.resolve_icon(icon)) + "')"
        return f"<span class=\"icon\" style=\"{Modal._escape(icon_style)}\" aria-hidden=\"true\"></span>"


    @staticmethod
    def _attributes_to_html(attributes: dict[str, Any])-> str:
        """
        Turn name: value pairs into an escaped attribute string with a leading space.

        ### Parameters
        - attributes (`dict[str, Any]`): The attributes as name: value.
        `True` writes a bare attribute, `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="ekoq-modal" data-ekoq-modal`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + Modal._escape(key)
            if value is not True:
                html += f"=\"{Modal._escape(value)}\""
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
            Modal._to_string(value)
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
            Modal._to_string(value)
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

