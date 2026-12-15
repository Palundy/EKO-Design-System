<?php
/**
 * The EKO design system showcase: a magazine-style tour of every component and its states.
 * Every example on this page is rendered by the real PHP components, so it always shows the current design system.
 *
 * There are two ways to open it:
 * - In this repository: serve it from the repository root (`php -S localhost:8000`, then open /showcase.php).
 * - In an app that installed the package with Composer: `AssetPublisher` publishes it with the assets, so it opens
 *   at the published folder's `showcase/` URL (e.g., /design-system/showcase/). That page is a small generated
 *   `index.php` that sets `EKO_SHOWCASE_BASE_URL` to the published folder's URL and then includes this file from the package.
 */

// Load Composer's autoloader: this repository's own, or the app's when the page runs from vendor/eko-instruments/design-system
foreach ([__DIR__ . '/vendor/autoload.php', __DIR__ . '/../../autoload.php'] as $autoloader) {
    if (is_file($autoloader)) {
        require_once $autoloader;
        break;
    }
}

use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Button;
use EKO\DesignSystem\SectionHeading;
use EKO\DesignSystem\SpecTable;
use EKO\DesignSystem\Accordion;
use EKO\DesignSystem\ProgressBar;

use EKO\DesignSystem\Fields\Input;
use EKO\DesignSystem\Fields\Textarea;
use EKO\DesignSystem\Fields\Dropdown;
use EKO\DesignSystem\Fields\Search;
use EKO\DesignSystem\Fields\DateField;
use EKO\DesignSystem\Fields\DateRange;

use EKO\DesignSystem\Cards\ProductCard;
use EKO\DesignSystem\Cards\ContactCard;
use EKO\DesignSystem\Cards\ApplicationCard;
use EKO\DesignSystem\Cards\IndustryCard;
use EKO\DesignSystem\Cards\ArticleCard;

use EKO\DesignSystem\Navigation\Breadcrumb;
use EKO\DesignSystem\Navigation\DocsNav;
use EKO\DesignSystem\Navigation\NavItem;

use EKO\DesignSystem\Toggles\Checkbox;
use EKO\DesignSystem\Toggles\Toggle;

use EKO\DesignSystem\Addons\EkoData\EkoData;
use EKO\DesignSystem\Addons\EkoData\StatusTracker;
use EKO\DesignSystem\Addons\Icf02\Icf02;
use EKO\DesignSystem\Addons\Icf02\Pincode;
use EKO\DesignSystem\Addons\Icf02\Sidebar;
use EKO\DesignSystem\Addons\Icf02\StatusBadge;
use EKO\DesignSystem\Addons\EkoQ\EkoQ;
use EKO\DesignSystem\Addons\EkoQ\LocationCard as EkoQLocationCard;
use EKO\DesignSystem\Addons\EkoQ\Modal as EkoQModal;
use EKO\DesignSystem\Addons\EkoQ\Table as EkoQTable;


// In this repository the files are served from the web root; a published showcase gets its folder's URL from the generated page
DesignSystem::setBaseUrl(defined('EKO_SHOWCASE_BASE_URL') ? EKO_SHOWCASE_BASE_URL : '/');

// The showcase shows every addon too, so their stylesheets are linked in the head
DesignSystem::enableAddon(EkoData::class);
DesignSystem::enableAddon(Icf02::class);
DesignSystem::enableAddon(EkoQ::class);


/** The EKO logo for the ICF-02 sidebar example. The addon ships no logo (apps pass their own URL), so the showcase inlines one. */
const SHOWCASE_LOGO = 'data:image/svg+xml,' . '%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124.236 48"%3E%3Cg fill="%2300559e"%3E'
    . '%3Cpath d="M464.97 270.236a24 24 0 1 0 24.032 24 23.906 23.906 0 0 0-24.032-24zm.032 35.88a11.88 11.88 0 1 1 11.881-11.88A11.88 11.88 0 0 1 465 306.116z" transform="translate(-364.766 -270.236)"/%3E'
    . '%3Cpath d="M437.829 316.506h-6.213l-16.69-21.03-9.543 9.907v11.123h-4.957v-43.931h4.957v26.233l25.229-26.233h6.4l-18.688 19.384z" transform="translate(-359.441 -270.543)"/%3E'
    . '%3Cpath d="M387.157 277.1h-28.945v15h22.68v4.519h-22.68v15.376h28.976v4.518h-33.934v-43.93h33.9z" transform="translate(-353.254 -270.543)"/%3E'
    . '%3C/g%3E%3C/svg%3E';


/**
 * The themes the theme button cycles through, in order: `data-theme` value => label.
 * An empty value is the default (light) theme, which needs no attribute. Each other value needs a file in assets/css/themes/.
 */
const THEMES = [
    '' => 'Default',
    'dark' => 'Dark (experimental)',
    'sky' => 'Sky (experimental)',
];


/** The chapters of the magazine, in order: anchor => [title, summary]. Used for the contents and the top bar. */
const CHAPTERS = [
    'foundations' => ['Foundations', 'Colour, type and space: the tokens every component is built from.'],
    'buttons' => ['Buttons', 'Four colours, six states, five sizes, one consistent way to act.'],
    'fields' => ['Form fields', 'Inputs, text areas, dropdowns, search and date fields that explain themselves.'],
    'links' => ['Links', 'Quiet inline links and bold calls to action.'],
    'icons' => ['Icons', 'Around 1,600 icons that take on the colour around them.'],
    'navigation' => ['Navigation', 'Menu items, breadcrumbs and a contents column that show where you are.'],
    'section-heading' => ['Section heading', 'The title that opens every part of a page.'],
    'product-card' => ['Product card', 'An instrument at a glance, with its key specifications.'],
    'contact-card' => ['Contact card', 'A person behind the product, one click away.'],
    'image-cards' => ['Image cards', 'Applications, industries and stories, led by a photo.'],
    'spec-table' => ['Spec table', 'The full specifications, readable at a glance.'],
    'accordion' => ['Accordion', 'Questions that open into answers, one tap at a time.'],
    'toggle' => ['Toggle', 'Two or more ways to look at the same thing, one tap apart.'],
    'checkbox' => ['Checkbox', 'Yes or no, for each item on its own.'],
    'progress' => ['Progress bar', 'How much of a known total is done, at a glance.'],
    'eko-data' => ['EKO Data addon', 'Status trackers that follow a deployment step by step.'],
    'icf-02' => ['ICF-02 addon', 'The calibration facility\'s main menu, its pincode sign-in and its status badges.'],
    'eko-q' => ['EKO Q addon', 'The sensor table of the EKO Q app, sorted with one click, its location cards and its modals.'],
];


/**
 * The short title of every figure, for the contents column: figure number => title.
 * The number's first part is the chapter's position in `CHAPTERS`. When you add a figure, add its title here.
 */
const FIGURE_TITLES = [
    '1.1' => 'Colour roles', '1.2' => 'Type scale', '1.3' => 'Spacing scale',
    '2.1' => 'Variants and states', '2.2' => 'Sizes', '2.3' => 'With an icon',
    '3.1' => 'Text input', '3.2' => 'Dropdown and text area', '3.3' => 'Search field',
    '3.4' => 'Date field', '3.5' => 'Date range',
    '4.1' => 'Inline links', '4.2' => 'Action links',
    '5.1' => 'Outline and solid', '5.2' => 'Icon colours',
    '6.1' => 'Navigation items', '6.2' => 'Breadcrumb', '6.3' => 'Docs navigation',
    '7.1' => 'With and without a link',
    '8.1' => 'Complete and minimal',
    '9.1' => 'Complete and minimal',
    '10.1' => 'Application and article', '10.2' => 'Industry card', '10.3' => 'Text-only cards',
    '11.1' => 'Comparison table', '11.2' => 'Key/value table',
    '12.1' => 'Numbered FAQ', '12.2' => 'Several open', '12.3' => 'Item states',
    '13.1' => 'Map and list view', '13.2' => 'More options', '13.3' => 'States',
    '14.1' => 'A list of sensors', '14.2' => 'States',
    '15.1' => 'Counts', '15.2' => 'States',
    '16.1' => 'In progress', '16.2' => 'A failed step',
    '17.1' => 'Sidebar', '17.2' => 'Pincode', '17.3' => 'Wrong and right', '17.4' => 'Status badges', '17.5' => 'Running',
    '18.1' => 'Sensors table', '18.2' => 'Empty table', '18.3' => 'Location cards', '18.4' => 'Modal types', '18.5' => 'Open a modal',
];



/**
 * Prints the head of a chapter: the large outlined number, the kicker, the title and the lede.
 *
 * @param string $anchor
 * The chapter's key in `CHAPTERS`, used as the element id.
 *
 * @param string $kicker
 * The small line above the title (e.g., "Components").
 *
 * @param string $lede
 * The introduction under the title. It is inserted as HTML, so it may contain `<code>`.
 */
function printChapterHead($anchor, $kicker, $lede) {
    $number = str_pad(array_search($anchor, array_keys(CHAPTERS)) + 1, 2, '0', STR_PAD_LEFT);
    $title = CHAPTERS[$anchor][0];
    echo "<div class=\"sc-chapter-head\">";
    echo "<div class=\"sc-chapter-number\" aria-hidden=\"true\">$number</div>";
    echo "<div><p class=\"sc-kicker\">" . escapeHtml($kicker) . " · Chapter $number</p>";
    echo "<h2 class=\"sc-chapter-title\">" . escapeHtml($title) . "</h2>";
    echo "<p class=\"sc-lede\">$lede</p></div>";
    echo "</div>";
}

/**
 * Prints a numbered figure: a stage with the live example, and a caption under it.
 *
 * @param string $number
 * The figure number (e.g., "2.1").
 *
 * @param string $caption
 * The caption text. It is inserted as HTML, so it may contain `<code>`.
 *
 * @param callable $render
 * A function that prints the example, e.g. with `echo new Button("Label");`.
 *
 * @param string $stageClass [optional]
 * Extra classes for the stage (e.g., "sc-stage-flush" for an example that fills it).
 *
 * @param string $style [optional]
 * Extra inline styles for the stage (e.g., "background: var(--color-surface);").
 */
function printFigure($number, $caption, $render, $stageClass = '', $style = '') {
    echo "<figure class=\"sc-figure\" id=\"fig-" . str_replace('.', '-', $number) . "\">";
    echo "<div class=\"sc-stage $stageClass\" style=\"$style\">";
    $render();
    echo "</div>";
    echo "<figcaption><strong>Fig. $number</strong><span>$caption</span></figcaption>";
    echo "</figure>";
}

/**
 * Prints the state index: the sidebar that names every state or variant of a component.
 *
 * @param array $states
 * The states as name => explanation. The explanation is inserted as HTML, so it may contain `<code>`.
 *
 * @param string $title [optional]
 * The heading of the sidebar.
 */
function printStates($states, $title = 'States & variants') {
    echo "<aside class=\"sc-states\"><p class=\"sc-kicker sc-states-title\">" . escapeHtml($title) . "</p><dl>";
    foreach ($states as $name => $explanation) {
        echo "<dt>" . escapeHtml($name) . "</dt><dd>$explanation</dd>";
    }
    echo "</dl></aside>";
}

/**
 * Builds a footnote marker: a small superscript number that links to the footnote at the end of the chapter.
 *
 * @param string $id
 * The footnote id, matching a key passed to `printFootnotes()` (e.g., "buttons-events").
 *
 * @param int $number
 * The number shown, matching the footnote's position in its chapter.
 *
 * @return string
 * The marker's HTML.
 */
function footnoteRef($id, $number) {
    return "<sup class=\"sc-footnote-ref\"><a href=\"#fn-$id\" id=\"fnref-$id\" aria-label=\"Footnote $number\">$number</a></sup>";
}

/**
 * Prints the footnotes of a chapter, each with a link back to its marker.
 *
 * @param array $notes
 * The footnotes in order, as id => text. The id matches `footnoteRef()`.
 * The text is inserted as HTML, so it may contain `<code>`.
 */
function printFootnotes($notes) {
    echo "<aside class=\"sc-footnotes\" aria-label=\"Footnotes\"><ol>";
    foreach ($notes as $id => $text) {
        echo "<li id=\"fn-$id\">$text <a class=\"sc-footnote-back\" href=\"#fnref-$id\" aria-label=\"Back to the text\">↩</a></li>";
    }
    echo "</ol></aside>";
}

/**
 * Prints a block of example code.
 * Given one code sample, it prints a single block with the language label in the upper left corner.
 * Given several (e.g., PHP and Jinja), it prints one block with a tab per language. Choosing a language
 * switches every block on the page to it, and the choice is remembered in this browser.
 *
 * @param string|array $code
 * The code, shown exactly as written (it is escaped), or the samples as language label => code.
 *
 * @param string $language [optional]
 * The language label of a single code sample. Defaults to "PHP". Ignored when `$code` is an array.
 */
