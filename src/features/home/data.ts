import { categories, products } from '@/data/catalog';
import type { Product } from '@/data/types';
import { unsplash } from '@/lib/img';

const u = (id: string, w = 200) => unsplash(id, w);

export type HomeTab = 'todo' | 'mujer' | 'hombre' | 'ninos' | 'zapatillas' | 'accesorios';

const catImg = (id: string) => categories.find((c) => c.id === id)?.image ?? '';

export const TABS: { id: HomeTab; name: string; image: string }[] = [
  { id: 'todo', name: 'Todo', image: u('1441986300917-64674bd600d8') },
  { id: 'mujer', name: 'Mujer', image: catImg('mujer') },
  { id: 'hombre', name: 'Hombre', image: catImg('hombre') },
  { id: 'ninos', name: 'Niños', image: catImg('ninos') },
  { id: 'zapatillas', name: 'Zapatillas', image: u('1542291026-7eec264c27ff') },
  { id: 'accesorios', name: 'Accesorios', image: catImg('accesorios') },
];

export const isShoe = (p: Product) => p.variants.some((v) => /^\d+$/.test(v.size) && Number(v.size) >= 35 && Number(v.size) <= 46);

export function productsFor(tab: HomeTab): Product[] {
  if (tab === 'todo') return products;
  if (tab === 'zapatillas') return products.filter(isShoe);
  return products.filter((p) => p.category === tab);
}

export function homeData(tab: HomeTab) {
  const pool = productsFor(tab);
  const brands = [...new Set(pool.map((p) => p.brand))];
  return {
    pool,
    brands,
    suggested: [...pool].sort((a, b) => b.rating - a.rating).slice(0, 8),
    news: pool.filter((p) => p.tags.includes('nuevo')),
    best: [...pool].sort((a, b) => b.reviews - a.reviews).slice(0, 6),
  };
}

export function tabParams(tab: HomeTab): Record<string, string> {
  if (tab === 'todo') return {};
  if (tab === 'zapatillas') return { q: 'Zapatillas' };
  return { category: tab };
}

const pimg = (id: string) => products.find((p) => p.id === id)?.images[0] ?? '';

export const HEADER_BG = u('1501004318641-b39e6451bec6', 900);

export const PROMO_CARDS: { key: string; title: string; sub: string; bg: string; ink: string; image: string; wide?: boolean; params: Record<string, string> }[] = [
  { key: 'vest', title: 'Vestidos', sub: 'Frescos y ligeros para el verano', bg: '#CFE6DA', ink: '#1E4635', image: pimg('p02'), wide: true, params: { q: 'Vestido' } },
  { key: 'cas', title: 'Casacas', sub: 'Capas con estilo', bg: '#F4D3DA', ink: '#6A2534', image: pimg('p12'), params: { q: 'Casaca' } },
  { key: 'zap', title: 'Zapatillas', sub: 'Pisa cómodo todo el día', bg: '#DED6F3', ink: '#3A2C6B', image: pimg('p20'), params: { q: 'Zapatillas' } },
  { key: 'acc', title: 'Accesorios', sub: 'El detalle que suma', bg: '#EEE1C6', ink: '#5A431C', image: pimg('p25'), params: { category: 'accesorios' } },
];

export const SHOE_COLLECTION = ['p20', 'p19', 'p21', 'p09'].map((id) => products.find((p) => p.id === id)!).filter(Boolean);

export const SHOE_TINTS = ['#E9E2D6', '#DCE3E4', '#EADBD3', '#E3E1EC'];
