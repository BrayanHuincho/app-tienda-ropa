import { IMG_HERO, unsplash } from '@/lib/img';
import type { Category, CategoryId, Coupon, Product, Variant } from './types';

const img = (id: string) => unsplash(id, IMG_HERO);

const ROPA = ['XS', 'S', 'M', 'L', 'XL'];
const ZAPATOS = ['36', '37', '38', '39', '40', '41', '42'];
const NINOS = ['4', '6', '8', '10', '12'];
const JEAN = ['28', '30', '32', '34', '36'];
const UNICA = ['Única'];

type Color = { name: string; hex: string };
const C = {
  negro: { name: 'Negro', hex: '#111111' },
  blanco: { name: 'Blanco', hex: '#F5F5F2' },
  crudo: { name: 'Crudo', hex: '#E8E0D0' },
  azul: { name: 'Azul marino', hex: '#1F2A44' },
  denim: { name: 'Denim', hex: '#4A6A8F' },
  gris: { name: 'Gris', hex: '#9A9A9A' },
  beige: { name: 'Beige', hex: '#D6C3A5' },
  camel: { name: 'Camel', hex: '#B5835A' },
  verde: { name: 'Verde oliva', hex: '#6B7046' },
  rojo: { name: 'Rojo', hex: '#B3261E' },
  rosa: { name: 'Rosa', hex: '#E8B4B8' },
  terracota: { name: 'Terracota', hex: '#C0623B' },
} satisfies Record<string, Color>;

function variants(code: string, sizes: string[], colors: Color[], soldOut: string[] = []): Variant[] {
  const out: Variant[] = [];
  colors.forEach((c, ci) =>
    sizes.forEach((s, si) => {
      const agotado = soldOut.includes(`${s}/${c.name}`) || soldOut.includes(s) || soldOut.includes(c.name);
      out.push({
        size: s,
        color: c.name,
        colorHex: c.hex,
        stock: agotado ? 0 : ((ci * 7 + si * 3 + code.length) % 12) + 1,
        sku: `${code}-${c.name.slice(0, 3).toUpperCase()}-${s === 'Única' ? 'UNI' : s}`,
      });
    }),
  );
  return out;
}

export const categories: Category[] = [
  { id: 'mujer', name: 'Mujer', image: img('1515886657613-9f3515b0c78f') },
  { id: 'hombre', name: 'Hombre', image: img('1617137968427-85924c800a22') },
  { id: 'ninos', name: 'Niños', image: img('1503944583220-79d8926ad5e2') },
  { id: 'accesorios', name: 'Accesorios', image: img('1548036328-c9fa89d128fa') },
];

