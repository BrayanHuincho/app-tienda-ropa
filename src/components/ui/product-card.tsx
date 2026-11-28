import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { IMG_THUMB, img } from '@/lib/img';
import type { Product } from '@/data/types';
import { money, useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { PressableScale } from './pressable-scale';
import { useQuickAdd } from './quick-add-sheet';

export interface ProductCardProps { product: Product; width?: number; priority?: boolean }

export const ProductCard = memo(function ProductCard({ product, width, priority }: ProductCardProps) {
  const fav = useShop((s) => s.favorites.includes(product.id));
  const toggle = useShop((s) => s.toggleFavorite);
  const qty = useShop((s) => s.cart.reduce((n, c) => (c.productId === product.id ? n + c.qty : n), 0));
  const setQty = useShop((s) => s.setQty);
  const addToCart = useShop((s) => s.addToCart);
  const quick = useQuickAdd();
  const onSale = product.compareAt != null && product.compareAt > product.price;
  const pct = onSale ? Math.round((1 - product.price / product.compareAt!) * 100) : 0;
  const soldOut = product.variants.every((v) => v.stock <= 0);

  const lastLine = () => {
    const lines = useShop.getState().cart.filter((c) => c.productId === product.id);
    return lines[lines.length - 1];
  };
  const minus = () => {
    const l = lastLine(); if (!l) return;
    Haptics.selectionAsync().catch(() => {});
    setQty(l, l.qty - 1);
  };
  const plus = () => {
    const l = lastLine(); if (!l) return quick.open(product);
    const v = product.variants.find((x) => x.size === l.size && x.color === l.color);
    if (v && l.qty >= v.stock) return quick.open(product);
    Haptics.selectionAsync().catch(() => {});
    addToCart({ productId: l.productId, size: l.size, color: l.color });
  };

  return (
    <PressableScale scaleTo={0.98} onPress={() => router.push({ pathname: '/producto/[id]', params: { id: product.id } } as never)}
      accessibilityRole="button" accessibilityLabel={product.name} style={[{ gap: space.sm }, width ? { width } : { flex: 1 }]}>
      <View style={s.media}>
        <Image source={img(product.images[0], IMG_THUMB)} style={StyleSheet.absoluteFill} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={product.id} priority={priority ? 'high' : 'normal'} />
        {product.tags.includes('nuevo') && !onSale && (
          <View style={s.tag}><Text style={[font.label, { fontSize: 10, color: color.white }]}>Nuevo</Text></View>
        )}
        <IconButton name={fav ? 'heart-filled' : 'heart'} iconColor={fav ? color.sale : color.ink} size={34} onPress={() => toggle(product.id)}
          accessibilityLabel={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'} style={s.fav} />
        {!soldOut && (qty > 0 ? (
          <Animated.View key="stepper" entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={s.stepper}>
            <PressableScale onPress={minus} hitSlop={6} accessibilityLabel="Quitar uno" style={s.stepBtn}><Icon name="minus" size={18} color={color.white} /></PressableScale>
            <Text style={[font.small, { color: color.white, fontWeight: '700', minWidth: 16, textAlign: 'center' }]} accessibilityLabel={`${qty} en tu bolsa`}>{qty}</Text>
            <PressableScale onPress={plus} hitSlop={6} accessibilityLabel="Agregar uno" style={s.stepBtn}><Icon name="plus" size={18} color={color.white} /></PressableScale>
          </Animated.View>
        ) : (
          <Animated.View key="add" entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={s.addWrap}>
            <PressableScale onPress={() => quick.open(product)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Agregar ${product.name} a la bolsa`} style={s.add}>
              <Icon name="plus" size={20} color={color.white} />
            </PressableScale>
          </Animated.View>
        ))}
        {soldOut && <View style={[s.tag, { backgroundColor: color.ink3 }]}><Text style={[font.label, { fontSize: 10, color: color.white }]}>Agotado</Text></View>}
      </View>
      <View style={{ gap: 2, paddingHorizontal: 2 }}>
        <Text style={[font.label, { fontSize: 10, color: color.ink3 }]} numberOfLines={1}>{product.brand}</Text>
        <Text style={[font.small, { color: color.ink, minHeight: 34 }]} numberOfLines={2}>{product.name}</Text>
        {onSale && <Text style={[font.small, { color: color.ok, fontWeight: '700', fontSize: 12 }]}>{pct}% OFF</Text>}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm, flexWrap: 'wrap' }}>
          <Text style={[font.price, { fontSize: 14, color: color.ink }]}>{money(product.price)}</Text>
          {onSale && <Text style={[font.small, { fontSize: 12, color: color.ink3, textDecorationLine: 'line-through' }]}>{money(product.compareAt!)}</Text>}
        </View>
      </View>
    </PressableScale>
  );
});

const s = StyleSheet.create({
  media: { aspectRatio: 3 / 4, borderRadius: radius.md, overflow: 'hidden', backgroundColor: color.surface2 },
  tag: { position: 'absolute', top: space.sm, left: space.sm, backgroundColor: color.ink, paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.pill },
  fav: { position: 'absolute', top: space.sm, right: space.sm, borderWidth: 0 },
  addWrap: { position: 'absolute', right: space.sm, bottom: space.sm },
  add: { width: 36, height: 36, borderRadius: 18, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  stepper: { position: 'absolute', right: space.sm, bottom: space.sm, height: 36, borderRadius: 18, backgroundColor: color.ink, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, gap: 2 },
  stepBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
});
