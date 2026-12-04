<?php
namespace EKO\DesignSystem\Fields;

use InvalidArgumentException;
use EKO\DesignSystem\DesignSystem;


/**
 * `Search` renders a search field: an `<input type="search">` with a magnifier button at its right end
 * (see assets/css/components/search.css). The label is hidden visually by default, but screen readers still read it.
 * It returns its HTML instead of printing it: print it with `<?= new Search(...) ?>` or `echo`,
 * or keep the string with `(string) new Search(...)`.
 * Import it with `use EKO\DesignSystem\Fields\Search;` after requiring Composer's `vendor/autoload.php`.
 *
 * Examples:
 * - `echo new Search(name: "q");`
 * - `echo new Search("Search products", name: "q", placeholder: "Product name or model", labelHidden: false);`
 *
 * Place it in a `<form>`: the magnifier is a submit button. Pass `button: false` when there is no form to submit
 * (e.g., a filter that reacts to `oninput`), and the magnifier becomes a decorative icon.
 */
class Search extends Field {


    /** The bundled icon shown when no `$icon` is given. */
    private const DEFAULT_ICON = 'magnifier-outline';


    /**
     * Builds the search field, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $label [optional]
     * The label text, also the accessible name of the button. Defaults to "Search".
     * " *" is added when `$required` is `true`.
     *
     * @param string|null $name [optional]
     * The form field name (e.g., "q"). Also used as the id when `$id` is not given.
     *
     * @param string|null $id [optional]
     * The element id, linked to the label and the info text. Defaults to `$name`.
     *
     * @param string|null $state [optional]
     * "error", "success", "disabled", or `null` for the default state. "disabled" also disables the button.
     *
     * @param string|null $info [optional]
     * Help or validation text shown under the input.
     *
     * @param bool $required [optional]
     * If set to `true`, adds the `required` attribute.
     *
     * @param array $attributes [optional]
     * Extra attributes for the input as name => value (e.g., `["oninput" => "filterList(this.value)"]`).
     * `true` writes a bare attribute, `false` or `null` leaves it out.
     *
     * @param string|null $placeholder [optional]
     * The placeholder text. Defaults to "Search".
     *
     * @param string|null $value [optional]
     * The initial value (e.g., the current query on a results page).
     *
     * @param bool $labelHidden [optional]
     * If set to `true` (default), the label is hidden visually but still read by screen readers.
     *
     * @param bool $button [optional]
     * If set to `true` (default), the magnifier is a submit button. If set to `false`, it is a decorative icon.
     *
     * @param string|null $icon [optional]
     * A bundled icon's name or the URL of your own SVG icon. Defaults to "magnifier-outline". See `DesignSystem::resolveIcon()`.
     *
     * @throws InvalidArgumentException if `$state` is not an accepted value, neither `$id` nor `$name` is given,
     * or `$icon` is an unknown icon name.
     */
    public function __construct(
        $label = 'Search',
        $name = null,
        $id = null,
        $state = null,
        $info = null,
        $required = false,
        $attributes = [],
        protected $placeholder = 'Search',
        protected $value = null,
        protected $labelHidden = true,
        protected $button = true,
        protected $icon = self::DEFAULT_ICON
    ) {
        parent::__construct($label, $name, $id, $state, $info, $required, $attributes);
    }


    /**
     * Builds the `.search` wrapper with the `<input>` and the magnifier.
     *
     * @return string
     * The search control's HTML.
     *
     * @throws InvalidArgumentException if `$icon` is an unknown icon name.
     */
    protected function renderControl() {
        $attributes = array_merge([
            'type' => 'search',
            'placeholder' => $this->placeholder,
            'value' => $this->value,
        ], $this->baseAttributes());

        // Build the icon, a mask over the text colour like every other icon
        $iconStyle = "--icon-url: url('" . self::escapeCssString(DesignSystem::resolveIcon($this->icon ?? self::DEFAULT_ICON)) . "')";
        $iconHtml = '<span class="icon" style="' . self::escape($iconStyle) . '" aria-hidden="true"></span>';

        // Build the magnifier: a submit button named after the label, or a decorative icon
        if ($this->button) {
            $buttonHtml = '<button' . self::attributesToHtml([
                'type' => 'submit',
                'class' => 'search-button',
                'aria-label' => $this->label,
                'disabled' => $this->state === 'disabled',
            ]) . ">$iconHtml</button>";
        } else {
            $buttonHtml = "<span class=\"search-button\" aria-hidden=\"true\">$iconHtml</span>";
        }

        $class = 'search' . ($this->labelHidden ? ' search-label-hidden' : '');
        return "<div class=\"$class\"><input" . self::attributesToHtml($attributes) . " />$buttonHtml</div>";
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