export const products: Product[] = [
  { id: 'p01', name: 'Vestido midi de lino', brand: 'Zara', category: 'mujer', price: 189,
    images: [img('1595777457583-95e059d581b8'), img('1572804013309-59a88b7e92f1')],
    description: 'Vestido midi en lino fresco con escote cuadrado. Ideal para el verano limeño.',
    variants: variants('LS-VML', ROPA, [C.crudo, C.terracota], ['XS/Terracota']), rating: 4.8, reviews: 126, tags: ['nuevo', 'top'] },
  { id: 'p02', name: 'Vestido floral de verano', brand: 'H&M', category: 'mujer', price: 129, compareAt: 179,
    images: [img('1572804013309-59a88b7e92f1'), img('1566174053879-31528523f8ae')],
    description: 'Vestido ligero con estampado floral y tirantes regulables.',
    variants: variants('AN-VFV', ROPA, [C.rosa, C.blanco]), rating: 4.5, reviews: 88, tags: ['oferta'] },
  { id: 'p03', name: 'Vestido satinado de noche', brand: 'Zara', category: 'mujer', price: 249,
    images: [img('1566174053879-31528523f8ae'), img('1539008835657-9e8e9680c956')],
    description: 'Vestido satinado de caída fluida para ocasiones especiales.',
    variants: variants('ML-VSN', ROPA, [C.negro, C.verde], ['XL']), rating: 4.7, reviews: 54, tags: ['top'] },
  { id: 'p04', name: 'Blusa oversize de algodón', brand: 'H&M', category: 'mujer', price: 79,
    images: [img('1485968579580-b6d095142e6e'), img('1529139574466-a303027c1d8b')],
    description: 'Blusa amplia de algodón peruano, suave y transpirable.',
    variants: variants('LS-BOA', ROPA, [C.blanco, C.beige, C.azul]), rating: 4.3, reviews: 41, tags: ['nuevo'] },
  { id: 'p05', name: 'Jean mom tiro alto', brand: 'H&M', category: 'mujer', price: 149, compareAt: 199,
    images: [img('1541099649105-f69ad21f3246'), img('1542272604-787c3835535d')],
    description: 'Jean mom de tiro alto en denim rígido con lavado medio.',
    variants: variants('DC-JMT', ROPA, [C.denim, C.negro], ['M/Negro']), rating: 4.6, reviews: 203, tags: ['oferta', 'top'] },
  { id: 'p06', name: 'Abrigo largo camel', brand: 'Zara', category: 'mujer', price: 349,
    images: [img('1539533018447-63fcce2678e3'), img('1520975954732-35dd22299614')],
    description: 'Abrigo largo de paño con solapas amplias. Abriga sin perder elegancia.',
    variants: variants('ML-ALC', ROPA, [C.camel, C.negro]), rating: 4.9, reviews: 37, tags: ['nuevo'] },
  { id: 'p07', name: 'Conjunto de punto alpaca', brand: 'Andina', category: 'mujer', price: 229,
    images: [img('1509631179647-0177331693ae'), img('1594633312681-425c7b97ccd1'), img('1581044777550-4cfa60707c03')],
    description: 'Conjunto tejido con mezcla de alpaca, cálido y ligero.',
    variants: variants('AN-SPA', ROPA, [C.beige, C.gris]), rating: 4.7, reviews: 64, tags: ['top'] },
  { id: 'p08', name: 'Camisa denim relajada', brand: 'H&M', category: 'mujer', price: 169,
    images: [img('1434389677669-e08b4cac3105'), img('1515886657613-9f3515b0c78f')],
    description: 'Camisa denim de corte relajado para combinar con todo.',
    variants: variants('DC-CDR', ROPA, [C.denim, C.blanco]), rating: 4.2, reviews: 29, tags: [] },
  { id: 'p09', name: 'Tacones clásicos de cuero', brand: 'Paso Fino', category: 'mujer', price: 219, compareAt: 289,
    images: [img('1543163521-1bf539c55dd2'), img('1515347619252-60a4bf4fff4f')],
    description: 'Tacones de cuero genuino con plantilla acolchada.',
    variants: variants('PF-TCC', ZAPATOS.slice(0, 5), [C.negro, C.beige], ['36/Beige']), rating: 4.4, reviews: 72, tags: ['oferta'] },

  { id: 'p10', name: 'Polo básico de algodón pima', brand: 'Andina', category: 'hombre', price: 59,
    images: [img('1521572163474-6864f9cf17ab'), img('1583743814966-8936f5b7be1a'), img('1618354691373-d851c5c3a990')],
    description: 'Polo de algodón pima peruano, cuello redondo y tacto ultra suave.',
    variants: variants('AN-PBP', ROPA, [C.blanco, C.negro, C.gris]), rating: 4.9, reviews: 412, tags: ['top'] },
  { id: 'p11', name: 'Polo estampado Lima', brand: 'H&M', category: 'hombre', price: 69, compareAt: 89,
    images: [img('1503342217505-b0a15ec3261c'), img('1576566588028-4147f3842f27')],
    description: 'Polo con estampado gráfico inspirado en la ciudad.',
    variants: variants('LS-PEL', ROPA, [C.negro, C.blanco], ['XS']), rating: 4.1, reviews: 58, tags: ['oferta'] },
  { id: 'p12', name: 'Casaca de cuero biker', brand: 'Norte', category: 'hombre', price: 349,
    images: [img('1551028719-00167b16eac5'), img('1591047139829-d91aecb6caea')],
    description: 'Casaca biker de cuero con cierres metálicos. Un clásico que mejora con el tiempo.',
    variants: variants('NO-CCB', ROPA, [C.negro, C.camel], ['L/Camel', 'XL/Camel']), rating: 4.8, reviews: 91, tags: ['top', 'nuevo'] },
  { id: 'p13', name: 'Casaca denim trucker', brand: 'The North Face', category: 'hombre', price: 199,
    images: [img('1544022613-e87ca75a784a'), img('1591047139829-d91aecb6caea')],
    description: 'Casaca trucker de denim con botones y bolsillos de parche.',
    variants: variants('DC-CDT', ROPA, [C.denim, C.negro]), rating: 4.5, reviews: 67, tags: [] },
  { id: 'p14', name: 'Jean slim fit oscuro', brand: 'Zara', category: 'hombre', price: 139,
    images: [img('1542272604-787c3835535d'), img('1473966968600-fa801b869a1a')],
    description: 'Jean slim con elastano para mayor comodidad durante el día.',
    variants: variants('DC-JSO', JEAN, [C.azul, C.negro]), rating: 4.4, reviews: 150, tags: ['top'] },
  { id: 'p15', name: 'Camisa oxford', brand: 'Norte', category: 'hombre', price: 119, compareAt: 159,
    images: [img('1596755094514-f87e34085b2c'), img('1602810318383-e386cc2a3ccf'), img('1624378439575-d8705ad7ae80')],
    description: 'Camisa oxford de manga larga, perfecta para la oficina o el fin de semana.',
    variants: variants('NO-COX', ROPA, [C.blanco, C.azul]), rating: 4.6, reviews: 84, tags: ['oferta'] },
  { id: 'p16', name: 'Polera con capucha', brand: 'Nike', category: 'hombre', price: 129,
    images: [img('1556821840-3a63f95609a7'), img('1620799140408-edc6dcb6d633')],
    description: 'Polera de felpa francesa con capucha y bolsillo canguro.',
    variants: variants('AN-PCC', ROPA, [C.gris, C.negro, C.verde], ['M/Verde oliva']), rating: 4.7, reviews: 133, tags: ['nuevo'] },
  { id: 'p17', name: 'Chompa tejida cuello redondo', brand: 'H&M', category: 'hombre', price: 159,
    images: [img('1578587018452-892bacefd3f2'), img('1490114538077-0a7f8cb49891')],
    description: 'Chompa tejida en mezcla de alpaca, abrigadora y liviana.',
    variants: variants('AN-CTC', ROPA, [C.crudo, C.azul]), rating: 4.5, reviews: 46, tags: [] },
  { id: 'p18', name: 'Blazer sastre casual', brand: 'Zara', category: 'hombre', price: 289,
    images: [img('1507680434567-5739c80be1ac'), img('1516826957135-700dedea698c')],
    description: 'Blazer desestructurado para un look formal relajado.',
    variants: variants('NO-BSC', ROPA, [C.azul, C.gris]), rating: 4.3, reviews: 22, tags: ['nuevo'] },
  { id: 'p19', name: 'Zapatillas runner', brand: 'Nike', category: 'hombre', price: 259, compareAt: 329,
    images: [img('1542291026-7eec264c27ff'), img('1608231387042-66d1773070a5')],
    description: 'Zapatillas ligeras con amortiguación para el día a día.',
    variants: variants('PF-ZRR', ZAPATOS, [C.rojo, C.negro], ['42']), rating: 4.7, reviews: 188, tags: ['oferta', 'top'] },
  { id: 'p20', name: 'Zapatillas urbanas blancas', brand: 'Adidas', category: 'hombre', price: 199,
    images: [img('1549298916-b41d501d3772'), img('1600185365483-26d7a4cc7519'), img('1525966222134-fcfa99b8ae77')],
    description: 'Zapatillas de cuero sintético con suela de goma. Combinan con todo.',
    variants: variants('PF-ZUB', ZAPATOS, [C.blanco, C.gris]), rating: 4.6, reviews: 241, tags: ['top'] },
  { id: 'p21', name: 'Zapatillas retro', brand: 'New Balance', category: 'hombre', price: 229,
    images: [img('1606107557195-0e29a4b5b4aa'), img('1560243563-062bfc001d68')],
    description: 'Silueta retro con detalles en gamuza y suela vulcanizada.',
    variants: variants('PF-ZRT', ZAPATOS, [C.blanco, C.azul]), rating: 4.4, reviews: 76, tags: ['nuevo'] },

  { id: 'p22', name: 'Conjunto infantil de algodón', brand: 'Reebok', category: 'ninos', price: 89,
    images: [img('1503944583220-79d8926ad5e2'), img('1519238263530-99bdd11df2ea')],
    description: 'Conjunto de polo y pantalón en algodón suave para jugar todo el día.',
    variants: variants('PI-CIA', NINOS, [C.beige, C.azul]), rating: 4.8, reviews: 59, tags: ['nuevo'] },
  { id: 'p23', name: 'Casaca infantil acolchada', brand: 'The North Face', category: 'ninos', price: 139, compareAt: 179,
    images: [img('1622290291468-a28f7a7dc6a8'), img('1503341504253-dff4815485f1')],
    description: 'Casaca acolchada ligera, repelente al agua y fácil de lavar.',
    variants: variants('PI-CIC', NINOS, [C.rojo, C.azul], ['12/Rojo']), rating: 4.6, reviews: 34, tags: ['oferta'] },
  { id: 'p24', name: 'Polo infantil de colores', brand: 'Adidas', category: 'ninos', price: 39,
    images: [img('1471286174890-9c112ffca5b4'), img('1514090458221-65bb69cf63e6')],
    description: 'Polo básico infantil en colores vivos, 100% algodón.',
    variants: variants('PI-PNC', NINOS, [C.blanco, C.rosa, C.verde]), rating: 4.5, reviews: 97, tags: ['top'] },

  { id: 'p25', name: 'Bolso tote de cuero', brand: 'Lima Studio', category: 'accesorios', price: 299,
    images: [img('1548036328-c9fa89d128fa'), img('1584917865442-de89df76afd3')],
    description: 'Bolso tote de cuero con compartimento interior para laptop de 13 pulgadas.',
    variants: variants('LS-BCT', UNICA, [C.camel, C.negro]), rating: 4.9, reviews: 112, tags: ['top'] },
  { id: 'p26', name: 'Cartera mini estructurada', brand: 'Zara', category: 'accesorios', price: 179, compareAt: 229,
    images: [img('1590874103328-eac38a683ce7'), img('1548624313-0396c75e4b1a')],
    description: 'Cartera compacta con correa desmontable para llevar al hombro o cruzada.',
    variants: variants('ML-CME', UNICA, [C.beige, C.negro, C.rosa], ['Rosa']), rating: 4.5, reviews: 48, tags: ['oferta'] },
  { id: 'p27', name: 'Mochila urbana', brand: 'The North Face', category: 'accesorios', price: 159,
    images: [img('1553062407-98eeb64c6a62'), img('1483985988355-763728e1935b')],
    description: 'Mochila resistente al agua con bolsillo acolchado para laptop.',
    variants: variants('NO-MUR', UNICA, [C.negro, C.gris]), rating: 4.6, reviews: 167, tags: ['nuevo'] },
  { id: 'p28', name: 'Gorra baseball bordada', brand: 'Nike', category: 'accesorios', price: 49,
    images: [img('1588850561407-ed78c282e89b'), img('1521369909029-2afed882baee'), img('1556306535-0f09a537f0a3')],
    description: 'Gorra de algodón con logo bordado y cierre ajustable.',
    variants: variants('AN-GBB', UNICA, [C.negro, C.beige, C.azul]), rating: 4.3, reviews: 85, tags: [] },
  { id: 'p29', name: 'Gorra dad hat lavada', brand: 'Puma', category: 'accesorios', price: 45,
    images: [img('1575032617751-6ddec2089882'), img('1556306535-0f09a537f0a3')],
    description: 'Gorra de visera curva y copa suave, lavada para un look vintage.',
    variants: variants('LS-GDH', UNICA, [C.crudo, C.verde]), rating: 3.9, reviews: 21, tags: ['nuevo'] },
  { id: 'p30', name: 'Lentes de sol clásicos', brand: 'Norte', category: 'accesorios', price: 119,
    images: [img('1511499767150-a48a237f0083'), img('1572635196237-14b3f281503f')],
    description: 'Lentes con protección UV400 y montura liviana.',
    variants: variants('NO-LDS', UNICA, [C.negro, C.camel]), rating: 4.4, reviews: 63, tags: ['top'] },
];

