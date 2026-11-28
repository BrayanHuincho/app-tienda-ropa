import { Text, View } from 'react-native';

import { color, font, radius, space } from '@/theme/tokens';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

export interface QuantityStepperProps { value: number; onChange: (n: number) => void; min?: number; max?: number; size?: 'sm' | 'md' }

export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md' }: QuantityStepperProps) {
  const h = size === 'sm' ? 32 : 40;
  const btn = (name: 'minus' | 'plus', next: number, off: boolean, label: string) => (
    <PressableScale haptic scaleTo={0.85} disabled={off} onPress={() => onChange(next)} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={{ width: h, height: h, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.3 : 1 }}>
      <Icon name={name} size={16} />
    </PressableScale>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: color.line, borderRadius: radius.pill, backgroundColor: color.surface, alignSelf: 'flex-start' }}>
      {btn('minus', value - 1, value <= min, 'Disminuir cantidad')}
      <Text style={[font.body, { minWidth: 24, textAlign: 'center', fontWeight: '600', color: color.ink, fontVariant: ['tabular-nums'], marginHorizontal: space.xs }]}>{value}</Text>
      {btn('plus', value + 1, value >= max, 'Aumentar cantidad')}
    </View>
  );
}
