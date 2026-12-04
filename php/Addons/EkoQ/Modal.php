<?php
namespace EKO\DesignSystem\Addons\EkoQ;

use EKO\DesignSystem\Button;
use EKO\DesignSystem\Component;
use EKO\DesignSystem\DesignSystem;
use InvalidArgumentException;


/**
 * `Modal` renders the EKO Q modal (EKO Q/Modal: Warning, Error, Success): a centred window over a dark backdrop
 * with a close icon, a status icon, a title, a message and its buttons (see assets/addons/eko-q/css/components/modal.css).
 * It is a native `<dialog>`, so the browser traps the focus, closes it with Escape and draws the backdrop.
 * The addon's script (assets/addons/eko-q/js/modal.js) opens it from any `[data-ekoq-modal-open="{id}"]` element,
 * closes it from its buttons or a click on the backdrop, and fires `ekoq-modal-close` with the button's value.
 * It returns its HTML instead of printing it: print it with `<?= new Modal(...) ?>` or `echo`,
 * or keep the string with `(string) new Modal(...)`.
 * Import it with `use EKO\DesignSystem\Addons\EkoQ\Modal;` after requiring Composer's `vendor/autoload.php`,
 * and switch the addon on with `DesignSystem::enableAddon(EkoQ::class)`.
 *
 * Example:
 * ```php
 * echo new Button("Delete sensor", attributes: ["data-ekoq-modal-open" => "delete-sensor"]);
 * echo new Modal(
 *     id: "delete-sensor",
 *     type: "warning",
 *     title: "Delete this sensor?",
 *     message: "Deleting the sensor erases all data, analyses and reports for it."
 * );
 * // The page listens: document.addEventListener("ekoq-modal-close", (e) => { if (e.detail.result === "yes") … });
 * ```
 */
class Modal extends Component {


    /**
     * The types accepted by the `$type` argument, each with its status icon and default buttons:
     * - "warning": an action that needs confirming (red triangle; "No" and "Yes"). It is an `alertdialog`.
     * - "error": an action that could not be completed (grey triangle; "OK").
     * - "success": an action that worked (green check; "OK").
     */
    private const VALID_TYPES = [
        'warning',
        'error',
        'success'
    ];

    /** The status icon of each type. */
    private const TYPE_ICONS = [
        'warning' => 'exclamation-triangle-solid',
        'error' => 'exclamation-triangle-solid',
        'success' => 'check-circle-solid'
    ];

    /** The buttons of each type when `$actions` is not given. */
    private const TYPE_ACTIONS = [
        'warning' => [
            ['label' => 'No', 'value' => 'no'],
            ['label' => 'Yes', 'value' => 'yes', 'state' => 'negative']
        ],
        'error' => [
            ['label' => 'OK', 'value' => 'ok', 'state' => 'negative']
        ],
        'success' => [
            ['label' => 'OK', 'value' => 'ok', 'state' => 'negative']
        ]
    ];

    /** The keys an action may have: "label" (required), "value", "style", "state", "icon" and "attributes". */
    private const VALID_ACTION_KEYS = [
        'label',
        'value',
        'style',
        'state',
        'icon',
        'attributes'
    ];

    /** The icon of the close button in the top right corner. */
    private const CLOSE_ICON = 'close-outline';

    /** The heading levels accepted by the `$headingLevel` argument (`<h1>` to `<h6>`). */
    private const VALID_HEADING_LEVELS = [1, 2, 3, 4, 5, 6];


