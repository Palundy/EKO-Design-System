<?php
namespace EKO\DesignSystem\Navigation;

use InvalidArgumentException;
use EKO\DesignSystem\Component;


/**
 * `DocsNav` renders the contents column of a documentation page: numbered sections that fold open and closed,
 * a filter, a "Collapse all" button and a footer with metadata such as the version, source and contact
 * (`.docs-nav`, see assets/css/components/docs-nav.css). It needs assets/js/docs-nav.js, which `DesignSystem::scripts()` prints.
 * It returns its HTML instead of printing it: print it with `<?= new DocsNav(...) ?>` or `echo`,
 * or keep the string with `(string) new DocsNav(...)`.
 * Import it with `use EKO\DesignSystem\Navigation\DocsNav;` after requiring Composer's `vendor/autoload.php`.
 *
 * Example:
 * ```php
 * echo new DocsNav(
 *     logo: "/images/eko-q.svg",
 *     title: "Dev handoff · EKO Library 2027",
 *     items: [
 *         ["label" => "Getting started", "url" => "#s1", "number" => "1.0", "items" => [
 *             ["label" => "How to use", "url" => "#s1-1", "number" => "1.1"],
 *             ["label" => "Files", "url" => "#s1-2", "number" => "1.2"],
 *         ]],
 *         ["label" => "Button", "url" => "#s3", "number" => "3.0", "open" => false, "items" => [...]],
 *     ],
 *     metadata: [
 *         "v04 · 30 Nov 2026",
 *         "Source" => "EKO Library 2027 (Figma)",
 *         "Contact" => ["text" => "design@eko-instruments.com", "url" => "mailto:design@eko-instruments.com"],
 *     ]
 * );
 * ```
 *
 * Links to sections on the same page (`#…`) are marked while their section is in view. For a navigation across pages,
 * mark the link of the current page with `"active" => true`: when that is a group whose items link to `#` sections on
 * the page, the sections are still marked while they are read, and the group's heading then keeps only its bar.
 * The column sticks to the top of the viewport and is as tall as it, so put it in the first column of the page layout.
 * Under an app's own sticky header, set the `--docs-nav-top` token to the header's height.
 * All text and attribute values are HTML-escaped.
 */
class DocsNav extends Component {


    /** The keys a top-level item (a group) accepts. */
    private const VALID_GROUP_KEYS = [
        'label',
        'url',
        'number',
        'active',
        'open',
        'items',
    ];

    /** The keys a link inside a group accepts. */
    private const VALID_LINK_KEYS = [
        'label',
        'url',
        'number',
        'active',
    ];

    /** The keys a metadata value given as an array accepts. */
    private const VALID_METADATA_KEYS = [
        'text',
        'url',
    ];

    /** The chevron of the disclosure buttons, pointing down; the CSS turns it to the right for a folded group. */
    private const CHEVRON = '<svg class="docs-nav-chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';


