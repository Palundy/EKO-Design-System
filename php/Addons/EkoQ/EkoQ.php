<?php
namespace EKO\DesignSystem\Addons\EkoQ;

use EKO\DesignSystem\Addon;


/**
 * `EkoQ` describes the EKO Q addon: the components that only the EKO Q application needs,
 * such as `Table`. Its CSS and JavaScript live in `assets/addons/eko-q/`, and its class names and tokens use the `ekoq-` prefix.
 * Import it with `use EKO\DesignSystem\Addons\EkoQ\EkoQ;` after requiring Composer's `vendor/autoload.php`.
 *
 * Switch it on once, before the page head is printed:
 * ```php
 * use EKO\DesignSystem\DesignSystem;
 * use EKO\DesignSystem\Addons\EkoQ\EkoQ;
 * use EKO\DesignSystem\Addons\EkoQ\Table;
 *
 * DesignSystem::enableAddon(EkoQ::class);
 * ...
 * <?= DesignSystem::stylesheet() ?>   // the core stylesheet and eko-q.css
 * <?= DesignSystem::scripts() ?>      // the core scripts and the table's sorting
 * ```
 */
class EkoQ extends Addon {


    /** The addon's name: its folder in `assets/addons/`, its CSS sub-layer and the prefix of its icon names. */
    public const NAME = 'eko-q';

    /** The addon's stylesheet, linked after the core stylesheet. */
    public const STYLESHEETS = [
        'css/eko-q.css',
    ];

    /** The addon's scripts, loaded after the core scripts: the table's sorting and the modal's opening and closing. */
    public const SCRIPTS = [
        'js/table.js',
        'js/modal.js',
    ];
}