    /**
     * Builds the modal, stores the HTML in `$html`.
     * Pass named arguments (PHP 8+) so the optional parameters can be skipped.
     *
     * @param string $id
     * The dialog's id. Openers point at it with `data-ekoq-modal-open="{id}"`; the title gets `{id}-title`
     * and the message `{id}-message`.
     *
     * @param string $title
     * The title (e.g., "Delete this sensor?").
     *
     * @param string $type [optional]
     * One of `VALID_TYPES`: "warning" (default), "error" or "success".
     *
     * @param string|array|null $message [optional]
     * The message, escaped: a string is one paragraph, a list gives one paragraph each.
     *
     * @param string|null $html [optional]
     * Trusted markup inserted as given after the message (e.g., a form or a list). It is not escaped.
     *
     * @param array|null $actions [optional]
     * The buttons, each `["label" =>, "value" =>, "style" =>, "state" =>, "icon" =>, "attributes" => [...]]`.
     * `style`, `state`, `icon` and `attributes` are passed to the core `Button` (so a `class` in `attributes` replaces the button's classes,
     * as it does there). A click closes the modal,
     * and `value` becomes the `result` of the `ekoq-modal-close` event (empty without one).
     * `null` (default) gives the type's buttons ("No" and "Yes", or "OK"); `[]` gives none.
     *
     * @param string|null $icon [optional]
     * Another status icon, as an icon name or URL. Defaults to the type's icon.
     *
     * @param string $closeLabel [optional]
     * The name of the close icon for screen readers and its tooltip. Defaults to "Close".
     *
     * @param bool $open [optional]
     * `true` opens the modal as soon as the page has loaded (e.g., to show the result of a form post).
     *
     * @param int $headingLevel [optional]
     * The heading element of the title: 2 (default), or 1 to 6.
     *
     * @param array $attributes [optional]
     * Extra HTML attributes for the `<dialog>` as name => value. `true` writes a bare attribute, `false` or `null` leaves it out.
     * A `"class"` is added after the modal's own classes.
     *
     * @throws InvalidArgumentException if the id or title is missing, the type or heading level is not accepted,
     * an action is invalid or an icon name is unknown.
     */
    public function __construct(
        $id,
        $title,
        $type = 'warning',
        $message = null,
        $html = null,
        $actions = null,
        $icon = null,
        $closeLabel = 'Close',
        $open = false,
        $headingLevel = 2,
        $attributes = []
    ) {
        // Validate the arguments before building anything
        if ($id === null || $id === '') {
            throw new InvalidArgumentException("A modal needs an id");
        }
        if ($title === null || $title === '') {
            throw new InvalidArgumentException("A modal needs a title");
        }
        if (!in_array($type, self::VALID_TYPES, true)) {
            throw new InvalidArgumentException("Invalid modal type: $type");
        }
        if (!in_array($headingLevel, self::VALID_HEADING_LEVELS, true)) {
            throw new InvalidArgumentException("Invalid modal heading level: $headingLevel");
        }
        $actions = $actions ?? self::TYPE_ACTIONS[$type];
        if (!is_array($actions)) {
            throw new InvalidArgumentException("The actions of a modal must be a list");
        }


        // Build the head: the close icon, the status icon and the divider
        $closeHtml = '<button type="button" class="ekoq-modal-close" data-ekoq-modal-close aria-label="' . self::escape($closeLabel)
            . '" title="' . self::escape($closeLabel) . '">' . self::iconHtml(self::CLOSE_ICON) . '</button>';
        $statusIcon = $icon !== null && $icon !== '' ? $icon : self::TYPE_ICONS[$type];
        $statusHtml = '<div class="ekoq-modal-status">' . self::iconHtml($statusIcon) . '</div>';
        // Raises an InvalidArgumentException on an unknown icon name

        // Build the text: the title, then the message paragraphs and the trusted html
        $titleHtml = "<h$headingLevel class=\"ekoq-modal-title\" id=\"" . self::escape("$id-title") . '">' . self::escape($title) . "</h$headingLevel>";
        $paragraphs = is_array($message) ? $message : ($message === null || $message === '' ? [] : [$message]);
        $messageHtml = '';
        foreach ($paragraphs as $paragraph) {
            $messageHtml .= '<p>' . self::escape($paragraph) . '</p>';
        }
        if ($html !== null && $html !== '') {
            $messageHtml .= (string) $html;
        }
        $hasMessage = $messageHtml !== '';
        if ($hasMessage) {
            $messageHtml = '<div class="ekoq-modal-message" id="' . self::escape("$id-message") . "\">$messageHtml</div>";
        }

        // Build the buttons: core buttons that close the modal with their value
        $actionsHtml = '';
        if (count($actions) > 0) {
            $actionsHtml = '<div class="ekoq-modal-actions">' . implode('', array_map([self::class, 'renderAction'], $actions)) . '</div>';
            // Raises an InvalidArgumentException on an invalid action
        }


        // Collect the dialog's attributes: ours first, then the caller's, with their class added to ours
        $dialogAttributes = [
            'class' => "ekoq-modal ekoq-modal-$type",
            'id' => $id,
            'role' => $type === 'warning' ? 'alertdialog' : null,
            'aria-labelledby' => "$id-title",
            'aria-describedby' => $hasMessage ? "$id-message" : null,
            'data-ekoq-modal' => true,
            'data-ekoq-modal-show' => $open === true,
        ];
        foreach ($attributes as $key => $value) {
            if ($key === 'class') {
                if ($value !== null && $value !== '') {
                    $dialogAttributes['class'] .= " $value";
                }
                continue;
            }
            $dialogAttributes[$key] = $value;
        }


        // Create and store the HTML
        $html = '<dialog' . self::attributesToHtml($dialogAttributes) . '>';
        $html .= $closeHtml . $statusHtml . '<hr class="ekoq-modal-divider">';
        $html .= $titleHtml . $messageHtml . $actionsHtml;
        $html .= '</dialog>';
        $this->html = $html;
    }