    /**
     * Builds the navigation HTML, stores it in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param array $items
     * The sections, in order. Each one is an array with the keys:
     * - "label" (required): the section's name (e.g., "Getting started").
     * - "url" (required): where the link goes, usually a section on the page (e.g., "#getting-started").
     * - "number" [optional]: a number shown before the label (e.g., "1.0").
     * - "active" [optional]: `true` for the link of the current page, which gets `aria-current="page"`.
     * - "items" [optional]: the section's sub-sections, each with "label", "url", "number" and "active".
     *   A section with items gets a button that folds them.
     * - "open" [optional]: `false` to start with the section folded. Sections start open.
     *
     * @param string|null $logo [optional]
     * The URL of a logo image at the top. It is used as given.
     *
     * @param string $logoAlt [optional]
     * The logo's alternative text, "EKO" by default.
     *
     * @param string $url [optional]
     * Where the logo links to, "/" by default.
     *
     * @param string|null $title [optional]
     * A small title under the logo (e.g., "Dev handoff · EKO Library 2027").
     *
     * @param array $metadata [optional]
     * The footer lines, in order, as label => value (shown as "Label: value"), or just a value for a line without a label.
     * A value is text, or an array with "text" and "url" for a link (e.g., a `mailto:` link).
     *
     * @param bool $search [optional]
     * `false` to leave out the filter. It is shown by default.
     *
     * @param string $searchPlaceholder [optional]
     * The filter's placeholder and accessible name, "Find a section" by default.
     *
     * @param bool $collapseAll [optional]
     * `false` to leave out the "Collapse all" button. It is shown by default when a section has sub-sections.
     *
     * @param bool $scrollSpy [optional]
     * `false` to stop marking the link of the section in view.
     *
     * @param string $label [optional]
     * The accessible name of the navigation and the text of the menu button on small screens, "Contents" by default.
     *
     * @param string $id [optional]
     * The id of the navigation, "docs-nav" by default. The ids of its parts are built from it,
     * so give every navigation on a page its own id.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the `<aside>` as name => value (e.g., `["data-empty-text" => "Nothing for “{query}”."]`).
     * A "class" is added after `docs-nav`. `true` writes a bare attribute, `false` or `null` leaves it out.
     *
     * @throws InvalidArgumentException if `$items` is empty, an item has no label or url or an unknown key,
     * a metadata entry has no text or an unknown key, or `$id` is empty.
     */
    public function __construct(
        $items,
        $logo = null,
        $logoAlt = 'EKO',
        $url = '/',
        $title = null,
        $metadata = [],
        $search = true,
        $searchPlaceholder = 'Find a section',
        $collapseAll = true,
        $scrollSpy = true,
        $label = 'Contents',
        $id = 'docs-nav',
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if (!is_array($items) || count($items) === 0) {
            throw new InvalidArgumentException("A docs navigation needs at least one item");
        }
        if (!self::isFilled($id)) {
            throw new InvalidArgumentException("A docs navigation needs an id");
        }
        if (!is_array($metadata)) {
            throw new InvalidArgumentException("The docs navigation metadata must be a list");
        }


        // Collect the aside's attributes: ours first, then the caller's, with their class added to ours
        $allAttributes = [
            'class' => 'docs-nav',
            'id' => $id,
            'data-docs-nav' => true,
            'data-scroll-spy' => $scrollSpy === true ? null : 'false',
        ];
        foreach ($attributes as $key => $attributeValue) {
            if ($key === 'class') {
                if (self::isFilled($attributeValue)) {
                    $allAttributes['class'] = "docs-nav $attributeValue";
                }
                continue;
            }
            $allAttributes[$key] = $attributeValue;
        }


        // Build the menu button for small screens and open the panel
        $html = "<aside" . self::attributesToHtml($allAttributes) . ">";
        $html .= "<button type=\"button\" class=\"docs-nav-menu-button\" aria-controls=\"" . self::escape("$id-panel") . "\" aria-expanded=\"false\">" . self::escape($label) . "</button>";
        $html .= "<div class=\"docs-nav-panel\" id=\"" . self::escape("$id-panel") . "\">";

        // Build the header: the logo and the title, when given
        if (self::isFilled($logo) || self::isFilled($title)) {
            $html .= "<div class=\"docs-nav-header\">";
            if (self::isFilled($logo)) {
                $html .= "<a class=\"docs-nav-logo\" href=\"" . self::escape($url) . "\"><img src=\"" . self::escape($logo) . "\" alt=\"" . self::escape($logoAlt) . "\"></a>";
            }
            if (self::isFilled($title)) {
                $html .= "<span class=\"docs-nav-title\">" . self::escape($title) . "</span>";
            }
            $html .= "</div>";
        }

        // Build the filter and the "Collapse all" button
        if ($search === true) {
            $html .= "<div class=\"docs-nav-search\"><input type=\"search\" class=\"docs-nav-filter\" placeholder=\"" . self::escape($searchPlaceholder) . "\" aria-label=\"" . self::escape($searchPlaceholder) . "\" aria-controls=\"" . self::escape("$id-list") . "\"></div>";
        }
        $hasGroups = false;
        foreach ($items as $item) {
            if (is_array($item) && self::isFilled($item['items'] ?? null)) {
                $hasGroups = true;
            }
        }
        if ($collapseAll === true && $hasGroups) {
            $html .= "<div class=\"docs-nav-tools\"><button type=\"button\" class=\"docs-nav-toggle-all\">Collapse all</button></div>";
        }

        // Build the sections
        $html .= "<nav class=\"docs-nav-groups\" id=\"" . self::escape("$id-list") . "\" aria-label=\"" . self::escape($label) . "\">";
        $html .= "<ul class=\"docs-nav-list\">";
        $groupIndex = 0;
        foreach ($items as $item) {
            $groupIndex++;
            $html .= self::renderGroup($item, "$id-group-$groupIndex");
        }
        $html .= "</ul>";
        $html .= "<p class=\"docs-nav-empty\" hidden></p>";
        $html .= "</nav>";

        // Build the footer, only when there is metadata
        if (count($metadata) > 0) {
            $html .= "<footer class=\"docs-nav-footer\"><ul class=\"docs-nav-meta\">";
            foreach ($metadata as $metaLabel => $value) {
                $html .= self::renderMetadata(is_int($metaLabel) ? null : $metaLabel, $value);
            }
            $html .= "</ul></footer>";
        }
        $html .= "</div></aside>";


        // Store the HTML
        $this->html = $html;
    }



