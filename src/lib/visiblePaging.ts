// Panel listelerinin açılış kuralı: önce ilk 50 kayıt gösterilir,
// aşağı kaydırdıkça 50'şer daha eklenir ve toplam sayı asla geçilmez.

export const PANEL_PAGE_SIZE = 50;

export const nextVisibleCount = (current: number, total: number): number =>
  Math.min(Math.max(current, 0) + PANEL_PAGE_SIZE, Math.max(total, 0));

export const hasMoreToLoad = (visibleCount: number, total: number): boolean =>
  visibleCount < total;
