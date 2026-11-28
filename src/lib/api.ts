import * as catalog from '@/data/catalog';
import type { CartItem, Category, CategoryId, Coupon, Order, OrderStatus, PaymentMethod, Product } from '@/data/types';

import { shippingPriceFor } from './shipping';
import { invoke, isSupabaseEnabled, rest, rpc } from './supabase';

export { isSupabaseEnabled };

export type ApiOrderStatus = OrderStatus | 'pendiente' | 'rechazado' | 'cancelado';
export type ApiOrder = Omit<Order, 'status'> & { status: ApiOrderStatus };

export interface CheckoutAddress {
  recipient: string;
  phone: string;
  line1: string;
  reference?: string;
  distrito: string;
}

export interface StartPaymentInput {
  items: CartItem[];
  address: CheckoutAddress;
  method: PaymentMethod;
  couponCode?: string | null;
  email?: string;
}

export interface StartPaymentResult {
  orderId: string;
  total: number;
  initPoint: string | null;
  order?: Order;
  mock: boolean;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const round2 = (n: number) => Math.round(n * 100) / 100;

interface ProductRow {
  id: string; name: string; brand: string; category_id: CategoryId; price: number | string;
  compare_at: number | string | null; description: string; rating: number | string; reviews_count: number;
  tags: Product['tags']; product_images?: { url: string; sort: number }[];
  variants?: { sku: string; size: string; color: string; color_hex: string; stock: number }[];
}
const PRODUCT_SELECT = 'select=*,product_images(url,sort),variants(sku,size,color,color_hex,stock)';

function toProduct(r: ProductRow): Product {
  return {
    id: r.id,
    name: r.name,
    brand: r.brand,
    category: r.category_id,
    price: Number(r.price),
    compareAt: r.compare_at != null ? Number(r.compare_at) : undefined,
    images: [...(r.product_images ?? [])].sort((a, b) => a.sort - b.sort).map((i) => i.url),
    description: r.description,
    variants: (r.variants ?? []).map((v) => ({ sku: v.sku, size: v.size, color: v.color, colorHex: v.color_hex, stock: v.stock })),
    rating: Number(r.rating),
    reviews: r.reviews_count,
    tags: r.tags ?? [],
  };
}

const enc = encodeURIComponent;

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseEnabled) return catalog.categories;
  const rows = await rest<{ id: CategoryId; name: string; image: string | null }[]>('categories', 'select=*&order=sort');
  return rows.map((c) => ({ id: c.id, name: c.name, image: c.image ?? '' }));
}

export async function getProducts(opts: { category?: CategoryId; tag?: Product['tags'][number] } = {}): Promise<Product[]> {
  if (!isSupabaseEnabled) {
    return catalog.products.filter((p) => (!opts.category || p.category === opts.category) && (!opts.tag || p.tags.includes(opts.tag)));
  }
  let q = `${PRODUCT_SELECT}&active=eq.true&order=created_at.desc`;
  if (opts.category) q += `&category_id=eq.${enc(opts.category)}`;
  if (opts.tag) q += `&tags=cs.${enc(`{${opts.tag}}`)}`;
  return (await rest<ProductRow[]>('products', q)).map(toProduct);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  if (!isSupabaseEnabled) return catalog.getProduct(id);
  const rows = await rest<ProductRow[]>('products', `${PRODUCT_SELECT}&id=eq.${enc(id)}&limit=1`);
  return rows[0] ? toProduct(rows[0]) : undefined;
}

export async function search(term: string): Promise<Product[]> {
  const t = term.trim();
  if (!t) return [];
  if (!isSupabaseEnabled) return catalog.search(t);
  const pat = enc(`*${t.replace(/[*,()]/g, ' ')}*`);
  return (await rest<ProductRow[]>('products', `${PRODUCT_SELECT}&active=eq.true&or=(name.ilike.${pat},brand.ilike.${pat},description.ilike.${pat})&limit=40`)).map(toProduct);
}

export async function getShippingPrice(distrito: string, subtotal = 0): Promise<number> {
  if (!isSupabaseEnabled) return shippingPriceFor(distrito, subtotal);
  try {
    const rows = await rest<{ price: number | string }[]>('shipping_zones', `select=price&active=eq.true&distrito=ilike.${enc(distrito)}&limit=1`);
    if (rows[0]) return subtotal >= 199 ? 0 : Number(rows[0].price);
  } catch {
  }
  return shippingPriceFor(distrito, subtotal);
}

