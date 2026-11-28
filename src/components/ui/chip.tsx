import { Text, type StyleProp, type ViewStyle } from 'react-native';

import { color, font, radius, space } from '@/theme/tokens';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

export interface ChipProps { label: string; selected?: boolean; disabled?: boolean; onPress?: () => void; icon?: IconName; style?: StyleProp<ViewStyle> }

export function Chip({ label, selected, disabled, onPress, icon, style }: ChipProps) {
  const fg = selected ? color.white : disabled ? color.ink3 : color.ink;
  return (
    <PressableScale haptic onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      style={[{
        flexDirection: 'row', alignItems: 'center', gap: space.xs, height: 36, paddingHorizontal: space.lg, borderRadius: radius.pill,
        backgroundColor: selected ? color.ink : color.surface, borderWidth: 1, borderColor: selected ? color.ink : color.line,
      }, style]}>
      {icon && <Icon name={icon} size={14} color={fg} />}
      <Text style={[font.small, { color: fg, fontWeight: selected ? '600' : '500', textDecorationLine: disabled ? 'line-through' : 'none' }]}>{label}</Text>
    </PressableScale>
  );
}
