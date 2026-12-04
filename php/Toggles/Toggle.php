<?php
namespace EKO\DesignSystem\Toggles;

use InvalidArgumentException;
use EKO\DesignSystem\Component;
use EKO\DesignSystem\DesignSystem;


/**
 * `Toggle` renders a row of two or more joined options, of which exactly one is selected,
 * such as "Map View" / "List View" (`.toggle`, see assets/css/components/toggle.css).
 * Every option is a native radio button, so the toggle works without a script, with the arrow keys and in forms.
 * It returns its HTML instead of printing it: print it with `<?= new Toggle(...) ?>` or `echo`,
 * or keep the string with `(string) new Toggle(...)`.
 * Import it with `use EKO\DesignSystem\Toggles\Toggle;` after requiring Composer's `vendor/autoload.php`.
 *
 * Example:
 * ```php
 * echo new Toggle(name: "view", label: "View", value: "list", options: [
 *     ["label" => "Map View", "value" => "map", "icon" => "map-outline", "attributes" => ["onchange" => "showMap()"]],
 *     ["label" => "List View", "value" => "list", "icon" => "list-ul-solid", "attributes" => ["onchange" => "showList()"]],
 * ]);
 * ```
 *
 * Every option can start its own action: put an event attribute such as `onchange` in its `"attributes"`.
 * `change` fires when the option becomes selected, by click, touch or keyboard. Or listen once on the whole toggle:
 * `change` bubbles up from the radio, and `event.target.value` is the chosen option's value.
 *
 * All text and attribute values are HTML-escaped.
 */
class Toggle extends Component {


    /**
     * Builds the toggle HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param array $options
     * The options, in order, at least two. Each option is an array with:
     * - `"label"` (required): the visible text.
     * - `"value"`: the value submitted with a form and passed to the events. Defaults to the label.
     * - `"icon"`: a bundled icon's name (e.g., "map-outline") or the URL of your own SVG icon, shown before the label.
     *   See `DesignSystem::resolveIcon()`.
     * - `"disabled"`: `true` to make the option impossible to choose.
     * - `"attributes"`: extra attributes for the option's radio as name => value (e.g., `["onchange" => "showMap()"]`).
     *   `true` writes a bare attribute, `false` or `null` leaves it out.
     *
     * @param string $name
     * The name shared by the radios, which groups them. Also the form field name. Use a different name for each toggle on the page.
     *
     * @param string|null $value [optional]
     * The value of the option that starts selected. Defaults to the first option.
     *
     * @param string|null $label [optional]
     * The accessible name of the whole toggle (e.g., "View"), read by screen readers but not shown.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the wrapper as name => value (e.g., `["id" => "view-toggle"]`).
     * `true` writes a bare attribute, `false` or `null` leaves it out. A `"class"` is added after `toggle`.
     *
     * @throws InvalidArgumentException if there are fewer than two options, an option has no label,
     * two options share a value, `$name` is missing, `$value` matches no option, or an icon name is unknown.
     */
    public function __construct(
        $options,
        $name,
        $value = null,
        $label = null,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!is_array($options) || count($options) < 2) {
            throw new InvalidArgumentException("A toggle needs at least two options");
        }
        if (!self::isFilled($name)) {
            throw new InvalidArgumentException("A toggle needs a name");
        }
        $values = [];
        foreach ($options as $option) {
            if (!is_array($option) || !self::isFilled($option['label'] ?? null)) {
                throw new InvalidArgumentException("Every toggle option needs a label");
            }
            $optionValue = self::optionValue($option);
            if (in_array($optionValue, $values, true)) {
                throw new InvalidArgumentException("Every toggle option needs its own value: $optionValue");
            }
            $values[] = $optionValue;
        }
        if ($value !== null && !in_array((string) $value, $values, true)) {
            throw new InvalidArgumentException("The toggle has no option with the value: $value");
        }
        $selected = $value !== null ? (string) $value : $values[0];


        // Collect the wrapper's attributes: ours first, then the caller's, with their class added to ours
        $allAttributes = [
            'class' => 'toggle',
            'role' => 'radiogroup',
            'aria-label' => self::isFilled($label) ? $label : null,
        ];
        foreach ($attributes as $key => $attributeValue) {
            if ($key === 'class') {
                if (self::isFilled($attributeValue)) {
                    $allAttributes['class'] = "toggle $attributeValue";
                }
                continue;
            }
            $allAttributes[$key] = $attributeValue;
        }


        // Build the wrapper with one option per entry
        $html = "<div" . self::attributesToHtml($allAttributes) . ">";
        foreach ($options as $option) {
            $html .= self::renderOption($option, $name, self::optionValue($option) === $selected);
        }
        $html .= "</div>";


        // Store the HTML
        $this->html = $html;
    }



    /**
     * Builds one option: the label with the hidden radio, the icon and the text.
     *
     * @param array $option
     * The option, as described at the constructor.
     *
     * @param string $name
     * The name shared by the radios.
     *
     * @param bool $checked
     * `true` for the selected option.
     *
     * @return string
     * The option's HTML.
     *
     * @throws InvalidArgumentException if the option's icon name is unknown.
     */
    private static function renderOption($option, $name, $checked) {
        $inputAttributes = array_merge([
            'type' => 'radio',
            'class' => 'toggle-input',
            'name' => $name,
            'value' => self::optionValue($option),
            'checked' => $checked,
            'disabled' => ($option['disabled'] ?? false) === true,
        ], $option['attributes'] ?? []);

        $html = "<label class=\"toggle-option\">";
        $html .= "<input" . self::attributesToHtml($inputAttributes) . " />";
        if (self::isFilled($option['icon'] ?? null)) {
            $iconStyle = "--icon-url: url('" . self::escapeCssString(DesignSystem::resolveIcon($option['icon'])) . "')";
            $html .= "<span class=\"icon\" style=\"" . self::escape($iconStyle) . "\" aria-hidden=\"true\"></span>";
        }
        $html .= "<span class=\"toggle-label\">" . self::escape($option['label']) . "</span>";
        $html .= "</label>";
        return $html;
    }

    /**
     * Gives an option's value as a string: its `"value"`, or its label when it has none.
     *
     * @param array $option
     * The option, as described at the constructor.
     *
     * @return string
     * The option's value.
     */
    private static function optionValue($option) {
        return (string) (self::isFilled($option['value'] ?? null) ? $option['value'] : $option['label']);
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
     * The attributes as HTML (e.g., ` type="radio" checked`).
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
