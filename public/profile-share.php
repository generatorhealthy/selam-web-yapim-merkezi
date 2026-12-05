<?php
// Hostinger-only fallback: specialist profile links (incl. short aliases and
// specialists approved after the last prerender) get the specialist's own
// name/photo/description in WhatsApp/social previews. Public RPC + anon key only.
define('DKO_BLOG_SHARE_LIBRARY', true);
require __DIR__ . '/blog-share.php';

function dko_profile_read($slug) {
    if (!preg_match('/^[A-Za-z0-9_-]{1,200}$/D', $slug)) return null;
    $key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlybmZ3ZXdhYm9ndmVvZndlbXZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MjUzMTAsImV4cCI6MjA2NzAwMTMxMH0.yK3oE_n2a4Y7RcHbeOC2_T_OE-jXcCip2C9QLweRJqs';
    $ch = curl_init('https://irnfwewabogveofwemvg.supabase.co/rest/v1/rpc/get_public_specialist_by_slug');
    $body = '';
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode(['p_slug' => $slug]),
        CURLOPT_HTTPHEADER => ['apikey: ' . $key, 'Authorization: Bearer ' . $key, 'Content-Type: application/json', 'Accept: application/json'],
        CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 6, CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$body) {
            if (strlen($body) + strlen($chunk) > 1048576) return 0;
            $body .= $chunk; return strlen($chunk);
        }
    ]);
    $ok = curl_exec($ch); $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    if (!$ok || $status !== 200) return null;
    $rows = json_decode($body, true);
    return is_array($rows) && isset($rows[0]['name']) ? $rows[0] : null;
}

function dko_profile_html($html, $path, $s) {
    $e = function ($v) { return htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); };
    $name = trim($s['name'] ?? ''); $specialty = trim($s['specialty'] ?? ''); $city = trim($s['city'] ?? '');
    $title = $name . ($specialty ? ' - ' . $specialty : '') . ' | Doktorum Ol';
    $desc = trim($s['seo_description'] ?? '');
    if ($desc === '') $desc = trim(strip_tags($s['bio'] ?? ''));
    if ($desc === '') $desc = trim($specialty . ($city ? ' · ' . $city : '') . ' · Online randevu alın.');
    $desc = preg_replace('/\s+/u', ' ', html_entity_decode($desc, ENT_QUOTES, 'UTF-8'));
    $desc = function_exists('mb_substr') ? mb_substr($desc, 0, 160, 'UTF-8') : substr($desc, 0, 160);
    $image = dko_blog_image($s['profile_picture'] ?? null);
    // Portrait photos: square crop keeps the face visible in previews.
    if ($image) $image = str_replace(['width=1200', 'height=630'], ['width=600', 'height=600'], $image);
    $html = preg_replace('/<title\b[^>]*>[\s\S]*?<\/title>/i', '', $html);
    $html = preg_replace('/<meta\b(?=[^>]*(?:name|property)=["\'](?:description|twitter:[^"\']+|og:[^"\']+)["\'])[^>]*>/i', '', $html);
    $head = '<title>' . $e($title) . '</title>';
    $tags = ['description' => $desc, 'og:title' => $title, 'og:description' => $desc,
        'og:url' => 'https://doktorumol.com.tr/' . $path, 'og:type' => 'profile', 'og:site_name' => 'Doktorum Ol',
        'twitter:card' => $image ? 'summary_large_image' : 'summary', 'twitter:title' => $title, 'twitter:description' => $desc];
    if ($image) { $tags['og:image'] = $image; $tags['og:image:alt'] = $name; $tags['twitter:image'] = $image; }
    foreach ($tags as $k => $v) $head .= '<meta ' . (strpos($k, 'og:') === 0 ? 'property' : 'name') . '="' . $e($k) . '" content="' . $e($v) . '" />';
    return str_replace('</head>', $head . '</head>', $html);
}

header('Content-Type: text/html; charset=UTF-8');
if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) { http_response_code(405); exit; }
$branch = $_GET['b'] ?? ''; $slug = $_GET['slug'] ?? '';
if (!is_string($branch) || !is_string($slug) || !preg_match('/^[a-z0-9-]{1,120}$/D', $branch) || !preg_match('/^[A-Za-z0-9_-]{1,200}$/D', $slug)) { http_response_code(404); exit; }
$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) { http_response_code(503); exit; }
$s = function_exists('curl_init') ? dko_profile_read($slug) : null;
header($s ? 'Cache-Control: public, max-age=120' : 'Cache-Control: no-store');
echo $s ? dko_profile_html($html, $branch . '/' . $slug, $s) : $html;
