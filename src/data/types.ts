export type CategoryId = 'mujer' | 'hombre' | 'ninos' | 'accesorios';

export interface Category { id: CategoryId; name: string; image: string }

export interface Variant { size: string; color: string; colorHex: string; stock: number; sku: string }

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  compareAt?: number;
  images: string[];
  description: string;
  variants: Variant[];
  rating: number;
  reviews: number;
  tags: ('nuevo' | 'top' | 'oferta')[];
}

export interface CartItem { productId: string; size: string; color: string; qty: number }

export type OrderStatus = 'pagado' | 'preparando' | 'en_camino' | 'entregado';

export interface Order {
  id: string;
  items: (CartItem & { name: string; price: number; image: string })[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: number;
  address: string;
  payment: PaymentMethod;
}

export type PaymentMethod = 'tarjeta' | 'yape' | 'pagoefectivo' | 'contraentrega';

export interface Coupon { code: string; percent: number; label: string }
