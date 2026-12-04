from typing import Any

from eko_design_system.component import Component
from eko_design_system.design_system import DesignSystem


class LocationCard(Component):
    """
    `LocationCard` renders the EKO Q location card (EKO Q/Card/Location, for the sites in the map and list views):
    a white card with a blue border, the site's name as an underlined link, icon-only actions next to it
    and a short list of label/value rows (see assets/addons/eko-q/css/components/location-card.css).
    It returns its HTML instead of printing it: use it as a string with `str(LocationCard(...))`,
    or print it in a Jinja template with `{{ card }}`.
    Import it with `from eko_design_system.addons.eko_q import LocationCard`, and switch the addon on with
    `DesignSystem.enable_addon(EkoQ)` (Flask: `EkoDesignSystem(app, addons = [EkoQ])`, then `{{ eko.eko_q.LocationCard(...) }}`).

    Example:
    ```python
    LocationCard(
        title = "Belgium",
        url = "/sites/belgium",
        rows = {"Latitude": "49.8411° (N)", "Longitude": "10.2981° (E)", "Altitude": "10 m"},
        actions = [
            {"label": "Site information", "icon": "info-outline", "url": "/sites/belgium/info"},
            {"label": "More actions", "icon": "ellipsis-v-solid"},
        ]
    )
    ```

    The Python counterpart of the PHP `EKO\\DesignSystem\\Addons\\EkoQ\\LocationCard`, with the same HTML output.
    """


    _VALID_ACTION_KEYS: tuple[str, ...] = (
        "label",
        "icon",
        "url",
        "attributes"
    )
    """The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes"."""

    _VALID_HEADING_LEVELS: tuple[int, ...] = (1, 2, 3, 4, 5, 6)
    """Heading levels accepted by the `heading_level` argument (`<h1>` to `<h6>`)."""


    def __init__(
        self,
        title: str,
        url: str | None = None,
        rows: dict[str, Any] | None = None,
        actions: list[dict[str, Any]] | None = None,
        heading_level: int = 3,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the card and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - title (`str`): The name of the location (e.g., "Belgium").
        - url (`str`, optional): Where the title links to. Without it the title is plain text.
        - rows (`dict[str, Any]`, optional): The details as "Label": value (e.g., `"Latitude": "49.8411° (N)"`).
        The colon after a label is added by CSS. A row whose value is `None` or "" is left out.
        - actions (`list[dict[str, Any]]`, optional): Icon-only controls next to the title,
        each `{"label": …, "icon": …, "url": …, "attributes": {...}}`: a link with a url, otherwise a `<button type="button">`.
        The label names the control for screen readers.
        - heading_level (`int`, optional): The heading element of the title: 3 (default), or 1 to 6 to fit the page outline.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the `<article>` as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after `ekoq-location-card`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If the title is missing, the heading level is not accepted,
        a row has no label or a value that is not text, or an action is invalid.
        """
        # Validate the arguments before building anything
        if title is None or title == "":
            raise ValueError("A location card needs a title")
        if type(heading_level) is not int or heading_level not in self._VALID_HEADING_LEVELS:
            raise ValueError(f"Invalid location card heading level: {self._to_string(heading_level)}")
        rows = {} if rows is None else rows
        if not isinstance(rows, (dict, list, tuple)):
            raise ValueError("The rows of a location card must be a list")
        actions = [] if actions is None else actions
        if not isinstance(actions, (list, tuple, dict)):
            raise ValueError("The actions of a location card must be a list")


        # Build the head: the title, as a link when there is a url, and the actions
        title_html = self._escape(title)
        if url is not None and url != "":
            title_html = f"<a href=\"{self._escape(url)}\">{title_html}</a>"
        head_html = f"<h{heading_level} class=\"ekoq-location-card-title\">{title_html}</h{heading_level}>"
        if len(actions) > 0:
            action_list = actions.values() if isinstance(actions, dict) else actions
            head_html += "<div class=\"ekoq-location-card-actions\">" + "".join(self._render_action(action) for action in action_list) + "</div>"
            # Raises a ValueError on an invalid action


        # Build the rows: one dt/dd pair each, wrapped in a div so they line up as a grid
        rows_html = ""
        for label, value in (rows.items() if isinstance(rows, dict) else enumerate(rows)):
            if not isinstance(label, str) or label == "":
                raise ValueError("Every location card row needs a label")
            if isinstance(value, (list, tuple, dict)):
                raise ValueError(f"Every location card row value must be text: {label}")
            if value is None or value == "":
                continue
            rows_html += f"<div class=\"ekoq-location-card-row\"><dt>{self._escape(label)}</dt><dd>{self._escape(value)}</dd></div>"


        # Collect the card's attributes: ours first, then the caller's, with their class added to ours
        card_attributes: dict[str, Any] = {"class": "ekoq-location-card"}
        for key, value in (attributes or {}).items():
            if key == "class":
                if value is not None and value != "":
                    card_attributes["class"] = f"ekoq-location-card {self._to_string(value)}"
                continue
            card_attributes[key] = value


        # Create and store the HTML; the rows are left out when there are none
        html = "<article" + self._attributes_to_html(card_attributes) + ">"
        html += f"<div class=\"ekoq-location-card-head\">{head_html}</div>"
        if rows_html != "":
            html += f"<dl class=\"ekoq-location-card-rows\">{rows_html}</dl>"
        html += "</article>"
        self.html = html


    @staticmethod
    def _render_action(action: Any)-> str:
        """
        Build the HTML of one action: an icon-only link or button, named by its label.

        ### Parameters
        - action (`Any`): The action, as described for the `actions` argument of `__init__()`.

        ### Returns
        - `str`: The action's `<a>` or `<button>`.

        ### Raises
        - `ValueError`: If the action has no label or icon, has an unknown key or names an unknown icon.
        """
        action_label = action.get("label") if isinstance(action, dict) else None
        action_icon = action.get("icon") if isinstance(action, dict) else None
        if action_label is None or action_label == "" or action_icon is None or action_icon == "":
            raise ValueError("Every location card action needs a label and an icon")
        for key in action:
            if key not in LocationCard._VALID_ACTION_KEYS:
                raise ValueError(f"Unknown location card action key: {LocationCard._to_string(key)}")
        action_url = action.get("url")
        is_link = action_url is not None and action_url != ""

        # The label names the icon-only control for screen readers and shows as a tooltip
        all_attributes: dict[str, Any] = {"class": "ekoq-location-card-action"}
        if is_link:
            all_attributes["href"] = action_url
        else:
            all_attributes["type"] = "button"
        all_attributes["aria-label"] = action_label
        all_attributes["title"] = action_label
        for key, value in (action.get("attributes") or {}).items():
            if key == "class":
                all_attributes["class"] += " " + LocationCard._to_string(value)
            else:
                all_attributes[key] = value

        icon_style = "--icon-url: url('" + LocationCard._escape_css_string(DesignSystem.resolve_icon(action_icon)) + "')"
        # Raises a ValueError on an unknown icon name
        icon_html = f"<span class=\"icon\" style=\"{LocationCard._escape(icon_style)}\" aria-hidden=\"true\"></span>"
        tag = "a" if is_link else "button"
        return f"<{tag}" + LocationCard._attributes_to_html(all_attributes) + f">{icon_html}</{tag}>"


    @staticmethod
    def _attributes_to_html(attributes: dict[str, Any])-> str:
        """
        Turn name: value pairs into an escaped attribute string with a leading space.

        ### Parameters
        - attributes (`dict[str, Any]`): The attributes as name: value.
        `True` writes a bare attribute, `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="ekoq-location-card"`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + LocationCard._escape(key)
            if value is not True:
                html += f"=\"{LocationCard._escape(value)}\""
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
            LocationCard._to_string(value)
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
            LocationCard._to_string(value)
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
