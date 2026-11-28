import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { IMG_HERO, IMG_THUMB, img, unsplash } from '@/lib/img';
import { PressableScale, useToast } from '@/components/ui';
import type { Product } from '@/data/types';
import { color, radius, space } from '@/theme/tokens';

import { BRAND_LOGOS, TOP_BRANDS } from './brand-logos';
import { PROMO_CARDS, SHOE_COLLECTION, SHOE_TINTS } from './data';

const goSearch = (params: Record<string, string> = {}) => router.push({ pathname: '/buscar', params } as never);
const goProduct = (id: string) => router.push({ pathname: '/producto/[id]', params: { id } } as never);
const soles = (n: number) => `S/ ${n.toFixed(2)}`;
const APressable = Animated.createAnimatedComponent(Pressable);

function Header({ title, onAction }: { title: string; onAction?: () => void }) {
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

type Promo = (typeof PROMO_CARDS)[number];
const CARD_H = 220;
const LABEL_H = 66;

function CategoryCard({ item }: { item: Promo }) {
  const p = useSharedValue(0);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: 1 - p.value * 0.035 }] }));
  const zoomStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + p.value * 0.06 }] }));
  const w = item.wide ? 248 : 160;
  return (
    <APressable
      onPressIn={() => { p.value = withSpring(1, { damping: 20, stiffness: 320 }); }}
      onPressOut={() => { p.value = withSpring(0, { damping: 16, stiffness: 260 }); }}
      onPress={() => goSearch(item.params)}
      accessibilityRole="button" accessibilityLabel={`Ver ${item.title}. ${item.sub}`}
      style={[s.cat, { width: w, backgroundColor: item.bg }, card]}>
      <View style={s.catPhoto}>
        <Animated.View style={[StyleSheet.absoluteFill, zoomStyle]}>
          <Image source={img(item.image, IMG_THUMB)} style={StyleSheet.absoluteFill} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={item.key} />
        </Animated.View>
      </View>
      <View style={[s.catLabel, { backgroundColor: item.bg }]}>
        <Text style={[s.catTitle, { color: item.ink }]} numberOfLines={1}>{item.title}</Text>
        <Text style={[s.catSub, { color: item.ink }]} numberOfLines={1}>{item.sub}</Text>
      </View>
      <View style={s.catArrow}><Ionicons name="arrow-forward" size={15} color={color.ink} /></View>
      <View pointerEvents="none" style={s.catBorder} />
    </APressable>
  );
}

export function PromoCards() {
  return (
    <Animated.View entering={FadeInDown.duration(350)}>
      <FlatList horizontal data={PROMO_CARDS} keyExtractor={(c) => c.key} showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md, paddingVertical: 2 }}
        renderItem={({ item }) => <CategoryCard item={item} />} />
    </Animated.View>
  );
}

const STRIP_IMAGE = unsplash('1489987707025-afc232f7ea0f', IMG_THUMB);
const CODE = 'BIENVENIDA10';
const STRIP_BG = '#F6E3C8';

