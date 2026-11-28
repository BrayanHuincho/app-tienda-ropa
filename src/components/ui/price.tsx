import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { money } from '@/store/shop';
import { color, font, space } from '@/theme/tokens';

export interface PriceProps { price: number; compareAt?: number; size?: 'sm' | 'md' | 'lg'; style?: StyleProp<ViewStyle> }

export function Price({ price, compareAt, size = 'md', style }: PriceProps) {
  const onSale = compareAt != null && compareAt > price;
  const fs = size === 'sm' ? 14 : size === 'lg' ? 22 : 16;
  return (
    <View style={[s.row, style]}>
      <Text style={[font.price, { fontSize: fs, color: onSale ? color.sale : color.ink }]}>{money(price)}</Text>
      {onSale && (
        <>
          <Text style={[font.small, { fontSize: fs - 3, color: color.ink3, textDecorationLine: 'line-through' }]}>{money(compareAt)}</Text>
          <Text style={[font.small, { fontSize: fs - 3, color: color.sale, fontWeight: '600' }]}>-{Math.round((1 - price / compareAt) * 100)}%</Text>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm, flexWrap: 'wrap' } });
