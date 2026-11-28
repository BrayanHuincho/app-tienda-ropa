export const color = {
  bg: '#FAFAF8',
  surface: '#FFFFFF',
  surface2: '#F1F0EC',
  ink: '#111111',
  ink2: '#5E5E5B',
  ink3: '#A3A29D',
  line: 'rgba(17,17,17,0.08)',
  accent: '#111111',
  sale: '#C8372D',
  ok: '#1F9D55',
  white: '#FFFFFF',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, pill: 999 } as const;

export const font = {
  display: { fontSize: 34, fontWeight: '700' as const, letterSpacing: -1.2, lineHeight: 36 },
  h1: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.8 },
  h2: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.4 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 21 },
  small: { fontSize: 13, fontWeight: '400' as const },
  label: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.6, textTransform: 'uppercase' as const },
  price: { fontSize: 16, fontWeight: '700' as const, letterSpacing: -0.3 },
};

export const shadow = {
  card: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
};
