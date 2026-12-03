<?php
// Social crawler preview for client deliveries (/delivery/:slug, /preview/:slug).
// Crawlers do not run JavaScript, so this returns minimal HTML with the album cover as og:image.
// Only public, published data is read with the publishable key.
header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');

$SUPABASE_URL = 'https://fnjirystuybwgjrtemqx.supabase.co';
$ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZuamlyeXN0dXlid2dqcnRlbXF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MjMzNTAsImV4cCI6MjA4MjA5OTM1MH0.273dswMjFkTfDvTXXNsu3daO_xZfzIvCd4C-lFv-mT0';
$ORIGIN = 'https://jimmyhada.com';
$DEFAULT_IMAGE = $ORIGIN . '/jimmy-hada-social-preview.jpg';

$type = (isset($_GET['type']) && $_GET['type'] === 'preview') ? 'preview' : 'delivery';
$slug = isset($_GET['slug']) ? preg_replace('/[^a-z0-9-]/', '', strtolower($_GET['slug'])) : '';
$url = $ORIGIN . '/' . $type . '/' . $slug;

function fetch_json($endpoint, $key) {
  $headers = ['apikey: ' . $key, 'Authorization: Bearer ' . $key, 'Accept: application/json'];
  if (function_exists('curl_init')) {
    $ch = curl_init($endpoint);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => $headers, CURLOPT_TIMEOUT => 4]);
    $body = curl_exec($ch);
    curl_close($ch);
  } else {
    $ctx = stream_context_create(['http' => ['header' => implode("\r\n", $headers), 'timeout' => 4]]);
    $body = @file_get_contents($endpoint, false, $ctx);
  }
  return $body ? json_decode($body, true) : null;
}

$title = 'Jimmy Hada Photography';
$image = $DEFAULT_IMAGE;
if ($slug !== '') {
  $q = $SUPABASE_URL . '/rest/v1/same_day_previews?select=id,couple_names,link_preview_image,cover:same_day_preview_images!same_day_previews_cover_image_fk(storage_path)'
     . '&slug=eq.' . rawurlencode($slug) . '&is_published=eq.true&limit=1';
  $rows = fetch_json($q, $ANON_KEY);
  if (is_array($rows) && isset($rows[0])) {
    $row = $rows[0];
    if (!empty($row['couple_names'])) $title = $row['couple_names'] . ' — Jimmy Hada Photography';
    $useDefault = isset($row['link_preview_image']) && $row['link_preview_image'] === 'default';
    $path = isset($row['cover']['storage_path']) ? $row['cover']['storage_path'] : null;
    if (!$useDefault && !$path) {
      // No cover chosen: use the first image in order.
      $imgs = fetch_json($SUPABASE_URL . '/rest/v1/same_day_preview_images?select=storage_path&preview_id=eq.'
        . rawurlencode($row['id']) . '&order=position.asc&limit=1', $ANON_KEY);
      if (is_array($imgs) && isset($imgs[0]['storage_path'])) $path = $imgs[0]['storage_path'];
    }
    if (!$useDefault && $path) {
      $image = $SUPABASE_URL . '/storage/v1/object/public/gallery/' . implode('/', array_map('rawurlencode', explode('/', $path)));
    }
  }
}
$e = function ($s) { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
$desc = 'Photography by Jimmy Hada';
?><!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<title><?= $e($title) ?></title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="<?= $e($desc) ?>">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Jimmy Hada Photography">
<meta property="og:url" content="<?= $e($url) ?>">
<meta property="og:title" content="<?= $e($title) ?>">
<meta property="og:description" content="<?= $e($desc) ?>">
<meta property="og:image" content="<?= $e($image) ?>">
<meta property="og:image:secure_url" content="<?= $e($image) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $e($title) ?>">
<meta name="twitter:description" content="<?= $e($desc) ?>">
<meta name="twitter:image" content="<?= $e($image) ?>">
<link rel="canonical" href="<?= $e($url) ?>">
</head><body><a href="<?= $e($url) ?>"><?= $e($title) ?></a></body></html>
