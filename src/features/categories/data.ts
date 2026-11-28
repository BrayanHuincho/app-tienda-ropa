import { getProduct } from '@/data/catalog';

export interface ClothingCategory {
  key: string;
  label: string;
  productId: string;
  params: Record<string, string>;
}

export const CLOTHING_CATEGORIES: ClothingCategory[] = [
  { key: 'polos', label: 'Polos y camisas', productId: 'p10', params: { q: 'Polo' } },
  { key: 'casacas', label: 'Casacas', productId: 'p12', params: { q: 'Casaca' } },
  { key: 'jeans', label: 'Pantalones y jeans', productId: 'p14', params: { q: 'Jean' } },
  { key: 'vestidos', label: 'Vestidos', productId: 'p01', params: { q: 'Vestido' } },
  { key: 'zapatillas', label: 'Zapatillas', productId: 'p20', params: { q: 'Zapatillas' } },
  { key: 'accesorios', label: 'Accesorios', productId: 'p25', params: { category: 'accesorios' } },
  { key: 'ninos', label: 'Ropa de niños', productId: 'p22', params: { category: 'ninos' } },
  { key: 'deportivo', label: 'Deportivo', productId: 'p19', params: { q: 'runner' } },
  { key: 'ofertas', label: 'Ofertas', productId: 'p05', params: { sale: '1' } },
  { key: 'novedades', label: 'Novedades', productId: 'p04', params: { sort: 'nuevo' } },
];

export const categoryImage = (c: ClothingCategory): string | undefined => getProduct(c.productId)?.images[0];
