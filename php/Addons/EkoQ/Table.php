<?php
namespace EKO\DesignSystem\Addons\EkoQ;

use EKO\DesignSystem\Component;
use EKO\DesignSystem\DesignSystem;
use InvalidArgumentException;


/**
 * `Table` renders the EKO Q data table (EKO Q/Table, as in the Sensors list): a light table with a tinted header row,
 * sortable columns, links in the cells and icon-only actions (see assets/addons/eko-q/css/components/table.css).
 * The addon's script (assets/addons/eko-q/js/table.js) sorts the rows when a column header is clicked.
 * It returns its HTML instead of printing it: print it with `<?= new Table(...) ?>` or `echo`,
 * or keep the string with `(string) new Table(...)`.
 * Import it with `use EKO\DesignSystem\Addons\EkoQ\Table;` after requiring Composer's `vendor/autoload.php`,
 * and switch the addon on with `DesignSystem::enableAddon(EkoQ::class)`.
 *
 * Example:
 * ```php
 * echo new Table(
 *     columns: ["name" => "Sensor Name", "model" => "Sensor Model", "altitude" => ["label" => "Altitude", "type" => "number"],
 *               "actions" => ["label" => "Actions", "sortable" => false]],
 *     rows: [
 *         ["name" => ["text" => "Sensor #34 Southeast", "url" => "/sensors/34"], "model" => "MS-80SH", "altitude" => "184 m",
 *          "actions" => ["actions" => [["label" => "Sensor information", "icon" => "info-outline", "url" => "/sensors/34"]]]],
 *     ],
 *     sort: "name",
 *     label: "Sensors"
 * );
 * ```
 *
 * Sorting: every column can be sorted unless it says `"sortable" => false`. A click on a header sorts the rows
 * by that column, ascending first; a second click reverses it. The header of the sorted column gets `aria-sort`.
 * Numbers sort as numbers ("1,284 m" after "184 m") and text in natural order. A cell's `"sort"` value is used
 * instead of its text, e.g. a latitude as a signed number. Before sorting, the table fires a cancelable
 * `ekoq-table-sort` event (detail: `column`, `index`, `direction`): call `preventDefault()` to sort on the server instead.
 */
class Table extends Component {


    /** The keys a column may have: "label" (required), "sortable" (default `true`) and "type" (one of `VALID_TYPES`). */
    private const VALID_COLUMN_KEYS = [
        'label',
        'sortable',
        'type'
    ];

    /**
     * The sort types of a column:
     * - "auto": numbers when every value in the column starts with one, text otherwise (default).
     * - "text": always text, in natural order ("Sensor 2" before "Sensor 10").
     * - "number": always numbers; values without a number go last.
     */
    private const VALID_TYPES = [
        'auto',
        'text',
        'number'
    ];

    /**
     * The keys a cell may have: "text" (escaped) or "html" (trusted markup), "url" (makes the content a link),
     * "sort" (the value to sort by) and "actions" (icon-only buttons or links).
     */
    private const VALID_CELL_KEYS = [
        'text',
        'html',
        'url',
        'sort',
        'actions'
    ];

    /** The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes". */
    private const VALID_ACTION_KEYS = [
        'label',
        'icon',
        'url',
        'attributes'
    ];

    /** The directions accepted by the `$sortDirection` argument. */
    private const VALID_DIRECTIONS = [
        'ascending',
        'descending'
    ];

    /** The sort arrow, a chevron that points down; CSS turns it up for an ascending column. */
    private const SORT_ICON = '<svg class="ekoq-table-sort-icon" viewBox="0 0 24 24" aria-hidden="true">'
        . '<path d="M16.9 9.2a1 1 0 0 0-1.4 0L12 12.7 8.5 9.2a1 1 0 0 0-1.4 1.4l4.2 4.2a1 1 0 0 0 1.4 0l4.2-4.2a1 1 0 0 0 0-1.4z"/></svg>';