export function PromoStrip() {
  const toast = useToast();
  return (
    <Animated.View entering={FadeInDown.duration(350)} style={s.stripWrap}>
      <PressableScale scaleTo={0.985} onPress={() => goSearch({ sale: '1' })} style={s.strip} accessibilityRole="button"
        accessibilityLabel={`Sube de nivel: lleva 3, paga 2. Más 10% con el cupón ${CODE}`}>
        <View style={s.stripPhoto}>
          <Image source={STRIP_IMAGE} cachePolicy="memory-disk"
            style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={s.stripCurve} />
        </View>
        <View style={s.stripCopy}>
          <Text style={s.stripKicker}>SUBE DE NIVEL</Text>
          <Text style={s.stripBig}>Lleva 3, paga 2</Text>
          <Text style={s.stripSmall}>+10% extra con tu cupón</Text>
          <PressableScale scaleTo={0.94} hitSlop={6} onPress={() => toast.show('Código copiado: ' + CODE)}
            accessibilityRole="button" accessibilityLabel={`Copiar código ${CODE}`} style={s.ticket}>
            <View style={[s.notch, { left: -5 }]} />
            <Text style={s.ticketTxt}>{CODE}</Text>
            <View style={s.ticketSep} />
            <Ionicons name="copy-outline" size={12} color="#7A4A12" />
            <View style={[s.notch, { right: -5 }]} />
          </PressableScale>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

export function BrandGrid(_: { brands?: string[] }) {
  const { width } = useWindowDimensions();
  const gap = space.md;
  const tile = Math.min(100, Math.floor((width - space.lg * 2 - gap * 3) / 4));
  return (
    <Animated.View entering={FadeInDown.duration(350)}>
      <Header title="Marcas top" onAction={() => goSearch()} />
      <View style={[s.brandGrid, { columnGap: gap }]}>
        {TOP_BRANDS.slice(0, 8).map((b) => (
          <PressableScale key={b} scaleTo={0.94} onPress={() => goSearch({ q: b })} accessibilityRole="button"
            accessibilityLabel={`Marca ${b}`} style={{ width: tile, gap: 6 }}>
            <View style={[s.brandTile, { width: tile, height: tile }]}>
              <Svg width={44} height={44} viewBox="0 0 24 24">
                <Path d={BRAND_LOGOS[b]} fill={color.ink} />
              </Svg>
            </View>
            <Text style={s.brandName} numberOfLines={1}>{b}</Text>
          </PressableScale>
        ))}
      </View>
    </Animated.View>
  );
}

const HOTSPOTS = [{ top: '22%', left: '6%' }, { top: '58%', right: '6%' }, { top: '76%', left: '10%' }] as const;

export function ShoeCollection() {
  const { width } = useWindowDimensions();
  const heroW = width - space.lg * 2;
  const [hero, ...rest] = SHOE_COLLECTION;
  if (!hero) return null;
  const spots = SHOE_COLLECTION.slice(0, 3);
  const cardW = 168;
  return (
    <Animated.View entering={FadeInDown.duration(350)} style={s.coll}>
      <Text style={s.collTitle}>COLECCIÓN</Text>
      <Text style={s.collTitle2}>ZAPATILLAS</Text>
      <Text style={s.collSub}>Diseño atemporal, comodidad de todos los días</Text>
      <View style={s.collLine} />

      <PressableScale scaleTo={0.985} onPress={() => goProduct(hero.id)} accessibilityRole="button"
        accessibilityLabel={`${hero.name}, ${soles(hero.price)}`} style={[s.hero, { width: heroW, height: Math.round(heroW * 0.75) }]}>
        <Image source={img(hero.images[0], IMG_HERO)} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} cachePolicy="memory-disk" recyclingKey={hero.id} />
        <View style={s.heroShade} />
        {spots.map((p: Product, i) => (
          <Pressable key={p.id} onPress={() => goProduct(p.id)} hitSlop={6} accessibilityRole="button"
            accessibilityLabel={`${p.name}, ${soles(p.price)}`} style={[s.spot, HOTSPOTS[i]]}>
            <View style={s.spotDot}><View style={s.spotDotIn} /></View>
            <View style={{ flexShrink: 1 }}>
              <Text style={s.spotName} numberOfLines={1}>{p.name.replace(/^Zapatillas\s+/i, '')}</Text>
              <Text style={s.spotPrice}>{soles(p.price)}</Text>
            </View>
          </Pressable>
        ))}
      </PressableScale>

      <FlatList horizontal data={rest} keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + space.md} decelerationRate="fast" style={{ alignSelf: 'stretch', marginTop: space.lg }}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md }}
        renderItem={({ item, index }) => (
          <PressableScale scaleTo={0.97} onPress={() => goProduct(item.id)} accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${soles(item.price)}`} style={[s.shoe, { width: cardW, backgroundColor: SHOE_TINTS[index % SHOE_TINTS.length] }]}>
            <View style={s.shoeImg}>
              <Image source={img(item.images[0], IMG_THUMB)} style={StyleSheet.absoluteFill} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={item.id} />
            </View>
            <View style={s.shoeInfo}>
              <Text style={s.shoeBrand} numberOfLines={1}>{item.brand.toUpperCase()}</Text>
              <Text style={s.shoeName} numberOfLines={1}>{item.name}</Text>
              <Text style={s.shoePrice}>{soles(item.price)}</Text>
            </View>
          </PressableScale>
        )} />

      <PressableScale scaleTo={0.96} onPress={() => goSearch({ q: 'Zapatillas' })} accessibilityRole="button"
        accessibilityLabel="Ver colección de zapatillas" style={s.collBtn}>
        <Text style={s.collBtnTxt}>Ver colección</Text>
        <Ionicons name="chevron-forward" size={14} color={color.ink} />
      </PressableScale>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, marginBottom: space.md },
  hdrTitle: { fontSize: 17, fontWeight: '600', color: color.ink, letterSpacing: -0.2 },
  hdrAction: { fontSize: 14, color: color.ink, fontWeight: '400' },

  cat: { height: CARD_H, borderRadius: radius.lg, overflow: 'hidden' },
  catPhoto: { position: 'absolute', left: 0, right: 0, top: LABEL_H - 18, bottom: 0, overflow: 'hidden' },
  catLabel: {
    position: 'absolute', left: 0, top: 0, right: 28, height: LABEL_H, paddingHorizontal: 14, paddingTop: 13,
    borderBottomRightRadius: 22,
  },
  catTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  catSub: { fontSize: 12, opacity: 0.75, marginTop: 2 },
  catArrow: {
    position: 'absolute', right: 10, bottom: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  catBorder: { ...StyleSheet.absoluteFill, borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(17,17,17,0.06)' },

  stripWrap: { paddingHorizontal: space.lg },
  strip: { height: 112, borderRadius: radius.lg, backgroundColor: STRIP_BG, overflow: 'hidden', flexDirection: 'row-reverse' },
  stripPhoto: { width: '40%', height: '100%', overflow: 'hidden' },
  stripCurve: { position: 'absolute', left: -60, top: -40, width: 90, height: 200, borderRadius: 100, backgroundColor: STRIP_BG },
  stripCopy: { flex: 1, justifyContent: 'center', paddingLeft: space.lg, paddingRight: 4 },
  stripKicker: { fontSize: 10, fontWeight: '700', letterSpacing: 1.6, color: '#A0581C' },
  stripBig: { fontSize: 21, fontWeight: '800', color: color.ink, letterSpacing: -0.6, marginTop: 2 },
  stripSmall: { fontSize: 12, color: '#5A4630', marginTop: 1 },
  ticket: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 12, height: 26,
    backgroundColor: '#FFF8EE', borderRadius: 5, borderWidth: 1, borderStyle: 'dashed', borderColor: '#D49A5C',
  },
  notch: { position: 'absolute', top: 7, width: 10, height: 10, borderRadius: 5, backgroundColor: STRIP_BG },
  ticketTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: '#7A4A12' },
  ticketSep: { width: 1, height: 14, backgroundColor: 'rgba(122,74,18,0.25)' },

  brandGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.lg, rowGap: space.lg },
  brandTile: { borderRadius: radius.md, backgroundColor: '#F4F4F2', alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 12, color: color.ink2, textAlign: 'center' },

  coll: { backgroundColor: '#EFEBE4', paddingTop: space.xxl, paddingBottom: space.xl, alignItems: 'center' },
  collTitle: { fontSize: 13, fontWeight: '500', letterSpacing: 6, color: '#7B6F60' },
  collTitle2: { fontSize: 28, fontWeight: '800', letterSpacing: 7, color: '#222', marginTop: 2 },
  collSub: { fontSize: 13, fontWeight: '300', color: '#5E574D', marginTop: 6 },
  collLine: { width: 32, height: 2, borderRadius: 1, backgroundColor: '#B5835A', marginTop: 12, marginBottom: space.xl },
  hero: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: color.surface2 },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.06)' },
  spot: {
    position: 'absolute', maxWidth: '52%', flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 5, paddingLeft: 6, paddingRight: 11,
    borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.93)',
    shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  spotDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: 'rgba(181,131,90,0.25)', alignItems: 'center', justifyContent: 'center' },
  spotDotIn: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#B5835A' },
  spotName: { fontSize: 11, color: '#444' },
  spotPrice: { fontSize: 12, fontWeight: '700', color: color.ink },
  shoe: { height: 248, borderRadius: radius.lg, overflow: 'hidden' },
  shoeImg: { margin: 8, flex: 1, borderRadius: radius.md, overflow: 'hidden' },
  shoeInfo: { paddingHorizontal: 12, paddingBottom: 12, paddingTop: 2 },
  shoeBrand: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: '#7B6F60' },
  shoeName: { fontSize: 13, color: color.ink, marginTop: 1 },
  shoePrice: { fontSize: 15, fontWeight: '700', color: color.ink, marginTop: 2, letterSpacing: -0.3 },
  collBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: space.xl, paddingHorizontal: 22, height: 42, borderRadius: radius.pill,
    borderWidth: 1, borderColor: 'rgba(17,17,17,0.85)',
  },
  collBtnTxt: { fontSize: 14, fontWeight: '600', color: color.ink, letterSpacing: 0.2 },
});
