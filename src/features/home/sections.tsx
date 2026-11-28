import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedReaction, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ProductCard } from '@/components/ui';
import type { Product } from '@/data/types';
import { color, space } from '@/theme/tokens';

export const goSearch = (params: Record<string, string> = {}) => router.push({ pathname: '/buscar', params } as never);

export function HomeSectionHeader({ title, onAction }: { title: string; onAction?: () => void }) {
  return (
    <View style={s.hdr}>
      <Text style={s.hdrTitle}>{title}</Text>
      {onAction && (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Ver todo: ${title}`}>
          <Text style={s.hdrAction}>Ver todo</Text>
        </Pressable>
      )}
    </View>
  );
}

export { BrandGrid, PromoCards, PromoStrip, ShoeCollection } from './editorial';

const RAIL_CARD = 128;
const RAIL_STEP = RAIL_CARD + space.md;
const railKey = (p: Product) => p.id;
const railLayout = (_: ArrayLike<Product> | null | undefined, index: number) => ({ length: RAIL_STEP, offset: space.lg + RAIL_STEP * index, index });
const renderRailItem = ({ item, index }: { item: Product; index: number }) => <ProductCard product={item} width={RAIL_CARD} priority={index < 3} />;

export function ProductRail({ title, data, params, delay = 0 }: { title: string; data: Product[]; params?: Record<string, string>; delay?: number }) {
  if (!data.length) return null;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(250)}>
      <HomeSectionHeader title={title} onAction={() => goSearch(params)} />
      <FlatList horizontal data={data} keyExtractor={railKey} showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md }}
        initialNumToRender={4} maxToRenderPerBatch={4} windowSize={3} removeClippedSubviews={Platform.OS === 'android'}
        getItemLayout={railLayout} renderItem={renderRailItem} />
    </Animated.View>
  );
}

export function BackToTop({ scrollY, bottom, onPress }: { scrollY: SharedValue<number>; bottom: number; onPress: () => void }) {
  const [visible, setVisible] = useState(false);
  useAnimatedReaction(() => scrollY.value > 700, (v, prev) => { if (v !== prev) scheduleOnRN(setVisible, v); });
  const a = useAnimatedStyle(() => ({
    opacity: withTiming(visible ? 1 : 0, { duration: 200 }),
    transform: [{ translateY: withTiming(visible ? 0 : 24, { duration: 220 }) }],
  }));
  return (
    <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={[s.top, { bottom }, a]}>
      <Pressable onPress={onPress} style={s.topBtn} accessibilityRole="button" accessibilityLabel="Volver arriba">
        <Ionicons name="arrow-up" size={13} color={color.ink} />
        <Text style={s.topTxt}>Volver arriba</Text>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, marginBottom: space.md },
  hdrTitle: { fontSize: 17, fontWeight: '600', color: color.ink, letterSpacing: -0.2 },
  hdrAction: { fontSize: 14, color: color.ink, fontWeight: '400' },
  top: { position: 'absolute', alignSelf: 'center', zIndex: 30 },
  topBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: color.white, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4,
  },
  topTxt: { color: color.ink, fontSize: 13, fontWeight: '500' },
});
