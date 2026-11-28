import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { IMG_HERO, unsplash } from '@/lib/img';
import { color } from '@/theme/tokens';

const u = (id: string) => unsplash(id, IMG_HERO);
const H = 260;
const DURATION = 5000;
const NAVY = '#1F2A44';
const TERRA = '#B4532A';
const FOREST = '#2F5233';

type Slide = { key: string; title: string; script: string; image: string; params: Record<string, string>; tint: string; tabs: string[] };

export const HERO_SLIDES: Slide[] = [
  { key: 'temp', title: 'NUEVA TEMPORADA', script: 'Hecho para ti', image: u('1469334031218-e382a71b716b'), params: { sort: 'nuevo' }, tint: NAVY, tabs: ['todo', 'mujer'] },
  { key: 'tienda', title: 'ESENCIALES', script: 'Prendas que duran', image: u('1490481651871-ab68de25d43d'), params: {}, tint: FOREST, tabs: ['todo', 'mujer', 'hombre'] },
  { key: 'sale', title: 'HASTA −40%', script: 'Rebajas de temporada', image: u('1483985988355-763728e1935b'), params: { sale: '1' }, tint: TERRA, tabs: ['todo', 'mujer', 'hombre', 'ninos', 'zapatillas', 'accesorios'] },
  { key: 'hombre', title: 'SASTRERÍA', script: 'Relajada y moderna', image: u('1617137968427-85924c800a22'), params: { category: 'hombre' }, tint: NAVY, tabs: ['hombre'] },
  { key: 'ninos', title: 'VUELTA AL COLE', script: 'Para los más pequeños', image: u('1503944583220-79d8926ad5e2'), params: { category: 'ninos' }, tint: FOREST, tabs: ['ninos'] },
  { key: 'zap', title: 'PISA CON ESTILO', script: 'Zapatillas para todo', image: u('1549298916-b41d501d3772'), params: { q: 'Zapatillas' }, tint: TERRA, tabs: ['zapatillas'] },
  { key: 'urb', title: 'MOVIMIENTO', script: 'Comodidad urbana', image: u('1515886657613-9f3515b0c78f'), params: { q: 'Zapatillas' }, tint: NAVY, tabs: ['zapatillas'] },
  { key: 'acc', title: 'ACCESORIOS', script: 'El detalle que suma', image: u('1548036328-c9fa89d128fa'), params: { category: 'accesorios' }, tint: NAVY, tabs: ['accesorios'] },
];

function HeroSlide({ item, active, width }: { item: Slide; active: boolean; width: number }) {
  const opacity = useSharedValue(active ? 1 : 0);
  const zoom = useSharedValue(1);
  useEffect(() => {
    opacity.value = withTiming(active ? 1 : 0, { duration: 700, easing: Easing.inOut(Easing.quad) });
    if (active) {
      zoom.value = 1;
      zoom.value = withTiming(1.08, { duration: DURATION + 800, easing: Easing.linear });
    }
  }, [active, opacity, zoom]);
  const wrap = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const zoomStyle = useAnimatedStyle(() => ({ transform: [{ scale: zoom.value }] }));
  const copy = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - opacity.value) * 10 }] }));

  return (
    <Animated.View pointerEvents={active ? 'auto' : 'none'} style={[StyleSheet.absoluteFill, wrap]}>
      <Pressable onPress={() => router.push({ pathname: '/buscar', params: item.params } as never)} style={{ flex: 1 }}
        accessibilityRole="button" accessibilityLabel={`${item.title}. ${item.script}. Comprar ahora`}>
        <Animated.View style={[StyleSheet.absoluteFill, zoomStyle]}>
          <Image source={item.image} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="right" transition={150} cachePolicy="memory-disk" recyclingKey={item.key} priority="high" />
        </Animated.View>
        <LinearGradient colors={['rgba(255,255,255,0.92)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)']} locations={[0, 0.45, 1]}
          start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: width * 0.62 }} />
        <Animated.View style={[s.copy, copy]}>
          <Text style={[s.title, { color: item.tint }]}>{item.title}</Text>
          <Text style={s.script}>{item.script}</Text>
          <View style={[s.cta, { backgroundColor: item.tint }]}><Text style={s.ctaTxt}>Comprar ahora</Text></View>
          <Text style={s.caption}>Envío gratis desde S/ 199</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function Segment({ state, progress }: { state: 'done' | 'active' | 'idle'; progress: SharedValue<number> }) {
  const fill = useAnimatedStyle(() => ({ width: `${(state === 'done' ? 1 : state === 'active' ? progress.value : 0) * 100}%` }));
  return <View style={s.seg}><Animated.View style={[s.segFill, fill]} /></View>;
}

export function HeroCarousel({ tab }: { tab: string }) {
  const { width: w } = useWindowDimensions();
  const slides = HERO_SLIDES.filter((sl) => sl.tabs.includes(tab));
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const progress = useSharedValue(0);


  const go = useCallback((dir: number) => setIndex((i) => (i + dir + n) % n), [n]);

  useEffect(() => {
    if (n < 2) return;
    cancelAnimation(progress);
    progress.value = 0;
    progress.value = withTiming(1, { duration: DURATION, easing: Easing.linear }, (done) => { if (done) scheduleOnRN(go, 1); });
    return () => cancelAnimation(progress);
  }, [index, n, progress, go]);

  const swipe = Gesture.Pan().activeOffsetX([-20, 20]).failOffsetY([-12, 12]).onEnd((e) => {
    if (Math.abs(e.translationX) > 40) scheduleOnRN(go, e.translationX < 0 ? 1 : -1);
  });

  return (
    <GestureDetector gesture={swipe}>
      <View style={{ height: H, width: w, backgroundColor: color.surface2, overflow: 'hidden' }}>
        {slides.map((sl, i) => <HeroSlide key={sl.key} item={sl} active={i === index} width={w} />)}
        {n > 1 && (
          <View style={s.bars} pointerEvents="none">
            {slides.map((sl, i) => <Segment key={sl.key} progress={progress} state={i < index ? 'done' : i === index ? 'active' : 'idle'} />)}
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

const s = StyleSheet.create({
  copy: { position: 'absolute', left: 20, top: 0, bottom: 0, justifyContent: 'center', maxWidth: '58%' },
  title: { fontSize: 21, fontWeight: '600', letterSpacing: 3, lineHeight: 26 },
  script: { fontSize: 16, fontStyle: 'italic', fontFamily: 'serif', color: '#3A3A38', marginTop: 4 },
  cta: { alignSelf: 'flex-start', marginTop: 14, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  ctaTxt: { color: color.white, fontSize: 12, fontWeight: '600', letterSpacing: 0.4 },
  caption: { marginTop: 10, fontSize: 10.5, color: '#5E5E5B', letterSpacing: 0.3 },
  bars: { position: 'absolute', left: 20, right: 20, bottom: 12, flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 2, borderRadius: 1, backgroundColor: 'rgba(0,0,0,0.18)', overflow: 'hidden' },
  segFill: { height: '100%', backgroundColor: color.white },
});
