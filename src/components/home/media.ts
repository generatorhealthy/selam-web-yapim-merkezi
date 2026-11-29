import iconAsset from "@/assets/doktorumol-icon-sq.webp.asset.json";
import clientAsset from "@/assets/client-blue.webp.asset.json";
import expertAsset from "@/assets/expert-blue.webp.asset.json";

// Hostinger üzerindeki ana alan adı da aynı kalıcı CDN dosyalarını kullanır.
const CDN_ORIGIN = "https://yenii.lovable.app";
const absoluteAssetUrl = (asset: { url: string }) => new URL(asset.url, CDN_ORIGIN).toString();

export const iconUrl = absoluteAssetUrl(iconAsset);
export const clientUrl = absoluteAssetUrl(clientAsset);
export const expertUrl = absoluteAssetUrl(expertAsset);

// Küçük alanlarda (avatar) tam boy fotoğraf yerine Supabase'in küçültülmüş kopyası kullanılır.
export const thumbUrl = (url: string, size = 96) =>
  url.includes("/storage/v1/object/public/")
    ? `${url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/")}?width=${size}&height=${size}&resize=cover&quality=70`
    : url;
