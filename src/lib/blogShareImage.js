// Use the article's own cover, rendered at social-preview dimensions.
export function blogShareImage(image) {
  if (!image) return undefined;
  try {
    const url = new URL(image, 'https://doktorumol.com.tr');
    if (url.protocol !== 'https:') return undefined;
    if (url.hostname === 'irnfwewabogveofwemvg.supabase.co' && url.pathname.startsWith('/storage/v1/object/public/')) {
      url.pathname = url.pathname.replace('/object/public/', '/render/image/public/');
      url.searchParams.set('width', '1200');
      url.searchParams.set('height', '630');
      url.searchParams.set('resize', 'cover');
      url.searchParams.set('quality', '80');
    }
    return url.href;
  } catch {
    return undefined;
  }
}