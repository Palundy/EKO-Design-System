<?php
namespace EKO\DesignSystem\Fields;

use DateTimeInterface;
use InvalidArgumentException;


/**
 * `DateField` renders a date field (EKO/Date field): a native `<input type="date">` inside `.datefield`,
 * which assets/js/datefields.js turns into a button showing the date as YYYY-MMM-DD (2025-Mar-01) and a calendar picker
 * (EKO/Date picker). Include that script on the page (see `DesignSystem::scripts()`).
 * It returns its HTML instead of printing it: print it with `<?= new DateField(...) ?>` or `echo`,
 * or keep the string with `(string) new DateField(...)`.
 * Import it with `use EKO\DesignSystem\Fields\DateField;` after requiring Composer's `vendor/autoload.php`.
 *
 * Examples:
 * - `echo new DateField("Installation date", name: "installed", value: "2020-08-15");`
 * - `echo new DateField("Calibration date", name: "calibrated", max: date("Y-m-d"), required: true);`
 *
 * The native input stays the source of truth: it holds the value as YYYY-MM-DD, is submitted with the form,
 * checks `required`, `min` and `max`, and resets with it. Without the script it still works as the browser's own date field.
 * For a start and an end date that share one picker, use `DateRange`.
 */
class DateField extends Field {


    /** The format of every date argument and of the submitted value (ISO 8601, e.g. "2025-03-01"). */
    private const DATE_FORMAT = 'Y-m-d';


    /**
     * Builds the date field, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $label
     * The visible label text. " *" is added when `$required` is `true`.
     *
     * @param string|null $name [optional]
     * The form field name. Also used as the id when `$id` is not given.
     *
     * @param string|null $id [optional]
     * The element id, linked to the label and the info text. Defaults to `$name`.
     *
     * @param string|null $state [optional]
     * "error", "success", "disabled", or `null` for the default state.
     *
     * @param string|null $info [optional]
     * Help or validation text shown under the field.
     *
     * @param bool $required [optional]
     * If set to `true`, adds the `required` attribute.
     *
     * @param array $attributes [optional]
     * Extra attributes for the native input as name => value (e.g., `["onchange" => "reload(this.value)"]`).
     * `true` writes a bare attribute, `false` or `null` leaves it out.
     *
     * @param string|DateTimeInterface|null $value [optional]
     * The date that starts selected, as "YYYY-MM-DD" or a `DateTimeInterface`. `null` leaves the field empty.
     *
     * @param string|DateTimeInterface|null $min [optional]
     * The earliest date that can be picked. Earlier days are disabled in the picker.
     *
     * @param string|DateTimeInterface|null $max [optional]
     * The latest date that can be picked. Later days are disabled in the picker.
     *
     * @throws InvalidArgumentException if `$state` is not an accepted value, neither `$id` nor `$name` is given,
     * or a date is not a real date written as YYYY-MM-DD.
     */
    public function __construct(
        $label,
        $name = null,
        $id = null,
        $state = null,
        $info = null,
        $required = false,
        $attributes = [],
        protected $value = null,
        protected $min = null,
        protected $max = null
    ) {
        // Check the dates before anything is built, so a typo fails loudly instead of showing an empty field
        $this->value = self::normalizeDate($value);
        $this->min = self::normalizeDate($min);
        $this->max = self::normalizeDate($max);
        parent::__construct($label, $name, $id, $state, $info, $required, $attributes);
    }


    /**
     * Builds the `.datefield` wrapper with the native date input.
     *
     * @return string
     * The date field's HTML.
     */
    protected function renderControl() {
        $attributes = array_merge([
            'type' => 'date',
            'value' => $this->value,
            'min' => $this->min,
            'max' => $this->max,
        ], $this->baseAttributes());
        return '<div class="datefield"><input' . self::attributesToHtml($attributes) . ' /></div>';
    }


    /**
     * Turns a date argument into "YYYY-MM-DD", checking that it is a real date.
     * Used by `DateRange` too, so both components accept the same dates.
     *
     * @param string|DateTimeInterface|null $date
     * The date as "YYYY-MM-DD" or a `DateTimeInterface`, or `null`.
     *
     * @return string|null
     * The date as "YYYY-MM-DD", or `null` when `$date` is `null` or "".
     *
     * @throws InvalidArgumentException if `$date` is not a real date written as YYYY-MM-DD.
     */
    public static function normalizeDate($date) {
        if ($date === null || $date === '') {
            return null;
        }
        if ($date instanceof DateTimeInterface) {
            return $date->format(self::DATE_FORMAT);
        }
        $text = (string) $date;
        // The D modifier stops $ from also matching before a final line break
        if (!preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D', $text, $parts) || !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])) {
            throw new InvalidArgumentException("A date must be a real date written as YYYY-MM-DD: $text");
        }
        return $text;
    }
}
