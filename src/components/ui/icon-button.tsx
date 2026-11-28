import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { color, space } from '@/theme/tokens';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

export interface IconButtonProps {
  name: IconName;
  onPress?: () => void;
  size?: number;
  badge?: number;
  variant?: 'surface' | 'dark' | 'plain';
  iconColor?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({ name, onPress, size = 40, badge, variant = 'surface', iconColor, accessibilityLabel, style }: IconButtonProps) {
  const bg = variant === 'dark' ? color.ink : variant === 'surface' ? color.surface : 'transparent';
  const fg = iconColor ?? (variant === 'dark' ? color.white : color.ink);
  return (
    <PressableScale haptic onPress={onPress} scaleTo={0.9} hitSlop={6} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, variant === 'surface' && s.border, style]}>
      <Icon name={name} size={Math.round(size * 0.5)} color={fg} />
      {!!badge && badge > 0 && <View style={s.badgePos}><Badge count={badge} /></View>}
    </PressableScale>
  );
}

export function Badge({ count }: { count: number }) {
  return (
    <View style={s.badge}>
      <Text style={s.badgeText}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  border: { borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  badgePos: { position: 'absolute', top: -2, right: -4 },
  badge: { minWidth: 18, height: 18, paddingHorizontal: space.xs, borderRadius: 9, backgroundColor: color.sale, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color.surface },
  badgeText: { color: color.white, fontSize: 10, fontWeight: '700' },
});
