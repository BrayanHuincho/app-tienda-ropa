import { StyleSheet, Text, View } from 'react-native';

import { money } from '@/store/shop';
import { color, font, space } from '@/theme/tokens';

function Row({ label, value, tone }: { label: string; value: string; tone?: 'sale' | 'muted' }) {
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={[s.value, tone === 'sale' && { color: color.sale }, tone === 'muted' && { color: color.ink3, fontWeight: '400' }]}>{value}</Text>
    </View>
  );
}

export function CartSummary({ subtotal, discount }: { subtotal: number; discount: number }) {
  return (
    <View style={s.box}>
      <Row label="Subtotal" value={money(subtotal)} />
      {discount > 0 && <Row label="Descuento" value={`− ${money(discount)}`} tone="sale" />}
      <Row label="Envío" value="Se calcula en el checkout" tone="muted" />
      <View style={s.sep} />
      <View style={s.row}>
        <Text style={[font.h2, { color: color.ink }]}>Total</Text>
        <Text style={[font.h2, { color: color.ink }]}>{money(subtotal - discount)}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { gap: space.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...font.body, color: color.ink2 },
  value: { ...font.body, color: color.ink, fontWeight: '600' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginVertical: space.xs },
});
