import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/ui';
import { color, font, space } from '@/theme/tokens';

export function Collapsible({ title, children, initiallyOpen = false }: { title: string; children: ReactNode; initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const chev = useAnimatedStyle(() => ({ transform: [{ rotate: withTiming(open ? '90deg' : '0deg', { duration: 200 }) }] }));
  return (
    <View style={styles.wrap}>
      <Pressable onPress={() => setOpen((o) => !o)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={[font.body, { fontWeight: '600' }]}>{title}</Text>
        <Animated.View style={chev}><Icon name="chevron-right" size={18} color={color.ink2} /></Animated.View>
      </Pressable>
      {open && <Animated.View entering={FadeIn.duration(200)} style={{ paddingBottom: space.lg }}>{children}</Animated.View>}
    </View>
  );
}

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 1 }} accessibilityLabel={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} color={i <= Math.round(rating) ? color.ink : color.ink3} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: space.lg },
});
