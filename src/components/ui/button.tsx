import { ActivityIndicator, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { color, font, radius, space } from '@/theme/tokens';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'light';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const heights = { sm: 36, md: 48, lg: 56 } as const;

export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, icon, fullWidth, style }: ButtonProps) {
  const fg = variant === 'primary' ? color.white : color.ink;
  const off = !!(disabled || loading);
  return (
    <PressableScale
      haptic
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: !!loading }}
      style={[
        s.base,
        { height: heights[size], paddingHorizontal: size === 'sm' ? space.lg : space.xl },
        variant === 'primary' && { backgroundColor: color.ink },
        variant === 'secondary' && { borderWidth: 1, borderColor: color.ink },
        variant === 'light' && { backgroundColor: color.white },
        fullWidth && { alignSelf: 'stretch' },
        disabled && !loading && { opacity: 0.35 },
        style,
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={s.row}>
          {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} color={fg} />}
          <Text style={[font.label, { color: fg, fontSize: size === 'sm' ? 11 : 13, letterSpacing: 1 }]}>{title}</Text>
        </View>
      )}
    </PressableScale>
  );
}

const s = StyleSheet.create({
  base: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