export async function getShippingZones(): Promise<{ distrito: string; price: number }[]> {
  if (!isSupabaseEnabled) return (await import('./shipping')).SHIPPING_ZONES;
  const rows = await rest<{ distrito: string; price: number | string }[]>('shipping_zones', 'select=distrito,price&active=eq.true&order=distrito');
  return rows.map((r) => ({ distrito: r.distrito, price: Number(r.price) }));
}

export async function validateCoupon(code: string, subtotal = 0): Promise<Coupon | null> {
  const c = code.trim().toUpperCase();
  if (!c) return null;
  if (!isSupabaseEnabled) return catalog.coupons.find((x) => x.code.toUpperCase() === c) ?? null;
  const rows = await rpc<{ code: string; percent: number; label: string }[]>('validate_coupon', { p_code: c, p_subtotal: subtotal });
  return rows[0] ?? null;
}

export async function startPayment(input: StartPaymentInput): Promise<StartPaymentResult> {
  if (isSupabaseEnabled) {
    const r = await invoke<{ orderId: string; initPoint: string | null; total: number }>('create-payment', {
      items: input.items.map(({ productId, size, color, qty }) => ({ productId, size, color, qty })),
      address: input.address,
      method: input.method,
      couponCode: input.couponCode ?? undefined,
      email: input.email,
    });
    return { orderId: r.orderId, total: r.total, initPoint: r.initPoint, mock: false };
  }

  const items: Order['items'] = [];
  for (const it of input.items) {
    const p = catalog.getProduct(it.productId);
    if (!p) throw new Error(`Producto no disponible: ${it.productId}`);
    items.push({ ...it, name: p.name, price: p.price, image: p.images[0] ?? '' });
  }
  const subtotal = round2(items.reduce((s, i) => s + i.price * i.qty, 0));
  const coupon = input.couponCode ? await validateCoupon(input.couponCode, subtotal) : null;
  const discount = coupon ? round2(subtotal * (coupon.percent / 100)) : 0;
  const shipping = shippingPriceFor(input.address.distrito, subtotal);
  const total = round2(subtotal - discount + shipping);
  await delay(300);
  const order: Order = {
    id: `KR-${Date.now().toString(36).toUpperCase()}`,
    items, subtotal, shipping, discount, total,
    status: 'pagado',
    createdAt: Date.now(),
    address: `${input.address.line1}, ${input.address.distrito}`,
    payment: input.method,
  };
  return { orderId: order.id, total, initPoint: null, order, mock: true };
}

export const createOrder = startPayment;

interface OrderRow {
  id: string; status: ApiOrderStatus; payment_method: PaymentMethod; subtotal: number | string; shipping: number | string;
  discount: number | string; total: number | string; created_at: string; address: { line1?: string; distrito?: string };
  order_items: { product_id: string; size: string; color: string; qty: number; name: string; unit_price: number | string; image: string | null }[];
}
function toOrder(r: OrderRow): ApiOrder {
  return {
    id: r.id,
    status: r.status,
    payment: r.payment_method,
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    discount: Number(r.discount),
    total: Number(r.total),
    createdAt: new Date(r.created_at).getTime(),
    address: [r.address?.line1, r.address?.distrito].filter(Boolean).join(', '),
    items: r.order_items.map((i) => ({ productId: i.product_id, size: i.size, color: i.color, qty: i.qty, name: i.name, price: Number(i.unit_price), image: i.image ?? '' })),
  };
}

export async function getOrders(): Promise<ApiOrder[]> {
  if (!isSupabaseEnabled) return [];
  return (await rest<OrderRow[]>('orders', 'select=*,order_items(*)&order=created_at.desc')).map(toOrder);
}

export async function getOrder(id: string): Promise<ApiOrder | undefined> {
  if (!isSupabaseEnabled) return undefined;
  const rows = await rest<OrderRow[]>('orders', `select=*,order_items(*)&id=eq.${enc(id)}&limit=1`);
  return rows[0] ? toOrder(rows[0]) : undefined;
}

export async function waitForOrderPaid(id: string, tries = 10, everyMs = 2000): Promise<ApiOrder | undefined> {
  for (let i = 0; i < tries; i++) {
    const o = await getOrder(id);
    if (o && o.status !== 'pendiente') return o;
    await delay(everyMs);
  }
  return getOrder(id);
}
