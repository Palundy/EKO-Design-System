<?php
namespace EKO\DesignSystem\Toggles;

use InvalidArgumentException;
use EKO\DesignSystem\Component;


/**
 * `Checkbox` renders a native checkbox with a drawn box and a label (`.checkbox`, see assets/css/components/checkbox.css).
 * The native input stays in the page (hidden visually), so the checkbox works without a script, with the keyboard and in forms.
 * It returns its HTML instead of printing it: print it with `<?= new Checkbox(...) ?>` or `echo`,
 * or keep the string with `(string) new Checkbox(...)`.
 * Import it with `use EKO\DesignSystem\Toggles\Checkbox;` after requiring Composer's `vendor/autoload.php`.
 *
 * Example:
 * ```php
 * echo new Checkbox("Sensor #12 Northeast", name: "sensors[]", value: "12", checked: true);
 * ```
 *
 * A checkbox can start an action: put an event attribute such as `onchange` in `attributes`,
 * and read `this.checked` in it. `change` also bubbles, so one listener on a form or list handles every checkbox.
 *
 * All text and attribute values are HTML-escaped.
 */
class Checkbox extends Component {


    /**
     * Builds the checkbox HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $label
     * The visible text next to the box.
     *
     * @param string|null $name [optional]
     * The form field name. Use `name[]` to collect several checkboxes into one list.
     *
     * @param string|null $value [optional]
     * The value submitted when the box is checked. Without it the browser submits "on".
     *
     * @param bool $checked [optional]
     * `true` to start checked.
     *
     * @param bool $disabled [optional]
     * `true` to make the checkbox impossible to change.
     *
     * @param string|null $id [optional]
     * The id of the input.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the input as name => value (e.g., `["onchange" => "toggleSensor(this)"]`).
     * `true` writes a bare attribute, `false` or `null` leaves it out. A `"class"` is added after `checkbox-input`.
     *
     * @throws InvalidArgumentException if the label is missing.
     */
    public function __construct(
        $label,
        $name = null,
        $value = null,
        $checked = false,
        $disabled = false,
        $id = null,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!self::isFilled($label)) {
            throw new InvalidArgumentException("A checkbox needs a label");
        }


        // Collect the input's attributes: ours first, then the caller's, with their class added to ours
        $inputAttributes = [
            'type' => 'checkbox',
            'class' => 'checkbox-input',
            'id' => self::isFilled($id) ? $id : null,
            'name' => self::isFilled($name) ? $name : null,
            'value' => $value,
            'checked' => $checked === true,
            'disabled' => $disabled === true,
        ];
        foreach ($attributes as $key => $attributeValue) {
            if ($key === 'class') {
                if (self::isFilled($attributeValue)) {
                    $inputAttributes['class'] = "checkbox-input $attributeValue";
                }
                continue;
            }
            $inputAttributes[$key] = $attributeValue;
        }


        // Build the label with the hidden input, the drawn box and the text
        $html = "<label class=\"checkbox\">";
        $html .= "<input" . self::attributesToHtml($inputAttributes) . " />";
        $html .= "<span class=\"checkbox-box\" aria-hidden=\"true\"></span>";
        $html .= "<span class=\"checkbox-label\">" . self::escape($label) . "</span>";
        $html .= "</label>";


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
     * The attributes as name => value. `true` writes a bare attribute (e.g., ` checked`), `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` type="checkbox" checked`).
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
