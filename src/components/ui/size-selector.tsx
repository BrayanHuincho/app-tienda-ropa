import { StyleSheet, Text, View } from 'react-native';

import { color, font, radius, space } from '@/theme/tokens';
import { PressableScale } from './pressable-scale';

export interface SizeOption { size: string; stock: number }
export interface SizeSelectorProps { sizes: SizeOption[]; value?: string | null; onChange: (size: string) => void }

export function SizeSelector({ sizes, value, onChange }: SizeSelectorProps) {
  return (
    <View style={s.grid}>
      {sizes.map(({ size, stock }) => {
        const off = stock <= 0;
        const on = value === size;
        return (
          <PressableScale key={size} haptic disabled={off} onPress={() => onChange(size)} accessibilityRole="button"
            accessibilityLabel={`Talla ${size}${off ? ', agotada' : ''}`} accessibilityState={{ selected: on, disabled: off }}
            style={[s.cell, on && s.on, off && s.off]}>
            <Text style={[font.body, { fontWeight: '600', color: on ? color.white : off ? color.ink3 : color.ink, textDecorationLine: off ? 'line-through' : 'none' }]}>{size}</Text>
            {stock > 0 && stock <= 2 && !on && <Text style={s.low}>Últimas</Text>}
          </PressableScale>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  cell: { minWidth: 56, height: 48, paddingHorizontal: space.md, borderRadius: radius.sm, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.ink, borderColor: color.ink },
  off: { backgroundColor: color.surface2, borderColor: 'transparent' },
  low: { fontSize: 9, color: color.sale, marginTop: -2 },
});
