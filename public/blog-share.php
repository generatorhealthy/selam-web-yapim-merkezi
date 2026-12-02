<?php
// Hostinger-only fallback for published posts created since the last prerender.
// Anonymous public reads only: no sessions, service-role credentials or writes.
function dko_blog_image($image) {
    if (!$image) return null;
    if (substr($image, 0, 1) === '/') $image = 'https://doktorumol.com.tr' . $image;
    $parts = parse_url($image);
    if (!$parts || ($parts['scheme'] ?? '') !== 'https') return null;
    if (($parts['host'] ?? '') === 'irnfwewabogveofwemvg.supabase.co' && strpos($parts['path'] ?? '', '/storage/v1/object/public/') === 0) {
        $path = str_replace('/object/public/', '/render/image/public/', $parts['path']);
        parse_str($parts['query'] ?? '', $query);
        $query = array_merge($query, ['width' => 1200, 'height' => 630, 'resize' => 'cover', 'quality' => 80]);
        return 'https://irnfwewabogveofwemvg.supabase.co' . $path . '?' . http_build_query($query);
    }
    return $image;
}

function dko_blog_read($table, $slug) {
    if (!in_array($table, ['blog_posts', 'blogs'], true) || !preg_match('/^[A-Za-z0-9_-]{1,200}$/D', $slug)) return null;
    // This is the same publishable anon key as the public web app; RLS applies.
    $key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlybmZ3ZXdhYm9ndmVvZndlbXZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0MjUzMTAsImV4cCI6MjA2NzAwMTMxMH0.yK3oE_n2a4Y7RcHbeOC2_T_OE-jXcCip2C9QLweRJqs';
    $columns = $table === 'blog_posts' ? 'title,excerpt,content,featured_image,seo_description' : 'title,excerpt,content,featured_image,meta_description';
    $url = 'https://irnfwewabogveofwemvg.supabase.co/rest/v1/' . $table . '?' . http_build_query([
        'select' => $columns, 'slug' => 'eq.' . $slug, 'status' => 'eq.published', 'limit' => 1
    ]);
    $ch = curl_init($url);
    $body = '';
    $headerBytes = 0;
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => ['apikey: ' . $key, 'Authorization: Bearer ' . $key, 'Accept: application/json'],
        CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 6,
        CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HEADERFUNCTION => function ($ch, $line) use (&$headerBytes) {
            $headerBytes += strlen($line);
            return $headerBytes <= 32768 ? strlen($line) : 0;
        },
        CURLOPT_WRITEFUNCTION => function ($ch, $chunk) use (&$body) {
            if (strlen($body) + strlen($chunk) > 2097152) return 0;
            $body .= $chunk;
            return strlen($chunk);
        }
    ]);
    $ok = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (!$ok || $status !== 200) return null;
    $rows = json_decode($body, true);
    return is_array($rows) && isset($rows[0]['title']) ? $rows[0] : null;
}

function dko_blog_html($html, $slug, $post) {
    $escape = function ($value) { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); };
    $title = $post['title'] ?? 'Blog | Doktorum Ol';
    $description = $post['seo_description'] ?? $post['meta_description'] ?? '';
    if (!trim($description)) $description = $post['excerpt'] ?? $post['content'] ?? 'Doktorum Ol uzmanlarının blog yazıları.';
    $description = preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($description), ENT_QUOTES, 'UTF-8'));
    $description = function_exists('mb_substr') ? mb_substr(trim($description), 0, 160, 'UTF-8') : trim($description);
    $url = 'https://doktorumol.com.tr/blog/' . $slug;
    $image = dko_blog_image($post['featured_image'] ?? null);
    // Remove every inherited homepage share tag, including stale image type/alt.
    $html = preg_replace('/<title\b[^>]*>[\s\S]*?<\/title>/i', '', $html);
    $html = preg_replace('/<meta\b(?=[^>]*(?:name|property)=["\'](?:description|twitter:[^"\']+|og:[^"\']+)["\'])[^>]*>/i', '', $html);
    $html = preg_replace('/<link\b(?=[^>]*rel=["\']canonical["\'])[^>]*>/i', '', $html);
    $head = '<title>' . $escape($title) . '</title>';
    $tags = ['description' => $description, 'og:title' => $title, 'og:description' => $description,
        'og:url' => $url, 'og:type' => $post ? 'article' : 'website', 'og:site_name' => 'Doktorum Ol',
        'twitter:card' => $image ? 'summary_large_image' : 'summary', 'twitter:title' => $title, 'twitter:description' => $description];
    if ($image) {
        $tags['og:image'] = $image;
        $tags['og:image:alt'] = $title;
        $tags['twitter:image'] = $image;
    }
    foreach ($tags as $name => $value) {
        $head .= '<meta ' . (strpos($name, 'og:') === 0 ? 'property' : 'name') . '="' . $escape($name) . '" content="' . $escape($value) . '" />';
    }
    $head .= '<link rel="canonical" href="' . $escape($url) . '" data-rh="true" />';
    return str_replace('</head>', $head . '</head>', $html);
}

if (defined('DKO_BLOG_SHARE_LIBRARY')) return;
header('Content-Type: text/html; charset=UTF-8');
if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) {
    http_response_code(405); header('Allow: GET, HEAD'); exit;
}
$slug = $_GET['slug'] ?? '';
if (!is_string($slug) || !preg_match('/^[A-Za-z0-9_-]{1,200}$/D', $slug)) { http_response_code(404); exit; }
$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) { http_response_code(503); exit; }
$post = function_exists('curl_init') ? (dko_blog_read('blog_posts', $slug) ?? dko_blog_read('blogs', $slug)) : null;
// Never retain a temporary data failure (or the homepage preview) in a CDN.
header($post ? 'Cache-Control: public, max-age=120' : 'Cache-Control: no-store');
echo dko_blog_html($html, $slug, $post);