export const IMG_THUMB = 400;
export const IMG_HERO = 900;

const OVERRIDDEN = new Set(['w', 'q', 'fm', 'fit', 'auto']);

export function img(url: string | undefined, w: number = IMG_THUMB): string {
  if (!url) return '';
  if (!url.includes('images.unsplash.com')) return url;
  const [base, query = ''] = url.split('?');
  const kept = query.split('&').filter((p) => p && !OVERRIDDEN.has(p.split('=')[0]));
  const q = w <= IMG_THUMB ? 70 : 75;
  return `${base}?${[...kept, `w=${w}`, `q=${q}`, 'fm=webp', 'fit=crop'].join('&')}`;
}

export const unsplash = (id: string, w: number = IMG_THUMB) => img(`https://images.unsplash.com/photo-${id}`, w);
