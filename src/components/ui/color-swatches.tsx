import { StyleSheet, Text, View } from 'react-native';

import { color, font, space } from '@/theme/tokens';
import { PressableScale } from './pressable-scale';

export interface SwatchOption { color: string; colorHex: string }
export interface ColorSwatchesProps { colors: SwatchOption[]; value?: string | null; onChange: (color: string) => void; showLabel?: boolean }

export function ColorSwatches({ colors, value, onChange, showLabel = true }: ColorSwatchesProps) {
  return (
    <View style={{ gap: space.sm }}>
      {showLabel && !!value && (
        <Text style={[font.small, { color: color.ink2 }]}>Color: <Text style={{ color: color.ink, fontWeight: '600' }}>{value}</Text></Text>
      )}
      <View style={s.row}>
        {colors.map((c) => {
          const on = c.color === value;
          return (
            <PressableScale key={c.color} haptic scaleTo={0.9} onPress={() => onChange(c.color)} accessibilityRole="button" accessibilityLabel={`Color ${c.color}`} accessibilityState={{ selected: on }}
              style={[s.ring, { borderColor: on ? color.ink : 'transparent' }]}>
              <View style={[s.dot, { backgroundColor: c.colorHex }]} />
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  ring: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
});
