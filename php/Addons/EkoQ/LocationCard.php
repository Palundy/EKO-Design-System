<?php
namespace EKO\DesignSystem\Addons\EkoQ;

use EKO\DesignSystem\Component;
use EKO\DesignSystem\DesignSystem;
use InvalidArgumentException;


/**
 * `LocationCard` renders the EKO Q location card (EKO Q/Card/Location, for the sites in the map and list views):
 * a white card with a blue border, the site's name as an underlined link, icon-only actions next to it
 * and a short list of label/value rows (see assets/addons/eko-q/css/components/location-card.css).
 * It returns its HTML instead of printing it: print it with `<?= new LocationCard(...) ?>` or `echo`,
 * or keep the string with `(string) new LocationCard(...)`.
 * Import it with `use EKO\DesignSystem\Addons\EkoQ\LocationCard;` after requiring Composer's `vendor/autoload.php`,
 * and switch the addon on with `DesignSystem::enableAddon(EkoQ::class)`.
 *
 * Example:
 * ```php
 * echo new LocationCard(
 *     title: "Belgium",
 *     url: "/sites/belgium",
 *     rows: ["Latitude" => "49.8411° (N)", "Longitude" => "10.2981° (E)", "Altitude" => "10 m"],
 *     actions: [
 *         ["label" => "Site information", "icon" => "info-outline", "url" => "/sites/belgium/info"],
 *         ["label" => "More actions", "icon" => "ellipsis-v-solid"],
 *     ]
 * );
 * ```
 */
class LocationCard extends Component {


    /** The keys an action may have: "label" and "icon" (required), "url" (makes it a link) and "attributes". */
    private const VALID_ACTION_KEYS = [
        'label',
        'icon',
        'url',
        'attributes'
    ];

    /** The heading levels accepted by the `$headingLevel` argument (`<h1>` to `<h6>`). */
    private const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


    /**
     * Builds the card, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $title
     * The name of the location (e.g., "Belgium").
     *
     * @param string|null $url [optional]
     * Where the title links to. Without it the title is plain text.
     *
     * @param array $rows [optional]
     * The details as "Label" => value (e.g., `"Latitude" => "49.8411° (N)"`). The colon after a label is added by CSS.
     * A row whose value is `null` or "" is left out.
     *
     * @param array $actions [optional]
     * Icon-only controls next to the title, each `["label" =>, "icon" =>, "url" =>, "attributes" => [...]]`:
     * a link with a url, otherwise a `<button type="button">`. The label names the control for screen readers.
     *
     * @param int $headingLevel [optional]
     * The heading element of the title: 3 (default), or 1 to 6 to fit the page outline.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the `<article>` as name => value. `true` writes a bare attribute, `false` or `null` leaves it out.
     * A `"class"` is added after `ekoq-location-card`.
     *
     * @throws InvalidArgumentException if the title is missing, the heading level is not accepted,
     * a row has no label or a value that is not text, or an action is invalid.
     */
    public function __construct(
        $title,
        $url = null,
        $rows = [],
        $actions = [],
        $headingLevel = 3,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if ($title === null || $title === '') {
            throw new InvalidArgumentException("A location card needs a title");
        }
        if (!in_array($headingLevel, self::VALID_HEADING_LEVELS, true)) {
            throw new InvalidArgumentException("Invalid location card heading level: $headingLevel");
        }
        if (!is_array($rows)) {
            throw new InvalidArgumentException("The rows of a location card must be a list");
        }
        if (!is_array($actions)) {
            throw new InvalidArgumentException("The actions of a location card must be a list");
        }


        // Build the head: the title, as a link when there is a url, and the actions
        $titleHtml = self::escape($title);
        if ($url !== null && $url !== '') {
            $titleHtml = '<a href="' . self::escape($url) . "\">$titleHtml</a>";
        }
        $headHtml = "<h$headingLevel class=\"ekoq-location-card-title\">$titleHtml</h$headingLevel>";
        if (count($actions) > 0) {
            $headHtml .= '<div class="ekoq-location-card-actions">' . implode('', array_map([self::class, 'renderAction'], $actions)) . '</div>';
            // Raises an InvalidArgumentException on an invalid action
        }


        // Build the rows: one dt/dd pair each, wrapped in a div so they line up as a grid
        $rowsHtml = '';
        foreach ($rows as $label => $value) {
            if (!is_string($label) || $label === '') {
                throw new InvalidArgumentException("Every location card row needs a label");
            }
            if (is_array($value)) {
                throw new InvalidArgumentException("Every location card row value must be text: $label");
            }
            if ($value === null || $value === '') {
                continue;
            }
            $rowsHtml .= '<div class="ekoq-location-card-row"><dt>' . self::escape($label) . '</dt><dd>' . self::escape($value) . '</dd></div>';
        }


        // Collect the card's attributes: ours first, then the caller's, with their class added to ours
        $cardAttributes = ['class' => 'ekoq-location-card'];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if ($value !== null && $value !== '') {
                    $cardAttributes['class'] = "ekoq-location-card $value";
                }
                continue;
            }
            $cardAttributes[$key] = $value;
        }


        // Create and store the HTML; the rows are left out when there are none
        $html = '<article' . self::attributesToHtml($cardAttributes) . '>';
        $html .= "<div class=\"ekoq-location-card-head\">$headHtml</div>";
        if ($rowsHtml !== '') {
            $html .= "<dl class=\"ekoq-location-card-rows\">$rowsHtml</dl>";
        }
        $html .= '</article>';
        $this->html = $html;
    }



    /**
     * Builds the HTML of one action: an icon-only link or button, named by its label.
     *
     * @param mixed $action
     * The action, as described for the `$actions` argument of the constructor.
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
            throw new InvalidArgumentException("Every location card action needs a label and an icon");
        }
        foreach (array_keys($action) as $key) {
            if (!in_array($key, self::VALID_ACTION_KEYS, true)) {
                throw new InvalidArgumentException("Unknown location card action key: $key");
            }
        }
        $actionUrl = $action['url'] ?? null;
        $isLink = $actionUrl !== null && $actionUrl !== '';

        // The label names the icon-only control for screen readers and shows as a tooltip
        $allAttributes = ['class' => 'ekoq-location-card-action'];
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
     * The attributes as name => value. `true` writes a bare attribute, `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="ekoq-location-card"`).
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
