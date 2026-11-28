export interface ShippingZone { distrito: string; provincia: 'Lima' | 'Callao'; price: number; etaDays: number }

export const SHIPPING_ZONES: ShippingZone[] = [
  { distrito: 'Miraflores', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'San Isidro', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Barranco', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'San Borja', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Surquillo', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Lince', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Jesús María', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Magdalena del Mar', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Pueblo Libre', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'San Miguel', provincia: 'Lima', price: 10, etaDays: 1 },
  { distrito: 'Santiago de Surco', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'La Molina', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'Chorrillos', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'Lima (Cercado)', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'Breña', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'La Victoria', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'San Luis', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'Rímac', provincia: 'Lima', price: 12, etaDays: 2 },
  { distrito: 'Ate', provincia: 'Lima', price: 14, etaDays: 2 },
  { distrito: 'Santa Anita', provincia: 'Lima', price: 14, etaDays: 2 },
  { distrito: 'El Agustino', provincia: 'Lima', price: 14, etaDays: 2 },
  { distrito: 'San Juan de Lurigancho', provincia: 'Lima', price: 15, etaDays: 3 },
  { distrito: 'San Martín de Porres', provincia: 'Lima', price: 15, etaDays: 3 },
  { distrito: 'Los Olivos', provincia: 'Lima', price: 15, etaDays: 3 },
  { distrito: 'Independencia', provincia: 'Lima', price: 15, etaDays: 3 },
  { distrito: 'Comas', provincia: 'Lima', price: 16, etaDays: 3 },
  { distrito: 'San Juan de Miraflores', provincia: 'Lima', price: 15, etaDays: 3 },
  { distrito: 'Villa María del Triunfo', provincia: 'Lima', price: 16, etaDays: 3 },
  { distrito: 'Villa El Salvador', provincia: 'Lima', price: 16, etaDays: 3 },
  { distrito: 'Puente Piedra', provincia: 'Lima', price: 18, etaDays: 3 },
  { distrito: 'Carabayllo', provincia: 'Lima', price: 18, etaDays: 3 },
  { distrito: 'Lurín', provincia: 'Lima', price: 20, etaDays: 4 },
  { distrito: 'Pachacámac', provincia: 'Lima', price: 20, etaDays: 4 },
  { distrito: 'Callao', provincia: 'Callao', price: 14, etaDays: 2 },
  { distrito: 'Bellavista', provincia: 'Callao', price: 14, etaDays: 2 },
  { distrito: 'La Perla', provincia: 'Callao', price: 14, etaDays: 2 },
  { distrito: 'La Punta', provincia: 'Callao', price: 14, etaDays: 2 },
  { distrito: 'Carmen de la Legua', provincia: 'Callao', price: 14, etaDays: 2 },
  { distrito: 'Ventanilla', provincia: 'Callao', price: 18, etaDays: 3 },
];

export const FREE_SHIPPING_FROM = 199;
export const DEFAULT_SHIPPING = 20;

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const ALIASES: Record<string, string> = {
  surco: 'santiago de surco', sjl: 'san juan de lurigancho', smp: 'san martin de porres',
  sjm: 'san juan de miraflores', vmt: 'villa maria del triunfo', ves: 'villa el salvador',
  magdalena: 'magdalena del mar', lima: 'lima (cercado)', 'cercado de lima': 'lima (cercado)',
};

export function findZone(distrito: string): ShippingZone | undefined {
  const n = norm(distrito);
  const key = ALIASES[n] ?? n;
  return SHIPPING_ZONES.find((z) => norm(z.distrito) === key);
}

export function shippingPriceFor(distrito: string, subtotal = 0): number {
  if (subtotal >= FREE_SHIPPING_FROM) return 0;
  return findZone(distrito)?.price ?? DEFAULT_SHIPPING;
}
