from typing import Any

from eko_design_system.component import Component
from eko_design_system.design_system import DesignSystem


class Table(Component):
    """
    `Table` renders the EKO Q data table (EKO Q/Table, as in the Sensors list): a light table with a tinted header row,
    sortable columns, links in the cells and icon-only actions (see assets/addons/eko-q/css/components/table.css).
    The addon's script (assets/addons/eko-q/js/table.js) sorts the rows when a column header is clicked.
    It returns its HTML instead of printing it: use it as a string with `str(Table(...))`,
    or print it in a Jinja template with `{{ table }}`.
    Import it with `from eko_design_system.addons.eko_q import Table`, and switch the addon on with
    `DesignSystem.enable_addon(EkoQ)` (Flask: `EkoDesignSystem(app, addons = [EkoQ])`, then `{{ eko.eko_q.Table(...) }}`).

    Example:
    ```python
    Table(
        columns = {"name": "Sensor Name", "model": "Sensor Model", "altitude": {"label": "Altitude", "type": "number"},
                   "actions": {"label": "Actions", "sortable": False}},
        rows = [
            {"name": {"text": "Sensor #34 Southeast", "url": "/sensors/34"}, "model": "MS-80SH", "altitude": "184 m",
             "actions": {"actions": [{"label": "Sensor information", "icon": "info-outline", "url": "/sensors/34"}]}},
        ],
        sort = "name",
        label = "Sensors"
    )
    ```

    Sorting: every column can be sorted unless it says `"sortable": False`. A click on a header sorts the rows
    by that column, ascending first; a second click reverses it. The header of the sorted column gets `aria-sort`.
    Numbers sort as numbers ("1,284 m" after "184 m") and text in natural order. A cell's "sort" value is used
    instead of its text, e.g. a latitude as a signed number. Before sorting, the table fires a cancelable
    `ekoq-table-sort` event (detail: `column`, `index`, `direction`): call `preventDefault()` to sort on the server instead.

    The Python counterpart of the PHP `EKO\\DesignSystem\\Addons\\EkoQ\\Table`, with the same HTML output.
    """


    _VALID_COLUMN_KEYS: tuple[str, ...] = (
        "label",
        "sortable",
        "type"
    )
    """The keys a column may have: "label" (required), "sortable" (default `True`) and "type" (one of `_VALID_TYPES`)."""

    _VALID_TYPES: tuple[str, ...] = (
        "auto",
        "text",
        "number"
    )
    """
    The sort types of a column:
    - "auto": numbers when every value in the column starts with one, text otherwise (default).
    - "text": always text, in natural order ("Sensor 2" before "Sensor 10").
    - "number": always numbers; values without a number go last.
    """

    _VALID_CELL_KEYS: tuple[str, ...] = (
        "text",
        "html",
        "url",
        "sort",
        "actions"
    )
    """
    The keys a cell may have: "text" (escaped) or "html" (trusted markup), "url" (makes the content a link),
    "sort" (the value to sort by) and "actions" (icon-only buttons or links).
    """

    _VALID_ACTION_KEYS: tuple[str, ...] = (
        "label",
        "icon",
        "url",
        "attributes"
    )
    """The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes"."""

    _VALID_DIRECTIONS: tuple[str, ...] = (
        "ascending",
        "descending"
    )
    """The directions accepted by the `sort_direction` argument."""

    _SORT_ICON: str = (
        "<svg class=\"ekoq-table-sort-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">"
        "<path d=\"M16.9 9.2a1 1 0 0 0-1.4 0L12 12.7 8.5 9.2a1 1 0 0 0-1.4 1.4l4.2 4.2a1 1 0 0 0 1.4 0l4.2-4.2a1 1 0 0 0 0-1.4z\"/></svg>"
    )
    """The sort arrow, a chevron that points down; CSS turns it up for an ascending column."""


    def __init__(
        self,
        columns: dict[Any, Any] | list[Any],
        rows: list[Any] | None = None,
        sort: Any = None,
        sort_direction: str = "ascending",
        label: str | None = None,
        empty_text: str | None = "No rows to show",
        empty_html: str | None = None,
        id: str | None = None,
        attributes: dict[str, Any] | None = None
    )-> None:
        """
        Build the table and store the HTML in `html`.
        Pass keyword arguments so the optional parameters can be skipped.

        ### Parameters
        - columns (`dict[Any, Any] | list[Any]`): The columns in display order, as key: label,
        or key: `{"label": …, "sortable": False, "type": "number"}`. The keys connect the columns to the cells of each row;
        a list of labels gives the keys 0, 1, 2…
        - rows (`list[Any]`, optional): The rows, each as a dict of column key: cell (a list of cells is matched to the columns
        by position). A cell is a text or number, or `{"text": …, "url": …, "html": …, "sort": …, "actions": [...]}`.
        Each action is `{"label": …, "icon": …, "url": …, "attributes": {...}}`: a link with a url, otherwise a button.
        Missing cells stay empty.
        - sort (`Any`, optional): The key of the column the rows are sorted by when the page loads. The script sorts them to match.
        - sort_direction (`str`, optional): "ascending" (default) or "descending".
        - label (`str`, optional): What the table shows (e.g., "Sensors"), read by screen readers as the table's name.
        - empty_text (`str`, optional): The text of the single row shown when there are no rows.
        Defaults to "No rows to show"; `None` shows no row.
        - empty_html (`str`, optional): Trusted HTML for the empty row, used instead of `empty_text`, e.g. a message with
        a link to the action that fills the table: `'No open orders. Create one with <a class="link" href="/order">New order</a>.'`.
        It is not escaped.
        - id (`str`, optional): The table's id.
        - attributes (`dict[str, Any]`, optional): Extra HTML attributes for the `<table>` as name: value.
        `True` writes a bare attribute, `False` or `None` leaves it out. A "class" is added after `ekoq-table`.

        ### Returns
        - `None`

        ### Raises
        - `ValueError`: If there are no columns, a column, row, cell or action is invalid,
        `sort` is not a sortable column, `sort_direction` is unknown or an icon name is unknown.
        """
        # Validate the columns and the sorting before building anything
        if not isinstance(columns, (dict, list, tuple)) or len(columns) == 0:
            raise ValueError("A table needs at least one column")
        column_items = columns.items() if isinstance(columns, dict) else enumerate(columns)
        normalized = {key: self._normalize_column(column) for key, column in column_items}
        # Raises a ValueError on an invalid column
        if sort_direction not in self._VALID_DIRECTIONS:
            raise ValueError(f"Invalid table sort direction: {self._to_string(sort_direction)}")
        if sort is not None and sort not in normalized:
            raise ValueError(f"Unknown table sort column: {self._to_string(sort)}")
        if sort is not None and not normalized[sort]["sortable"]:
            raise ValueError(f"A table can only be sorted by a sortable column: {self._to_string(sort)}")
        rows = [] if rows is None else rows
        if not isinstance(rows, (list, tuple, dict)):
            raise ValueError("The rows of a table must be a list")


        # Build the header: a sort button in every sortable column, aria-sort on the sorted one
        head_html = ""
        for key, column in normalized.items():
            head_attributes = {
                "scope": "col",
                "data-column": self._to_string(key),
                "aria-sort": sort_direction if sort is not None and self._to_string(key) == self._to_string(sort) else None,
                "data-sort-type": column["type"] if column["type"] != "auto" else None,
            }
            content = self._escape(column["label"])
            if column["sortable"]:
                content = f"<button type=\"button\" class=\"ekoq-table-sort\">{content}{self._SORT_ICON}</button>"
            head_html += "<th" + self._attributes_to_html(head_attributes) + f">{content}</th>"


        # Build the body: the cells of each row in column order, or the empty row
        body_html = ""
        for row in (rows.values() if isinstance(rows, dict) else rows):
            if not isinstance(row, (dict, list, tuple)):
                raise ValueError("Every table row must be a list of cells")
            cells = row if isinstance(row, dict) else dict(enumerate(row))
            for key in cells:
                if key not in normalized:
                    raise ValueError(f"Unknown table column: {self._to_string(key)}")
            body_html += "<tr>"
            for key in normalized:
                body_html += self._render_cell(cells.get(key))
                # Raises a ValueError on an invalid cell or action
            body_html += "</tr>"
        # The empty row: trusted html first, otherwise the escaped text
        if empty_html is not None and empty_html != "":
            empty_content = self._to_string(empty_html)
        else:
            empty_content = self._escape(empty_text) if empty_text is not None and empty_text != "" else ""
        if len(rows) == 0 and empty_content != "":
            body_html += f"<tr class=\"ekoq-table-empty\"><td colspan=\"{len(normalized)}\">{empty_content}</td></tr>"


        # Collect the table's attributes: ours first, then the caller's, with their class added to ours
        table_attributes: dict[str, Any] = {
            "class": "ekoq-table",
            "id": id if id is not None and id != "" else None,
            "aria-label": label if label is not None and label != "" else None,
            "data-ekoq-table": True,
        }
        for key, value in (attributes or {}).items():
            if key == "class":
                if value is not None and value != "":
                    table_attributes["class"] = f"ekoq-table {self._to_string(value)}"
                continue
            table_attributes[key] = value


        # Create and store the HTML; the wrapper scrolls the table sideways on narrow screens
        html = "<div class=\"ekoq-table-scroll\">"
        html += "<table" + self._attributes_to_html(table_attributes) + ">"
        html += f"<thead><tr>{head_html}</tr></thead>"
        html += f"<tbody>{body_html}</tbody>"
        html += "</table></div>"
        self.html = html


    @staticmethod
    def _normalize_column(column: Any)-> dict[str, Any]:
        """
        Check a column and fill in its defaults.

        ### Parameters
        - column (`Any`): The column, as a label or a dict with "label", "sortable" and "type".

        ### Returns
        - `dict[str, Any]`: The column as `{"label": …, "sortable": bool, "type": str}`.

        ### Raises
        - `ValueError`: If the column has no label, an unknown key or an unknown type.
        """
        if isinstance(column, (list, tuple)):
            column = dict(enumerate(column))
        elif not isinstance(column, dict):
            column = {"label": column}
        for key in column:
            if key not in Table._VALID_COLUMN_KEYS:
                raise ValueError(f"Unknown table column key: {Table._to_string(key)}")
        label = column.get("label")
        if label is None or label == "" or isinstance(label, (list, tuple, dict)):
            raise ValueError("Every table column needs a label")
        column_type = column.get("type")
        column_type = "auto" if column_type is None else column_type
        if column_type not in Table._VALID_TYPES:
            raise ValueError(f"Invalid table column type: {Table._to_string(column_type)}")
        return {
            "label": label,
            "sortable": column.get("sortable", True) is not False,
            "type": column_type,
        }


    @staticmethod
    def _render_cell(cell: Any)-> str:
        """
        Build the HTML of one cell.

        ### Parameters
        - cell (`Any`): The cell, as described for the `rows` argument of `__init__()`, or `None` for an empty cell.

        ### Returns
        - `str`: The cell's `<td>`.

        ### Raises
        - `ValueError`: If the cell has an unknown key, both text and html, or an invalid action.
        """
        if isinstance(cell, (list, tuple)):
            cell = dict(enumerate(cell))
        if not isinstance(cell, dict):
            return f"<td>{Table._escape(cell)}</td>"
        for key in cell:
            if key not in Table._VALID_CELL_KEYS:
                raise ValueError(f"Unknown table cell key: {Table._to_string(key)}")
        if cell.get("text") is not None and cell.get("html") is not None:
            raise ValueError("A table cell takes text or html, not both")

        # The content: trusted html or escaped text, as a link when there is a url
        if cell.get("html") is not None:
            content = Table._to_string(cell["html"])
        else:
            content = Table._escape(cell.get("text") if cell.get("text") is not None else "")
        url = cell.get("url")
        if url is not None and url != "":
            content = f"<a class=\"ekoq-table-link\" href=\"{Table._escape(url)}\">{content}</a>"

        # The actions: icon-only buttons or links, after the content
        actions = cell.get("actions")
        if actions is not None:
            if not isinstance(actions, (list, tuple, dict)):
                raise ValueError("The actions of a table cell must be a list")
            action_list = actions.values() if isinstance(actions, dict) else actions
            content += "<div class=\"ekoq-table-actions\">" + "".join(Table._render_action(action) for action in action_list) + "</div>"
            # Raises a ValueError on an invalid action

        sort_value = cell.get("sort")
        return "<td" + Table._attributes_to_html({"data-sort-value": None if sort_value is None else Table._to_string(sort_value)}) + f">{content}</td>"


    @staticmethod
    def _render_action(action: Any)-> str:
        """
        Build the HTML of one action: an icon-only link or button, named by its label.

        ### Parameters
        - action (`Any`): The action, as described for the `rows` argument of `__init__()`.

        ### Returns
        - `str`: The action's `<a>` or `<button>`.

        ### Raises
        - `ValueError`: If the action has no label or icon, has an unknown key or names an unknown icon.
        """
        action_label = action.get("label") if isinstance(action, dict) else None
        action_icon = action.get("icon") if isinstance(action, dict) else None
        if action_label is None or action_label == "" or action_icon is None or action_icon == "":
            raise ValueError("Every table action needs a label and an icon")
        for key in action:
            if key not in Table._VALID_ACTION_KEYS:
                raise ValueError(f"Unknown table action key: {Table._to_string(key)}")
        action_url = action.get("url")
        is_link = action_url is not None and action_url != ""

        # The label names the icon-only control for screen readers and shows as a tooltip
        all_attributes: dict[str, Any] = {"class": "ekoq-table-action"}
        if is_link:
            all_attributes["href"] = action_url
        else:
            all_attributes["type"] = "button"
        all_attributes["aria-label"] = action_label
        all_attributes["title"] = action_label
        for key, value in (action.get("attributes") or {}).items():
            if key == "class":
                all_attributes["class"] += " " + Table._to_string(value)
            else:
                all_attributes[key] = value

        icon_style = "--icon-url: url('" + Table._escape_css_string(DesignSystem.resolve_icon(action_icon)) + "')"
        # Raises a ValueError on an unknown icon name
        icon_html = f"<span class=\"icon\" style=\"{Table._escape(icon_style)}\" aria-hidden=\"true\"></span>"
        tag = "a" if is_link else "button"
        return f"<{tag}" + Table._attributes_to_html(all_attributes) + f">{icon_html}</{tag}>"


    @staticmethod
    def _attributes_to_html(attributes: dict[str, Any])-> str:
        """
        Turn name: value pairs into an escaped attribute string with a leading space.

        ### Parameters
        - attributes (`dict[str, Any]`): The attributes as name: value.
        `True` writes a bare attribute (e.g., ` data-ekoq-table`), `False` and `None` are skipped.

        ### Returns
        - `str`: The attributes as HTML (e.g., ` class="ekoq-table" data-ekoq-table`).
        """
        html = ""
        for key, value in attributes.items():
            if value is None or value is False:
                continue
            html += " " + Table._escape(key)
            if value is not True:
                html += f"=\"{Table._escape(value)}\""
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
            Table._to_string(value)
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
            Table._to_string(value)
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