export const coupons: Coupon[] = [
  { code: 'BIENVENIDA10', percent: 10, label: '10% en tu primera compra' },
  { code: 'KORA20', percent: 20, label: '20% de descuento en toda la tienda' },
  { code: 'VERANO15', percent: 15, label: '15% en la colección de verano' },
];

export type SortOption = 'relevancia' | 'precio_asc' | 'precio_desc' | 'nuevo';
export interface SearchFilters {
  category?: CategoryId;
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export const getProduct = (id: string): Product | undefined => products.find((p) => p.id === id);
export const getCategory = (id: CategoryId): Category | undefined => categories.find((c) => c.id === id);
export const byCategory = (id: CategoryId): Product[] => products.filter((p) => p.category === id);
export const findCoupon = (code: string): Coupon | undefined => coupons.find((c) => c.code === code.trim().toUpperCase());
export const isInStock = (p: Product): boolean => p.variants.some((v) => v.stock > 0);

export function search(query = '', filters: SearchFilters = {}): Product[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  const results: { p: Product; idx: number; score: number }[] = [];

  products.forEach((p, idx) => {
    if (filters.category && p.category !== filters.category) return;
    if (filters.minPrice != null && p.price < filters.minPrice) return;
    if (filters.maxPrice != null && p.price > filters.maxPrice) return;
    if (filters.sizes?.length && !p.variants.some((v) => filters.sizes!.includes(v.size))) return;
    if (filters.colors?.length && !p.variants.some((v) => filters.colors!.includes(v.color))) return;

    const hay = norm(`${p.name} ${p.brand} ${p.category} ${p.description}`);
    const name = norm(p.name);
    let score = p.tags.includes('top') ? 0.5 : 0;
    for (const t of terms) {
      if (!hay.includes(t)) return;
      score += name.includes(t) ? 3 : 1;
    }
    results.push({ p, idx, score });
  });

  switch (filters.sort ?? 'relevancia') {
    case 'precio_asc':
      results.sort((a, b) => a.p.price - b.p.price);
      break;
    case 'precio_desc':
      results.sort((a, b) => b.p.price - a.p.price);
      break;
    case 'nuevo':
      results.sort((a, b) => Number(b.p.tags.includes('nuevo')) - Number(a.p.tags.includes('nuevo')) || b.idx - a.idx);
      break;
    default:
      results.sort((a, b) => b.score - a.score || a.idx - b.idx);
  }
  return results.map((r) => r.p);
}

const SIZE_ORDER = [...ROPA, ...NINOS, ...JEAN, ...ZAPATOS, ...UNICA];
export const allSizes: string[] = [...new Set(products.flatMap((p) => p.variants.map((v) => v.size)))].sort(
  (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
);

export const allColors: { name: string; hex: string }[] = [
  ...new Map(products.flatMap((p) => p.variants.map((v) => [v.color, { name: v.color, hex: v.colorHex }] as const))).values(),
];

export const featured = (): Product[] => products.filter((p) => p.tags.includes('top'));
export const newArrivals = (): Product[] => products.filter((p) => p.tags.includes('nuevo'));
export const onSale = (): Product[] => products.filter((p) => p.compareAt != null && p.compareAt > p.price);
