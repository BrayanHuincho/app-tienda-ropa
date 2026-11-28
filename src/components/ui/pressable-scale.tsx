import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const APressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: boolean;
  children?: ReactNode;
}

export function PressableScale({ style, scaleTo = 0.97, haptic = false, onPressIn, onPressOut, onPress, children, ...rest }: PressableScaleProps) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <APressable
      {...rest}
      onPressIn={(e) => { s.set(withSpring(scaleTo, { damping: 20, stiffness: 400 })); onPressIn?.(e); }}
      onPressOut={(e) => { s.set(withSpring(1, { damping: 15, stiffness: 300 })); onPressOut?.(e); }}
      onPress={(e) => { if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress?.(e); }}
      style={[style, a]}>
      {children}
    </APressable>
  );
}