function printCode($code, $language = 'PHP') {
    static $blockCount = 0;
    $samples = is_array($code) ? $code : [$language => $code];

    if (count($samples) === 1) {
        echo "<pre class=\"sc-code\" data-language=\"" . escapeHtml(array_key_first($samples)) . "\"><code>"
            . escapeHtml(trim(reset($samples))) . "</code></pre>";
        return;
    }

    // One tab and one panel per language; the first language is shown until the script restores a saved choice
    $blockCount++;
    $tabs = '';
    $panels = '';
    $first = true;
    foreach ($samples as $label => $sample) {
        $id = "sc-code-$blockCount-" . strtolower(preg_replace('/[^a-z0-9]+/i', '-', $label));
        $tabs .= "<button type=\"button\" class=\"sc-code-tab\" role=\"tab\" id=\"$id-tab\" aria-controls=\"$id\""
            . " aria-selected=\"" . ($first ? 'true' : 'false') . "\" tabindex=\"" . ($first ? '0' : '-1') . "\""
            . " data-language=\"" . escapeHtml($label) . "\">" . escapeHtml($label) . "</button>";
        $panels .= "<pre class=\"sc-code\" role=\"tabpanel\" id=\"$id\" aria-labelledby=\"$id-tab\" data-language=\"" . escapeHtml($label) . "\""
            . ($first ? '' : ' hidden') . "><code>" . escapeHtml(trim($sample)) . "</code></pre>";
        $first = false;
    }
    echo "<div class=\"sc-code-tabs\"><div class=\"sc-code-tablist\" role=\"tablist\" aria-label=\"Language\">$tabs</div>$panels</div>";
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
function escapeHtml($value) {
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/**
 * Builds the items of the page's contents column: one numbered group per chapter, with a link to each of its figures.
 *
 * @return array
 * The items for `DocsNav`.
 */
function contentsItems() {
    $items = [];
    $chapter = 0;
    foreach (CHAPTERS as $anchor => [$title]) {
        $chapter++;
        $item = ["label" => $title, "url" => "#$anchor", "number" => "$chapter.0"];
        foreach (FIGURE_TITLES as $figure => $figureTitle) {
            if (strtok($figure, '.') === (string) $chapter) {
                $item["items"][] = ["label" => $figureTitle, "url" => "#fig-" . str_replace('.', '-', $figure), "number" => $figure];
            }
        }
        $items[] = $item;
    }
    return $items;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EKO Design System</title>
    <?= DesignSystem::stylesheet() ?>
    <link rel="stylesheet" href="<?= escapeHtml(DesignSystem::url('showcase/showcase.css')) ?>">
    <?= DesignSystem::scripts() ?>
</head>
<body class="sc-page">
<div class="sc-shell">

    <!-- Contents column: the design system's own DocsNav. Its logo is drawn as a mask (showcase.css), so it follows the theme -->
    <?= new DocsNav(
        items: contentsItems(),
        logo: DesignSystem::url('assets/images/eko-logo.svg'),
        logoAlt: 'EKO Instruments home',
        title: 'Design system · Showcase',
        metadata: [
            'Chapters' => count(CHAPTERS),
            'Source' => 'EKO Library 2027',
        ],
        label: 'Contents',
        id: 'sc-nav',
        attributes: ['class' => 'sc-nav', 'style' => "--sc-logo-url: url('" . DesignSystem::url('assets/images/eko-logo.svg') . "')"],
    ) ?>

    <div class="sc-body">

    <!-- Top bar: the wordmark only shows on small screens, where the contents column is a menu button -->
    <header class="sc-topbar">
        <div class="sc-wrap">
            <div class="sc-wordmark">
                <!-- The logo leads to the home page of the site the showcase runs on -->
                <a class="sc-logo-link" href="/" aria-label="EKO Instruments home">
                    <span class="sc-logo" aria-hidden="true" style="--sc-logo-url: url('<?= escapeHtml(DesignSystem::url('assets/images/eko-logo.svg')) ?>')"></span>
                </a>
                <a class="sc-wordmark-label" href="#top">Design System</a>
            </div>
            <?php echo new Button("Theme: Light", state: "negative", icon: "color-palette-outline", attributes: ["id" => "sc-theme-toggle", "data-themes" => json_encode(THEMES), "title" => "Switch to the next theme"]); ?>
        </div>
        <div class="sc-progress" aria-hidden="true"></div>
    </header>

    <main id="top">

        <!-- Cover -->
        <section class="sc-cover">
            <div class="sc-wrap">
                <p class="sc-kicker">EKO Instruments · Design System · <?= date('F Y') ?></p>
                <h1 class="sc-cover-title">Precision, built to scale.</h1>
                <p class="sc-cover-lede">
                    A tour of the components behind the EKO website: what they are for, how they behave,
                    and every state they can be in. Everything you see on this page is rendered live by the design system.
                </p>
                <ol class="sc-cover-lines">
                    <li><strong><?= count(CHAPTERS) ?> chapters</strong>From foundations to full specification tables and application addons.</li>
                    <li><strong>3 token layers</strong>Brand, semantic and component: change once, update everywhere.</li>
                    <li><strong><?= count(THEMES) ?> themes</strong>Switch the theme in the top bar to see every page change.</li>
                    <li><strong>PHP &amp; HTML</strong>Each component comes with a class and plain markup.</li>
                </ol>
            </div>
        </section>
        <div class="sc-brand-rule"></div>

        <!-- Contents -->
        <section class="sc-contents" aria-labelledby="contents-title">
            <div class="sc-wrap">
                <div class="sc-contents-head">
                    <h2 id="contents-title">On this page</h2>
                    <p class="sc-kicker"><?= count(CHAPTERS) ?> chapters</p>
                </div>
                <ol class="sc-contents-list">
                    <?php $number = 1; foreach (CHAPTERS as $anchor => [$title, $summary]) { ?>
                        <li>
                            <a href="#<?= $anchor ?>">
                                <span class="sc-contents-number"><?= str_pad($number++, 2, '0', STR_PAD_LEFT) ?></span>
                                <span class="sc-contents-title"><?= escapeHtml($title) ?></span>
                                <span class="sc-contents-summary"><?= escapeHtml($summary) ?></span>
                            </a>
                        </li>
                    <?php } ?>
                </ol>
            </div>
        </section>


        <!-- 01 Foundations -->
        <section class="sc-chapter" id="foundations">
            <div class="sc-wrap">
                <?php printChapterHead('foundations', 'The basics',
                    'Every component is built from the same three layers of tokens: the EKO brand values, the role each value plays,
                    and the component that uses it. Change a role once and every component follows. That is exactly how dark mode works.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('1.1', 'Colour roles. Components never use a brand colour directly, only these roles. The values are read live from the current theme.', function () {
                            $swatches = [
                                ['--color-primary', 'Primary', 'Actions and CTAs'],
                                ['--color-text-brand', 'Text brand', 'Headings and labels'],
                                ['--color-text', 'Text', 'Body copy'],
                                ['--color-text-muted', 'Text muted', 'Help text'],
                                ['--color-accent', 'Accent', 'Tags and categories'],
                                ['--color-text-accent', 'Text accent', 'Navigation chevrons'],
                                ['--color-surface-raised', 'Surface raised', 'Cards'],
                                ['--color-surface-highlight', 'Surface highlight', 'Hovered options'],
                                ['--color-border', 'Border', 'Rules and fields'],
                                ['--color-link-hover', 'Link hover', 'Inline links'],
                                ['--color-error', 'Error', 'Validation'],
                                ['--color-success', 'Success', 'Validation'],
                                ['--color-enquiry', 'Enquiry', 'Add to list'],
                                ['--color-destructive', 'Destructive', 'Delete, remove'],
                            ];
                            echo "<div class=\"sc-swatches\">";
                            foreach ($swatches as [$token, $name, $role]) {
                                echo "<div class=\"sc-swatch\" style=\"--sc-swatch: var($token)\" data-token=\"$token\">"
                                    . "<strong>$name</strong><code>$token</code><span>$role</span><code class=\"sc-swatch-value\"></code></div>";
                            }
                            echo "</div>";
                        }); ?>

                        <?php printFigure('1.2', 'The type scale, set in Reader. Bold for headlines and actions, regular for reading. Body text runs at 140% line height, headings at 110%.', function () {
                            $styles = [
                                ['Display', '--font-size-4xlarge', '48px · 110% · bold', 'font-size: var(--font-size-4xlarge); font-weight: 700; line-height: 1.1; letter-spacing: -0.6px', 'Almost a century of precision.'],
                                ['Section heading', '--font-size-3xlarge', '38px · 110% · bold', 'font-size: var(--font-size-3xlarge); font-weight: 700; line-height: 1.1; letter-spacing: -0.6px', 'Popular Products'],
                                ['Lead', '--font-size-2xlarge', '30px · 110% · bold', 'font-size: var(--font-size-2xlarge); font-weight: 700; line-height: 1.1', 'ISO Certified'],
                                ['Card title', '--font-size-xlarge', '22px · 110% · bold', 'font-size: var(--font-size-xlarge); font-weight: 700; line-height: 1.1; letter-spacing: -0.6px', 'MS-80SH'],
                                ['Body large', '--font-size-large', '20px · 140%', 'font-size: var(--font-size-large)', 'Precision data for solar and thermal projects.'],
                                ['Body', '--font-size-default', '18px · 140%', 'font-size: var(--font-size-default)', 'Scientific instruments. Reliable measurements.'],
                                ['Body small', '--font-size-small', '15px · 140%', 'font-size: var(--font-size-small)', 'Class A pyranometer with ventilator and heater.'],
                                ['Metadata', '--font-size-xsmall', '12px · 140%', 'font-size: var(--font-size-xsmall)', '6 minutes read · 12 November 2026'],
                                ['Tags & tables', '--font-size-2xsmall', '10px · bold', 'font-size: var(--font-size-2xsmall); font-weight: 700; text-transform: uppercase', 'Class A · Instruments'],
                            ];
                            echo "<div class=\"sc-type\">";
                            foreach ($styles as [$name, $token, $spec, $style, $sample]) {
                                echo "<div class=\"sc-type-row\"><div class=\"sc-type-meta\"><strong>$name</strong>$token<br>$spec</div>"
                                    . "<div class=\"sc-type-sample\" style=\"$style\">$sample</div></div>";
                            }
                            echo "</div>";
                        }); ?>

                        <?php printFigure('1.3', 'The spacing scale. Gaps and paddings always come from this list, so layouts line up across components.', function () {
                            echo "<div class=\"sc-space\">";
                            foreach (['3xsmall' => 2, '2xsmall' => 4, 'xsmall' => 6, 'small' => 8, 'medium' => 12, 'large' => 16, 'xlarge' => 20, '2xlarge' => 24, '3xlarge' => 32, '4xlarge' => 64] as $name => $px) {
                                echo "<div class=\"sc-space-row\"><span class=\"sc-space-label\">--space-$name · {$px}px</span>"
                                    . "<span class=\"sc-space-bar\" style=\"--sc-space: calc(var(--space-$name) * 4)\"></span></div>";
                            }
                            echo "</div>";
                        }); ?>
                    </div>

                    <div class="sc-stack">
                        <blockquote class="sc-quote">
                            <p>“Solid fills remain flat; use the blue–cyan–teal spectrum only for the brand rule.”</p>
                            <cite>EKO Library 2027 · Foundations</cite>
                        </blockquote>
                        <?php printStates([
                            'Brand tokens' => 'The raw EKO values, such as <code>--brand-eko-blue</code>. Only the semantic layer uses them.',
                            'Semantic tokens' => 'What a value is for, such as <code>--color-text-brand</code>. Themes override only these.',
                            'Component tokens' => 'One per design decision in a component, such as <code>--product-card-width</code>. Override them to restyle one component.',
                            'Themes' => 'A theme is a single block of semantic overrides, such as <code>[data-theme="dark"]</code> or the experimental <code>[data-theme="sky"]</code>. Cycle through them with the theme button in the top bar.',
                        ], 'How the tokens work'); ?>
                    </div>
                </div>
            </div>
        </section>


        <!-- 02 Buttons -->
        <section class="sc-chapter" id="buttons">
            <div class="sc-wrap">
                <?php printChapterHead('buttons', 'Components',
                    'Buttons start an action. Blue is the default, red removes, green confirms and yellow is reserved for enquiries
                    and adding to a list. Every colour has the same six states, and hover and pressed are mixed from the base colour,
                    so a new colour gets its states for free.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('2.1', 'Every variant in every state. Hover and pressed are shown frozen here; on a real page they follow the mouse.', function () {
                            $columns = ['Default' => '', 'Hover' => 'sc-force-hover', 'Pressed' => 'sc-force-pressed', 'Disabled' => '', 'Loading' => '', 'Negative' => ''];
                            echo "<div class=\"sc-matrix\" style=\"--sc-matrix-columns: 6\"><span></span>";
                            foreach (array_keys($columns) as $label) {
                                echo "<span class=\"sc-matrix-label\">$label</span>";
                            }
                            foreach ([null => 'Primary', 'destructive' => 'Destructive', 'positive' => 'Positive', 'enquiry' => 'Enquiry'] as $style => $name) {
                                echo "<span class=\"sc-matrix-label\">$name</span>";
                                foreach ($columns as $label => $class) {
                                    $state = in_array($label, ['Disabled', 'Loading', 'Negative']) ? strtolower($label) : null;
                                    echo "<div class=\"$class\">";
                                    echo new Button("Label", style: $style ?: null, state: $state);
                                    echo "</div>";
                                }
                            }
                            echo "</div>";
                        }); ?>

                        <?php printFigure('2.2', 'Five sizes, from 24 to 48px high. Medium is the default; every size has a minimum width, so short labels still give a comfortable target. The type and icon stay the same size.', function () {
                            $sizes = ['xsmall' => 'XS', 'small' => 'S', 'medium' => 'M', 'large' => 'L', 'xlarge' => 'XL'];
                            echo "<div class=\"sc-matrix\" style=\"--sc-matrix-columns: 5\"><span></span>";
                            foreach ($sizes as $label) {
                                echo "<span class=\"sc-matrix-label\">$label</span>";
                            }
                            foreach (['Default' => [null, null], 'Negative' => ['negative', null], 'With an icon' => [null, 'download-outline']] as $name => [$state, $icon]) {
                                echo "<span class=\"sc-matrix-label\">$name</span>";
                                foreach (array_keys($sizes) as $size) {
                                    echo "<div>";
                                    echo new Button("Label", state: $state, icon: $icon, size: $size);
                                    echo "</div>";
                                }
                            }
                            echo "</div>";
                        }); ?>

                        <?php printFigure('2.3', 'With an icon. The icon follows the text colour, also when the button is outlined or hovered.', function () {
                            echo new Button("Send enquiry", style: "enquiry", icon: "envelope-outline");
                            echo new Button("Download datasheet", icon: "download-outline");
                            echo new Button("Contact sales", state: "negative", icon: "call-outline");
                        }); ?>

                        <?php printCode([
                            'PHP' => '
// 2.1: style is "destructive", "positive" or "enquiry" (none for primary),
// state is "disabled", "loading" or "negative"
echo new Button("Label");
echo new Button("Label", style: "destructive", state: "loading");
echo new Button("Label", style: "positive", state: "negative");

// 2.2: size is "xsmall", "small", "medium" (the default), "large" or "xlarge"
echo new Button("Label", size: "xsmall");
echo new Button("Label", state: "negative", size: "large");

// 2.3
echo new Button("Send enquiry", style: "enquiry", icon: "envelope-outline");
echo new Button("Download datasheet", icon: "download-outline");
echo new Button("Contact sales", state: "negative", icon: "call-outline");
                            ',
                            'Jinja' => '
{# 2.1: style is "destructive", "positive" or "enquiry" (none for primary),
   state is "disabled", "loading" or "negative" #}
{{ eko.Button("Label") }}
{{ eko.Button("Label", style = "destructive", state = "loading") }}
{{ eko.Button("Label", style = "positive", state = "negative") }}

{# 2.2: size is "xsmall", "small", "medium" (the default), "large" or "xlarge" #}
{{ eko.Button("Label", size = "xsmall") }}
{{ eko.Button("Label", state = "negative", size = "large") }}

{# 2.3 #}
{{ eko.Button("Send enquiry", style = "enquiry", icon = "envelope-outline") }}
{{ eko.Button("Download datasheet", icon = "download-outline") }}
{{ eko.Button("Contact sales", state = "negative", icon = "call-outline") }}
                            ',
                            'React' => '
import { Button } from "@eko-instruments/design-system/react";

{/* 2.1: style is "destructive", "positive" or "enquiry" (none for primary),
    state is "disabled", "loading" or "negative" */}
<Button label="Label" />
<Button label="Label" style="destructive" state="loading" />
<Button label="Label" style="positive" state="negative" />

{/* 2.2: size is "xsmall", "small", "medium" (the default), "large" or "xlarge" */}
<Button label="Label" size="xsmall" />
<Button label="Label" state="negative" size="large" />

{/* 2.3 */}
<Button label="Send enquiry" style="enquiry" icon="envelope-outline" />
<Button label="Download datasheet" icon="download-outline" />
<Button label="Contact sales" state="negative" icon="call-outline" />

{/* Events go through attributes, as React props */}
<Button label="Send" type="submit" attributes={{ onClick: sendForm }} />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Default' => 'The resting state, filled with the variant colour.',
                        'Hover' => 'Darkens by 15% (<code>--state-hover-overlay</code>).',
                        'Pressed' => 'Darkens by 30% while the mouse button is down.',
                        'Disabled' => 'Muted grey and not clickable. Uses the native <code>disabled</code> attribute.',
                        'Loading' => 'A spinner replaces the icon; the button keeps its colour. Stops spinning for visitors who prefer reduced motion.',
                        'Negative' => 'Outlined, for secondary actions and links to other pages. Fills with its colour on hover.',
                        'Events' => 'Attach click handlers through the <code>attributes</code> argument.' . footnoteRef('buttons-events', 1),
                    ]); ?>
                </div>
                <?php printFootnotes([
                    'buttons-events' => 'Event listeners can be injected by setting them as an attribute of the element, through the
                        <code>attributes</code> argument: <code>echo new Button("Send", attributes: ["onclick" =&gt; "sendForm()"]);</code>
                        The value is escaped, so quotes in it are safe. For anything longer than a single call, give the button an
                        <code>id</code> and attach the listener in your own script with <code>addEventListener</code>.',
                ]); ?>
            </div>
        </section>


        <!-- 03 Form fields -->
        <section class="sc-chapter" id="fields">
            <div class="sc-wrap">
                <?php printChapterHead('fields', 'Components',
                    'A field is a label, a control and a line of help text underneath. The help text is linked to the control,
                    so screen readers read it out too. Text inputs, text areas and dropdowns share the same states.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('3.1', 'Text input in its five states. Focus is frozen here to show the blue border.', function () {
                            echo new Input("Full name", name: "sc-name", placeholder: "John Doe", info: "Your complete name.", required: true);
                            echo "<div class=\"sc-force-focus\">";
                            echo new Input("Full name", name: "sc-name-focus", value: "John Doe", info: "Focus: a blue border.", required: true);
                            echo "</div>";
                            echo new Input("Email address", name: "sc-email-error", type: "email", value: "john@", state: "error", info: "Please enter a valid email address.", required: true);
                            echo new Input("Email address", name: "sc-email-success", type: "email", value: "john.doe@example.com", state: "success", info: "Looks good!", required: true);
                            echo new Input("Full name", name: "sc-name-disabled", value: "John Doe", state: "disabled", info: "This field is disabled.");
                        }); ?>

                        <?php printFigure('3.2', 'Dropdown and text area. The dropdown is a native select underneath, so it submits, validates and resets like any field. Open it to see the option states.', function () {
                            $options = ['ms-80sh' => 'MS-80SH Pyranometer', 'ms-80' => 'MS-80 Pyranometer', 'ms-60' => 'MS-60 Pyranometer', 'ms-40' => 'MS-40 Pyranometer'];
                            echo new Dropdown("Product of interest", id: "sc-product", options: $options, info: "Choose an instrument.", required: true);
                            echo new Dropdown("Product of interest", id: "sc-product-selected", options: $options, value: "ms-80sh", state: "success", info: "Successfully selected!");
                            echo new Textarea("Message", name: "sc-message", placeholder: "How can we help?", info: "We usually answer within one working day.");
                        }); ?>

                        <?php printFigure('3.3', 'Search field. The label is hidden but still read out, and the magnifier submits the form. It takes the same states as any field.', function () {
                            echo new Search(name: "sc-search");
                            echo "<div class=\"sc-force-focus\">";
                            echo new Search(name: "sc-search-focus", value: "Pyranometer");
                            echo "</div>";
                            echo new Search("Search products", name: "sc-search-label", placeholder: "Product name or model", labelHidden: false, info: "Search by name or model number.");
                            echo new Search(name: "sc-search-error", value: "xyz", state: "error", info: "No results for this query.");
                            echo new Search(name: "sc-search-disabled", state: "disabled");
                        }); ?>

                        <?php printFigure('3.4', 'Date field. Try it: the calendar opens below the field, with today outlined. Picking a day fills the field straight away; the date shows as YYYY-MMM-DD and is submitted as YYYY-MM-DD. The second field only allows dates up to today.', function () {
                            echo new DateField("Installation date", name: "sc-installed", info: "When the instrument was mounted.");
                            echo new DateField("Installation date", name: "sc-installed-filled", value: "2020-08-15");
                            echo new DateField("Calibration date", name: "sc-calibrated", max: date("Y-m-d"), required: true, state: "error", info: "Please choose the date of the last calibration.");
                            echo new DateField("Installation date", name: "sc-installed-disabled", value: "2020-08-15", state: "disabled");
                        }, '', 'overflow: visible'); ?>

                        <?php printFigure('3.5', 'Date range, the Period of Analysis. Both dates open one picker that shows the whole period as a band: from the start date, the first click sets the start and the next the end; from the end date, a click moves the end.', function () {
                            echo new DateRange("Period of Analysis", name: "sc-period", startValue: "2025-03-03", endValue: "2025-03-14");
                            echo new DateRange("Measurement period", name: "sc-period-empty", max: date("Y-m-d"), required: true, labelHidden: false, info: "Up to today.");
                        }, '', 'overflow: visible'); ?>

                        <?php printCode([
                            'PHP' => '
// 3.1
echo new Input("Full name", name: "name", placeholder: "John Doe", info: "Your complete name.", required: true);
echo new Input("Email address", name: "email", type: "email", value: "john@", required: true,
          state: "error", info: "Please enter a valid email address.");
echo new Input("Email address", name: "email", type: "email", value: "john.doe@example.com", required: true,
          state: "success", info: "Looks good!");
echo new Input("Full name", name: "name", value: "John Doe", state: "disabled", info: "This field is disabled.");

// 3.2
$products = ["ms-80sh" => "MS-80SH Pyranometer", "ms-80" => "MS-80 Pyranometer",
             "ms-60" => "MS-60 Pyranometer", "ms-40" => "MS-40 Pyranometer"];
echo new Dropdown("Product of interest", id: "product", options: $products, info: "Choose an instrument.", required: true);
echo new Dropdown("Product of interest", id: "product", options: $products, value: "ms-80sh",
             state: "success", info: "Successfully selected!");
echo new Textarea("Message", name: "message", placeholder: "How can we help?",
             info: "We usually answer within one working day.");

// 3.3
echo new Search(name: "q");
echo new Search("Search products", name: "q", placeholder: "Product name or model", labelHidden: false,
           info: "Search by name or model number.");
echo new Search(name: "q", value: "xyz", state: "error", info: "No results for this query.");
echo new Search(name: "q", state: "disabled");

// 3.4: dates are "YYYY-MM-DD" strings or DateTimeInterface objects
echo new DateField("Installation date", name: "installed", info: "When the instrument was mounted.");
echo new DateField("Installation date", name: "installed", value: "2020-08-15");
echo new DateField("Calibration date", name: "calibrated", max: date("Y-m-d"), required: true,
                   state: "error", info: "Please choose the date of the last calibration.");

// 3.5: submitted as period_start and period_end
echo new DateRange("Period of Analysis", name: "period", startValue: "2025-03-03", endValue: "2025-03-14");
echo new DateRange("Measurement period", name: "period", max: date("Y-m-d"), required: true,
                   labelHidden: false, info: "Up to today.");
                            ',
                            'Jinja' => '
{# 3.1 #}
{{ eko.Input("Full name", name = "name", placeholder = "John Doe", info = "Your complete name.", required = True) }}
{{ eko.Input("Email address", name = "email", type = "email", value = "john@", required = True,
             state = "error", info = "Please enter a valid email address.") }}
{{ eko.Input("Email address", name = "email", type = "email", value = "john.doe@example.com", required = True,
             state = "success", info = "Looks good!") }}
{{ eko.Input("Full name", name = "name", value = "John Doe", state = "disabled", info = "This field is disabled.") }}

{# 3.2 #}
{% set products = {"ms-80sh": "MS-80SH Pyranometer", "ms-80": "MS-80 Pyranometer",
                   "ms-60": "MS-60 Pyranometer", "ms-40": "MS-40 Pyranometer"} %}
{{ eko.Dropdown("Product of interest", id = "product", options = products, info = "Choose an instrument.", required = True) }}
{{ eko.Dropdown("Product of interest", id = "product", options = products, value = "ms-80sh",
                state = "success", info = "Successfully selected!") }}
{{ eko.Textarea("Message", name = "message", placeholder = "How can we help?",
                info = "We usually answer within one working day.") }}

{# 3.3 #}
{{ eko.Search(name = "q") }}
{{ eko.Search("Search products", name = "q", placeholder = "Product name or model", label_hidden = False,
              info = "Search by name or model number.") }}
{{ eko.Search(name = "q", value = "xyz", state = "error", info = "No results for this query.") }}
{{ eko.Search(name = "q", state = "disabled") }}

{# 3.4: dates are "YYYY-MM-DD" strings or datetime.date objects #}
{{ eko.DateField("Installation date", name = "installed", info = "When the instrument was mounted.") }}
{{ eko.DateField("Installation date", name = "installed", value = "2020-08-15") }}
{{ eko.DateField("Calibration date", name = "calibrated", max = today, required = True,
                 state = "error", info = "Please choose the date of the last calibration.") }}

{# 3.5: submitted as period_start and period_end #}
{{ eko.DateRange("Period of Analysis", name = "period", start_value = "2025-03-03", end_value = "2025-03-14") }}
{{ eko.DateRange("Measurement period", name = "period", max = today, required = True,
                 label_hidden = False, info = "Up to today.") }}
                            ',
                            'React' => '
"use client";   // the dropdown and the date fields run a script in the browser
import { Input, Textarea, Search, Dropdown, DateField, DateRange } from "@eko-instruments/design-system/react";

{/* 3.1: value is the starting value; add onChange to control it from state */}
<Input label="Full name" name="name" placeholder="John Doe" info="Your complete name." required />
<Input label="Email address" name="email" type="email" value={email} onChange={setEmail} required
       state={emailError ? "error" : null} info={emailError ?? undefined} />
<Input label="Full name" name="name" value="John Doe" state="disabled" info="This field is disabled." />

{/* 3.2 */}
const products = { "ms-80sh": "MS-80SH Pyranometer", "ms-80": "MS-80 Pyranometer",
                   "ms-60": "MS-60 Pyranometer", "ms-40": "MS-40 Pyranometer" };
<Dropdown label="Product of interest" id="product" options={products} info="Choose an instrument." required />
<Dropdown label="Product of interest" id="product" options={products} value={product} onChange={setProduct} />
<Textarea label="Message" name="message" placeholder="How can we help?"
          info="We usually answer within one working day." />

{/* 3.3 */}
<Search name="q" />
<Search label="Search products" name="q" placeholder="Product name or model" labelHidden={false}
        info="Search by name or model number." />
<Search name="q" value="xyz" state="error" info="No results for this query." />

{/* 3.4: dates are "YYYY-MM-DD" strings or Date objects; onChange gets "YYYY-MM-DD" ("" when cleared) */}
<DateField label="Installation date" name="installed" info="When the instrument was mounted." />
<DateField label="Installation date" name="installed" value={installed} onChange={setInstalled} />
<DateField label="Calibration date" name="calibrated" max={new Date()} required
           state="error" info="Please choose the date of the last calibration." />

{/* 3.5: submitted as period_start and period_end */}
<DateRange label="Period of Analysis" name="period" startValue="2025-03-03" endValue="2025-03-14" />
<DateRange label="Measurement period" name="period" max={new Date()} required labelHidden={false}
           info="Up to today." startValue={start} endValue={end} onStartChange={setStart} onEndChange={setEnd} />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Default' => 'Light grey border (blue for search). The label gets an asterisk when the field is required.',
                        'Focus' => 'Blue border while typing. The dropdown gets a thicker border when it is open.',
                        'Error' => 'Red border and red help text. Use the help text to explain how to fix it.',
                        'Success' => 'Green border and green help text, after a successful check.',
                        'Disabled' => 'Grey background, greyed label. The value is not submitted.',
                        'Dropdown options' => 'Hover and keyboard focus get a light blue background; the selected option is bold and blue.',
                        'Date picker' => 'Today has a blue outline, the chosen day is a blue circle, days of the next or previous month are grey, and days outside <code>min</code> and <code>max</code> cannot be picked. A range is a light blue band.',
                        'Date keyboard' => 'Arrow keys move a day or a week, Page Up and Page Down a month (with Shift a year), Enter picks, Escape closes.',
                        'Events' => 'React to typing or a new choice through the <code>attributes</code> argument.' . footnoteRef('fields-events', 1),
                    ]); ?>
                </div>
                <?php printFootnotes([
                    'fields-events' => 'Event listeners can be injected by setting them as an attribute of the element. The
                        <code>attributes</code> argument of <code>Input</code>, <code>Textarea</code> and <code>Dropdown</code> lands on the
                        control itself: <code>echo new Input("Email", name: "email", attributes: ["oninput" =&gt; "checkEmail(this)"]);</code>
                        For a dropdown, listen to <code>onchange</code> on the native select: the styled menu passes every choice on to it
                        as a normal <code>input</code> and <code>change</code> event.',
                ]); ?>
            </div>
        </section>


        <!-- 04 Links -->
        <section class="sc-chapter" id="links">
            <div class="sc-wrap">
                <?php printChapterHead('links', 'Components',
                    'Two kinds of links. The inline link sits quietly inside running text. The action link is a bold call to action
                    that ends a card or a section, always with an arrow.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('4.1', 'Inline links in their default, hover and disabled states.', function () {
                            echo "<p style=\"margin: 0; max-width: 60ch; line-height: 1.6\">Read the <a class=\"link\" href=\"#links\">calibration guide</a> before you start. "
                                . "On hover, <span class=\"sc-force-hover\"><a class=\"link\" href=\"#links\">the link turns soft blue</a></span>, "
                                . "and a <a class=\"link\" aria-disabled=\"true\">disabled link</a> is greyed out and cannot be clicked.</p>";
                        }); ?>

                        <?php printFigure('4.2', 'Action links. On hover they stay blue and get an underline.', function () {
                            echo "<a class=\"link link-action\" href=\"#links\">Learn More <span aria-hidden=\"true\">→</span></a>";
                            echo "<span class=\"sc-force-hover\"><a class=\"link link-action\" href=\"#links\">Learn More <span aria-hidden=\"true\">→</span></a></span>";
                        }); ?>

                        <?php printCode('
<!-- 4.1 -->
<a class="link" href="/guide">calibration guide</a>
<a class="link" aria-disabled="true">disabled link</a>

<!-- 4.2 -->
<a class="link link-action" href="/products">Learn More <span aria-hidden="true">→</span></a>
                        ', 'HTML'); ?>
                    </div>
                    <?php printStates([
                        'Inline' => 'Inherits the size of the text around it. No underline; turns soft blue on hover.',
                        'Action' => '20px bold. Stays blue and underlines on hover.',
                        'Disabled' => 'Set <code>aria-disabled="true"</code>: links have no native disabled state.',
                        'Focus' => 'A thin outline when reached with the keyboard.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 05 Icons -->
        <section class="sc-chapter" id="icons">
            <div class="sc-wrap">
                <?php printChapterHead('icons', 'Components',
                    'Around 1,600 Unicons in outline, solid and monochrome styles. An icon is a mask over the text colour, so it automatically matches
                    the button, link or heading it sits in. Set <code>--icon-width</code> and <code>--icon-height</code> to resize it.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('5.1', 'Outline icons for interface elements, solid icons for emphasis and small sizes.', function () {
                            $sets = [
                                'Outline' => ['sun-outline', 'temperature-outline', 'cloud-outline', 'bolt-outline', 'setting-outline', 'download-outline'],
                                'Solid' => ['chart-solid', 'chart-pie-solid', 'star-solid', 'lock-solid', 'clock-solid', 'check-circle-solid'],
                            ];
                            echo "<div class=\"sc-icon-grid\">";
                            foreach ($sets as $name => $icons) {
                                echo "<span class=\"sc-matrix-label\">$name</span>";
                                foreach ($icons as $icon) {
                                    echo "<span class=\"icon\" style=\"--icon-url: url('" . escapeHtml(DesignSystem::icon($icon)) . "')\" title=\"$icon\" aria-hidden=\"true\"></span>";
                                }
                            }
                            echo "</div>";
                        }); ?>

                        <?php printFigure('5.2', 'One icon, many colours: each one simply takes the colour of its text.', function () {
                            foreach (['var(--color-primary)', 'var(--color-accent)', 'var(--color-text-accent)', 'var(--color-error)', 'var(--color-success)', 'var(--color-text-muted)'] as $colour) {
                                echo "<span class=\"icon\" style=\"--icon-url: url('" . escapeHtml(DesignSystem::icon('sun-outline')) . "'); --icon-width: 40px; --icon-height: 40px; color: $colour\" aria-hidden=\"true\"></span>";
                            }
                        }); ?>

                        <?php printCode('
<!-- 5.1 -->
<span class="icon" style="--icon-url: url(\'/assets/icons/sun-outline.svg\')" aria-hidden="true"></span>
<span class="icon" style="--icon-url: url(\'/assets/icons/chart-solid.svg\')" aria-hidden="true"></span>

<!-- 5.2: 40px, in the colour of the text -->
<span class="icon" style="--icon-url: url(\'/assets/icons/sun-outline.svg\');
      --icon-width: 40px; --icon-height: 40px; color: var(--color-error)" aria-hidden="true"></span>
                        ', 'HTML'); ?>
                    </div>
                    <?php printStates([
                        'Outline' => 'File names ending in <code>-outline</code>. The default for buttons and links.',
                        'Solid' => 'File names ending in <code>-solid</code>. For small sizes and emphasis.',
                        'Monochrome' => 'File names ending in <code>-monochrome</code>. These are two-tone, and many have a filled background shape that shows as a solid block. Check one before using it, or pick the outline or solid version.',
                        'Size' => 'Defaults to 20px. Set <code>--icon-width</code> and <code>--icon-height</code> on the icon or a parent.',
                    ], 'Styles'); ?>
                </div>
            </div>
        </section>


        <!-- 06 Navigation -->
        <section class="sc-chapter" id="navigation">
            <div class="sc-wrap">
                <?php printChapterHead('navigation', 'Components',
                    'Menu items lead to the main sections; the breadcrumb shows the way back. Both use a small yellow chevron,
                    the one place where the warning yellow appears outside of enquiries.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('6.1', 'Navigation items. The section the visitor is in is bold with a blue line underneath.', function () {
                            echo new NavItem("Products", "#navigation");
                            echo new NavItem("Industries", "#navigation", active: true);
                            echo new NavItem("Calibration", "#navigation");
                            echo new NavItem("About EKO", "#navigation");
                        }); ?>

                        <?php printFigure('6.2', 'The breadcrumb spans the full page width, with the page gutter on the left. The current page is bold and not a link.', function () {
                            echo "<div style=\"width: 100%\">";
                            echo new Breadcrumb(["Home" => "#navigation", "Pyranometers" => "#navigation", "MS-80SH" => "#navigation", "Talk to an Expert"]);
                            echo "</div>";
                        }, 'sc-stage-flush'); ?>

                        <?php printFigure('6.3', 'The docs navigation, the contents column of a documentation page, with "Getting started" as the current page, "How to use" as its section being read and the Button group folded: the section is filled and the page\'s heading keeps only its bar. The column on the left of this page is one too: scroll, and the chapter and figure in view light up. Here it is 520px tall; on a page it fills the height of the window, below an app\'s sticky header with <code>--docs-nav-top</code>. Below 900px it becomes a menu button.', function () {
                            echo new DocsNav(
                                items: [
                                    ["label" => "Getting started", "url" => "#fig-6-3", "number" => "1.0", "active" => true, "items" => [
                                        ["label" => "How to use", "url" => "#fig-6-3", "number" => "1.1", "active" => true],
                                        ["label" => "Files", "url" => "#fig-6-3", "number" => "1.2"],
                                    ]],
                                    ["label" => "Foundations", "url" => "#fig-6-3", "number" => "2.0", "items" => [
                                        ["label" => "Colour", "url" => "#fig-6-3", "number" => "2.1"],
                                        ["label" => "Type", "url" => "#fig-6-3", "number" => "2.2"],
                                    ]],
                                    ["label" => "Button", "url" => "#fig-6-3", "number" => "3.0", "open" => false, "items" => [
                                        ["label" => "Playground", "url" => "#fig-6-3", "number" => "3.1"],
                                    ]],
                                ],
                                logo: DesignSystem::url("assets/images/eko-logo.svg"),
                                title: "Dev handoff · EKO Library 2027",
                                metadata: [
                                    "v04 · 30 Nov 2026",
                                    "Source" => "EKO Library 2027 (Figma)",
                                    "Contact" => ["text" => "Design team", "url" => "#fig-6-3"],
                                ],
                                scrollSpy: false, // the example's links all point at this figure, so its marks stay frozen
                                id: "sc-docs-nav-example",
                                attributes: ["class" => "sc-nav-example", "style" => "--docs-nav-height: 520px"]
                            );
                        }, '', 'justify-content: flex-start; padding: 0'); ?>

                        <?php printCode([
                            'PHP' => '
// 6.1
echo new NavItem("Products", "/products");
echo new NavItem("Industries", "/industries", active: true);
echo new NavItem("Calibration", "/calibration");
echo new NavItem("About EKO", "/about");

// 6.2
echo new Breadcrumb([
    "Home" => "/", "Pyranometers" => "/pyranometers", "MS-80SH" => "/products/ms-80sh",
    "Talk to an Expert",
]);

// 6.3: sections link to #anchors on the page; metadata lines are "Label" => value, or a bare value
echo new DocsNav(
    logo: "/images/eko-q.svg",
    title: "Dev handoff · EKO Library 2027",
    items: [
        ["label" => "Getting started", "url" => "#s1", "number" => "1.0", "items" => [
            ["label" => "How to use", "url" => "#s1-1", "number" => "1.1"],
            ["label" => "Files", "url" => "#s1-2", "number" => "1.2"],
        ]],
        ["label" => "Button", "url" => "#s3", "number" => "3.0", "open" => false, "items" => [
            ["label" => "Playground", "url" => "#s3-1", "number" => "3.1"],
        ]],
    ],
    metadata: [
        "v04 · 30 Nov 2026",
        "Source" => "EKO Library 2027 (Figma)",
        "Contact" => ["text" => "Design team", "url" => "#fig-6-3"],
    ],
);
                            ',
                            'Jinja' => '
{# 6.1 #}
{{ eko.NavItem("Products", "/products") }}
{{ eko.NavItem("Industries", "/industries", active = True) }}
{{ eko.NavItem("Calibration", "/calibration") }}
{{ eko.NavItem("About EKO", "/about") }}

{# 6.2: the current page has no URL #}
{{ eko.Breadcrumb({
    "Home": "/", "Pyranometers": "/pyranometers", "MS-80SH": "/products/ms-80sh",
    "Talk to an Expert": None,
}) }}

{# 6.3: an int key gives a metadata line without a label #}
{{ eko.DocsNav(
    logo = "/images/eko-q.svg",
    title = "Dev handoff · EKO Library 2027",
    items = [
        {"label": "Getting started", "url": "#s1", "number": "1.0", "items": [
            {"label": "How to use", "url": "#s1-1", "number": "1.1"},
            {"label": "Files", "url": "#s1-2", "number": "1.2"},
        ]},
        {"label": "Button", "url": "#s3", "number": "3.0", "open": False, "items": [
            {"label": "Playground", "url": "#s3-1", "number": "3.1"},
        ]},
    ],
    metadata = {
        0: "v04 · 30 Nov 2026",
        "Source": "EKO Library 2027 (Figma)",
        "Contact": {"text": "design@eko-instruments.com", "url": "mailto:design@eko-instruments.com"},
    }
) }}
                            ',
                            'React' => '
import { NavItem, Breadcrumb, DocsNav } from "@eko-instruments/design-system/react";

{/* 6.1 */}
<NavItem label="Products" url="/products" />
<NavItem label="Industries" url="/industries" active />

{/* 6.2: the current page has no URL */}
<Breadcrumb items={{
    "Home": "/", "Pyranometers": "/pyranometers", "MS-80SH": "/products/ms-80sh",
    "Talk to an Expert": null,
}} />

{/* 6.3: metadata is { "Label": value }, or a list of values without a label */}
<DocsNav
    logo="/images/eko-q.svg"
    title="Dev handoff · EKO Library 2027"
    items={[
        { label: "Getting started", url: "#s1", number: "1.0", items: [
            { label: "How to use", url: "#s1-1", number: "1.1" },
            { label: "Files", url: "#s1-2", number: "1.2" },
        ] },
        { label: "Button", url: "#s3", number: "3.0", open: false, items: [
            { label: "Playground", url: "#s3-1", number: "3.1" },
        ] },
    ]}
    metadata={{
        "Source": "EKO Library 2027 (Figma)",
        "Contact": { text: "design@eko-instruments.com", url: "mailto:design@eko-instruments.com" },
    }}
/>
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Navigation item' => 'Regular blue text with a chevron.',
                        'Active' => 'Bold, with a 2px blue line under the text and chevron. Set with <code>aria-current</code>.',
                        'Breadcrumb link' => 'Underlines on hover.',
                        'Current page' => 'The last item, bold and not clickable.',
                        'Docs: section in view' => 'Filled blue while its section is on screen; its group\'s heading gets a blue bar.',
                        'Docs: current page' => 'For a navigation across pages, mark the current page with <code>"active" =&gt; true</code> (<code>aria-current="page"</code>), which fills it. Its <code>#</code> sections are still marked while they are read; the page\'s heading then keeps only its bar.',
                        'Docs: sticky header' => 'Under an app\'s own sticky header, set <code>--docs-nav-top</code> to its height: the column sticks below it and is that much shorter, and the small-screen panel opens below it.',
                        'Docs: folded group' => 'The chevron points right and the links slide away. Start folded with <code>"open" =&gt; false</code>.',
                        'Docs: filter' => 'Shows only the groups that contain the text and unfolds them; Enter goes to the first match.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 07 Section heading -->
        <section class="sc-chapter" id="section-heading">
            <div class="sc-wrap">
                <?php printChapterHead('section-heading', 'Components',
                    'Every section of a page opens with the same heading: 38px bold, with an optional action link on the right
                    that leads to the full overview.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('7.1', 'With an action link, and on its own.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; gap: 48px; width: 100%\">";
                            echo new SectionHeading("Popular Products", link: "View all", linkUrl: "#section-heading");
                            echo new SectionHeading("About EKO");
                            echo "</div>";
                        }); ?>
                        <?php printCode([
                            'PHP' => '
echo new SectionHeading("Popular Products", link: "View all", linkUrl: "/products");
echo new SectionHeading("About EKO");
                            ',
                            'Jinja' => '
{{ eko.SectionHeading("Popular Products", link = "View all", link_url = "/products") }}
{{ eko.SectionHeading("About EKO") }}
                            ',
                            'React' => '
import { SectionHeading } from "@eko-instruments/design-system/react";

<SectionHeading title="Popular Products" link="View all" linkUrl="/products" />
<SectionHeading title="About EKO" />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Title only' => 'For sections without an overview page.',
                        'With link' => 'The link sits on the baseline of the title and wraps below it on small screens.',
                        'Heading level' => 'Choose <code>headingLevel</code> 1–6 to fit the page outline; the look stays the same.',
                    ], 'Variants'); ?>
                </div>
            </div>
        </section>


        <!-- 08 Product card -->
        <section class="sc-chapter" id="product-card">
            <div class="sc-wrap">
                <?php printChapterHead('product-card', 'Cards',
                    'The product card shows an instrument with its class, a one-line pitch and the specifications that matter most.
                    Every part except the title is optional, and left out completely when it is not given.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('8.1', 'Complete, and stripped back to title, label, description and link.', function () {
                            echo new ProductCard(
                                title: "MS-80SH",
                                label: "Class A",
                                description: "Class A pyranometer with ventilator and heater for utility-scale PV",
                                image: DesignSystem::url("assets/images/ms80sh.png"),
                                imageAlt: "MS-80SH Pyranometer",
                                table: [
                                    "ISO 9060:2018" => "spectrally flat, Class A",
                                    "IEC 61724-1:2021" => "Class A system compliant",
                                    "Warranty" => "5 years",
                                    "Recalibration" => "5 years",
                                ],
                                cta: "View product",
                                ctaUrl: "#product-card"
                            );
                            echo new ProductCard(
                                title: "ICF-02",
                                label: "New!",
                                description: "From ISO standards and uncertainty budgets to fully automated indoor calibration, everything your lab needs to know, in one place.",
                                image: DesignSystem::url("assets/images/icf-02.png"),
                                imageAlt: "EKO Instruments ICF-02 - Indoor Calibration Facility",
                                table: [
                                    ["Standard", "IS0 9847:2023"],
                                    ["Light Source", "300 LED or 150W Metal Halide"]
                                ],
                                cta: "Request Quote"
                            );
                            echo new ProductCard(
                                title: "Product Card",
                                description: "This is a card without an image, without a table and without a label.",
                                cta: "Call to action"
                            );
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>
                        <?php printCode([
                            'PHP' => '
echo new ProductCard(
    title: "MS-80SH",
    label: "Class A",
    description: "Class A pyranometer with ventilator and heater for utility-scale PV",
    image: "/assets/images/ms80sh.png",
    imageAlt: "MS-80SH Pyranometer",
    table: [
        "ISO 9060:2018" => "spectrally flat, Class A",
        "IEC 61724-1:2021" => "Class A system compliant",
        "Warranty" => "5 years",
        "Recalibration" => "5 years",
    ],
    cta: "View product",
    ctaUrl: "/products/ms-80sh"
);

// Repeat a name by writing the rows as lists; without ctaUrl the call to action is not a link
echo new ProductCard(
    title: "ICF-02",
    label: "New!",
    description: "From ISO standards and uncertainty budgets to fully automated indoor calibration, everything your lab needs to know, in one place.",
    image: "/assets/images/icf-02.png",
    imageAlt: "EKO Instruments ICF-02 - Indoor Calibration Facility",
    table: [
        ["Standard", "IS0 9847:2023"],
        ["Light Source", "300 LED or 150W Metal Halide"],
    ],
    cta: "Request Quote"
);

echo new ProductCard(
    title: "Product Card",
    description: "This is a card without an image, without a table and without a label.",
    cta: "Call to action"
);
                            ',
                            'Jinja' => '
{{ eko.ProductCard(
    title = "MS-80SH",
    label = "Class A",
    description = "Class A pyranometer with ventilator and heater for utility-scale PV",
    image = "/assets/images/ms80sh.png",
    image_alt = "MS-80SH Pyranometer",
    table = {
        "ISO 9060:2018": "spectrally flat, Class A",
        "IEC 61724-1:2021": "Class A system compliant",
        "Warranty": "5 years",
        "Recalibration": "5 years",
    },
    cta = "View product",
    cta_url = "/products/ms-80sh"
) }}

{# Repeat a name by writing the rows as lists; without cta_url the call to action is not a link #}
{{ eko.ProductCard(
    title = "ICF-02",
    label = "New!",
    description = "From ISO standards and uncertainty budgets to fully automated indoor calibration, everything your lab needs to know, in one place.",
    image = "/assets/images/icf-02.png",
    image_alt = "EKO Instruments ICF-02 - Indoor Calibration Facility",
    table = [
        ["Standard", "IS0 9847:2023"],
        ["Light Source", "300 LED or 150W Metal Halide"],
    ],
    cta = "Request Quote"
) }}

{{ eko.ProductCard(
    title = "Product Card",
    description = "This is a card without an image, without a table and without a label.",
    cta = "Call to action"
) }}
                            ',
                            'React' => '
import { ProductCard } from "@eko-instruments/design-system/react";

<ProductCard
    title="MS-80SH"
    label="Class A"
    description="Class A pyranometer with ventilator and heater for utility-scale PV"
    image="/images/ms80sh.png"
    imageAlt="MS-80SH Pyranometer"
    table={{
        "ISO 9060:2018": "spectrally flat, Class A",
        "IEC 61724-1:2021": "Class A system compliant",
        "Warranty": "5 years",
        "Recalibration": "5 years",
    }}
    cta="View product"
    ctaUrl="/products/ms-80sh"
/>

{/* Repeat a name by writing the rows as lists; without ctaUrl the call to action is not a link */}
<ProductCard
    title="ICF-02"
    label="New!"
    image="/images/icf-02.png"
    table={[
        ["Standard", "IS0 9847:2023"],
        ["Light Source", "300 LED or 150W Metal Halide"],
    ]}
    cta="Request Quote"
/>
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Image' => 'Optional. Product photos are shown at 67% width, centred.',
                        'Label' => 'A short tag such as the ISO class or "New!", in teal.',
                        'Specifications' => 'Name and value rows. Repeat a name by writing the row as a list.',
                        'Call to action' => 'A link when a URL is given; it darkens on hover.',
                    ], 'Parts'); ?>
                </div>
            </div>
        </section>


        <!-- 09 Contact card -->
        <section class="sc-chapter" id="contact-card">
            <div class="sc-wrap">
                <?php printChapterHead('contact-card', 'Cards',
                    'Behind every instrument is an expert. The contact card puts a face, a role and three ways to get in touch
                    on one card, with the email, phone and website as working links.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('9.1', 'With a photo and a button, and with the minimum: a name and one way to reach out.', function () {
                            echo new ContactCard(
                                first: "Jane Doe",
                                second: "Example Company",
                                third: "Sales Engineer",
                                email: "jane.doe@example.com",
                                phone: "+31 (0)70 123 4567",
                                website: "www.example.com",
                                image: DesignSystem::url("assets/images/user-silhouette-02.svg"),
                                button: "Contact Jane",
                                buttonIcon: "envelope-outline"
                            );
                            echo new ContactCard(
                                first: "Customer service",
                                third: "Questions about your order",
                                email: "service@example.com"
                            );
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>
                        <?php printCode([
                            'PHP' => '
echo new ContactCard(
    first: "Jane Doe",
    second: "Example Company",
    third: "Sales Engineer",
    email: "jane.doe@example.com",
    phone: "+31 (0)70 123 4567",
    website: "www.example.com",
    image: "/assets/images/user-silhouette-02.svg",
    button: "Contact Jane",
    buttonIcon: "envelope-outline"
);

echo new ContactCard(
    first: "Customer service",
    third: "Questions about your order",
    email: "service@example.com"
);
                            ',
                            'Jinja' => '
{{ eko.ContactCard(
    first = "Jane Doe",
    second = "Example Company",
    third = "Sales Engineer",
    email = "jane.doe@example.com",
    phone = "+31 (0)70 123 4567",
    website = "www.example.com",
    image = "/assets/images/user-silhouette-02.svg",
    button = "Contact Jane",
    button_icon = "envelope-outline"
) }}

{{ eko.ContactCard(
    first = "Customer service",
    third = "Questions about your order",
    email = "service@example.com"
) }}
                            ',
                            'React' => '
import { ContactCard } from "@eko-instruments/design-system/react";

<ContactCard
    first="Jane Doe"
    second="Example Company"
    third="Sales Engineer"
    email="jane.doe@example.com"
    phone="+31 (0)70 123 4567"
    website="www.example.com"
    image="/images/user-silhouette-02.svg"
    button="Contact Jane"
    buttonIcon="envelope-outline"
    buttonAttributes={{ onClick: () => openContactForm("jane") }}
/>

<ContactCard first="Customer service" third="Questions about your order" email="service@example.com" />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Details' => 'Only the first line is required. Each of the three lines and each contact row appears only when given.',
                        'Contact links' => 'Email, phone and website open the mail app, the phone or a new tab.',
                        'Button' => 'None, a label, or a label with an icon.' . footnoteRef('contact-events', 1),
                        'Photo' => 'Optional, shown to the left of the details.',
                    ], 'Parts'); ?>
                </div>
                <?php printFootnotes([
                    'contact-events' => 'Event listeners can be injected by setting them as an attribute of the element. The button takes
                        them through <code>buttonAttributes</code>, for example to open a contact form for this person:
                        <code>buttonAttributes: ["onclick" =&gt; "openContactForm(\'jane\')"]</code>. Its <code>class</code> and
                        <code>type</code> cannot be changed this way.',
                ]); ?>
            </div>
        </section>


        <!-- 10 Image cards -->
        <section class="sc-chapter" id="image-cards">
            <div class="sc-wrap">
                <?php printChapterHead('image-cards', 'Cards',
                    'Three cards that lead with a photo: applications, industries and stories. They share one layout and one set
                    of tokens; only their size, type and extras differ. Without a photo, a calm grey placeholder holds the space.'); ?>
                <div class="sc-chapter-body sc-full">
                    <div class="sc-stack">
                        <?php printFigure('10.1', 'Application card and article card. The article title and description stop after three lines, and the share buttons open LinkedIn, X, Facebook or email.', function () {
                            echo "<div class=\"sc-photo\" style=\"--sc-photo-icon: url('" . escapeHtml(DesignSystem::icon('sun-outline')) . "')\">";
                            echo new ApplicationCard(
                                title: "Solar Energy",
                                description: "Resource assessment, performance monitoring and plant optimization.",
                                cta: "Learn More",
                                ctaUrl: "#image-cards"
                            );
                            echo "</div>";
                            echo new ArticleCard(
                                title: "How to choose the right pyranometer for a utility-scale PV plant",
                                url: "https://www.eko-instruments.com/",
                                tag: "Instruments",
                                description: "A short introduction to the ISO 9060 classes, what they mean for your yield assessment and when a heated, ventilated instrument pays off.",
                                readTime: "6 minutes read",
                                share: true
                            );
                            echo "<div class=\"sc-photo\" style=\"--sc-photo-icon: url('" . escapeHtml(DesignSystem::icon('temperature-outline')) . "')\">";
                            echo new ApplicationCard(
                                title: "Meteorology",
                                description: "Accurate radiation data for weather and climate networks.",
                                cta: "Learn More",
                                ctaUrl: "#image-cards"
                            );
                            echo "</div>";
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>

                        <?php printFigure('10.2', 'Industry card. The whole card is a link; hover it to see the title underline.', function () {
                            echo "<div class=\"sc-photo\" style=\"--sc-photo-icon: url('" . escapeHtml(DesignSystem::icon('bolt-outline')) . "')\">";
                            echo new IndustryCard(
                                title: "Solar Energy",
                                description: "Precision instruments for solar resource assessment, PV performance monitoring, and weather station integration.",
                                url: "#image-cards"
                            );
                            echo "</div>";
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>

                        <?php printFigure('10.3', 'Text-only cards for content without a picture, such as documentation topics: <code>image: false</code> leaves the image area out, so there is no grey placeholder. Works on every image card.', function () {
                            echo new ArticleCard(
                                title: "Calibrating a pyranometer",
                                url: "#image-cards",
                                tag: "2",
                                description: "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
                                image: false
                            );
                            echo new ArticleCard(
                                title: "The status API",
                                url: "#image-cards",
                                tag: "D1",
                                description: "The endpoints a developer uses to read the order and calibration status.",
                                image: false
                            );
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>

                        <?php printFigure('10.4', 'The whole card as a link (<code>link: "card"</code>), e.g. for a touchscreen: hover or tab to either card. The title stays the only link and keeps its name; the share buttons stay buttons of their own. The second card switches on the border tokens, as an app may do.', function () {
                            echo new ArticleCard(
                                title: "Calibrating a pyranometer",
                                url: "#image-cards",
                                tag: "2",
                                description: "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
                                image: false,
                                link: "card"
                            );
                            echo "<div class=\"sc-bordered-cards\">";
                            echo new ArticleCard(
                                title: "How to choose the right pyranometer for a utility-scale PV plant",
                                url: "https://www.eko-instruments.com/",
                                tag: "Instruments",
                                description: "A short introduction to the ISO 9060 classes and what they mean for your yield assessment.",
                                image: false,
                                readTime: "6 minutes read",
                                share: true,
                                link: "card"
                            );
                            echo "</div>";
                        }, 'sc-stage-raised', 'background:var(--color-surface);'); ?>

                        <?php printCode([
                            'PHP' => '
// 10.1
echo new ApplicationCard(
    title: "Solar Energy",
    description: "Resource assessment, performance monitoring and plant optimization.",
    cta: "Learn More",
    ctaUrl: "/applications/solar"
);

echo new ArticleCard(
    title: "How to choose the right pyranometer for a utility-scale PV plant",
    url: "https://www.eko-instruments.com/",
    tag: "Instruments",
    description: "A short introduction to the ISO 9060 classes, what they mean for your yield assessment and when a heated, ventilated instrument pays off.",
    readTime: "6 minutes read",
    share: true
);

// 10.2
echo new IndustryCard(
    title: "Solar Energy",
    description: "Precision instruments for solar resource assessment, PV performance monitoring, and weather station integration.",
    url: "/industries/solar"
);

// 10.3: image: false leaves the image area out
echo new ArticleCard(
    title: "Calibrating a pyranometer",
    url: "/docs/calibration",
    tag: "2",
    description: "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
    image: false
);

// 10.4: link: "card" makes the whole card the link
echo new ArticleCard(
    title: "Calibrating a pyranometer",
    url: "/docs/calibration",
    tag: "2",
    description: "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
    image: false,
    link: "card"
);

/* The border is off by default; switch it on in the app\'s own CSS */
.docs-cards .article-card {
    --article-card-border-color: var(--color-border);
    --article-card-hover-border-color: var(--color-border-brand);
}
                            ',
                            'Jinja' => '
{# 10.1 #}
{{ eko.ApplicationCard(
    title = "Solar Energy",
    description = "Resource assessment, performance monitoring and plant optimization.",
    cta = "Learn More",
    cta_url = "/applications/solar"
) }}

{{ eko.ArticleCard(
    title = "How to choose the right pyranometer for a utility-scale PV plant",
    url = "https://www.eko-instruments.com/",
    tag = "Instruments",
    description = "A short introduction to the ISO 9060 classes, what they mean for your yield assessment and when a heated, ventilated instrument pays off.",
    read_time = "6 minutes read",
    share = True
) }}

{# 10.2 #}
{{ eko.IndustryCard(
    title = "Solar Energy",
    description = "Precision instruments for solar resource assessment, PV performance monitoring, and weather station integration.",
    url = "/industries/solar"
) }}

{# 10.3: image = False leaves the image area out #}
{{ eko.ArticleCard(
    title = "Calibrating a pyranometer",
    url = "/docs/calibration",
    tag = "2",
    description = "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
    image = False
) }}

{# 10.4: link = "card" makes the whole card the link #}
{{ eko.ArticleCard(
    title = "Calibrating a pyranometer",
    url = "/docs/calibration",
    tag = "2",
    description = "How the ICF-02 compares a test sensor with the reference sensor, and what the calibration result means.",
    image = False,
    link = "card"
) }}
                            ',
                            'React' => '
import { ApplicationCard, ArticleCard, IndustryCard } from "@eko-instruments/design-system/react";

{/* 10.1 */}
<ApplicationCard
    title="Solar Energy"
    description="Resource assessment, performance monitoring and plant optimization."
    cta="Learn More"
    ctaUrl="/applications/solar"
/>

<ArticleCard
    title="How to choose the right pyranometer for a utility-scale PV plant"
    url="https://www.eko-instruments.com/"
    tag="Instruments"
    description="A short introduction to the ISO 9060 classes and when a heated, ventilated instrument pays off."
    readTime="6 minutes read"
    share
/>

{/* 10.2 */}
<IndustryCard
    title="Solar Energy"
    description="Precision instruments for solar resource assessment and PV performance monitoring."
    url="/industries/solar"
/>

{/* 10.3: image={false} leaves the image area out; 10.4: link="card" makes the whole card the link */}
<ArticleCard
    title="Calibrating a pyranometer"
    url="/docs/calibration"
    tag="2"
    description="How the ICF-02 compares a test sensor with the reference sensor."
    image={false}
    link="card"
/>
                            ',
                        ]); ?>
                    </div>
                </div>
            </div>
        </section>


        <!-- 11 Spec table -->
        <section class="sc-chapter" id="spec-table">
            <div class="sc-wrap">
                <?php printChapterHead('spec-table', 'Tables',
                    'The full specifications of an instrument, in EKO blue lines. One value per row gives a simple key/value table;
                    several values turn it into a comparison, for example against the ISO class limits.'); ?>
                <div class="sc-chapter-body sc-full">
                    <div class="sc-stack">
                        <?php printFigure('11.1', 'A comparison table with a header row: the ISO 9060 Class A limits next to the MS-80SH.', function () {
                            echo "<div style=\"width: 100%\">";
                            echo new SpecTable(
                                title: "ISO Specifications",
                                header: ["ISO 9060:2018 Parameters", "CLASS A", "MS-80SH"],
                                rows: [
                                    "Response time 95%" => ["< 10s", "< 0.5s"],
                                    "Zero offset A, Thermal Radiation (200W/m²)" => ["± 7W/m²", "± 1W/m²"],
                                    "Zero offset B, Temperature change (5K/hr)" => ["± 2W/m²", "± 1W/m²"],
                                    "Non-stability (change/year)" => ["± 0.8%", "< 0.5% / 5 years"],
                                    "Non-linearity (100 to 1000W/m²)" => ["± 0.5%", "± 0.2%"],
                                    "Spectral Error" => ["± 0.5%", "± 0.2%"],
                                ]
                            );
                            echo "</div>";
                        }); ?>

                        <?php printFigure('11.2', 'A key/value table without a header row.', function () {
                            echo "<div style=\"width: 100%\">";
                            echo new SpecTable(
                                title: "Specifications",
                                rows: [
                                    "Wavelength Range (nm)" => "285 to 3000",
                                    "Signal Output" => "Modbus 485 RTU / SDI-12",
                                    "Operating temperature" => "-40 to 80°C",
                                    "Ingress Protection" => "IP 67",
                                ]
                            );
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
// 11.1
echo new SpecTable(
    title: "ISO Specifications",
    header: ["ISO 9060:2018 Parameters", "CLASS A", "MS-80SH"],
    rows: [
        "Response time 95%" => ["< 10s", "< 0.5s"],
        "Zero offset A, Thermal Radiation (200W/m²)" => ["± 7W/m²", "± 1W/m²"],
        "Zero offset B, Temperature change (5K/hr)" => ["± 2W/m²", "± 1W/m²"],
        "Non-stability (change/year)" => ["± 0.8%", "< 0.5% / 5 years"],
        "Non-linearity (100 to 1000W/m²)" => ["± 0.5%", "± 0.2%"],
        "Spectral Error" => ["± 0.5%", "± 0.2%"],
    ]
);

// 11.2
echo new SpecTable(
    title: "Specifications",
    rows: [
        "Wavelength Range (nm)" => "285 to 3000",
        "Signal Output" => "Modbus 485 RTU / SDI-12",
        "Operating temperature" => "-40 to 80°C",
        "Ingress Protection" => "IP 67",
    ]
);
                            ',
                            'Jinja' => '
{# 11.1 #}
{{ eko.SpecTable(
    title = "ISO Specifications",
    header = ["ISO 9060:2018 Parameters", "CLASS A", "MS-80SH"],
    rows = {
        "Response time 95%": ["< 10s", "< 0.5s"],
        "Zero offset A, Thermal Radiation (200W/m²)": ["± 7W/m²", "± 1W/m²"],
        "Zero offset B, Temperature change (5K/hr)": ["± 2W/m²", "± 1W/m²"],
        "Non-stability (change/year)": ["± 0.8%", "< 0.5% / 5 years"],
        "Non-linearity (100 to 1000W/m²)": ["± 0.5%", "± 0.2%"],
        "Spectral Error": ["± 0.5%", "± 0.2%"],
    }
) }}

{# 11.2 #}
{{ eko.SpecTable(
    title = "Specifications",
    rows = {
        "Wavelength Range (nm)": "285 to 3000",
        "Signal Output": "Modbus 485 RTU / SDI-12",
        "Operating temperature": "-40 to 80°C",
        "Ingress Protection": "IP 67",
    }
) }}
                            ',
                            'React' => '
import { SpecTable } from "@eko-instruments/design-system/react";

{/* 11.1 */}
<SpecTable
    title="ISO Specifications"
    header={["ISO 9060:2018 Parameters", "CLASS A", "MS-80SH"]}
    rows={{
        "Response time 95%": ["< 10s", "< 0.5s"],
        "Zero offset A, Thermal Radiation (200W/m²)": ["± 7W/m²", "± 1W/m²"],
        "Non-stability (change/year)": ["± 0.8%", "< 0.5% / 5 years"],
    }}
/>

{/* 11.2 */}
<SpecTable
    title="Specifications"
    rows={{
        "Wavelength Range (nm)": "285 to 3000",
        "Signal Output": "Modbus 485 RTU / SDI-12",
        "Operating temperature": "-40 to 80°C",
        "Ingress Protection": "IP 67",
    }}
/>
                            ',
                        ]); ?>
                    </div>
                </div>
            </div>
        </section>


        <!-- 12 Accordion -->
        <section class="sc-chapter" id="accordion">
            <div class="sc-wrap">
                <?php printChapterHead('accordion', 'Components',
                    'A list of questions or topics that each open into a panel, for FAQs and long product details.
                    Built on the native <code>&lt;details&gt;</code> element, so it works without a script, with the keyboard
                    and with screen readers.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('12.1', 'A numbered FAQ with the fourth question open. The items share a <code>name</code>, so opening one closes the others.', function () {
                            echo "<div style=\"width: 100%\">";
                            echo new Accordion(
                                numbered: true,
                                name: "showcase-faq",
                                items: [
                                    ["title" => "What is a pyranometer?", "content" => "A pyranometer is a sensor that measures the solar radiation on a flat surface, from the whole sky above it."],
                                    ["title" => "What is a pyranometer used for?", "content" => "Pyranometers are used in meteorology, climate research and to monitor the performance of solar power plants."],
                                    ["title" => "What is the difference between a pyrheliometer and a pyranometer?", "content" => "A pyranometer measures the radiation from the whole sky, a pyrheliometer only the direct beam from the sun."],
                                    ["title" => "Who invented the pyranometer?", "open" => true, "content" => [
                                        "The pyranometer wasn't invented by a single person: it is the result of several scientists building on each other's work.",
                                        "In 1893, the Swedish physicist Anders Knutsson Ångström created one of the first instruments to measure total (global) solar radiation, laying the foundation.",
                                        "EKO Instruments continues this legacy with ISO 9060 compliant models, using the same thermopile principle enhanced by quartz diffusers and smart diagnostics.",
                                    ]],
                                    ["title" => "What is the life span of a pyranometer?", "content" => "With regular recalibration, a good pyranometer lasts well over ten years."],
                                ]
                            );
                            echo "</div>";
                        }); ?>

                        <?php printFigure('12.2', 'Without numbers or a shared name, so several items can be open at once. The second panel holds trusted HTML.', function () {
                            echo "<div style=\"width: 100%\">";
                            echo new Accordion([
                                ["title" => "Delivery and lead times", "content" => "Most instruments ship from stock within two weeks."],
                                ["title" => "What is in the box?", "open" => true, "html" => "<ul><li>MS-80SH pyranometer</li><li>10 m signal cable</li><li>Calibration certificate</li></ul>"],
                            ]);
                            echo "</div>";
                        }); ?>

                        <?php printFigure('12.3', 'The states of an item: closed, hover, keyboard focus and open.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; gap: 24px; width: 100%\">";
                            echo new Accordion([["title" => "Closed", "content" => "Panel text."]]);
                            echo new Accordion([["title" => "Hover", "content" => "Panel text."]], attributes: ["class" => "sc-force-hover"]);
                            echo new Accordion([["title" => "Keyboard focus", "content" => "Panel text."]], attributes: ["class" => "sc-force-focus"]);
                            echo new Accordion([["title" => "Open", "open" => true, "content" => "The icon fills and its plus turns into a minus."]]);
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
// 12.1: "content" is escaped; a list gives one paragraph per entry
echo new Accordion(
    numbered: true,
    name: "faq",
    items: [
        ["title" => "What is a pyranometer?", "content" => "A pyranometer is a sensor that measures …"],
        ["title" => "Who invented the pyranometer?", "open" => true, "content" => [
            "The pyranometer wasn\'t invented by a single person …",
            "In 1893, the Swedish physicist Anders Knutsson Ångström …",
        ]],
    ]
);

// 12.2: "html" is inserted as given, so never pass user input there
echo new Accordion([
    ["title" => "Delivery and lead times", "content" => "Most instruments ship from stock within two weeks."],
    ["title" => "What is in the box?", "html" => "<ul><li>MS-80SH pyranometer</li><li>10 m signal cable</li></ul>"],
]);
                            ',
                            'Jinja' => '
{# 12.1 #}
{{ eko.Accordion(
    numbered = True,
    name = "faq",
    items = [
        {"title": "What is a pyranometer?", "content": "A pyranometer is a sensor that measures …"},
        {"title": "Who invented the pyranometer?", "open": True, "content": [
            "The pyranometer wasn\'t invented by a single person …",
            "In 1893, the Swedish physicist Anders Knutsson Ångström …",
        ]},
    ]
) }}

{# 12.2 #}
{{ eko.Accordion([
    {"title": "Delivery and lead times", "content": "Most instruments ship from stock within two weeks."},
    {"title": "What is in the box?", "html": "<ul><li>MS-80SH pyranometer</li><li>10 m signal cable</li></ul>"},
]) }}
                            ',
                            'React' => '
import { Accordion } from "@eko-instruments/design-system/react";

{/* 12.1 */}
<Accordion numbered name="faq" items={[
    { title: "What is a pyranometer?", content: "A pyranometer is a sensor that measures …" },
    { title: "Who invented the pyranometer?", open: true, content: [
        "The pyranometer was not invented by a single person …",
        "In 1893, the Swedish physicist Anders Knutsson Ångström …",
    ] },
]} />

{/* 12.2: html is trusted markup, as a string or as JSX */}
<Accordion items={[
    { title: "Delivery and lead times", content: "Most instruments ship from stock within two weeks." },
    { title: "What is in the box?", html: <ul><li>MS-80SH pyranometer</li><li>10 m signal cable</li></ul> },
]} />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Closed' => 'Bold blue title with an outlined plus on the right.',
                        'Hover' => 'The whole row gets the light highlight background.',
                        'Focus' => 'A 2px blue outline inside the row, for keyboard users.',
                        'Open' => 'The icon fills blue and the plus turns into a minus; the panel slides open. Set with <code>"open" =&gt; true</code>.',
                        'Numbered' => '<code>numbered: true</code> puts a teal "1.", "2.", … before the titles.',
                        'One at a time' => 'Give the items a shared <code>name</code> so opening one closes the others.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 13 Toggle -->
        <section class="sc-chapter" id="toggle">
            <div class="sc-wrap">
                <?php printChapterHead('toggle', 'Components',
                    'A row of joined options of which exactly one is selected, such as a map and a list view of the same results.
                    Every option is a native radio button, so it works with a mouse, a touch screen and the arrow keys,
                    and it submits its value with a form. Every option can start its own action.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('13.1', 'Map and list view, with "List View" selected. Try it: each option runs its own <code>onchange</code> action, which writes the line below.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; align-items: center; gap: 16px\">";
                            echo new Toggle(name: "sc-view", label: "View", value: "list", options: [
                                ["label" => "Map View", "value" => "map", "icon" => "map-outline", "attributes" => ["onchange" => "document.getElementById('sc-view-output').textContent = 'Showing the results on a map.'"]],
                                ["label" => "List View", "value" => "list", "icon" => "list-ul-solid", "attributes" => ["onchange" => "document.getElementById('sc-view-output').textContent = 'Showing the results as a list.'"]],
                            ]);
                            echo "<p id=\"sc-view-output\" aria-live=\"polite\">Showing the results as a list.</p>";
                            echo "</div>";
                        }); ?>

                        <?php printFigure('13.2', 'Any number of options, with or without icons. "Year" is disabled.', function () {
                            echo new Toggle(name: "sc-period", label: "Period", value: "week", options: [
                                ["label" => "Day"],
                                ["label" => "Week", "value" => "week"],
                                ["label" => "Month"],
                                ["label" => "Year", "disabled" => true],
                            ]);
                        }); ?>

                        <?php printFigure('13.3', 'The states, frozen: hover and pressed on "Map View", keyboard focus on the selected option.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; align-items: center; gap: 24px\">";
                            $options = [
                                ["label" => "Map View", "value" => "map", "icon" => "map-outline"],
                                ["label" => "List View", "value" => "list", "icon" => "list-ul-solid"],
                            ];
                            echo new Toggle(name: "sc-view-hover", label: "View", value: "list", options: $options, attributes: ["class" => "sc-force-hover"]);
                            echo new Toggle(name: "sc-view-pressed", label: "View", value: "list", options: $options, attributes: ["class" => "sc-force-pressed"]);
                            echo new Toggle(name: "sc-view-focus", label: "View", value: "list", options: $options, attributes: ["class" => "sc-force-focus"]);
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
// 13.1: every option starts its own action
echo new Toggle(name: "view", label: "View", value: "list", options: [
    ["label" => "Map View", "value" => "map", "icon" => "map-outline", "attributes" => ["onchange" => "showMap()"]],
    ["label" => "List View", "value" => "list", "icon" => "list-ul-solid", "attributes" => ["onchange" => "showList()"]],
]);

// 13.2: the value defaults to the label
echo new Toggle(name: "period", label: "Period", value: "Week", options: [
    ["label" => "Day"], ["label" => "Week"], ["label" => "Month"], ["label" => "Year", "disabled" => true],
]);
                            ',
                            'Jinja' => '
{# 13.1 #}
{{ eko.Toggle(name = "view", label = "View", value = "list", options = [
    {"label": "Map View", "value": "map", "icon": "map-outline", "attributes": {"onchange": "showMap()"}},
    {"label": "List View", "value": "list", "icon": "list-ul-solid", "attributes": {"onchange": "showList()"}},
]) }}

{# 13.2 #}
{{ eko.Toggle(name = "period", label = "Period", value = "Week", options = [
    {"label": "Day"}, {"label": "Week"}, {"label": "Month"}, {"label": "Year", "disabled": True},
]) }}
                            ',
                            'React' => '
import { Toggle } from "@eko-instruments/design-system/react";

{/* 13.1: onChange gets the chosen value and makes the toggle follow value */}
<Toggle name="view" label="View" value={view} onChange={setView} options={[
    { label: "Map View", value: "map", icon: "map-outline" },
    { label: "List View", value: "list", icon: "list-ul-solid" },
]} />

{/* 13.2: value is only the starting choice without onChange */}
<Toggle name="period" label="Period" value="Week" options={[
    { label: "Day" }, { label: "Week" }, { label: "Month" }, { label: "Year", disabled: true },
]} />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Default' => 'Blue outline, blue text and icon, divided by thin blue lines.',
                        'Selected' => 'Filled blue with white text. Exactly one option is selected; it defaults to the first.',
                        'Hover' => 'The light highlight background; the selected option turns a shade darker.',
                        'Pressed' => 'A darker blue while the pointer is held down.',
                        'Focus' => 'A 2px ring inside the option in its text colour (white on the selected one), for keyboard users. The arrow keys move the selection.',
                        'Disabled' => 'Grey text, and it cannot be chosen. Set with <code>"disabled" =&gt; true</code>.',
                        'Actions' => 'Give each option its own <code>onchange</code> in <code>"attributes"</code>, or listen once for <code>change</code> on the toggle.' . footnoteRef('toggle-events', 1),
                    ]); ?>
                </div>
                <?php printFootnotes([
                    'toggle-events' => '<code>change</code> fires when an option becomes selected, by click, touch or the arrow keys,
                        and bubbles up to the toggle: <code>document.querySelector("#view-toggle").addEventListener("change", e =&gt; show(e.target.value));</code>
                        It does not fire when the selected option is clicked again. Inside a <code>&lt;form&gt;</code>, the chosen value is
                        submitted under the toggle\'s <code>name</code>.',
                ]); ?>
            </div>
        </section>


        <!-- 14 Checkbox -->
        <section class="sc-chapter" id="checkbox">
            <div class="sc-wrap">
                <?php printChapterHead('checkbox', 'Components',
                    'A box the user checks or clears, each one on its own, such as the sensors to include in an analysis.
                    It is a native checkbox, so it works with a mouse, a touch screen and the space bar,
                    and it submits its value with a form.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('14.1', 'A list of sensors. Try it: each checkbox runs an <code>onchange</code> action, which counts the checked boxes below.', function () {
                            $count = "this.closest('.sc-checkbox-list').querySelector('output').textContent = this.closest('.sc-checkbox-list').querySelectorAll(':checked').length + ' selected'";
                            echo "<div class=\"sc-checkbox-list\" style=\"display: flex; flex-direction: column; align-items: flex-start; gap: 12px\">";
                            echo new Checkbox("Sensor #12 Northeast", name: "sc-sensors[]", value: "12", checked: true, attributes: ["onchange" => $count]);
                            echo new Checkbox("Sensor #34 Southeast", name: "sc-sensors[]", value: "34", attributes: ["onchange" => $count]);
                            echo new Checkbox("Sensor #08 South", name: "sc-sensors[]", value: "8", disabled: true);
                            echo "<output aria-live=\"polite\">1 selected</output>";
                            echo "</div>";
                        }); ?>

                        <?php printFigure('14.2', 'The states: unchecked, checked, disabled, disabled and checked, and keyboard focus (frozen).', function () {
                            echo "<div style=\"display: flex; flex-wrap: wrap; justify-content: center; gap: 24px\">";
                            echo new Checkbox("Unchecked", name: "sc-check-states");
                            echo new Checkbox("Checked", name: "sc-check-states", checked: true);
                            echo new Checkbox("Disabled", name: "sc-check-states", disabled: true);
                            echo new Checkbox("Disabled checked", name: "sc-check-states", checked: true, disabled: true);
                            echo new Checkbox("Focus", name: "sc-check-states", checked: true, attributes: ["class" => "sc-force-focus"]);
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
// 14.1: several checkboxes submit as one list under "sensors[]"
echo new Checkbox("Sensor #12 Northeast", name: "sensors[]", value: "12", checked: true,
    attributes: ["onchange" => "toggleSensor(this.value, this.checked)"]);
echo new Checkbox("Sensor #08 South", name: "sensors[]", value: "8", disabled: true);
                            ',
                            'Jinja' => '
{# 14.1 #}
{{ eko.Checkbox("Sensor #12 Northeast", name = "sensors[]", value = "12", checked = True,
    attributes = {"onchange": "toggleSensor(this.value, this.checked)"}) }}
{{ eko.Checkbox("Sensor #08 South", name = "sensors[]", value = "8", disabled = True) }}
                            ',
                            'React' => '
import { Checkbox } from "@eko-instruments/design-system/react";

{/* 14.1: onChange gets true or false and makes the checkbox follow checked */}
<Checkbox label="Sensor #12 Northeast" name="sensors[]" value="12"
          checked={shown.has(12)} onChange={(checked) => toggleSensor(12, checked)} />
<Checkbox label="Sensor #08 South" name="sensors[]" value="8" disabled />
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Unchecked' => 'A white 20px box with a grey border; the border turns blue on hover.',
                        'Checked' => 'Filled blue with a white tick. Set with <code>checked: true</code>.',
                        'Focus' => 'A 2px blue ring around the box, for keyboard users. The space bar checks and clears it.',
                        'Disabled' => 'A grey box and grey text, and it cannot be changed. Checked, the box is filled grey.',
                        'Actions' => 'Give it an <code>onchange</code> in <code>attributes</code> and read <code>this.checked</code>, or listen once for the bubbling <code>change</code> on a list or form.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 15 Progress bar -->
        <section class="sc-chapter" id="progress">
            <div class="sc-wrap">
                <?php printChapterHead('progress', 'Components',
                    'A small bar that shows how much of a known total is done, such as the sensors of an order that are calibrated,
                    followed by the count. It is compact enough for a table cell; its counts use digits of equal width,
                    so they line up in a column.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('15.1', 'Three orders: none, three of five and all five sensors calibrated. Here the bars are 160px wide (<code>--progress-width</code>); by default a bar fills its container.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; gap: 16px; width: 240px; --progress-width: 160px\">";
                            echo new ProgressBar(value: 0, max: 5, label: "Sensors calibrated, order 2026-118");
                            echo new ProgressBar(value: 3, max: 5, label: "Sensors calibrated, order 2026-121");
                            echo new ProgressBar(value: 5, max: 5, label: "Sensors calibrated, order 2026-124");
                            echo "</div>";
                        }); ?>

                        <?php printFigure('15.2', 'The states: an error (a failed run), a bar without its count, and an empty total (<code>max: 0</code>), which gives an empty bar.', function () {
                            echo "<div style=\"display: flex; flex-direction: column; gap: 16px; width: 240px; --progress-width: 160px\">";
                            echo new ProgressBar(value: 2, max: 5, label: "Sensors calibrated before the failure", status: "error");
                            echo new ProgressBar(value: 4, max: 5, label: "Sensors calibrated", showCount: false);
                            echo new ProgressBar(value: 0, max: 0, label: "Sensors calibrated");
                            echo "</div>";
                        }); ?>

                        <?php printFigure('15.3', 'In an auto-sized table column: the bar on the left sets only <code>--progress-width: 80px</code> and shrinks to nothing, because the track has no content; the bar on the right also sets <code>--progress-min-width: 80px</code> and keeps its width.', function () {
                            echo "<table style=\"border-collapse: collapse\"><tr>";
                            echo "<td style=\"padding: 8px 24px 8px 0\">" . new ProgressBar(value: 3, max: 5, label: "Sensors calibrated, without a minimum width", attributes: ["style" => "--progress-width: 80px"]) . "</td>";
                            echo "<td style=\"padding: 8px 0\">" . new ProgressBar(value: 3, max: 5, label: "Sensors calibrated, with a minimum width", attributes: ["style" => "--progress-width: 80px; --progress-min-width: 80px"]) . "</td>";
                            echo "</tr></table>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\ProgressBar;

echo new ProgressBar(value: 3, max: 5, label: "Sensors calibrated");
echo new ProgressBar(value: 2, max: 5, label: "Sensors calibrated", status: "error");
echo new ProgressBar(value: 4, max: 5, label: "Sensors calibrated", showCount: false,
    attributes: ["style" => "--progress-width: 80px; --progress-min-width: 80px"]);   // e.g. in a table cell
                            ',
                            'Jinja' => '
{{ eko.ProgressBar(value = 3, max = 5, label = "Sensors calibrated") }}
{{ eko.ProgressBar(value = 2, max = 5, label = "Sensors calibrated", status = "error") }}
{{ eko.ProgressBar(value = 4, max = 5, label = "Sensors calibrated", show_count = False,
    attributes = {"style": "--progress-width: 80px; --progress-min-width: 80px"}) }}
                            ',
                            'React' => '
import { ProgressBar } from "@eko-instruments/design-system/react";

{/* Re-render with a new value to update it live */}
<ProgressBar value={done} max={total} label="Sensors calibrated" />
<ProgressBar value={2} max={5} label="Sensors calibrated" status="error" />
<ProgressBar value={4} max={5} label="Sensors calibrated" showCount={false}
    attributes={{ style: "--progress-width: 80px; --progress-min-width: 80px" }} />
                            ',
                            'JavaScript' => '
// Update a bar live: the same markup the components write
function setProgress(progress, value, max) {
    const track = progress.querySelector(".progress-track");
    track.style.setProperty("--progress-value", max > 0 ? `${Math.round(value / max * 10000) / 100}%` : "0%");
    track.setAttribute("aria-valuenow", value);
    track.setAttribute("aria-valuemax", max);
    track.setAttribute("aria-valuetext", `${value} of ${max}`);
    const count = progress.querySelector(".progress-count");
    if (count) count.textContent = `${value} / ${max}`;
}
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Fill' => 'The brand gradient, from teal to blue, as wide as the share that is done. It slides to a new value, except with reduced motion.',
                        'Count' => '"3 / 5" after the bar, in digits of equal width. Leave it out with <code>showCount: false</code>; screen readers hear "3 of 5" from the bar itself.',
                        'Error' => '<code>status: "error"</code> fills the bar with the destructive colour, e.g. for a failed run.',
                        'Empty total' => 'With <code>max: 0</code> the bar is empty instead of dividing by zero.',
                        'Width' => 'A bar fills its container; set <code>--progress-width</code> (e.g. 80px in a table cell). It shrinks to leave room for the count, down to <code>--progress-min-width</code> (0px); in an auto-sized table column, set that to the same width.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 16 EKO Data addon -->
        <section class="sc-chapter" id="eko-data">
            <div class="sc-wrap">
                <?php printChapterHead('eko-data', 'Addons',
                    'Components that only one application needs live in an addon, next to the core. The EKO Data addon adds a status tracker:
                    the steps of a deployment, what is done, what is running and how far it has come. Switch it on with
                    <code>DesignSystem::enableAddon(EkoData::class)</code>; its classes and tokens start with <code>ekodata-</code>.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('16.1', 'A deployment in progress: three steps done, the image build running, two steps to go.', function () {
                            echo "<div style=\"width: 100%; max-width: 640px\">";
                            echo new StatusTracker(
                                title: "Deployment status",
                                description: "Track the deployment pipeline for this release.",
                                icon: "list-ul-solid",
                                action: new Button("Verify", state: "negative"),
                                steps: [
                                    ["label" => "Release published", "status" => "done", "detail" => "2026-11-27, 11:47:27"],
                                    ["label" => "Release registered on EKO Data", "status" => "done", "detail" => "2026-11-27, 11:47:37"],
                                    ["label" => "Workflow: Image build started", "status" => "done", "detail" => "2026-11-27, 11:47:32"],
                                    ["label" => "Workflow: Image build done", "status" => "active"],
                                    ["label" => "Workflow: Pushed image to Docker Hub"],
                                    ["label" => "Deployment done!"],
                                ]
                            );
                            echo "</div>";
                        }); ?>

                        <?php printFigure('16.2', 'A failed step turns its marker and the progress bar red, and its detail line explains why.', function () {
                            echo "<div style=\"width: 100%; max-width: 640px\">";
                            echo new StatusTracker(
                                title: "Deployment status",
                                icon: "list-ul-solid",
                                action: new Button("Retry", state: "negative"),
                                steps: [
                                    ["label" => "Release published", "status" => "done", "detail" => "2026-11-27, 11:47:27"],
                                    ["label" => "Workflow: Image build", "status" => "error", "detail" => "Build failed after 2 min 14 s"],
                                    ["label" => "Deployment done!"],
                                ]
                            );
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Button;
use EKO\DesignSystem\Addons\EkoData\EkoData;
use EKO\DesignSystem\Addons\EkoData\StatusTracker;

DesignSystem::enableAddon(EkoData::class);   // once, before DesignSystem::stylesheet()

echo new StatusTracker(
    title: "Deployment status",
    description: "Track the deployment pipeline for this release.",
    icon: "list-ul-solid",
    action: new Button("Verify", state: "negative"),
    steps: [
        ["label" => "Release published", "status" => "done", "detail" => "2026-11-27, 11:47:27"],
        ["label" => "status" => "error", "detail" => "Build failed after 2 min 14 s"],
        ["label" => "Deployment done!"],
    ]
);
                            ',
                            'Jinja' => '
{# In the app: EkoDesignSystem(app, addons = [EkoData]) #}
{{ eko.eko_data.StatusTracker(
    title = "Deployment status",
    description = "Track the deployment pipeline for this release.",
    icon = "list-ul-solid",
    action = eko.Button("Verify", state = "negative"),
    steps = [
        {"label": "Release published", "status": "done", "detail": "2026-11-27, 11:47:27"},
        {"label": "Workflow: Image build done", "status": "error", "detail": "Build failed after 2 min 14 s"},
        {"label": "Deployment done!"},
    ]
) }}
                            ',
                            'React' => '
// In the app: import "@eko-instruments/design-system/addons/eko-data/css/eko-data.css" once, after the core CSS
import { Button } from "@eko-instruments/design-system/react";
import { StatusTracker } from "@eko-instruments/design-system/react/eko-data";

<StatusTracker
    title="Deployment status"
    description="Track the deployment pipeline for this release."
    icon="list-ul-solid"
    action={<Button label="Verify" state="negative" attributes={{ onClick: verify }} />}
    steps={[
        { label: "Release published", status: "done", detail: "2026-11-27, 11:47:27" },
        { label: "Workflow: Image build done", status: "error", detail: "Build failed after 2 min 14 s" },
        { label: "Deployment done!" },
    ]}
/>
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Done' => 'A filled marker. Done steps fill the progress bar.',
                        'In progress' => 'A spinning ring, and <code>aria-current="step"</code>. The spin stops when reduced motion is preferred.',
                        'Pending' => 'An empty ring. The default when a step has no status.',
                        'Failed' => 'A red marker with an exclamation mark; the progress bar turns red.',
                        'Screen readers' => 'Each label is read after its state ("Done: Release published"), and the bar reports "3 of 6 steps done".',
                    ], 'Step states'); ?>
                </div>
            </div>
        </section>


        <!-- 17 ICF-02 addon -->
        <section class="sc-chapter" id="icf-02">
            <div class="sc-wrap">
                <?php printChapterHead('icf-02', 'Addons',
                    'The ICF-02 addon holds the components of the indoor calibration facility\'s web app. Its sidebar is the main menu:
                    the logo, the menu in labelled groups with the current page highlighted, and the unit\'s details with a few icon actions.
                    The pincode card signs an operator in, with a keypad that also follows the keyboard and a padlock that opens.
                    Status badges show the state of an order, a calibration or a sensor at a glance.
                    Switch it on with <code>DesignSystem::enableAddon(Icf02::class)</code>; its classes and tokens start with <code>icf02-</code>.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('17.1', 'The ICF-02 menu with "Calibrate" as the current page. Here it is 720px tall; in the app it fills the height of the window.', function () {
                            echo new Sidebar(
                                logo: SHOWCASE_LOGO,
                                groups: [
                                    "Work" => [
                                        ["label" => "Home", "url" => "#icf-02", "icon" => "house-outline"],
                                        ["label" => "Calibrate", "url" => "#icf-02", "icon" => "target-outline", "active" => true],
                                        ["label" => "Calibration history", "url" => "#icf-02", "icon" => "history-outline"],
                                        ["label" => "Orders", "url" => "#icf-02", "icon" => "clipboard-outline"],
                                    ],
                                    "People" => [
                                        ["label" => "Contacts", "url" => "#icf-02", "icon" => "users-outline"],
                                        ["label" => "Operators", "url" => "#icf-02", "icon" => "add-account-outline"],
                                    ],
                                    "Sensors" => [
                                        ["label" => "Test sensors", "url" => "#icf-02", "icon" => "chip-outline"],
                                        ["label" => "Reference sensors", "url" => "#icf-02", "icon" => "circle-layer-outline"],
                                        ["label" => "Sensor models", "url" => "#icf-02", "icon" => "list-outline"],
                                    ],
                                    "System" => [
                                        ["label" => "Settings", "url" => "#icf-02", "icon" => "setting-outline"],
                                        ["label" => "Documentation", "url" => "#icf-02", "icon" => "book-outline"],
                                    ],
                                ],
                                url: "#icf-02",
                                footerTitle: "Unit 005",
                                footerDetail: "v5.6.0",
                                footerStatus: "Developer Mode",
                                actions: [
                                    ["label" => "Send feedback", "icon" => "feedback-outline"],
                                    ["label" => "Shut down", "icon" => "power-button-outline", "url" => "#icf-02"],
                                ],
                                attributes: ["style" => "--icf02-sidebar-height: 720px"]
                            );
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Addons\Icf02\Icf02;
use EKO\DesignSystem\Addons\Icf02\Sidebar;

DesignSystem::enableAddon(Icf02::class);   // once, before DesignSystem::stylesheet()

echo new Sidebar(
    logo: "/static/images/eko-logo.svg",
    groups: [
        "Work" => [
            ["label" => "Home", "url" => "/", "icon" => "house-outline"],
            ["label" => "Calibrate", "url" => "/calibrate", "icon" => "target-outline", "active" => true],
        ],
        "System" => [
            ["label" => "Settings", "url" => "/settings", "icon" => "setting-outline"],
        ],
    ],
    footerTitle: "Unit 005",
    footerDetail: "v5.6.0",
    footerStatus: "Developer Mode",
    actions: [
        ["label" => "Send feedback", "icon" => "feedback-outline", "attributes" => ["onclick" => "showFeedbackElement()"]],
        ["label" => "Shut down", "icon" => "power-button-outline", "url" => "/power"],
    ]
);
                            ',
                            'Jinja' => '
{# In the app: EkoDesignSystem(app, addons = [Icf02]) #}
{{ eko.icf_02.Sidebar(
    logo = url_for("static", filename = "images/eko-logo.svg"),
    groups = {
        "Work": [
            {"label": "Home", "url": "/", "icon": "house-outline"},
            {"label": "Calibrate", "url": "/calibrate", "icon": "target-outline", "active": True},
        ],
        "System": [
            {"label": "Settings", "url": "/settings", "icon": "setting-outline"},
        ],
    },
    footer_title = "Unit 005",
    footer_detail = "v5.6.0",
    footer_status = "Developer Mode",
    actions = [
        {"label": "Send feedback", "icon": "feedback-outline", "attributes": {"onclick": "showFeedbackElement()"}},
        {"label": "Shut down", "icon": "power-button-outline", "url": "/power"},
    ]
) }}
                            ',
                            'React' => '
// In the app: import "@eko-instruments/design-system/addons/icf-02/css/icf-02.css" once, after the core CSS
import { Sidebar } from "@eko-instruments/design-system/react/icf-02";

<Sidebar
    logo="/images/eko-logo.svg"
    groups={{
        "Work": [
            { label: "Home", url: "/", icon: "house-outline" },
            { label: "Calibrate", url: "/calibrate", icon: "target-outline", active: true },
        ],
        "System": [
            { label: "Settings", url: "/settings", icon: "setting-outline" },
        ],
    }}
    footerTitle="Unit 005"
    footerDetail="v5.6.0"
    footerStatus="Developer Mode"
    actions={[
        { label: "Send feedback", icon: "feedback-outline", attributes: { onClick: showFeedback } },
        { label: "Shut down", icon: "power-button-outline", url: "/power" },
    ]}
/>
                            ',
                        ]); ?>

                        <?php printFigure('17.2', 'The pincode card. Try it: click the keys or type on your keyboard, then press Enter. <code>1234</code> unlocks it; any other pincode is rejected.', function () {
                            echo new Pincode(
                                title: "ICF-02 · Unit 005",
                                logo: SHOWCASE_LOGO,
                                link: "Change pincode",
                                attributes: ["id" => "sc-pincode-demo"]
                            );
                        }, 'sc-stage-raised'); ?>

                        <?php printFigure('17.3', 'The two answers: a wrong pincode shakes and turns red, a right one opens the shackle and turns green.', function () {
                            echo new Pincode(title: "ICF-02 · Unit 005", state: "error");
                            echo new Pincode(title: "ICF-02 · Unit 005", state: "unlocked", unlockedMessage: "Welcome back");
                        }, 'sc-stage-raised'); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\Addons\Icf02\Pincode;

// DesignSystem::scripts() loads pincode.js once the ICF-02 addon is enabled
echo new Pincode(
    title: "ICF-02 · Unit 005",
    logo: "/static/images/eko-logo.svg",
    link: "Change pincode"
);
                            ',
                            'Jinja' => '
{{ eko.icf_02.Pincode(
    title = "ICF-02 · Unit 005",
    logo = url_for("static", filename = "images/eko-logo.svg"),
    link = "Change pincode"
) }}
                            ',
                            'React' => '
"use client";
import { Pincode } from "@eko-instruments/design-system/react/icf-02";
import { useRouter } from "next/navigation";

const router = useRouter();

<Pincode
    title="ICF-02 · Unit 005"
    logo="/images/eko-logo.svg"
    link="Change pincode"
    // The app checks the pincode and answers with unlock() or reject()
    onSubmit={async ({ pincode, unlock, reject }) => {
        const response = await fetch("/api/system/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pincode }),
        });
        const result = await response.json();
        result.succes ? unlock() : reject();
    }}
    // Called when the unlock animation has finished
    onUnlocked={() => router.refresh()}
/>
                            ',
                            'JavaScript' => '
// The app checks the pincode and answers with unlock() or reject()
document.addEventListener("icf02-pincode-submit", async (event) => {
    const response = await fetch("/api/system/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pincode: event.detail.pincode }),
    });
    const result = await response.json();
    result.succes ? event.detail.unlock() : event.detail.reject();
});

// Fired when the unlock animation has finished
document.addEventListener("icf02-pincode-unlocked", () => location.reload());
                            ',
                        ]); ?>

                        <?php printFigure('17.4', 'Status badges in the five statuses: neutral, info, success, warning and error. The dot and the tint carry the colour; the text stays dark on every tint, so the light warning yellow stays readable.', function () {
                            echo "<div style=\"display: flex; flex-wrap: wrap; justify-content: center; gap: 12px\">";
                            echo new StatusBadge("Not connected");
                            echo new StatusBadge("In progress", status: "info");
                            echo new StatusBadge("Pass", status: "success");
                            echo new StatusBadge("22 days left", status: "warning");
                            echo new StatusBadge("Expired", status: "error");
                            echo "</div>";
                        }); ?>

                        <?php printFigure('17.5', 'A running process: <code>active: true</code> adds a border with a rotating brand gradient (still when you prefer reduced motion). The badge keeps its size, so nothing moves when it turns active; next to it, the same badge without it.', function () {
                            echo "<div style=\"display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px\">";
                            echo new StatusBadge("Running", status: "info", active: true, prefix: "Procedure: ");
                            echo new StatusBadge("Running", status: "info", prefix: "Procedure: ");
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\Addons\Icf02\StatusBadge;

echo new StatusBadge("Expired", status: "error");
echo new StatusBadge("Running", status: "info", active: true, prefix: "Procedure: ");
                            ',
                            'Jinja' => '
{{ eko.icf_02.StatusBadge("Expired", status = "error") }}
{{ eko.icf_02.StatusBadge("Running", status = "info", active = True, prefix = "Procedure: ") }}
                            ',
                            'React' => '
import { StatusBadge } from "@eko-instruments/design-system/react/icf-02";

<StatusBadge label="Expired" status="error" />
{/* Re-render with new props to update it live (e.g. while polling) */}
<StatusBadge label={procedure.label} status={procedure.status} active={procedure.running} prefix="Procedure: " />
                            ',
                            'JavaScript' => '
// Update a badge live (e.g. while polling): the same markup the components write
function setBadge(badge, text, status, active = false) {
    badge.className = `icf02-status-badge icf02-status-badge-${status}`;
    badge.classList.toggle("icf02-status-badge-active", active);
    badge.lastChild.textContent = text;   // keeps the hidden prefix, if there is one
}
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Current page' => 'The item with <code>"active" => true</code> gets <code>aria-current="page"</code>: a highlighted background, bold text and a bar on its left edge.',
                        'Hover' => 'Links and footer actions darken slightly, with the same overlay as the buttons.',
                        'Focus' => 'A visible outline on the logo link, every menu link and every action when reached with the keyboard.',
                        'Groups' => 'A group label is shown above its links and names the list for screen readers. A group with a numeric key has no label.',
                        'Footer' => 'Optional. The unit\'s details on the left, icon actions on the right; an action is a link with a <code>url</code>, otherwise a button.',
                        'System state' => 'An optional last footer line (<code>footerStatus</code>), such as "Developer Mode" or "New Update Available", set off as a small bold label on a light tint.',
                        'Layout' => 'The sidebar sticks to the top and is as tall as the window (<code>--icf02-sidebar-height</code>). Put it in the first column of the page.',
                        'Pincode: pressed' => 'A key sinks in while the mouse holds it, or while its number key on the keyboard is held down.',
                        'Pincode: auto-submit' => 'With <code>autoSubmit: true</code> the last digit submits the pincode by itself; the submit key and Enter still work.',
                        'Pincode: checking' => 'After Enter, the dots pulse and the keys pause until the app calls <code>unlock()</code> or <code>reject()</code>.',
                        'Pincode: error' => 'The lock and dots shake and turn red, and the message says the pincode was wrong. The next key starts over.',
                        'Pincode: unlocked' => 'The shackle lifts and swings open, a ring pulses out, and the lock, dots and message turn green.',
                        'Reduced motion' => 'No shaking, swinging or pulsing; the colours and the message still show every state.',
                        'Badge: statuses' => '<code>neutral</code> (default), <code>info</code>, <code>success</code>, <code>warning</code> and <code>error</code>, each a dot in its colour on a 14% tint. The label always names the state, so it never depends on colour alone.',
                        'Badge: active' => '<code>active: true</code>: a rotating gradient border for a running process, the same size as the plain badge. Static with reduced motion.',
                        'Badge: prefix' => 'An optional <code>prefix</code> (e.g. "Status: ") that only screen readers read.',
                    ]); ?>
                </div>
            </div>
        </section>


        <!-- 18 EKO Q addon -->
        <section class="sc-chapter" id="eko-q">
            <div class="sc-wrap">
                <?php printChapterHead('eko-q', 'Addons',
                    'The EKO Q addon holds the components of the EKO Q app. Its table lists sensors with their model, position and actions,
                    and sorts by any column with one click; its location cards show a site in the map and list views, and its modals ask for confirmation or report a result. Switch it on with <code>DesignSystem::enableAddon(EkoQ::class)</code>;
                    its classes and tokens start with <code>ekoq-</code>.'); ?>
                <div class="sc-chapter-body">
                    <div class="sc-stack">
                        <?php printFigure('18.1', 'The sensors table, sorted by name. Try it: click a column header to sort by it, and again to reverse it. Altitudes sort as numbers (184 m before 1,284 m), latitudes by their <code>sort</code> value, so south comes before north.', function () {
                            $actions = fn($id) => ["actions" => [
                                ["label" => "Sensor information", "icon" => "info-outline", "attributes" => ["data-sensor" => $id]],
                                ["label" => "More actions", "icon" => "ellipsis-v-solid", "attributes" => ["data-sensor" => $id]],
                            ]];
                            $sensor = fn($name) => ["text" => $name, "url" => "#fig-18-1"];
                            $latitude = fn($degrees) => ["text" => abs($degrees) . "° " . ($degrees < 0 ? "S" : "N"), "sort" => $degrees];
                            echo "<div style=\"width: 100%\">";
                            echo new EkoQTable(
                                columns: [
                                    "name" => "Sensor Name",
                                    "model" => "Sensor Model",
                                    "latitude" => "Latitude",
                                    "longitude" => "Longitude",
                                    "tilt" => "Tilt",
                                    "azimuth" => "Azimuth",
                                    "altitude" => "Altitude",
                                    "actions" => ["label" => "Actions", "sortable" => false],
                                ],
                                rows: [
                                    ["name" => $sensor("Sensor Irradiance"), "model" => "MS-80SH", "latitude" => $latitude(34.12), "longitude" => "118.24° W", "tilt" => "34°", "azimuth" => "24° (Northeast)", "altitude" => "1,284 m", "actions" => $actions(1)],
                                    ["name" => $sensor("Sensor #34 Southeast"), "model" => "MS-80SH", "latitude" => $latitude(41.87), "longitude" => "87.62° W", "tilt" => "32°", "azimuth" => "61° (Northeast)", "altitude" => "184 m", "actions" => $actions(34)],
                                    ["name" => $sensor("Sensor #12 Northeast"), "model" => "MS-60", "latitude" => $latitude(-33.87), "longitude" => "151.21° E", "tilt" => "30°", "azimuth" => "0° (North)", "altitude" => "58 m", "actions" => $actions(12)],
                                    ["name" => $sensor("Sensor #2 Roof"), "model" => "MS-40", "latitude" => $latitude(52.07), "longitude" => "4.30° E", "tilt" => "0°", "azimuth" => "180° (South)", "altitude" => "1 m", "actions" => $actions(2)],
                                    ["name" => $sensor("Sensor #7 Tracker"), "model" => "MS-80SH", "latitude" => $latitude(35.68), "longitude" => "139.69° E", "tilt" => "", "azimuth" => "", "altitude" => "40 m", "actions" => $actions(7)],
                                ],
                                sort: "name",
                                label: "Sensors"
                            );
                            echo "</div>";
                        }); ?>

                        <?php printFigure('18.2', 'Without rows, the table says so in a single row. Change the text with <code>emptyText</code>, or give trusted markup with <code>emptyHtml</code> to link to the action that fills the table (second table).', function () {
                            echo "<div class=\"layout-stack\" style=\"width: 100%\">";
                            echo new EkoQTable(
                                columns: ["name" => "Sensor Name", "model" => "Sensor Model", "altitude" => "Altitude"],
                                rows: [],
                                emptyText: "No sensors added yet.",
                                label: "Sensors"
                            );
                            echo new EkoQTable(
                                columns: ["order" => "Order", "customer" => "Customer", "calibrated" => "Calibrated"],
                                rows: [],
                                emptyHtml: 'There are no open orders. Create one with <a class="link" href="#">New order</a>.',
                                label: "Open orders"
                            );
                            echo "</div>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\DesignSystem;
use EKO\DesignSystem\Addons\EkoQ\EkoQ;
use EKO\DesignSystem\Addons\EkoQ\Table;

DesignSystem::enableAddon(EkoQ::class);   // once, before DesignSystem::stylesheet() and scripts()

echo new Table(
    columns: [
        "name" => "Sensor Name",
        "model" => "Sensor Model",
        "latitude" => "Latitude",
        "altitude" => "Altitude",
        "actions" => ["label" => "Actions", "sortable" => false],
    ],
    rows: [
        [
            "name" => ["text" => "Sensor #34 Southeast", "url" => "/sensors/34"],
            "model" => "MS-80SH",
            "latitude" => ["text" => "41.87° N", "sort" => 41.87],   // sorts by the signed number
            "altitude" => "184 m",
            "actions" => ["actions" => [
                ["label" => "Sensor information", "icon" => "info-outline", "url" => "/sensors/34"],
                ["label" => "More actions", "icon" => "ellipsis-v-solid", "attributes" => ["data-sensor" => 34]],
            ]],
        ],
    ],
    sort: "name",                 // sorted when the page loads; sortDirection: "descending" reverses it
    label: "Sensors",
    emptyText: "No sensors added yet."
    // or trusted markup: emptyHtml: \'No sensors yet. <a class="link" href="/sensors/new">Add one</a>.\'
);
                            ',
                            'Jinja' => '
{# In the app: EkoDesignSystem(app, addons = [EkoQ]) #}
{{ eko.eko_q.Table(
    columns = {
        "name": "Sensor Name",
        "model": "Sensor Model",
        "latitude": "Latitude",
        "altitude": "Altitude",
        "actions": {"label": "Actions", "sortable": False},
    },
    rows = [
        {
            "name": {"text": "Sensor #34 Southeast", "url": "/sensors/34"},
            "model": "MS-80SH",
            "latitude": {"text": "41.87° N", "sort": 41.87},
            "altitude": "184 m",
            "actions": {"actions": [
                {"label": "Sensor information", "icon": "info-outline", "url": "/sensors/34"},
                {"label": "More actions", "icon": "ellipsis-v-solid", "attributes": {"data-sensor": 34}},
            ]},
        },
    ],
    sort = "name",
    label = "Sensors",
    empty_text = "No sensors added yet."
    {# or trusted markup: empty_html = \'No sensors yet. <a class="link" href="/sensors/new">Add one</a>.\' #}
) }}

{# Sort on the server instead: cancel the browser sort and reload with the column #}
<script>
document.addEventListener("ekoq-table-sort", (event) => {
    event.preventDefault();
    location.search = `?sort=${event.detail.column}&direction=${event.detail.direction}`;
});
</script>
                            ',
                            'React' => '
"use client";
// In the app: import "@eko-instruments/design-system/addons/eko-q/css/eko-q.css" once, after the core CSS
import { Table } from "@eko-instruments/design-system/react/eko-q";

<Table
    columns={{
        name: "Sensor Name",
        model: "Sensor Model",
        latitude: "Latitude",
        altitude: "Altitude",
        actions: { label: "Actions", sortable: false },
    }}
    rows={sensors.map((sensor) => ({
        name: { text: sensor.name, url: `/sensors/${sensor.id}` },
        model: sensor.model,
        latitude: { text: sensor.latitudeText, sort: sensor.latitude },   // sorts by the signed number
        altitude: `${sensor.altitude} m`,
        actions: { actions: [
            { label: "Sensor information", icon: "info-outline", url: `/sensors/${sensor.id}` },
            { label: "More actions", icon: "ellipsis-v-solid", attributes: { onClick: () => openMenu(sensor.id) } },
        ] },
    }))}
    sort="name"                   // React sorts the rows itself; sortDirection="descending" reverses it
    label="Sensors"
    emptyHtml={<>No sensors yet. <a className="link" href="/sensors/new">Add one</a>.</>}
    onSort={({ column, direction }) => saveSorting(column, direction)}
/>
                            ',
                        ]); ?>

                        <?php printFigure('18.3', 'Location cards: the site name links to the site, the info and more icons are its actions, and the rows give its position. Without a <code>url</code> the title is plain text; empty rows are left out.', function () {
                            $actions = fn($site) => [
                                ["label" => "Site information", "icon" => "info-outline", "url" => "#fig-18-3"],
                                ["label" => "More actions", "icon" => "ellipsis-v-solid", "attributes" => ["data-site" => $site]],
                            ];
                            echo new EkoQLocationCard(
                                title: "Belgium",
                                url: "#fig-18-3",
                                rows: ["Latitude" => "49.8411° (N)", "Longitude" => "10.2981° (E)", "Altitude" => "10 m"],
                                actions: $actions("belgium")
                            );
                            echo new EkoQLocationCard(
                                title: "Den Haag Rooftop Station",
                                url: "#fig-18-3",
                                rows: ["Latitude" => "52.0705° (N)", "Longitude" => "4.3007° (E)", "Altitude" => null],
                                actions: $actions("den-haag")
                            );
                            echo new EkoQLocationCard(
                                title: "Tokyo",
                                rows: ["Latitude" => "35.6762° (N)", "Longitude" => "139.6503° (E)", "Altitude" => "40 m"]
                            );
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\Addons\EkoQ\LocationCard;

echo new LocationCard(
    title: "Belgium",
    url: "/sites/belgium",       // leave out for a plain title
    rows: [
        "Latitude" => "49.8411° (N)",   // the colon after the label comes from CSS
        "Longitude" => "10.2981° (E)",
        "Altitude" => "10 m",
    ],
    actions: [
        ["label" => "Site information", "icon" => "info-outline", "url" => "/sites/belgium/info"],
        ["label" => "More actions", "icon" => "ellipsis-v-solid", "attributes" => ["data-site" => "belgium"]],
    ],
    headingLevel: 3
);
                            ',
                            'Jinja' => '
{{ eko.eko_q.LocationCard(
    title = "Belgium",
    url = "/sites/belgium",
    rows = {"Latitude": "49.8411° (N)", "Longitude": "10.2981° (E)", "Altitude": "10 m"},
    actions = [
        {"label": "Site information", "icon": "info-outline", "url": "/sites/belgium/info"},
        {"label": "More actions", "icon": "ellipsis-v-solid", "attributes": {"data-site": "belgium"}},
    ],
    heading_level = 3
) }}
                            ',
                            'React' => '
import { LocationCard } from "@eko-instruments/design-system/react/eko-q";

<LocationCard
    title="Belgium"
    url="/sites/belgium"
    rows={{ "Latitude": "49.8411° (N)", "Longitude": "10.2981° (E)", "Altitude": "10 m" }}
    actions={[
        { label: "Site information", icon: "info-outline", url: "/sites/belgium/info" },
        { label: "More actions", icon: "ellipsis-v-solid", attributes: { onClick: () => openMenu("belgium") } },
    ]}
    headingLevel={3}
/>
                            ',
                        ]); ?>

                        <?php printFigure('18.4', 'The three types: a warning asks for confirmation (No and Yes, equally wide), an error and a success report a result (OK). Shown here in place; in the app the window sits over a dark backdrop.', function () {
                            // Previews: open in place (not modal), without data-ekoq-modal so their buttons do not close them
                            $preview = ["open" => true, "data-ekoq-modal" => false, "class" => "sc-modal-preview"];
                            echo "<div class=\"sc-modal-previews\">";
                            echo new EkoQModal(id: "sc-modal-warning", type: "warning", title: "Delete this sensor?", message: "Deleting the sensor erases all data, analyses and reports for it.", attributes: $preview);
                            echo new EkoQModal(id: "sc-modal-error", type: "error", title: "The action cannot be completed", message: "Please change “this” and “that”.", attributes: $preview);
                            echo new EkoQModal(id: "sc-modal-success", type: "success", title: "Great!", message: "Your sensor data was successfully uploaded.", attributes: $preview);
                            echo "</div>";
                        }, 'sc-stage-raised'); ?>

                        <?php printFigure('18.5', 'Try it: each button opens a modal. Close it with a button, the close icon, Escape or a click on the backdrop; the line below shows the result the page receives.', function () {
                            echo new Button("Delete sensor", attributes: ["data-ekoq-modal-open" => "sc-modal-delete"]);
                            echo new Button("Upload data", state: "negative", attributes: ["data-ekoq-modal-open" => "sc-modal-uploaded"]);
                            echo new Button("Save site", state: "negative", attributes: ["data-ekoq-modal-open" => "sc-modal-failed"]);
                            echo new EkoQModal(id: "sc-modal-delete", type: "warning", title: "Delete this sensor?", message: "Deleting the sensor erases all data, analyses and reports for it.");
                            echo new EkoQModal(id: "sc-modal-uploaded", type: "success", title: "Great!", message: "Your sensor data was successfully uploaded.");
                            echo new EkoQModal(id: "sc-modal-failed", type: "error", title: "The site cannot be saved", message: ["The latitude must lie between -90° and 90°.", "Please correct it and try again."]);
                            echo "<p class=\"sc-modal-result\" id=\"sc-modal-result\" aria-live=\"polite\">No modal closed yet.</p>";
                        }); ?>

                        <?php printCode([
                            'PHP' => '
use EKO\DesignSystem\Button;
use EKO\DesignSystem\Addons\EkoQ\Modal;

// Any element with data-ekoq-modal-open opens the modal with that id
echo new Button("Delete sensor", attributes: ["data-ekoq-modal-open" => "delete-sensor"]);

echo new Modal(
    id: "delete-sensor",
    type: "warning",              // "warning" (No / Yes), "error" or "success" (OK)
    title: "Delete this sensor?",
    message: "Deleting the sensor erases all data, analyses and reports for it.",
    // actions: [["label" => "Cancel", "value" => "cancel"], ["label" => "Delete", "value" => "delete", "style" => "destructive"]],
    // open: true,                // opens on page load, e.g. after a form post
);
                            ',
                            'Jinja' => '
{{ eko.Button("Delete sensor", attributes = {"data-ekoq-modal-open": "delete-sensor"}) }}

{{ eko.eko_q.Modal(
    id = "delete-sensor",
    type = "warning",
    title = "Delete this sensor?",
    message = "Deleting the sensor erases all data, analyses and reports for it."
) }}

<script>
// The button\'s value arrives as the result: "yes", "no", or "" when the modal was dismissed
document.getElementById("delete-sensor").addEventListener("ekoq-modal-close", (event) => {
    if (event.detail.result === "yes") deleteSensor();
});
</script>
                            ',
                            'React' => '
"use client";
import { Button } from "@eko-instruments/design-system/react";
import { Modal } from "@eko-instruments/design-system/react/eko-q";

{/* Any element with data-ekoq-modal-open opens the modal with that id */}
<Button label="Delete sensor" attributes={{ "data-ekoq-modal-open": "delete-sensor" }} />

<Modal
    id="delete-sensor"
    type="warning"
    title="Delete this sensor?"
    message="Deleting the sensor erases all data, analyses and reports for it."
    // The button value arrives as the result: "yes", "no", or "" when the modal was dismissed
    onClose={(result) => { if (result === "yes") deleteSensor(); }}
/>

{/* Or open it from code: document.getElementById("delete-sensor").ekoqModal.open() */}
                            ',
                        ]); ?>
                    </div>
                    <?php printStates([
                        'Sorted column' => 'Its header is bold and blue with an arrow: down for descending, up for ascending. It carries <code>aria-sort</code>, so screen readers announce the order.',
                        'Sortable column' => 'Its header is a button; hover or keyboard focus shows a faint arrow. Columns with <code>"sortable" =&gt; false</code> (such as Actions) are plain text.',
                        'Sort order' => 'Numbers as numbers, text in natural order ("Sensor #2" before "Sensor #12"). Empty cells always go last; equal values keep their order. A cell\'s <code>sort</code> value overrides its text, and a column\'s <code>type</code> forces numbers or text.',
                        'Sort event' => 'Every click first fires <code>ekoq-table-sort</code> (column key, direction). Call <code>preventDefault()</code> to sort on the server instead.',
                        'Links and actions' => 'A cell with a <code>url</code> is a blue link that underlines on hover. Actions are grey icon buttons that turn blue on hover; their label is the tooltip and the name for screen readers.',
                        'Narrow screens' => 'The table keeps its columns and scrolls sideways.',
                        'Empty' => 'One row with <code>emptyText</code> ("No rows to show" by default), or with the trusted markup of <code>emptyHtml</code> (e.g. a link to the action that fills the table). The header row and frame stay.',
                        'Modal types' => 'Warning: red triangle, No and Yes at 160px each, announced as an <code>alertdialog</code>. Error: grey triangle and OK. Success: green check and OK.',
                        'Modal opening' => 'A native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code>: the page behind is inert, the focus starts on the first button and returns to the opener afterwards.',
                        'Modal closing' => 'A button closes it with its <code>value</code> as the <code>ekoq-modal-close</code> result; the close icon, Escape and the backdrop close it with an empty result.',
                        'Location card' => 'The title link loses its underline on hover; a long title ends in an ellipsis. Actions are grey icons that turn blue on hover, named by their label. Keyboard focus shows an outline on the link and the actions.',
                    ]); ?>
                </div>
            </div>
        </section>
    </main>


    <!-- Colophon -->
    <footer class="sc-colophon">
        <div class="sc-wrap">
            <div>
                <h2>Using the system</h2>
                <p>In PHP, require Composer's <code>vendor/autoload.php</code> and import the components you need, tell <code>DesignSystem::setBaseUrl()</code> where the design system's files are served from, and print <code>DesignSystem::stylesheet()</code> and <code>DesignSystem::scripts()</code> in the page head. In Flask, call <code>EkoDesignSystem(app)</code> once and use <code>{{ eko.stylesheet() }}</code>, <code>{{ eko.scripts() }}</code> and <code>{{ eko.Button(...) }}</code> in your templates. In React (Next.js), install the npm package, import its CSS once, copy the icons with <code>eko-publish-icons</code> and import the components from <code>@eko-instruments/design-system/react</code> (addons from <code>…/react/eko-q</code> and so on); their props are the PHP argument names. Then create the components where they should appear, passing icons by name (e.g., <code>"envelope-outline"</code>). The README explains every argument.</p>
            </div>
            <div>
                <h2>Changing the look</h2>
                <p>Override a component token to restyle one component, or semantic tokens to restyle everything. Your own CSS always wins over the design system.</p>
            </div>
            <div>
                <h2>Colophon</h2>
                <p>Set in Reader. Colours from the EKO 2024 palette. Designs from the EKO Library 2027. Every example on these pages is rendered live.</p>
            </div>
        </div>
    </footer>

    </div>
</div>

    <script>
        // Fig. 18.5: show the result of the last modal that closed
        document.addEventListener('ekoq-modal-close', function (event) {
            const output = document.getElementById('sc-modal-result');
            if (!output) return;
            const result = event.detail.result;
            output.textContent = 'Closed "' + event.target.querySelector('.ekoq-modal-title').textContent + '" with result: '
                + (result === '' ? '"" (dismissed)' : '"' + result + '"');
        });
    </script>

    <script>
        // Theme switch: cycles through the THEMES list from PHP and remembers the choice in this browser
        (function () {
            const root = document.documentElement;
            const toggle = document.getElementById('sc-theme-toggle');
            const themes = JSON.parse(toggle.dataset.themes);
            const themeKeys = Object.keys(themes);

            function applyTheme(theme) {
                if (!(theme in themes)) {
                    theme = '';
                }
                if (theme) {
                    root.dataset.theme = theme;
                } else {
                    delete root.dataset.theme;
                }
                toggle.lastChild.textContent = ' Theme: ' + themes[theme];
                showSwatchValues();
            }

            // Show the current hex value under every colour swatch
            function showSwatchValues() {
                document.querySelectorAll('.sc-swatch').forEach(function (swatch) {
                    const value = getComputedStyle(swatch).getPropertyValue('--sc-swatch');
                    const probe = document.createElement('span');
                    probe.style.color = value;
                    document.body.appendChild(probe);
                    const rgb = getComputedStyle(probe).color.match(/\d+/g) || [];
                    probe.remove();
                    swatch.querySelector('.sc-swatch-value').textContent =
                        '#' + rgb.slice(0, 3).map(function (n) { return Number(n).toString(16).padStart(2, '0'); }).join('');
                });
            }

            let saved = null;
            try { saved = localStorage.getItem('eko-showcase-theme'); } catch (e) {}
            applyTheme(saved || '');

            toggle.addEventListener('click', function () {
                const current = themeKeys.indexOf(root.dataset.theme || '');
                const next = themeKeys[(current + 1) % themeKeys.length];
                try { localStorage.setItem('eko-showcase-theme', next); } catch (e) {}
                applyTheme(next);
            });

            // Reading progress in the top bar
            function updateProgress() {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                root.style.setProperty('--sc-progress', max > 0 ? window.scrollY / max : 0);
            }
            window.addEventListener('scroll', updateProgress, { passive: true });
            updateProgress();

            // ICF-02 pincode demo (figure 17.2): 1234 unlocks it, any other pincode is rejected, as a server would answer.
            // Once unlocked, the card locks again after a moment so it can be tried again
            document.addEventListener('icf02-pincode-submit', function (event) {
                setTimeout(function () {
                    if (event.detail.pincode === '1234') {
                        event.detail.unlock();
                    } else {
                        event.detail.reject();
                    }
                }, 600);
            });
            document.addEventListener('icf02-pincode-unlocked', function (event) {
                if (event.target.id === 'sc-pincode-demo') {
                    setTimeout(function () { event.target.icf02Pincode.reset(); }, 2000);
                }
            });

            // Code language tabs: choosing a language shows it in every code block and remembers it in this browser
            function showLanguage(language) {
                document.querySelectorAll('.sc-code-tabs').forEach(function (block) {
                    const tabs = block.querySelectorAll('.sc-code-tab');
                    const match = Array.prototype.some.call(tabs, function (tab) { return tab.dataset.language === language; });
                    if (!match) {
                        return;
                    }
                    tabs.forEach(function (tab) {
                        const selected = tab.dataset.language === language;
                        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
                        tab.tabIndex = selected ? 0 : -1;
                        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
                    });
                });
            }

            document.querySelectorAll('.sc-code-tablist').forEach(function (tablist) {
                const tabs = Array.prototype.slice.call(tablist.querySelectorAll('.sc-code-tab'));

                tablist.addEventListener('click', function (event) {
                    const tab = event.target.closest('.sc-code-tab');
                    if (!tab) {
                        return;
                    }
                    try { localStorage.setItem('eko-showcase-language', tab.dataset.language); } catch (e) {}
                    // Keep the clicked block in place while the blocks above it change height
                    const top = tab.getBoundingClientRect().top;
                    showLanguage(tab.dataset.language);
                    window.scrollBy(0, tab.getBoundingClientRect().top - top);
                });

                // Arrow keys move between the tabs, as in any tab list
                tablist.addEventListener('keydown', function (event) {
                    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
                    if (!step) {
                        return;
                    }
                    event.preventDefault();
                    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
                    next.focus();
                    next.click();
                });
            });

            let savedLanguage = null;
            try { savedLanguage = localStorage.getItem('eko-showcase-language'); } catch (e) {}
            if (savedLanguage) {
                showLanguage(savedLanguage);
            }
        })();
    </script>
</body>
</html>
