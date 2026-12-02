<?php
define('DKO_BLOG_SHARE_LIBRARY', true);
require __DIR__ . '/../public/blog-share.php';
function expect_same($actual, $expected) {
    if ($actual !== $expected) throw new Exception('Unexpected blog share result');
}
expect_same(dko_blog_image(null), null);
expect_same(dko_blog_image('javascript:alert(1)'), null);
expect_same(dko_blog_image('/blog-images/article.webp'), 'https://doktorumol.com.tr/blog-images/article.webp');
expect_same(dko_blog_image('https://irnfwewabogveofwemvg.supabase.co/storage/v1/object/public/blog-images/cover.jpg'), 'https://irnfwewabogveofwemvg.supabase.co/storage/v1/render/image/public/blog-images/cover.jpg?width=1200&height=630&resize=cover&quality=80');
// Invalid slugs and tables must be rejected before any network request.
expect_same(dko_blog_read('orders', 'private-order'), null);
expect_same(dko_blog_read('blog_posts', '../private'), null);
echo "Blog share validation passed\n";