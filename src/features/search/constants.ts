import { useEffect, useState } from 'react';

import type { SearchFilters, SortOption } from '@/data/catalog';

export const POPULAR = ['Vestido', 'Jean', 'Casaca', 'Polo', 'Zapatillas', 'Bolso'];

export const SORT_LABELS: Record<SortOption, string> = {
  relevancia: 'Relevancia',
  nuevo: 'Novedades',
  precio_asc: 'Menor precio',
  precio_desc: 'Mayor precio',
};
export const SORTS = Object.keys(SORT_LABELS) as SortOption[];

export interface PricePreset { id: string; label: string; min?: number; max?: number }
export const PRICE_PRESETS: PricePreset[] = [
  { id: 'p1', label: 'Hasta S/ 80', max: 80 },
  { id: 'p2', label: 'S/ 80 – 150', min: 80, max: 150 },
  { id: 'p3', label: 'S/ 150 – 250', min: 150, max: 250 },
  { id: 'p4', label: 'Más de S/ 250', min: 250 },
];

export interface FilterState { sizes: string[]; colors: string[]; price: string | null; sort: SortOption }
export const EMPTY_FILTERS: FilterState = { sizes: [], colors: [], price: null, sort: 'relevancia' };

export const countActive = (f: FilterState) =>
  f.sizes.length + f.colors.length + (f.price ? 1 : 0) + (f.sort !== 'relevancia' ? 1 : 0);

export function toSearchFilters(f: FilterState, category?: SearchFilters['category']): SearchFilters {
  const p = PRICE_PRESETS.find((x) => x.id === f.price);
  return { category, sizes: f.sizes, colors: f.colors, minPrice: p?.min, maxPrice: p?.max, sort: f.sort };
}

export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
