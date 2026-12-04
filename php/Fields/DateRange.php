<?php
namespace EKO\DesignSystem\Fields;

use DateTimeInterface;
use InvalidArgumentException;
use EKO\DesignSystem\Component;


/**
 * `DateRange` renders a period (e.g., "Period of Analysis"): a start date and an end date side by side,
 * which share one picker that shows the whole range (see assets/css/components/datefield.css and assets/js/datefields.js).
 * It returns its HTML instead of printing it: print it with `<?= new DateRange(...) ?>` or `echo`,
 * or keep the string with `(string) new DateRange(...)`.
 * Import it with `use EKO\DesignSystem\Fields\DateRange;` after requiring Composer's `vendor/autoload.php`.
 *
 * Examples:
 * - `echo new DateRange("Period of Analysis", name: "period", startValue: "2025-03-03", endValue: "2025-03-14");`
 * - `echo new DateRange("Measurement period", name: "period", max: date("Y-m-d"), required: true, labelHidden: false);`
 *
 * ```html
 * <div class="field daterange [error|success] [daterange-label-hidden]" role="group" aria-labelledby="{id}-label" data-daterange>
 *     <span class="field-label" id="{id}-label">{label}</span>
 *     <div class="daterange-fields">{start date field}{end date field}</div>
 *     <div id="{id}-info" class="field-info">{info}</div>
 * </div>
 * ```
 * The two dates are ordinary `DateField`s, so each submits its own value as YYYY-MM-DD: by default under
 * "{name}_start" and "{name}_end". In the picker, the first click sets the start and the second the end.
 */
class DateRange extends Component {


    /**
     * States accepted by the `$state` argument, as for every field:
     * "error" and "success" colour both dates and the info text, "disabled" disables both dates.
     */
    private const VALID_STATES = [
        "error",
        "success",
        "disabled"
    ];


    /**
     * Builds the date range, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $label
     * The name of the period (e.g., "Period of Analysis"). Screen readers announce it for both dates;
     * it is only visible with `labelHidden: false`.
     *
     * @param string|null $name [optional]
     * The base of the form field names: the dates are submitted as "{name}_start" and "{name}_end",
     * unless `$startName` and `$endName` are given. Also used as the id when `$id` is not given.
     *
     * @param string|null $id [optional]
     * The group's id. The dates get the ids "{id}-start" and "{id}-end". Defaults to `$name`.
     *
     * @param string|null $state [optional]
     * "error", "success", "disabled", or `null` for the default state.
     *
     * @param string|null $info [optional]
     * Help or validation text shown under both dates, and read out with each of them.
     *
     * @param bool $required [optional]
     * If set to `true`, both dates are required.
     *
     * @param string $startLabel [optional]
     * The label of the first date. Defaults to "Start date".
     *
     * @param string $endLabel [optional]
     * The label of the second date. Defaults to "End date".
     *
     * @param string|DateTimeInterface|null $startValue [optional]
     * The start date, as "YYYY-MM-DD" or a `DateTimeInterface`. `null` leaves it empty.
     *
     * @param string|DateTimeInterface|null $endValue [optional]
     * The end date, as "YYYY-MM-DD" or a `DateTimeInterface`. `null` leaves it empty.
     *
     * @param string|DateTimeInterface|null $min [optional]
     * The earliest date that can be picked, for both dates.
     *
     * @param string|DateTimeInterface|null $max [optional]
     * The latest date that can be picked, for both dates.
     *
     * @param string|null $startName [optional]
     * The form field name of the start date. Defaults to "{name}_start".
     *
     * @param string|null $endName [optional]
     * The form field name of the end date. Defaults to "{name}_end".
     *
     * @param bool $labelHidden [optional]
     * If set to `true` (default), the period's label is hidden visually but still read by screen readers.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the group as name => value. `true` writes a bare attribute, `false` or `null` leaves it out.
     * A `"class"` is added after the group's own classes.
     *
     * @throws InvalidArgumentException if the label is missing, `$state` is not an accepted value, neither `$id`
     * nor `$name` is given, a date is not a real date written as YYYY-MM-DD, or the start date comes after the end date.
     */
    public function __construct(
        $label,
        $name = null,
        $id = null,
        $state = null,
        $info = null,
        $required = false,
        $startLabel = 'Start date',
        $endLabel = 'End date',
        $startValue = null,
        $endValue = null,
        $min = null,
        $max = null,
        $startName = null,
        $endName = null,
        $labelHidden = true,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!self::isFilled($label)) {
            throw new InvalidArgumentException("A date range needs a label");
        }
        if ($state && !in_array($state, self::VALID_STATES)) {
            throw new InvalidArgumentException("Invalid field state: $state");
        }
        $id = self::isFilled($id) ? $id : $name;
        if (!self::isFilled($id)) {
            throw new InvalidArgumentException("A date range needs an id or a name: $label");
        }
        $startValue = DateField::normalizeDate($startValue);
        $endValue = DateField::normalizeDate($endValue);
        if ($startValue !== null && $endValue !== null && $startValue > $endValue) {
            throw new InvalidArgumentException("The start date of a date range must not come after its end date: $startValue > $endValue");
        }
        // Raises an InvalidArgumentException on a date that is not YYYY-MM-DD


        // Build the two dates: plain date fields, described by the shared info text
        $hasInfo = $info !== null && $info !== '';
        $dateAttributes = ['aria-describedby' => $hasInfo ? "$id-info" : null];
        $fields = [
            ['start', $startLabel, $startName ?? (self::isFilled($name) ? "{$name}_start" : null), $startValue],
            ['end', $endLabel, $endName ?? (self::isFilled($name) ? "{$name}_end" : null), $endValue],
        ];
        $fieldsHtml = '';
        foreach ($fields as [$role, $fieldLabel, $fieldName, $fieldValue]) {
            $fieldsHtml .= new DateField(
                $fieldLabel,
                name: $fieldName,
                id: "$id-$role",
                state: $state === 'disabled' ? 'disabled' : null,
                required: $required === true,
                attributes: $dateAttributes,
                value: $fieldValue,
                min: $min,
                max: $max
            );
            // Raises an InvalidArgumentException on an invalid min or max
        }


        // Collect the group's attributes: ours first, then the caller's, with their class added to ours
        $class = 'field daterange';
        if ($state && $state !== 'disabled') {
            $class .= " $state";
        }
        if ($labelHidden) {
            $class .= ' daterange-label-hidden';
        }
        $groupAttributes = [
            'class' => $class,
            'role' => 'group',
            'aria-labelledby' => "$id-label",
            'data-daterange' => true,
        ];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if (self::isFilled($value)) {
                    $groupAttributes['class'] = "$class $value";
                }
                continue;
            }
            $groupAttributes[$key] = $value;
        }


        // Create and store the HTML
        $html = '<div' . self::attributesToHtml($groupAttributes) . '>';
        $html .= '<span class="field-label" id="' . self::escape("$id-label") . '">' . self::escape($label) . '</span>';
        $html .= "<div class=\"daterange-fields\">$fieldsHtml</div>";
        if ($hasInfo) {
            $html .= '<div id="' . self::escape("$id-info") . '" class="field-info">' . self::escape($info) . '</div>';
        }
        $html .= '</div>';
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
     * The attributes as name => value. `true` writes a bare attribute (e.g., ` data-daterange`), `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="field daterange" data-daterange`).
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
