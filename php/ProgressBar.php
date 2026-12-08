<?php
namespace EKO\DesignSystem;

use InvalidArgumentException;


/**
 * `ProgressBar` renders a small horizontal bar that shows how much of a known total is done, such as the calibrated
 * sensors of an order, followed by the count (e.g., "3 / 5") (`.progress`, see assets/css/components/progress.css).
 * It is compact enough for a table cell. It returns its HTML instead of printing it: print it with
 * `<?= new ProgressBar(...) ?>` or `echo`, or keep the string with `(string) new ProgressBar(...)`.
 * Import it with `use EKO\DesignSystem\ProgressBar;` after requiring Composer's `vendor/autoload.php`.
 *
 * Example:
 * ```php
 * echo new ProgressBar(value: 3, max: 5, label: "Sensors calibrated");
 * ```
 *
 * The output, which a script can also build to update a bar live:
 * ```html
 * <div class="progress">
 *     <div class="progress-track" role="progressbar" aria-label="Sensors calibrated" aria-valuemin="0" aria-valuemax="5"
 *          aria-valuenow="3" aria-valuetext="3 of 5" style="--progress-value: 60%"><div class="progress-fill"></div></div>
 *     <span class="progress-count" aria-hidden="true">3 / 5</span>
 * </div>
 * ```
 *
 * With `max: 0` the bar is empty. Set the bar's width with the `--progress-width` token (e.g., 80px in a table cell).
 * In an auto-sized table column, also set `--progress-min-width` to that width, or the bar shrinks to nothing.
 * All text and attribute values are HTML-escaped.
 */
class ProgressBar extends Component {


    /** The statuses accepted by the `$status` argument: "default" (the brand gradient) or "error" (the destructive colour). */
    private const VALID_STATUSES = [
        'default',
        'error',
    ];


    /**
     * Builds the progress bar HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param int|float $value
     * How much is done, from 0 to `$max`.
     *
     * @param int|float $max
     * The total, 0 or more. With 0 the bar is empty.
     *
     * @param string $label
     * What the bar measures (e.g., "Sensors calibrated"), read by screen readers as the bar's name.
     *
     * @param bool $showCount [optional]
     * `false` to leave out the count after the bar. It is shown by default.
     *
     * @param string $status [optional]
     * "default" (the brand gradient) or "error" (the destructive colour, e.g. for a failed run).
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the outer `<div>` as name => value. `true` writes a bare attribute,
     * `false` or `null` leaves it out. A `"class"` is added after `progress`.
     *
     * @throws InvalidArgumentException if the label is missing, `$max` is not a number of 0 or more,
     * `$value` is not a number between 0 and `$max`, or `$status` is unknown.
     */
    public function __construct(
        $value,
        $max,
        $label,
        $showCount = true,
        $status = 'default',
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!self::isFilled($label)) {
            throw new InvalidArgumentException("A progress bar needs a label");
        }
        if (!self::isNumber($max) || $max < 0) {
            throw new InvalidArgumentException("The max of a progress bar must be a number of 0 or more");
        }
        if (!self::isNumber($value) || $value < 0 || $value > $max) {
            throw new InvalidArgumentException("The value of a progress bar must be a number from 0 to its max");
        }
        if (!in_array($status, self::VALID_STATUSES, true)) {
            throw new InvalidArgumentException("Invalid progress bar status: $status");
        }


        // The filled share as a percentage with at most two decimals; an empty total gives an empty bar
        $percentage = $max > 0 ? round($value / $max * 100, 2) : 0;
        $valueText = (string) $value;
        $maxText = (string) $max;


        // Collect the outer element's attributes: ours first, then the caller's, with their class added to ours
        $outerAttributes = [
            'class' => $status === 'error' ? 'progress error' : 'progress',
        ];
        foreach ($attributes as $key => $attributeValue) {
            if ($key === 'class') {
                if (self::isFilled($attributeValue)) {
                    $outerAttributes['class'] .= " $attributeValue";
                }
                continue;
            }
            $outerAttributes[$key] = $attributeValue;
        }
        $trackAttributes = [
            'class' => 'progress-track',
            'role' => 'progressbar',
            'aria-label' => $label,
            'aria-valuemin' => '0',
            'aria-valuemax' => $maxText,
            'aria-valuenow' => $valueText,
            'aria-valuetext' => "$valueText of $maxText",
            'style' => "--progress-value: $percentage%",
        ];


        // Build the bar, then the count, which screen readers skip because the bar already says it
        $html = "<div" . self::attributesToHtml($outerAttributes) . ">";
        $html .= "<div" . self::attributesToHtml($trackAttributes) . "><div class=\"progress-fill\"></div></div>";
        if ($showCount !== false) {
            $html .= "<span class=\"progress-count\" aria-hidden=\"true\">" . self::escape("$valueText / $maxText") . "</span>";
        }
        $html .= "</div>";


        // Store the HTML
        $this->html = $html;
    }



    /**
     * Tells whether a value is a finite number: an int or a float, not a numeric string or a boolean.
     *
     * @param mixed $value
     * The value to check.
     *
     * @return bool
     * `true` when the value is a finite number.
     */
    private static function isNumber($value) {
        return (is_int($value) || is_float($value)) && is_finite($value);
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
     * The attributes as HTML (e.g., ` class="progress" role="progressbar"`).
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
