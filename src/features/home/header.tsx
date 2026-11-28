import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import Animated, {
  Extrapolation, SlideInDown, SlideOutUp, interpolate, useAnimatedStyle, useSharedValue, withTiming, type SharedValue,
} from 'react-native-reanimated';

import { img } from '@/lib/img';
import { color, space } from '@/theme/tokens';

import { HEADER_BG, TABS, type HomeTab } from './data';

export const HEADER_TINT = '#FFFFFF';
export const LOC_H = 40;
export const SEARCH_H = 54;
export const TABS_H = 54;
export const HEADER_H = LOC_H + SEARCH_H + TABS_H;

const WORDS = ['Casacas', 'Zapatillas', 'Vestidos', 'Jeans', 'Polos pima', 'Bolsos'];

function AnimatedPlaceholder() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <View style={s.phBox}>
      <Text style={s.ph}>Buscar </Text>
      <View style={s.phWord}>
        <Animated.Text key={i} entering={SlideInDown.duration(320)} exiting={SlideOutUp.duration(320)} style={[s.ph, s.phAbs]} numberOfLines={1}>
          {`"${WORDS[i]}"`}
        </Animated.Text>
      </View>
    </View>
  );
}

function Tabs({ active, onChange }: { active: HomeTab; onChange: (t: HomeTab) => void }) {
  const layouts = useRef<Partial<Record<HomeTab, LayoutRectangle>>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const move = (t: HomeTab, animate = true) => {
    const l = layouts.current[t];
    if (!l) return;
    x.value = animate ? withTiming(l.x, { duration: 260 }) : l.x;
    w.value = animate ? withTiming(l.width, { duration: 260 }) : l.width;
  };
  useEffect(() => move(active), [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const bar = useAnimatedStyle(() => ({ width: w.value, transform: [{ translateX: x.value }] }));

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.sm }} style={{ height: TABS_H }}>
      {TABS.map((t) => {
        const on = t.id === active;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            onLayout={(e) => { layouts.current[t.id] = e.nativeEvent.layout; if (t.id === active) move(t.id, false); }}
            style={s.tab}>
            <Image source={img(t.image, 200)} style={s.tabImg} contentFit="cover" cachePolicy="memory-disk" recyclingKey={t.id} priority="high" />
            <Text style={[s.tabTxt, on && { color: color.ink, fontWeight: '600' }]}>{t.name}</Text>
          </Pressable>
        );
      })}
      <Animated.View style={[s.underline, bar]} />
    </ScrollView>
  );
}

export function HomeHeader({ top, scrollY, tab, onTab }: { top: number; scrollY: SharedValue<number>; tab: HomeTab; onTab: (t: HomeTab) => void }) {
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: -interpolate(scrollY.value, [0, LOC_H], [0, LOC_H], Extrapolation.CLAMP) }],
  }));
  const fade = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, LOC_H * 0.7], [1, 0], Extrapolation.CLAMP) }));
  const white = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, LOC_H], [0, 1], Extrapolation.CLAMP) }));
  const shadowStyle = useAnimatedStyle(() => ({ borderBottomColor: scrollY.value > LOC_H ? color.line : 'transparent' }));
  const bg = (
    <>
      <Image source={HEADER_BG} style={[StyleSheet.absoluteFill, { top: -top }]} contentFit="cover" cachePolicy="memory-disk" priority="high" />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(232,240,246,0.62)' }]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.white }, white]} />
    </>
  );

  return (
    <>
      <Animated.View style={[s.wrap, { top, height: HEADER_H }, slide, shadowStyle]}>
        <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>{bg}</View>
        <Animated.View style={[s.loc, fade]}>
          <Pressable style={s.locBtn} accessibilityRole="button" accessibilityLabel="Cambiar dirección de entrega">
            <Ionicons name="location-sharp" size={16} color={color.ink} />
            <Text style={s.locTxt} numberOfLines={1}>Miraflores, Lima</Text>
            <Ionicons name="chevron-down" size={14} color={color.ink} />
          </Pressable>
          <Pressable style={s.bell} hitSlop={8} accessibilityRole="button" accessibilityLabel="Notificaciones">
            <Ionicons name="notifications" size={20} color={color.ink} />
            <View style={s.dot} />
          </Pressable>
        </Animated.View>
        <View style={{ height: SEARCH_H, paddingHorizontal: space.md, justifyContent: 'center' }}>
          <Pressable style={s.search} onPress={() => router.push('/buscar' as never)} accessibilityRole="search" accessibilityLabel="Buscar productos">
            <Ionicons name="search-outline" size={20} color={color.ink2} />
            <AnimatedPlaceholder />
            <Ionicons name="camera-outline" size={20} color={color.ink2} />
          </Pressable>
        </View>
        <Tabs active={tab} onChange={onTab} />
      </Animated.View>
      <View style={[s.status, { height: top }]}>
        <Image source={HEADER_BG} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: top + HEADER_H }} contentFit="cover" cachePolicy="memory-disk" />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(232,240,246,0.62)' }]} />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.white }, white]} />
      </View>
    </>
  );
}

const s = StyleSheet.create({
  status: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 21, overflow: 'hidden' },
  wrap: { position: 'absolute', left: 0, right: 0, zIndex: 20, borderBottomWidth: StyleSheet.hairlineWidth },
  loc: { height: LOC_H, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg },
  locBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  locTxt: { fontSize: 14, fontWeight: '500', color: color.ink, flexShrink: 1 },
  bell: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 6, right: 7, width: 6, height: 6, borderRadius: 3, backgroundColor: color.sale },
  search: {
    height: 44, borderRadius: 10, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: space.md, gap: space.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(17,17,17,0.12)',
  },
  phBox: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 20 },
  ph: { fontSize: 15, color: '#8A8A8A' },
  phWord: { flex: 1, height: 20, overflow: 'hidden' },
  phAbs: { position: 'absolute', left: 0, right: 0, top: 0 },
  tab: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, gap: 3, height: TABS_H },
  tabImg: { width: 28, height: 28, borderRadius: 6 },
  tabTxt: { fontSize: 12, color: '#3A3A3A', fontWeight: '400' },
  underline: { position: 'absolute', left: 0, bottom: 0, height: 3, backgroundColor: color.ink },
});
