import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { TAB_BAR_SPACE } from '@/components/ui/tab-bar';
import { Button, EmptyState, IconButton, ScreenHeader } from '@/components/ui';
import { CartLine } from '@/features/cart/cart-line';
import { CartSummary } from '@/features/cart/cart-summary';
import { CouponInput } from '@/features/cart/coupon-input';
import { FreeShippingBar } from '@/features/cart/free-shipping-bar';
import { useOrderNote } from '@/features/cart/note';
import { discountFor, itemCount, lineKey, subtotal } from '@/features/cart/selectors';
import { ShareBag } from '@/features/cart/share-bag';
import { money, useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

const FOOTER_H = 128;

export default function CarritoScreen() {
  const cart = useShop((s) => s.cart);
  const coupon = useShop((s) => s.coupon);
  const { note, setNote } = useOrderNote();
  const [breakdown, setBreakdown] = useState(false);
  const count = itemCount(cart);
  const sub = subtotal(cart);
  const discount = discountFor(sub, coupon);
  const total = sub - discount;

  const header = (
    <ScreenHeader title="Bolsa de compras"
      right={<IconButton name="heart" accessibilityLabel="Favoritos" onPress={() => router.push('/favoritos')} />} />
  );

  if (cart.length === 0) {
    return (
      <View style={s.screen}>
        {header}
        <View style={{ flex: 1, paddingBottom: TAB_BAR_SPACE }}>
          <EmptyState icon="bag" title="Tu bolsa está vacía" text="Descubre lo nuevo de la temporada y encuentra tu próxima prenda favorita."
            actionLabel="Explorar tienda" onAction={() => router.navigate('/')} />
        </View>
      </View>
    );
  }

  return (
    <View style={s.screen}>
      {header}
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + FOOTER_H + space.lg + 120 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={s.count}>{count} {count === 1 ? 'artículo' : 'artículos'}</Text>
        <FreeShippingBar subtotal={total} />
        <View style={{ marginTop: space.md }}>
          {cart.map((item) => <CartLine key={lineKey(item)} item={item} />)}
        </View>
        <Text style={s.hint}>Desliza a la izquierda para eliminar</Text>
        <View style={{ marginTop: space.lg }}>
          <ShareBag cart={cart} total={total} />
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>Nota del pedido</Text>
          <TextInput value={note} onChangeText={setNote} multiline maxLength={300} placeholder="¿Algo que debamos saber? Ej.: es para regalo"
            placeholderTextColor={color.ink3} style={s.note} textAlignVertical="top" />
          <Text style={s.counter}>{note.length}/300</Text>
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>Cupón</Text>
          <CouponInput />
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>Resumen</Text>
          <CartSummary subtotal={sub} discount={discount} />
        </View>
      </ScrollView>

      <View style={[s.footer, { bottom: 0 }]}>
        <View style={s.payRow}>
          <View>
            <Text style={s.payLabel}>A pagar</Text>
            <Text style={s.payTotal}>{money(total)}</Text>
          </View>
          <Pressable onPress={() => setBreakdown(true)} hitSlop={10} accessibilityRole="button">
            <Text style={s.link}>Ver detalle</Text>
          </Pressable>
        </View>
        <Button title="Continuar" size="lg" fullWidth onPress={() => router.push('/checkout')} />
      </View>

      <Modal visible={breakdown} transparent animationType="fade" onRequestClose={() => setBreakdown(false)}>
        <Pressable style={s.backdrop} onPress={() => setBreakdown(false)}>
          <View style={s.sheet}>
            <Text style={[font.h2, { color: color.ink }]}>Detalle del pago</Text>
            <CartSummary subtotal={sub} discount={discount} />
            <Button title="Entendido" variant="secondary" fullWidth onPress={() => setBreakdown(false)} />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  count: { ...font.small, color: color.ink2, paddingHorizontal: space.lg, marginBottom: space.md },
  hint: { ...font.small, color: color.ink3, textAlign: 'center', marginTop: space.sm },
  section: { marginTop: space.xl, marginHorizontal: space.lg, gap: space.md },
  sectionTitle: { ...font.label, color: color.ink2 },
  note: { ...font.body, minHeight: 88, borderRadius: radius.md, padding: space.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, color: color.ink },
  counter: { ...font.small, fontSize: 11, color: color.ink3, textAlign: 'right', marginTop: -space.sm },
  footer: { position: 'absolute', left: 0, right: 0, paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.sm, gap: space.sm, backgroundColor: color.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  payRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  payLabel: { ...font.small, color: color.ink2 },
  payTotal: { ...font.h2, color: color.ink },
  link: { ...font.small, color: color.ink, fontWeight: '600', textDecorationLine: 'underline' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: color.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.xl, gap: space.lg, paddingBottom: space.xxxl },
});
