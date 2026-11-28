import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/ui';
import { money } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';
import { freeShippingProgress, missingForFreeShipping } from './selectors';

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const progress = useSharedValue(0);
  const target = freeShippingProgress(subtotal);
  const missing = missingForFreeShipping(subtotal);
  useEffect(() => {
    progress.value = withTiming(target, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [target, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const done = missing <= 0;
  return (
    <View style={s.box}>
      <View style={s.row}>
        <Icon name={done ? 'check' : 'truck'} size={18} color={done ? color.ok : color.ink} />
        {done ? (
          <Text style={s.text}>¡Tienes envío gratis!</Text>
        ) : (
          <Text style={s.text}>Te faltan <Text style={s.bold}>{money(missing)}</Text> para envío gratis</Text>
        )}
      </View>
      <View style={s.track}>
        <Animated.View style={[s.fill, { backgroundColor: done ? color.ok : color.ink }, fill]} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { marginHorizontal: space.lg, padding: space.md, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  text: { ...font.small, color: color.ink2, flex: 1 },
  bold: { color: color.ink, fontWeight: '700' },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: color.surface2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
