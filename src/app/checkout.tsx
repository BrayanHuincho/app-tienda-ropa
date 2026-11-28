import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { img } from '@/lib/img';
import { Button, EmptyState, Icon, ScreenHeader } from '@/components/ui';
import { getProduct } from '@/data/catalog';
import type { Order, PaymentMethod } from '@/data/types';
import { CardPreview } from '@/features/checkout/card-preview';
import { formatCardNumber, formatExpiry, validateCard } from '@/features/checkout/card';
import { DistrictSheet } from '@/features/checkout/district-sheet';
import { Field } from '@/features/checkout/field';
import { OtpInput } from '@/features/checkout/otp-input';
import { CardBrandsRow, PaymentLogo, type LogoName } from '@/features/checkout/payment-logos';
import { StepIndicator } from '@/features/checkout/step-indicator';
import { FREE_SHIPPING_FROM, findZone, shippingPriceFor } from '@/lib/shipping';
import { money, useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

const STEPS = ['Entrega', 'Pago', 'Resumen'];
const STORE_ADDRESS = 'Tienda Miraflores — Av. Larco 345 (L–S 10:00–21:00)';
const allowsCOD = (d: string) => (findZone(d)?.etaDays ?? 99) <= 2;

const PAY: { id: PaymentMethod; title: string; sub: string; logo: LogoName }[] = [
  { id: 'tarjeta', title: 'Tarjeta de crédito o débito', sub: 'Visa, Mastercard, Amex y Diners', logo: 'visa' },
  { id: 'yape', title: 'Yape', sub: 'Aprueba con tu código de 6 dígitos', logo: 'yape' },
  { id: 'pagoefectivo', title: 'PagoEfectivo', sub: 'Recibirás un código CIP', logo: 'pagoefectivo' },
  { id: 'contraentrega', title: 'Contra entrega', sub: 'Efectivo o POS al recibir', logo: 'cash' },
];

const newOrderId = () => `PED-${Math.floor(1000 + Math.random() * 9000)}`;
const nowMs = () => Date.now();

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { cart, coupon, addOrder, clearCart } = useShop(useShallow((st) => ({ cart: st.cart, coupon: st.coupon, addOrder: st.addOrder, clearCart: st.clearCart })));
  const [step, setStep] = useState(0);

  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [form, setForm] = useState({ nombre: '', celular: '', distrito: '', direccion: '', referencia: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sheet, setSheet] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };

  const [pay, setPay] = useState<PaymentMethod>('tarjeta');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [yape, setYape] = useState({ celular: '', codigo: '' });
  const [loading, setLoading] = useState(false);

  const lines = useMemo(() => cart.map((c) => {
    const p = getProduct(c.productId);
    return { ...c, name: p?.name ?? 'Producto', price: p?.price ?? 0, image: p?.images[0] ?? '' };
  }), [cart]);
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const discount = coupon ? Math.round(subtotal * coupon.percent) / 100 : 0;
  const shipping = mode === 'pickup' || !form.distrito ? 0 : shippingPriceFor(form.distrito, subtotal);
  const total = Math.max(0, subtotal - discount + shipping);
  const codOk = mode === 'pickup' || allowsCOD(form.distrito);

  if (!cart.length && !loading) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg }}>
        <ScreenHeader back title="Checkout" />
        <EmptyState icon="bag" title="Tu bolsa está vacía" text="Agrega productos para continuar." actionLabel="Ir a la tienda" onAction={() => router.replace('/')} />
      </View>
    );
  }

  const validateDelivery = () => {
    const e: Record<string, string> = {};
    if (form.nombre.trim().length < 3) e.nombre = 'Ingresa tu nombre completo';
    if (!/^9\d{8}$/.test(form.celular)) e.celular = 'Celular de 9 dígitos que empiece con 9';
    if (mode === 'delivery') {
      if (!form.distrito) e.distrito = 'Elige un distrito';
      if (form.direccion.trim().length < 5) e.direccion = 'Ingresa tu dirección';
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const validatePay = () => {
    let e: Record<string, string> = {};
    if (pay === 'tarjeta') e = validateCard(card);
    if (pay === 'yape') {
      if (!/^9\d{8}$/.test(yape.celular)) e.yCel = 'Celular Yape inválido';
      if (!/^\d{6}$/.test(yape.codigo)) e.yCod = 'Código de 6 dígitos';
    }
    if (pay === 'contraentrega' && !codOk) e.pay = 'Contra entrega no disponible en tu distrito';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => {
    if (step === 0 && validateDelivery()) {
      if (pay === 'contraentrega' && !codOk) setPay('tarjeta');
      setStep(1);
    } else if (step === 1 && validatePay()) setStep(2);
  };
  const back = () => (step > 0 ? setStep(step - 1) : router.back());

  const placeOrder = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    const id = newOrderId();
    const address = mode === 'pickup'
      ? `Recojo en tienda: ${STORE_ADDRESS}`
      : `${form.direccion}, ${form.distrito}${form.referencia ? ` (Ref: ${form.referencia})` : ''}`;
    const order: Order = {
      id, items: lines, subtotal, shipping, discount, total,
      status: 'pagado', createdAt: nowMs(), address: `${form.nombre} · ${form.celular} — ${address}`, payment: pay,
    };
    addOrder(order);
    router.replace({ pathname: '/pedido/[id]', params: { id, nuevo: '1' } });
    clearCart();
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScreenHeader back onBack={back} title="Checkout" />
      <StepIndicator steps={STEPS} step={step} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxxl }} keyboardShouldPersistTaps="handled">
          {step === 0 && (
            <Animated.View key="s0" entering={FadeInRight} exiting={FadeOutLeft} style={{ gap: space.lg }}>
              <View style={st.toggle}>
                {(['delivery', 'pickup'] as const).map((m) => (
                  <Pressable key={m} onPress={() => setMode(m)} style={[st.toggleItem, mode === m && st.toggleOn]} accessibilityRole="button" accessibilityState={{ selected: mode === m }}>
                    <Text style={[font.body, { fontWeight: '600', color: mode === m ? color.white : color.ink }]}>{m === 'delivery' ? 'Delivery' : 'Recojo en tienda'}</Text>
                  </Pressable>
                ))}
              </View>
              <Field label="Nombre completo" value={form.nombre} onChangeText={set('nombre')} error={errors.nombre} autoComplete="name" placeholder="María Pérez" />
              <Field label="Celular" value={form.celular} onChangeText={(v) => set('celular')(v.replace(/\D/g, '').slice(0, 9))} error={errors.celular} keyboardType="phone-pad" placeholder="987654321" />
              {mode === 'delivery' ? (
                <>
                  <View style={{ gap: 6 }}>
                    <Text style={[font.label, { color: color.ink2, fontSize: 11 }]}>Distrito</Text>
                    <Pressable onPress={() => setSheet(true)} style={[st.picker, !!errors.distrito && { borderColor: color.sale }]} accessibilityRole="button" accessibilityLabel="Elegir distrito">
                      <Text style={[font.body, { flex: 1, color: form.distrito ? color.ink : color.ink3 }]}>{form.distrito || 'Selecciona tu distrito'}</Text>
                      {!!form.distrito && <Text style={[font.small, { color: color.ink2 }]}>{shipping === 0 ? 'Gratis' : money(shipping)}</Text>}
                      <Icon name="chevron-right" size={18} color={color.ink3} />
                    </Pressable>
                    {!!errors.distrito && <Text style={[font.small, { color: color.sale }]}>{errors.distrito}</Text>}
                  </View>
                  <Field label="Dirección" value={form.direccion} onChangeText={set('direccion')} error={errors.direccion} placeholder="Av. / Calle, número, dpto." />
                  <Field label="Referencia (opcional)" value={form.referencia} onChangeText={set('referencia')} placeholder="Frente al parque…" />
                  <Text style={[font.small, { color: subtotal >= FREE_SHIPPING_FROM ? color.ok : color.ink2 }]}>
                    {subtotal >= FREE_SHIPPING_FROM ? '¡Tienes envío gratis!' : `Envío gratis desde ${money(FREE_SHIPPING_FROM)}. Te faltan ${money(FREE_SHIPPING_FROM - subtotal)}.`}
                  </Text>
                </>
              ) : (
                <View style={st.card}>
                  <Icon name="home" />
                  <View style={{ flex: 1 }}>
                    <Text style={[font.body, { fontWeight: '600' }]}>Recoge gratis en tienda</Text>
                    <Text style={[font.small, { color: color.ink2 }]}>{STORE_ADDRESS}. Listo en 24 h; te avisamos por WhatsApp.</Text>
                  </View>
                </View>
              )}
            </Animated.View>
          )}

          {step === 1 && (
            <Animated.View key="s1" entering={FadeInRight} exiting={FadeOutLeft} style={{ gap: space.md }}>
              {PAY.map((p) => {
                const disabled = p.id === 'contraentrega' && !codOk;
                const on = pay === p.id;
                return (
                  <Pressable key={p.id} disabled={disabled} onPress={() => { setPay(p.id); setErrors({}); }} style={[st.method, on && st.methodOn, disabled && { opacity: 0.4 }]} accessibilityRole="radio" accessibilityState={{ checked: on, disabled }} accessibilityLabel={p.title}>
                    <View style={{ width: 52, alignItems: 'center' }}>
                      {p.id === 'tarjeta' ? <Icon name="card" size={26} /> : <PaymentLogo name={p.logo} height={30} style={p.id === 'pagoefectivo' ? { width: 52 } : undefined} />}
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={[font.body, { fontWeight: '600' }]}>{p.title}</Text>
                      <Text style={[font.small, { color: color.ink2 }]}>{disabled ? 'No disponible en tu distrito' : p.sub}</Text>
                      {p.id === 'tarjeta' && <View style={{ marginTop: 4 }}><CardBrandsRow height={20} /></View>}
                      {p.id === 'yape' && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <Text style={[font.small, { color: color.ink3, fontSize: 12 }]}>También desde</Text>
                          <PaymentLogo name="plin" height={18} />
                        </View>
                      )}
                    </View>
                    <View style={[st.radio, on && { borderColor: color.ink }]}>{on && <View style={st.radioIn} />}</View>
                  </Pressable>
                );
              })}
              {!!errors.pay && <Text style={[font.small, { color: color.sale }]}>{errors.pay}</Text>}

              {pay === 'tarjeta' && (
                <View style={{ gap: space.md, marginTop: space.sm }}>
                  <CardPreview number={card.number} name={card.name} expiry={card.expiry} />
                  <Field label="Número de tarjeta" value={card.number} onChangeText={(v) => setCard((c) => ({ ...c, number: formatCardNumber(v) }))} error={errors.number} keyboardType="number-pad" placeholder="4111 1111 1111 1111" autoComplete="cc-number" />
                  <Field label="Titular" value={card.name} onChangeText={(v) => setCard((c) => ({ ...c, name: v }))} error={errors.name} autoCapitalize="characters" autoComplete="cc-name" />
                  <View style={{ flexDirection: 'row', gap: space.md }}>
                    <Field containerStyle={{ flex: 1 }} label="Vence (MM/AA)" value={card.expiry} onChangeText={(v) => setCard((c) => ({ ...c, expiry: formatExpiry(v) }))} error={errors.expiry} keyboardType="number-pad" placeholder="08/29" />
                    <Field containerStyle={{ flex: 1 }} label="CVV" value={card.cvv} onChangeText={(v) => setCard((c) => ({ ...c, cvv: v.replace(/\D/g, '').slice(0, 4) }))} error={errors.cvv} keyboardType="number-pad" secureTextEntry placeholder="123" />
                  </View>
                </View>
              )}
              {pay === 'yape' && (
                <View style={[st.info, { gap: space.md }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                    <PaymentLogo name="yape" height={34} />
                    <Text style={[font.body, { fontWeight: '600', flex: 1 }]}>Cómo pagar con Yape</Text>
                  </View>
                  <Text style={[font.small, { color: color.ink2, lineHeight: 20 }]}>1. Abre Yape y toca “Código de aprobación”.{'\n'}2. Copia el código de 6 dígitos (vence en 2 min).{'\n'}3. Ingresa tu celular Yape y el código aquí.</Text>
                  <Field label="Celular Yape" value={yape.celular} onChangeText={(v) => setYape((y) => ({ ...y, celular: v.replace(/\D/g, '').slice(0, 9) }))} error={errors.yCel} keyboardType="phone-pad" placeholder="987654321" />
                  <Text style={[font.label, { color: color.ink2, fontSize: 11 }]}>Código de aprobación</Text>
                  <OtpInput value={yape.codigo} onChange={(v) => setYape((y) => ({ ...y, codigo: v }))} error={errors.yCod} />
                </View>
              )}
              {pay === 'pagoefectivo' && (
                <View style={[st.info, { gap: space.sm }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                    <PaymentLogo name="pagoefectivo" height={30} />
                    <Text style={[font.body, { fontWeight: '600', flex: 1 }]}>Recibirás un código CIP</Text>
                  </View>
                  <Text style={[font.small, { color: color.ink2 }]}>Págalo en banca móvil (BCP, BBVA, Interbank, Scotiabank) o en agentes y bodegas en las próximas 24 h. Despachamos al confirmar el pago.</Text>
                </View>
              )}
              {pay === 'contraentrega' && (
                <View style={[st.info, { flexDirection: 'row', alignItems: 'center', gap: space.md }]}>
                  <PaymentLogo name="cash" height={30} />
                  <Text style={[font.small, { color: color.ink2, flex: 1 }]}>Paga en efectivo o con POS al recibir tu pedido. Ten el monto exacto: {money(total)}.</Text>
                </View>
              )}
              <View style={st.trust}>
                <Ionicons name="lock-closed" size={13} color={color.ink2} />
                <Text style={[font.small, { color: color.ink2, fontSize: 12 }]}>Pago 100% seguro · procesado por Mercado Pago</Text>
              </View>
            </Animated.View>
          )}

          {step === 2 && (
            <Animated.View key="s2" entering={FadeInRight} exiting={FadeOutLeft} style={{ gap: space.lg }}>
              <View style={st.card2}>
                {lines.map((l) => (
                  <View key={`${l.productId}-${l.size}-${l.color}`} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                    <Image source={img(l.image, 200)} cachePolicy="memory-disk" recyclingKey={l.image} style={{ width: 56, height: 70, borderRadius: radius.sm, backgroundColor: color.surface2 }} contentFit="cover" />
                    <View style={{ flex: 1 }}>
                      <Text style={[font.body, { fontWeight: '600' }]} numberOfLines={1}>{l.name}</Text>
                      <Text style={[font.small, { color: color.ink2 }]}>{l.size} · {l.color} · x{l.qty}</Text>
                    </View>
                    <Text style={font.price}>{money(l.price * l.qty)}</Text>
                  </View>
                ))}
              </View>
              <View style={st.card2}>
                <Text style={font.label}>{mode === 'pickup' ? 'Recojo' : 'Entrega'}</Text>
                <Text style={[font.small, { color: color.ink2 }]}>{form.nombre} · {form.celular}{'\n'}{mode === 'pickup' ? STORE_ADDRESS : `${form.direccion}, ${form.distrito}`}</Text>
                <Text style={[font.label, { marginTop: space.sm }]}>Pago</Text>
                <Text style={[font.small, { color: color.ink2 }]}>{PAY.find((p) => p.id === pay)?.title}{pay === 'tarjeta' ? ` •••• ${card.number.slice(-4)}` : ''}</Text>
              </View>
              <View style={st.card2}>
                <Row label="Subtotal" value={money(subtotal)} />
                {discount > 0 && <Row label={`Descuento${coupon ? ` (${coupon.code})` : ''}`} value={`- ${money(discount)}`} tint={color.sale} />}
                <Row label="Envío" value={shipping === 0 ? 'Gratis' : money(shipping)} />
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line }} />
                <Row label="Total" value={money(total)} bold />
              </View>
            </Animated.View>
          )}
        </ScrollView>
        <View style={[st.footer, { paddingBottom: insets.bottom + space.md }]}>
          {step < 2
            ? <Button title="Continuar" onPress={next} size="lg" fullWidth />
            : <Button title={`Pagar ${money(total)}`} onPress={placeOrder} loading={loading} size="lg" fullWidth icon="card" />}
        </View>
      </KeyboardAvoidingView>
      <DistrictSheet visible={sheet} onClose={() => setSheet(false)} selected={form.distrito} onSelect={(d) => set('distrito')(d)} />
    </View>
  );
}

function Row({ label, value, bold, tint }: { label: string; value: string; bold?: boolean; tint?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={[bold ? font.h2 : font.body, { color: tint ?? (bold ? color.ink : color.ink2) }]}>{label}</Text>
      <Text style={[bold ? font.h2 : font.body, { color: tint ?? color.ink }]}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  toggle: { flexDirection: 'row', backgroundColor: color.surface2, borderRadius: radius.pill, padding: 4 },
  toggleItem: { flex: 1, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  toggleOn: { backgroundColor: color.ink },
  picker: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 48, borderWidth: 1, borderColor: color.line, borderRadius: radius.md, paddingHorizontal: space.md, backgroundColor: color.surface },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface },
  card2: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  info: { padding: space.lg, borderRadius: radius.md, backgroundColor: color.surface2, gap: space.xs },
  method: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface },
  methodOn: { borderColor: color.ink, borderWidth: 1.5, backgroundColor: '#F6F5F1' },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: space.sm },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: color.ink3, alignItems: 'center', justifyContent: 'center' },
  radioIn: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.ink },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderColor: color.line, backgroundColor: color.bg },
});
