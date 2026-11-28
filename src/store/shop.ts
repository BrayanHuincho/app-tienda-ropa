import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CartItem, Coupon, Order } from '@/data/types';

interface ShopState {
  cart: CartItem[];
  favorites: string[];
  coupon: Coupon | null;
  orders: Order[];
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (item: Omit<CartItem, 'qty'>, qty: number) => void;
  removeFromCart: (item: Omit<CartItem, 'qty'>) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  setCoupon: (c: Coupon | null) => void;
  addOrder: (o: Order) => void;
  updateOrder: (id: string, patch: Partial<Order>) => void;
}

const same = (a: Omit<CartItem, 'qty'>, b: Omit<CartItem, 'qty'>) => a.productId === b.productId && a.size === b.size && a.color === b.color;

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      favorites: [],
      coupon: null,
      orders: [],
      addToCart: (item, qty = 1) => set((s) => {
        const found = s.cart.find((c) => same(c, item));
        return { cart: found ? s.cart.map((c) => (same(c, item) ? { ...c, qty: c.qty + qty } : c)) : [...s.cart, { ...item, qty }] };
      }),
      setQty: (item, qty) => set((s) => ({ cart: qty <= 0 ? s.cart.filter((c) => !same(c, item)) : s.cart.map((c) => (same(c, item) ? { ...c, qty } : c)) })),
      removeFromCart: (item) => set((s) => ({ cart: s.cart.filter((c) => !same(c, item)) })),
      clearCart: () => set({ cart: [], coupon: null }),
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      setCoupon: (coupon) => set({ coupon }),
      addOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),
      updateOrder: (id, patch) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
    }),
    { name: 'tienda-ropa', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const money = (n: number) => `S/ ${n.toFixed(2)}`;
