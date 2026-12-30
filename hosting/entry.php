<?php
declare(strict_types=1);
$key = getenv('ORIGIN_KEY');
if (!$key || !hash_equals($key, $_SERVER['HTTP_X_STUDIO_KEY'] ?? '')) {
    http_response_code(403);
    exit;
}
$route = $_SERVER['HTTP_X_STUDIO_ROUTE'] ?? '';
if (!preg_match('~^/(track|ship|branches|desk|upgrade|login)?$~D', $route)) {
    http_response_code(404);
    exit;
}
unset($_SERVER['HTTP_X_STUDIO_KEY']);
$_SERVER['HTTPS'] = 'on';
$_SERVER['REQUEST_URI'] = $route . (empty($_SERVER['QUERY_STRING']) ? '' : '?' . $_SERVER['QUERY_STRING']);

require '/srv/site/public/index.php';