    /**
     * Builds the table, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param array $columns
     * The columns in display order, as key => label, or key => `["label" =>, "sortable" => false, "type" => "number"]`.
     * The keys connect the columns to the cells of each row; a plain list of labels gives the keys 0, 1, 2…
     *
     * @param array $rows [optional]
     * The rows, each as column key => cell (a list of cells is matched to the columns by position).
     * A cell is a text or number, or `["text" =>, "url" =>, "html" =>, "sort" =>, "actions" => [...]]`.
     * Each action is `["label" =>, "icon" =>, "url" =>, "attributes" => [...]]`: a link with a url, otherwise a button.
     * Missing cells stay empty.
     *
     * @param string|int|null $sort [optional]
     * The key of the column the rows are sorted by when the page loads. The script sorts them to match.
     *
     * @param string $sortDirection [optional]
     * "ascending" (default) or "descending".
     *
     * @param string|null $label [optional]
     * What the table shows (e.g., "Sensors"), read by screen readers as the table's name.
     *
     * @param string|null $emptyText [optional]
     * The text of the single row shown when there are no rows. Defaults to "No rows to show"; `null` shows no row.
     *
     * @param string|null $emptyHtml [optional]
     * Trusted HTML for the empty row, used instead of `$emptyText`, e.g. a message with a link to the action that fills
     * the table: `'No open orders. Create one with <a class="link" href="/order">New order</a>.'`. It is not escaped.
     *
     * @param string|null $id [optional]
     * The table's id.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the `<table>` as name => value. `true` writes a bare attribute, `false` or `null` leaves it out.
     * A `"class"` is added after `ekoq-table`.
     *
     * @throws InvalidArgumentException if there are no columns, a column, row, cell or action is invalid,
     * `$sort` is not a sortable column, `$sortDirection` is unknown or an icon name is unknown.
     */
    public function __construct(
        $columns,
        $rows = [],
        $sort = null,
        $sortDirection = 'ascending',
        $label = null,
        $emptyText = 'No rows to show',
        $emptyHtml = null,
        $id = null,
        $attributes = []
    ) {
        // Validate the columns and the sorting before building anything
        if (!is_array($columns) || count($columns) === 0) {
            throw new InvalidArgumentException("A table needs at least one column");
        }
        $columns = array_map([self::class, 'normalizeColumn'], $columns);
        if (!in_array($sortDirection, self::VALID_DIRECTIONS, true)) {
            throw new InvalidArgumentException("Invalid table sort direction: $sortDirection");
        }
        if ($sort !== null && !array_key_exists($sort, $columns)) {
            throw new InvalidArgumentException("Unknown table sort column: $sort");
        }
        if ($sort !== null && !$columns[$sort]['sortable']) {
            throw new InvalidArgumentException("A table can only be sorted by a sortable column: $sort");
        }
        if (!is_array($rows)) {
            throw new InvalidArgumentException("The rows of a table must be a list");
        }


        // Build the header: a sort button in every sortable column, aria-sort on the sorted one
        $headHtml = '';
        foreach ($columns as $key => $column) {
            $headAttributes = [
                'scope' => 'col',
                'data-column' => (string) $key,
                'aria-sort' => $sort !== null && (string) $key === (string) $sort ? $sortDirection : null,
                'data-sort-type' => $column['type'] !== 'auto' ? $column['type'] : null,
            ];
            $content = self::escape($column['label']);
            if ($column['sortable']) {
                $content = "<button type=\"button\" class=\"ekoq-table-sort\">$content" . self::SORT_ICON . "</button>";
            }
            $headHtml .= '<th' . self::attributesToHtml($headAttributes) . ">$content</th>";
        }


        // Build the body: the cells of each row in column order, or the empty row
        $bodyHtml = '';
        foreach ($rows as $row) {
            if (!is_array($row)) {
                throw new InvalidArgumentException("Every table row must be a list of cells");
            }
            foreach (array_keys($row) as $key) {
                if (!array_key_exists($key, $columns)) {
                    throw new InvalidArgumentException("Unknown table column: $key");
                }
            }
            $bodyHtml .= '<tr>';
            foreach (array_keys($columns) as $key) {
                $bodyHtml .= self::renderCell($row[$key] ?? null);
                // Raises an InvalidArgumentException on an invalid cell or action
            }
            $bodyHtml .= '</tr>';
        }
        // The empty row: trusted html first, otherwise the escaped text
        if ($emptyHtml !== null && $emptyHtml !== '') {
            $emptyContent = (string) $emptyHtml;
        } else {
            $emptyContent = $emptyText !== null && $emptyText !== '' ? self::escape($emptyText) : '';
        }
        if (count($rows) === 0 && $emptyContent !== '') {
            $bodyHtml .= '<tr class="ekoq-table-empty"><td colspan="' . count($columns) . "\">$emptyContent</td></tr>";
        }


        // Collect the table's attributes: ours first, then the caller's, with their class added to ours
        $tableAttributes = [
            'class' => 'ekoq-table',
            'id' => $id !== null && $id !== '' ? $id : null,
            'aria-label' => $label !== null && $label !== '' ? $label : null,
            'data-ekoq-table' => true,
        ];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if ($value !== null && $value !== '') {
                    $tableAttributes['class'] = "ekoq-table $value";
                }
                continue;
            }
            $tableAttributes[$key] = $value;
        }


        // Create and store the HTML; the wrapper scrolls the table sideways on narrow screens
        $html = '<div class="ekoq-table-scroll">';
        $html .= '<table' . self::attributesToHtml($tableAttributes) . '>';
        $html .= "<thead><tr>$headHtml</tr></thead>";
        $html .= "<tbody>$bodyHtml</tbody>";
        $html .= '</table></div>';
        $this->html = $html;
    }



    /**
     * Checks a column and fills in its defaults.
     *
     * @param mixed $column
     * The column, as a label or an array with "label", "sortable" and "type".
     *
     * @return array
     * The column as `["label" =>, "sortable" => bool, "type" => string]`.
     *
     * @throws InvalidArgumentException if the column has no label, an unknown key or an unknown type.
     */
    private static function normalizeColumn($column) {
        if (!is_array($column)) {
            $column = ['label' => $column];
        }
        foreach (array_keys($column) as $key) {
            if (!in_array($key, self::VALID_COLUMN_KEYS, true)) {
                throw new InvalidArgumentException("Unknown table column key: $key");
            }
        }
        $label = $column['label'] ?? null;
        if ($label === null || $label === '' || is_array($label)) {
            throw new InvalidArgumentException("Every table column needs a label");
        }
        $type = $column['type'] ?? 'auto';
        if (!in_array($type, self::VALID_TYPES, true)) {
            throw new InvalidArgumentException("Invalid table column type: $type");
        }
        return [
            'label' => $label,
            'sortable' => ($column['sortable'] ?? true) !== false,
            'type' => $type,
        ];
    }

    /**
     * Builds the HTML of one cell.
     *
     * @param mixed $cell
     * The cell, as described for the `$rows` argument of the constructor, or `null` for an empty cell.
     *
     * @return string
     * The cell's `<td>`.
     *
     * @throws InvalidArgumentException if the cell has an unknown key, both text and html, or an invalid action.
     */
    private static function renderCell($cell) {
        if (!is_array($cell)) {
            return '<td>' . self::escape($cell) . '</td>';
        }
        foreach (array_keys($cell) as $key) {
            if (!in_array($key, self::VALID_CELL_KEYS, true)) {
                throw new InvalidArgumentException("Unknown table cell key: $key");
            }
        }
        if (isset($cell['text']) && isset($cell['html'])) {
            throw new InvalidArgumentException("A table cell takes text or html, not both");
        }

        // The content: trusted html or escaped text, as a link when there is a url
        $content = isset($cell['html']) ? (string) $cell['html'] : self::escape($cell['text'] ?? '');
        $url = $cell['url'] ?? null;
        if ($url !== null && $url !== '') {
            $content = '<a class="ekoq-table-link" href="' . self::escape($url) . "\">$content</a>";
        }

        // The actions: icon-only buttons or links, after the content
        $actions = $cell['actions'] ?? null;
        if ($actions !== null) {
            if (!is_array($actions)) {
                throw new InvalidArgumentException("The actions of a table cell must be a list");
            }
            $content .= '<div class="ekoq-table-actions">' . implode('', array_map([self::class, 'renderAction'], $actions)) . '</div>';
            // Raises an InvalidArgumentException on an invalid action
        }

        $sortValue = $cell['sort'] ?? null;
        return '<td' . self::attributesToHtml(['data-sort-value' => $sortValue === null ? null : (string) $sortValue]) . ">$content</td>";
    }

    /**
     * Builds the HTML of one action: an icon-only link or button, named by its label.
     *
     * @param mixed $action
     * The action, as described for the `$rows` argument of the constructor.
     *
     * @return string
     * The action's `<a>` or `<button>`.
     *
     * @throws InvalidArgumentException if the action has no label or icon, has an unknown key or names an unknown icon.
     */
    private static function renderAction($action) {
        $actionLabel = is_array($action) ? ($action['label'] ?? null) : null;
        $actionIcon = is_array($action) ? ($action['icon'] ?? null) : null;
        if ($actionLabel === null || $actionLabel === '' || $actionIcon === null || $actionIcon === '') {
            throw new InvalidArgumentException("Every table action needs a label and an icon");
        }
        foreach (array_keys($action) as $key) {
            if (!in_array($key, self::VALID_ACTION_KEYS, true)) {
                throw new InvalidArgumentException("Unknown table action key: $key");
            }
        }
        $actionUrl = $action['url'] ?? null;
        $isLink = $actionUrl !== null && $actionUrl !== '';

        // The label names the icon-only control for screen readers and shows as a tooltip
        $allAttributes = ['class' => 'ekoq-table-action'];
        if ($isLink) {
            $allAttributes['href'] = $actionUrl;
        } else {
            $allAttributes['type'] = 'button';
        }
        $allAttributes['aria-label'] = $actionLabel;
        $allAttributes['title'] = $actionLabel;
        foreach ($action['attributes'] ?? [] as $key => $value) {
            if ($key === 'class') {
                $allAttributes['class'] .= ' ' . $value;
            } else {
                $allAttributes[$key] = $value;
            }
        }

        $iconStyle = "--icon-url: url('" . self::escapeCssString(DesignSystem::resolveIcon($actionIcon)) . "')";
        // Raises an InvalidArgumentException on an unknown icon name
        $iconHtml = '<span class="icon" style="' . self::escape($iconStyle) . '" aria-hidden="true"></span>';
        $tag = $isLink ? 'a' : 'button';
        return "<$tag" . self::attributesToHtml($allAttributes) . ">$iconHtml</$tag>";
    }

    /**
     * Turns name => value pairs into an escaped attribute string with a leading space.
     *
     * @param array $attributes
     * The attributes as name => value. `true` writes a bare attribute (e.g., ` data-ekoq-table`), `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="ekoq-table" data-ekoq-table`).
     */
    private static function attributesToHtml($attributes) {
        $html = '';
        foreach ($attributes as $key => $value) {
            if ($value === null || $value === false) {
                continue;
            }
            $html .= ' ' . self::escape($key);
            if ($value !== true) {
                $html .= '="' . self::escape($value) . '"';
            }
        }
        return $html;
    }

    /**
     * Escapes a value for use in HTML text or a quoted attribute.
     *
     * @param mixed $value
     * The value to escape. It is converted to a string first.
     *
     * @return string
     * The escaped value.
     */
    private static function escape($value) {
        return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    }

    /**
     * Escapes a value for use inside a single-quoted CSS string, such as `url('...')`.
     * Quotes, backslashes and line breaks are replaced by CSS escapes so the value cannot end the string.
     * The result still needs `escape()` when it is placed in an HTML attribute.
     *
     * @param mixed $value
     * The value to escape. It is converted to a string first.
     *
     * @return string
     * The escaped value.
     */
    private static function escapeCssString($value) {
        return str_replace(
            ["\\", "'", '"', "\n", "\r"],
            ['\5c ', '\27 ', '\22 ', '\a ', '\d '],
            (string) $value
        );
    }
}
