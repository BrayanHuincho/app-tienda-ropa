import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img } from '@/lib/img';
import type { Product } from '@/data/types';
import { useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';
import { Button } from './button';
import { ColorSwatches } from './color-swatches';
import { Price } from './price';
import { SizeSelector } from './size-selector';
import { useToast } from './toast';

type Open = (product: Product) => void;
const Ctx = createContext<{ open: Open } | null>(null);

export function useQuickAdd() {
  const c = useContext(Ctx);
  return c ?? { open: ((p: Product) => console.warn('QuickAddProvider no está montado:', p.id)) as Open };
}

const OPEN = { duration: 280, easing: Easing.out(Easing.cubic) };
const CLOSE = { duration: 220, easing: Easing.in(Easing.cubic) };

export function QuickAddProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [colorSel, setColor] = useState<string | null>(null);
  const [sizeSel, setSize] = useState<string | null>(null);
  const addToCart = useShop((s) => s.addToCart);
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { height: HIDDEN } = useWindowDimensions();
  const y = useSharedValue(HIDDEN);
  const fade = useSharedValue(0);

  const add = useCallback((p: Product, size: string, c: string) => {
    addToCart({ productId: p.id, size, color: c });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast.show('Agregado a tu bolsa', { actionLabel: 'Ver bolsa', onAction: () => router.push('/(tabs)/carrito') });
  }, [addToCart, toast]);

  const open = useCallback<Open>((p) => {
    const inStock = p.variants.filter((v) => v.stock > 0);
    if (inStock.length === 0) { toast.show('Producto agotado', { icon: null }); return; }
    if (inStock.length === 1) { add(p, inStock[0].size, inStock[0].color); return; }
    Haptics.selectionAsync().catch(() => {});
    const first = inStock[0];
    setColor(first.color);
    const colorVariants = inStock.filter((v) => v.color === first.color);
    setSize(colorVariants.length === 1 ? colorVariants[0].size : null);
    setProduct(p);
  }, [add, toast]);

  const unmount = useCallback(() => setProduct(null), []);
  const close = useCallback(() => {
    fade.set(withTiming(0, CLOSE));
    y.set(withTiming(HIDDEN, CLOSE, (done) => { if (done) runOnJS(unmount)(); }));
  }, [y, fade, unmount, HIDDEN]);

  useEffect(() => {
    if (!product) return;
    y.set(HIDDEN);
    fade.set(0);
    y.set(withTiming(0, OPEN));
    fade.set(withTiming(1, OPEN));
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [product, y, fade, close, HIDDEN]);

  const pan = Gesture.Pan()
    .onChange((e) => { y.set(Math.max(0, y.value + e.changeY)); })
    .onEnd((e) => {
      if (y.value > 120 || e.velocityY > 800) runOnJS(close)();
      else y.set(withTiming(0, OPEN));
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: fade.value * Math.max(0, 1 - y.value / 600) }));

  const colors = useMemo(() => {
    if (!product) return [];
    const seen = new Map<string, string>();
    product.variants.forEach((v) => { if (!seen.has(v.color)) seen.set(v.color, v.colorHex); });
    return [...seen].map(([c, hex]) => ({ color: c, colorHex: hex }));
  }, [product]);
  const sizes = useMemo(() => (product ? product.variants.filter((v) => v.color === colorSel).map((v) => ({ size: v.size, stock: v.stock })) : []), [product, colorSel]);
  const canAdd = !!product && !!colorSel && !!sizeSel && sizes.some((v) => v.size === sizeSel && v.stock > 0);

  const value = useMemo(() => ({ open }), [open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {product && (
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, s.backdrop, backdropStyle]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Cerrar" />
          </Animated.View>
          <Animated.View style={[s.sheet, { paddingBottom: insets.bottom + space.lg }, sheetStyle]} accessibilityViewIsModal>
            <GestureDetector gesture={pan}>
              <View style={s.head}>
                <View style={s.grabber} />
                <View style={s.titleRow}>
                  <View style={s.thumb}><Image source={img(product.images[0], 200)} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" recyclingKey={product.id} /></View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[font.label, { fontSize: 10, color: color.ink3 }]} numberOfLines={1}>{product.brand}</Text>
                    <Text style={[font.body, { color: color.ink, fontWeight: '600' }]} numberOfLines={2}>{product.name}</Text>
                    <Price price={product.price} compareAt={product.compareAt} size="sm" />
                  </View>
                </View>
              </View>
            </GestureDetector>
            <View style={{ gap: space.lg, paddingHorizontal: space.lg }}>
              {colors.length > 1 && (
                <ColorSwatches colors={colors} value={colorSel} onChange={(c) => {
                  setColor(c);
                  if (sizeSel && !product.variants.some((v) => v.color === c && v.size === sizeSel && v.stock > 0)) setSize(null);
                }} />
              )}
              <View style={{ gap: space.sm }}>
                <Text style={[font.small, { color: color.ink2 }]}>Talla{sizeSel ? ': ' : ''}<Text style={{ color: color.ink, fontWeight: '600' }}>{sizeSel ?? ''}</Text></Text>
                <SizeSelector sizes={sizes} value={sizeSel} onChange={setSize} />
              </View>
              <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.sm }}>
                <Button title="Cancelar" variant="secondary" onPress={close} style={{ flex: 1 }} />
                <Button title="Agregar" disabled={!canAdd} style={{ flex: 1 }} onPress={() => {
                  if (!canAdd) return;
                  add(product, sizeSel!, colorSel!);
                  close();
                }} />
              </View>
            </View>
          </Animated.View>
        </View>
      )}
    </Ctx.Provider>
  );
}

const s = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  head: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.line, marginVertical: space.md },
  titleRow: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  thumb: { width: 64, height: 80, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: color.surface2 },
});
