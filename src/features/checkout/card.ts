export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'diners' | 'unknown';

export function detectBrand(num: string): CardBrand {
  const n = num.replace(/\D/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mastercard';
  if (/^3[47]/.test(n)) return 'amex';
  if (/^3(0[0-5]|[689])/.test(n)) return 'diners';
  return 'unknown';
}

export const brandLabel: Record<CardBrand, string> = { visa: 'VISA', mastercard: 'Mastercard', amex: 'AMEX', diners: 'Diners Club', unknown: '' };

export function formatCardNumber(raw: string): string {
  const brand = detectBrand(raw);
  const n = raw.replace(/\D/g, '').slice(0, brand === 'amex' ? 15 : brand === 'diners' ? 14 : 16);
  if (brand === 'amex') return [n.slice(0, 4), n.slice(4, 10), n.slice(10)].filter(Boolean).join(' ');
  return n.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(raw: string): string {
  const n = raw.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

export function luhn(num: string): boolean {
  const n = num.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = +n[n.length - 1 - i];
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return n.length >= 13 && sum % 10 === 0;
}

export function validateCard(c: { number: string; name: string; expiry: string; cvv: string }) {
  const e: Record<string, string> = {};
  const brand = detectBrand(c.number);
  const len = c.number.replace(/\D/g, '').length;
  if (len < (brand === 'amex' ? 15 : brand === 'diners' ? 14 : 16) || !luhn(c.number)) e.number = 'Número de tarjeta inválido';
  if (c.name.trim().length < 3) e.name = 'Ingresa el nombre del titular';
  const [mm, aa] = c.expiry.split('/').map(Number);
  const now = new Date();
  const y = now.getFullYear() % 100;
  if (!mm || mm > 12 || aa == null || isNaN(aa) || aa < y || (aa === y && mm < now.getMonth() + 1)) e.expiry = 'Fecha inválida';
  if (c.cvv.length !== (brand === 'amex' ? 4 : 3)) e.cvv = 'CVV inválido';
  return e;
}
