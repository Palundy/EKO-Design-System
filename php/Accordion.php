<?php
namespace EKO\DesignSystem;

use InvalidArgumentException;


/**
 * `Accordion` renders a list of collapsible items, such as frequently asked questions
 * (`.accordion`, see assets/css/components/accordion.css). Each item is a native `<details>` element,
 * so it opens and closes without a script.
 * It returns its HTML instead of printing it: print it with `<?= new Accordion(...) ?>` or `echo`,
 * or keep the string with `(string) new Accordion(...)`.
 * Import it with `use EKO\DesignSystem\Accordion;` after requiring Composer's `vendor/autoload.php`.
 *
 * Examples:
 * - `echo new Accordion([["title" => "What is a pyranometer?", "content" => "A sensor that measures solar radiation."]]);`
 * - `echo new Accordion($questions, numbered: true, name: "faq");`
 *
 * All text and attribute values are HTML-escaped, except an item's `html`, which is inserted as given.
 */
class Accordion extends Component {


    /**
     * Builds the accordion HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param array $items
     * The items, in order. Each item is an array with:
     * - `"title"` (required): the text of the clickable row.
     * - `"content"`: the panel text, escaped. A string gives one paragraph, a list of strings one paragraph each.
     * - `"html"`: trusted panel HTML (e.g., a list or links), inserted as given after `"content"`.
     *   Never pass user input here.
     * - `"open"`: `true` to show the item opened when the page loads.
     * Every item needs `"content"`, `"html"` or both.
     *
     * @param bool $numbered [optional]
     * Puts "1.", "2.", … in front of the titles (`.accordion-numbered`).
     *
     * @param string|null $name [optional]
     * A name shared by all items, so only one of them can be open at a time (the native `name` of `<details>`).
     * Use a different name for each accordion on the page.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the wrapper as name => value (e.g., `["id" => "faq"]`).
     * `true` writes a bare attribute, `false` or `null` leaves it out. A `"class"` is added after `accordion`.
     *
     * @throws InvalidArgumentException if `$items` is empty, or an item has no title or no content.
     */
    public function __construct(
        $items,
        $numbered = false,
        $name = null,
        $attributes = []
    ) {
        // Validate the items before building anything
        if (!is_array($items) || count($items) === 0) {
            throw new InvalidArgumentException("An accordion needs at least one item");
        }
        foreach ($items as $item) {
            if (!is_array($item) || !self::isFilled($item['title'] ?? null)) {
                throw new InvalidArgumentException("Every accordion item needs a title");
            }
            if (!self::isFilled($item['content'] ?? null) && !self::isFilled($item['html'] ?? null)) {
                throw new InvalidArgumentException("The accordion item needs content or html: " . $item['title']);
            }
        }


        // Collect the wrapper's attributes: the class list first, then the caller's, with their class added to ours
        $class = $numbered === true ? 'accordion accordion-numbered' : 'accordion';
        $allAttributes = ['class' => $class];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if (self::isFilled($value)) {
                    $allAttributes['class'] = "$class $value";
                }
                continue;
            }
            $allAttributes[$key] = $value;
        }


        // Build the wrapper with one `<details>` per item
        $html = "<div" . self::attributesToHtml($allAttributes) . ">";
        foreach ($items as $item) {
            $html .= self::renderItem($item, $name);
        }
        $html .= "</div>";


        // Store the HTML
        $this->html = $html;
    }



    /**
     * Builds one item: the summary with the title and icon, and the panel.
     *
     * @param array $item
     * The item, as described at the constructor.
     *
     * @param string|null $name
     * The shared name of the items, or `null` when several items may be open.
     *
     * @return string
     * The item's HTML.
     */
    private static function renderItem($item, $name) {
        $detailsAttributes = [
            'class' => 'accordion-item',
            'name' => self::isFilled($name) ? $name : null,
            'open' => ($item['open'] ?? false) === true,
        ];
        $html = "<details" . self::attributesToHtml($detailsAttributes) . ">";
        $html .= "<summary class=\"accordion-trigger\">";
        $html .= "<span class=\"accordion-title\">" . self::escape($item['title']) . "</span>";
        $html .= "<span class=\"accordion-icon\" aria-hidden=\"true\"></span>";
        $html .= "</summary>";
        $html .= "<div class=\"accordion-panel\">" . self::renderContent($item) . "</div>";
        $html .= "</details>";
        return $html;
    }

    /**
     * Builds the panel content: the escaped paragraphs from `"content"`, followed by the trusted `"html"`.
     *
     * @param array $item
     * The item, as described at the constructor.
     *
     * @return string
     * The panel's inner HTML.
     */
    private static function renderContent($item) {
        $content = $item['content'] ?? null;
        $paragraphs = is_array($content) ? $content : [$content];

        $html = '';
        foreach ($paragraphs as $paragraph) {
            if (self::isFilled($paragraph)) {
                $html .= "<p>" . self::escape($paragraph) . "</p>";
            }
        }
        if (self::isFilled($item['html'] ?? null)) {
            $html .= (string) $item['html'];
        }
        return $html;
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
     * The attributes as name => value. `true` writes a bare attribute (e.g., ` open`), `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="accordion-item" open`).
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
