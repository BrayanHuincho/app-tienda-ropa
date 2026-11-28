import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/ui';
import { color, font, radius, space } from '@/theme/tokens';

function Dot({ i, step, label }: { i: number; step: number; label: string }) {
  const active = useSharedValue(0);
  useEffect(() => { active.value = withSpring(i <= step ? 1 : 0, { damping: 14 }); }, [step, i, active]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: 0.85 + active.value * 0.15 }], backgroundColor: active.value > 0.5 ? color.ink : color.surface2 }));
  return (
    <View style={s.item}>
      <Animated.View style={[s.dot, st]}>
        {i < step ? <Icon name="check" size={14} color={color.white} /> : <Text style={[font.small, { fontWeight: '700', color: i <= step ? color.white : color.ink3 }]}>{i + 1}</Text>}
      </Animated.View>
      <Text style={[font.small, { color: i <= step ? color.ink : color.ink3, fontWeight: i === step ? '600' : '400' }]}>{label}</Text>
    </View>
  );
}

export function StepIndicator({ steps, step }: { steps: string[]; step: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withTiming(step / (steps.length - 1), { duration: 350 }); }, [step, steps.length, p]);
  const bar = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={{ paddingHorizontal: space.xl, paddingBottom: space.md }}>
      <View style={s.track}><Animated.View style={[s.fill, bar]} /></View>
      <View style={s.row}>{steps.map((l, i) => <Dot key={l} i={i} step={step} label={l} />)}</View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  item: { alignItems: 'center', gap: 4, width: 72 },
  dot: { width: 28, height: 28, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: space.xl + 36, right: space.xl + 36, top: 13, height: 2, backgroundColor: color.surface2 },
  fill: { height: 2, backgroundColor: color.ink },
});
