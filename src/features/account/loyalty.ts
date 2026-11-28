import type { Order } from '@/data/types';

export const LEVELS = [
  { name: 'Bronce', min: 0, color: '#A0703C' },
  { name: 'Plata', min: 100, color: '#8E9196' },
  { name: 'Oro', min: 300, color: '#B8912F' },
] as const;

export function loyalty(orders: Order[]) {
  const spent = orders.reduce((a, o) => a + o.total, 0);
  const points = Math.floor(spent / 10);
  let i = 0;
  LEVELS.forEach((l, idx) => { if (points >= l.min) i = idx; });
  const level = LEVELS[i];
  const next = LEVELS[i + 1];
  const progress = next ? (points - level.min) / (next.min - level.min) : 1;
  return { points, level, next, progress, toNext: next ? next.min - points : 0 };
}
