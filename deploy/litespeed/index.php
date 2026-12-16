<?php
declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
header('Vary: User-Agent');
header('Cache-Control: no-cache');

// Use the same compiled head and absolute preview URLs as the browser page.
$page = @file_get_contents(__DIR__ . '/index.html');
if ($page === false || !str_contains($page, '<div id="root"></div>')) {
    http_response_code(503);
    exit('Sitio temporalmente no disponible.');
}

$content = <<<'HTML'
<div id="root"><main>
  <header><b>Adivina la Temperatura</b></header>
  <section>
    <h1>¿A cuántos grados crees que estamos?</h1>
    <p>Haz tu estimación y descubre qué tan cerca estás de la temperatura local.</p>
  </section>
</main></div>
HTML;

echo str_replace('<div id="root"></div>', $content, $page);
