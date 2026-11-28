import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeIn, FadeOut, LinearTransition, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { img } from '@/lib/img';
import { Icon } from '@/components/ui';
import { getProduct } from '@/data/catalog';
import type { CartItem } from '@/data/types';
import { money, useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

function DeleteAction({ drag, onPress }: { drag: SharedValue<number>; onPress: () => void }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(drag.value, [-96, -24], [1, 0], 'clamp'),
    transform: [{ scale: interpolate(drag.value, [-96, -24], [1, 0.7], 'clamp') }],
  }));
  return (
    <Pressable onPress={onPress} style={s.action} accessibilityLabel="Eliminar">
      <Animated.View style={[s.actionInner, style]}>
        <Icon name="trash" color={color.white} size={22} />
        <Text style={s.actionText}>Eliminar</Text>
      </Animated.View>
    </Pressable>
  );
}

function QtyPicker({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={s.qty} accessibilityRole="button" accessibilityLabel={`Cantidad ${value}`}>
        <Text style={s.qtyText}>Cant. {value}</Text>
        <Ionicons name="chevron-down" size={14} color={color.ink} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <View style={s.picker}>
            <Text style={s.pickerTitle}>Cantidad</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
                <Pressable key={n} onPress={() => { onChange(n); setOpen(false); }} style={[s.opt, n === value && { backgroundColor: color.surface2 }]}>
                  <Text style={[s.optText, n === value && { fontWeight: '700' }]}>{n}</Text>
                  {n === value && <Icon name="check" size={16} color={color.ink} />}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export function CartLine({ item }: { item: CartItem }) {
  const setQty = useShop((st) => st.setQty);
  const remove = useShop((st) => st.removeFromCart);
  const favorites = useShop((st) => st.favorites);
  const toggleFavorite = useShop((st) => st.toggleFavorite);
  const p = getProduct(item.productId);
  if (!p) return null;
  const variant = p.variants.find((v) => v.size === item.size && v.color === item.color);
  const max = Math.max(1, Math.min(10, variant?.stock ?? 10));
  const onRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    remove(item);
  };
  const onSave = () => {
    if (!favorites.includes(p.id)) toggleFavorite(p.id);
    onRemove();
  };
  const price = p.price * item.qty;
  const compareAt = p.compareAt && p.compareAt > p.price ? p.compareAt : 0;
  const old = compareAt * item.qty;
  const pct = compareAt ? Math.round((1 - p.price / compareAt) * 100) : 0;

  return (
    <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} layout={LinearTransition.springify().damping(18)}>
      <Swipeable friction={1.6} rightThreshold={48} overshootRight={false}
        renderRightActions={(_p, drag) => <DeleteAction drag={drag} onPress={onRemove} />}>
        <View style={s.card}>
          <View style={s.row}>
            <Pressable onPress={() => router.push({ pathname: '/producto/[id]', params: { id: p.id } } as never)} style={s.media}>
              <Image source={img(p.images[0], 200)} style={StyleSheet.absoluteFill} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={p.id} />
            </Pressable>
            <View style={s.info}>
              <Text style={s.brand}>{p.brand}</Text>
              <Text style={s.name} numberOfLines={2}>{p.name}</Text>
              <View style={s.meta}>
                {variant && <View style={[s.dot, { backgroundColor: variant.colorHex }]} />}
                <Text style={s.metaText}>Talla {item.size} · {item.color}</Text>
              </View>
              <View style={{ flexDirection: 'row', marginTop: space.sm }}>
                <QtyPicker value={item.qty} max={max} onChange={(n) => setQty(item, n)} />
              </View>
              <View style={s.priceRow}>
                <Text style={[s.price, old > 0 && { color: color.sale }]}>{money(price)}</Text>
                {old > 0 && <Text style={s.old}>{money(old)}</Text>}
                {pct > 0 && <Text style={s.pct}>{pct}% dscto</Text>}
              </View>
              {old > 0 && <Text style={s.save}>Ahorras {money(old - price)}</Text>}
            </View>
          </View>
          <View style={s.actions}>
            <Pressable onPress={onSave} style={s.actBtn} accessibilityRole="button" accessibilityLabel="Guardar en favoritos">
              <Icon name="heart" size={16} color={color.ink} />
              <Text style={s.actText}>Guardar</Text>
            </Pressable>
            <View style={s.vsep} />
            <Pressable onPress={onRemove} style={s.actBtn} accessibilityRole="button" accessibilityLabel="Eliminar de la bolsa">
              <Icon name="trash" size={16} color={color.ink} />
              <Text style={s.actText}>Eliminar</Text>
            </Pressable>
          </View>
        </View>
      </Swipeable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: color.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  row: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingTop: space.md },
  media: { width: 96, aspectRatio: 3 / 4, borderRadius: radius.md, overflow: 'hidden', backgroundColor: color.surface2 },
  info: { flex: 1 },
  brand: { ...font.label, fontSize: 10, color: color.ink3 },
  name: { ...font.body, color: color.ink, fontWeight: '500', marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  metaText: { ...font.small, color: color.ink2 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface },
  qtyText: { ...font.small, fontWeight: '600', color: color.ink },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  price: { ...font.price, color: color.ink },
  old: { ...font.small, color: color.ink3, textDecorationLine: 'line-through' },
  pct: { ...font.small, color: color.sale, fontWeight: '600' },
  save: { ...font.small, color: color.ok, fontWeight: '600', marginTop: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', marginTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  actBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space.md },
  actText: { ...font.small, fontWeight: '600', color: color.ink },
  vsep: { width: StyleSheet.hairlineWidth, height: 20, backgroundColor: color.line },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  picker: { width: 220, backgroundColor: color.surface, borderRadius: radius.lg, padding: space.md },
  pickerTitle: { ...font.label, color: color.ink2, padding: space.sm },
  opt: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: space.md, paddingHorizontal: space.md, borderRadius: radius.sm },
  optText: { ...font.body, color: color.ink },
  action: { width: 96, backgroundColor: color.sale, justifyContent: 'center', alignItems: 'center' },
  actionInner: { alignItems: 'center', gap: 4 },
  actionText: { ...font.small, color: color.white, fontWeight: '600' },
});
