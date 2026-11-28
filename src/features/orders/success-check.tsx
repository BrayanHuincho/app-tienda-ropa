import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { color } from '@/theme/tokens';

const APath = Animated.createAnimatedComponent(Path);
const LEN = 60;

export function SuccessCheck({ size = 96, animate = true }: { size?: number; animate?: boolean }) {
  const scale = useSharedValue(animate ? 0 : 1);
  const draw = useSharedValue(animate ? 0 : 1);
  useEffect(() => {
    if (!animate) return;
    scale.value = withSpring(1, { damping: 10, stiffness: 140 });
    draw.value = withDelay(250, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, [animate, scale, draw]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const props = useAnimatedProps(() => ({ strokeDashoffset: LEN * (1 - draw.value) }));
  return (
    <Animated.View style={[{ width: size, height: size, alignSelf: 'center' }, st]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx={50} cy={50} r={48} fill={color.ok} />
        <APath d="M30 52 L44 66 L72 36" stroke={color.white} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={LEN} animatedProps={props} />
      </Svg>
    </Animated.View>
  );
}