    /**
     * Builds one button: a core `Button` that closes the modal with its value.
     *
     * @param mixed $action
     * The action, as described for the `$actions` argument of the constructor.
     *
     * @return string
     * The button's HTML.
     *
     * @throws InvalidArgumentException if the action has no label or an unknown key, or the `Button` rejects it.
     */
    private static function renderAction($action) {
        $actionLabel = is_array($action) ? ($action['label'] ?? null) : null;
        if ($actionLabel === null || $actionLabel === '') {
            throw new InvalidArgumentException("Every modal action needs a label");
        }
        foreach (array_keys($action) as $key) {
            if (!in_array($key, self::VALID_ACTION_KEYS, true)) {
                throw new InvalidArgumentException("Unknown modal action key: $key");
            }
        }

        // The value goes in data-ekoq-modal-close, which the script reads as the result
        $value = $action['value'] ?? null;
        $buttonAttributes = ['data-ekoq-modal-close' => $value === null || $value === '' ? true : (string) $value];
        foreach ($action['attributes'] ?? [] as $key => $attributeValue) {
            $buttonAttributes[$key] = $attributeValue;
        }
        $button = new Button(
            $actionLabel,
            style: $action['style'] ?? null,
            icon: $action['icon'] ?? null,
            state: $action['state'] ?? null,
            attributes: $buttonAttributes
        );
        // Raises an InvalidArgumentException on an invalid style, state or icon
        return (string) $button;
    }

    /**
     * Builds a decorative icon.
     *
     * @param string $icon
     * An icon name or URL, see `DesignSystem::resolveIcon()`.
     *
     * @return string
     * The icon's `<span>`.
     *
     * @throws InvalidArgumentException if the icon name is unknown.
     */
    private static function iconHtml($icon) {
        $iconStyle = "--icon-url: url('" . self::escapeCssString(DesignSystem::resolveIcon($icon)) . "')";
        return '<span class="icon" style="' . self::escape($iconStyle) . '" aria-hidden="true"></span>';
    }

    /**
     * Turns name => value pairs into an escaped attribute string with a leading space.
     *
     * @param array $attributes
     * The attributes as name => value. `true` writes a bare attribute, `false` and `null` are skipped.
     *
     * @return string
     * The attributes as HTML (e.g., ` class="ekoq-modal" data-ekoq-modal`).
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