    /**
     * Builds the HTML of one section: its heading link, and its folding list of sub-sections when it has them.
     *
     * @param mixed $item
     * The section, as described for the `$items` argument of the constructor.
     *
     * @param string $bodyId
     * The id of the section's list of sub-sections.
     *
     * @return string
     * The section's `<li>`.
     *
     * @throws InvalidArgumentException if the section or one of its sub-sections is invalid.
     */
    private static function renderGroup($item, $bodyId) {
        self::validateItem($item, self::VALID_GROUP_KEYS);
        $children = $item['items'] ?? [];
        if (!is_array($children)) {
            throw new InvalidArgumentException("The items of a docs navigation item must be a list");
        }

        $html = "<li class=\"docs-nav-group\"><div class=\"docs-nav-group-head\">";
        $html .= self::renderLink($item);
        if (count($children) > 0) {
            $open = ($item['open'] ?? true) !== false;
            $html .= "<button type=\"button\" class=\"docs-nav-disclosure\" aria-expanded=\"" . ($open ? 'true' : 'false') . "\" aria-controls=\"" . self::escape($bodyId) . "\" aria-label=\"" . self::escape($item['label']) . "\">" . self::CHEVRON . "</button>";
        }
        $html .= "</div>";
        if (count($children) > 0) {
            $html .= "<div class=\"docs-nav-group-body\" id=\"" . self::escape($bodyId) . "\"><ul class=\"docs-nav-sublist\">";
            foreach ($children as $child) {
                self::validateItem($child, self::VALID_LINK_KEYS);
                $html .= "<li>" . self::renderLink($child) . "</li>";
            }
            $html .= "</ul></div>";
        }
        $html .= "</li>";
        return $html;
    }


    /**
     * Builds the HTML of one link: its optional number and its label, marked as the current page when it is active.
     *
     * @param array $item
     * A validated section or sub-section.
     *
     * @return string
     * The link's `<a>`.
     */
    private static function renderLink($item) {
        $current = ($item['active'] ?? false) === true ? " aria-current=\"page\"" : '';
        $html = "<a class=\"docs-nav-link\" href=\"" . self::escape($item['url']) . "\"$current>";
        if (self::isFilled($item['number'] ?? null)) {
            $html .= "<span class=\"docs-nav-number\">" . self::escape($item['number']) . "</span>";
        }
        $html .= "<span class=\"docs-nav-label\">" . self::escape($item['label']) . "</span>";
        $html .= "</a>";
        return $html;
    }


    /**
     * Builds the HTML of one footer line: an optional label and a text or a link.
     *
     * @param string|null $metaLabel
     * The line's label, or `null` for a line without one.
     *
     * @param mixed $value
     * The text, or an array with "text" and an optional "url".
     *
     * @return string
     * The line's `<li>`.
     *
     * @throws InvalidArgumentException if the line has no text or an unknown key.
     */
    private static function renderMetadata($metaLabel, $value) {
        if (is_array($value)) {
            foreach (array_keys($value) as $key) {
                if (!in_array($key, self::VALID_METADATA_KEYS, true)) {
                    throw new InvalidArgumentException("Unknown docs navigation metadata key: $key");
                }
            }
            $text = $value['text'] ?? null;
            $link = $value['url'] ?? null;
        } else {
            $text = $value;
            $link = null;
        }
        if (!self::isFilled($text)) {
            throw new InvalidArgumentException("Every docs navigation metadata entry needs a text");
        }

        $html = "<li>";
        if (self::isFilled($metaLabel)) {
            $html .= "<span class=\"docs-nav-meta-label\">" . self::escape($metaLabel) . "</span> ";
        }
        if (self::isFilled($link)) {
            $html .= "<a class=\"docs-nav-meta-link\" href=\"" . self::escape($link) . "\">" . self::escape($text) . "</a>";
        } else {
            $html .= self::escape($text);
        }
        $html .= "</li>";
        return $html;
    }


    /**
     * Checks that a section or sub-section has a label and a url, and only known keys.
     *
     * @param mixed $item
     * The section or sub-section.
     *
     * @param array $validKeys
     * The keys it may have.
     *
     * @throws InvalidArgumentException if the item is not an array, has no label or url, or has an unknown key.
     */
    private static function validateItem($item, $validKeys) {
        if (!is_array($item) || !self::isFilled($item['label'] ?? null)) {
            throw new InvalidArgumentException("Every docs navigation item needs a label");
        }
        if (!self::isFilled($item['url'] ?? null)) {
            throw new InvalidArgumentException("Every docs navigation item needs a url");
        }
        foreach (array_keys($item) as $key) {
            if (!in_array($key, $validKeys, true)) {
                throw new InvalidArgumentException("Unknown docs navigation item key: $key");
            }
        }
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
     * The attributes as name => value. `true` writes a bare attribute (e.g., ` data-docs-nav`), `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="docs-nav" id="docs-nav"`).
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
