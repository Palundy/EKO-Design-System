<?php
/**
 * Renders the parity test's cases with the PHP components (see run.tsx).
 * Reads a JSON list of cases from stdin, `{ "component": "Fields\\Input", "props": { … } }`, and writes a JSON list of
 * results in the same order: `{ "html": "…" }`, or `{ "error": "…" }` when the component throws.
 * The props are passed as named arguments, so they use the PHP argument names.
 */

require __DIR__ . '/../../vendor/autoload.php';

use EKO\DesignSystem\DesignSystem;


DesignSystem::setBaseUrl('/');
$cases = json_decode(file_get_contents('php://stdin'), true, 512, JSON_THROW_ON_ERROR);

$results = [];
foreach ($cases as $case) {
    $class = 'EKO\\DesignSystem\\' . $case['component'];
    try {
        $results[] = ['html' => (string) new $class(...($case['props'] ?? []))];
    } catch (Throwable $error) {
        $results[] = ['error' => $error->getMessage()];
    }
}

echo json_encode($results, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
