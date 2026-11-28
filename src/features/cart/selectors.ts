import { getProduct } from '@/data/catalog';
import type { CartItem, Coupon } from '@/data/types';

export const FREE_SHIPPING_THRESHOLD = 199;

export const itemCount = (cart: CartItem[]) => cart.reduce((n, c) => n + c.qty, 0);
export const subtotal = (cart: CartItem[]) => cart.reduce((s, c) => s + (getProduct(c.productId)?.price ?? 0) * c.qty, 0);
export const discountFor = (sub: number, coupon: Coupon | null) => (coupon ? Math.round(sub * coupon.percent) / 100 : 0);
export const freeShippingProgress = (sub: number) => Math.min(1, sub / FREE_SHIPPING_THRESHOLD);
export const missingForFreeShipping = (sub: number) => Math.max(0, FREE_SHIPPING_THRESHOLD - sub);
export const lineKey = (c: Omit<CartItem, 'qty'>) => `${c.productId}-${c.size}-${c.color}`;
