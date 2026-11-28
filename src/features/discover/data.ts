import { products } from '@/data/catalog';
import type { Product } from '@/data/types';

export interface Brand { name: string; avatar: string }
export interface Post { id: string; product: Product; image: string; brand: Brand; likes: number; ratio: number }

export const BRANDS: Brand[] = [...new Set(products.map((p) => p.brand))].map((name) => ({
  name,
  avatar: products.find((p) => p.brand === name)?.images[0] ?? '',
}));

const brandOf = (name: string): Brand => BRANDS.find((b) => b.name === name) ?? { name, avatar: '' };
const RATIOS = [1.35, 1.1, 1.5, 1.2, 1.4, 1.05];

export const POSTS: Post[] = products.map((p, i) => ({
  id: `post-${p.id}`,
  product: p,
  image: p.images[i % 2 === 0 ? 0 : p.images.length - 1],
  brand: brandOf(p.brand),
  likes: ((p.reviews * 7 + i * 13) % 900) + 40,
  ratio: RATIOS[i % RATIOS.length],
}));

export function toColumns(posts: Post[]): [Post[], Post[]] {
  const cols: [Post[], Post[]] = [[], []];
  const h = [0, 0];
  posts.forEach((p) => {
    const c = h[0] <= h[1] ? 0 : 1;
    cols[c].push(p);
    h[c] += p.ratio + 0.35;
  });
  return cols;
}

export const formatLikes = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n));
export const formatPrice = (n: number) => `S/ ${n.toFixed(2)}`;
