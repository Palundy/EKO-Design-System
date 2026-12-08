<?php
namespace EKO\DesignSystem\Addons\Icf02;

use EKO\DesignSystem\Component;
use InvalidArgumentException;


/**
 * `StatusBadge` renders a short, non-interactive label that shows the state of an item, such as "Expired", "Running"
 * or "Connected": a dot in the status colour on a light tint of it (`.icf02-status-badge`,
 * see assets/addons/icf-02/css/components/status-badge.css). Part of the ICF-02 addon,
 * so enable it first with `DesignSystem::enableAddon(Icf02::class)`.
 * It returns its HTML instead of printing it: print it with `<?= new StatusBadge(...) ?>` or `echo`,
 * or keep the string with `(string) new StatusBadge(...)`.
 * Import it with `use EKO\DesignSystem\Addons\Icf02\StatusBadge;` after requiring Composer's `vendor/autoload.php`.
 *
 * Example:
 * ```php
 * echo new StatusBadge("Expired", status: "error");
 * echo new StatusBadge("Running", status: "info", active: true, prefix: "Procedure: ");
 * ```
 *
 * The output, which a script can also build to update a badge live:
 * ```html
 * <span class="icf02-status-badge icf02-status-badge-info icf02-status-badge-active">
 *     <span class="icf02-status-badge-prefix">Procedure: </span>Running
 * </span>
 * ```
 *
 * All text and attribute values are HTML-escaped.
 */
class StatusBadge extends Component {


    /**
     * The statuses accepted by the `$status` argument, each with its colour role:
     * "neutral" (muted, e.g. Idle), "info" (primary, e.g. In progress), "success" (e.g. Connected),
     * "warning" (e.g. Scan needed) and "error" (e.g. Expired).
     */
    private const VALID_STATUSES = [
        'neutral',
        'info',
        'success',
        'warning',
        'error',
    ];


    /**
     * Builds the status badge HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $label
     * The visible text (e.g., "Expired").
     *
     * @param string $status [optional]
     * The status, one of `VALID_STATUSES`: "neutral" (default), "info", "success", "warning" or "error".
     *
     * @param bool $active [optional]
     * `true` for a process that is running: a border with a rotating brand gradient (static when the visitor prefers
     * reduced motion). The badge keeps its size.
     *
     * @param string|null $prefix [optional]
     * Text before the label that only screen readers read (e.g., "Status: "), so the badge makes sense on its own.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the `<span>` as name => value. `true` writes a bare attribute,
     * `false` or `null` leaves it out. A `"class"` is added after the badge's own classes.
     *
     * @throws InvalidArgumentException if the label is missing or `$status` is unknown.
     */
    public function __construct(
        $label,
        $status = 'neutral',
        $active = false,
        $prefix = null,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!self::isFilled($label)) {
            throw new InvalidArgumentException("A status badge needs a label");
        }
        if (!in_array($status, self::VALID_STATUSES, true)) {
            throw new InvalidArgumentException("Invalid status badge status: $status");
        }


        // Collect the badge's attributes: ours first, then the caller's, with their class added to ours
        $class = "icf02-status-badge icf02-status-badge-$status";
        if ($active === true) {
            $class .= ' icf02-status-badge-active';
        }
        $badgeAttributes = ['class' => $class];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if (self::isFilled($value)) {
                    $badgeAttributes['class'] .= " $value";
                }
                continue;
            }
            $badgeAttributes[$key] = $value;
        }


        // Build the badge: the hidden prefix, then the label; the dot is drawn by CSS
        $html = "<span" . self::attributesToHtml($badgeAttributes) . ">";
        if (self::isFilled($prefix)) {
            $html .= "<span class=\"icf02-status-badge-prefix\">" . self::escape($prefix) . "</span>";
        }
        $html .= self::escape($label) . "</span>";


        // Store the HTML
        $this->html = $html;
    }



    /**
     * Tells whether a value counts as given: not `null`, not an empty string and not an empty array.
     *
     * @param mixed $value
     * The value to check.
     *
     * @return bool
     * `true` when the value is given.
     */
    private static function isFilled($value) {
        return $value !== null && $value !== '' && $value !== [];
    }

    /**
     * Turns name => value pairs into an escaped attribute string with a leading space.
     *
     * @param array $attributes
     * The attributes as name => value. `true` writes a bare attribute, `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="icf02-status-badge icf02-status-badge-error"`).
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
}
