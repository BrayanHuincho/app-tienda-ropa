import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { img } from '@/lib/img';
import { Button, EmptyState, ScreenHeader } from '@/components/ui';
import type { PaymentMethod } from '@/data/types';
import { STATUS_FLOW, StatusTimeline } from '@/features/orders/status-timeline';
import { SuccessCheck } from '@/features/orders/success-check';
import { money, useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

const PAY_LABEL: Record<PaymentMethod, string> = { tarjeta: 'Tarjeta', yape: 'Yape', pagoefectivo: 'PagoEfectivo', contraentrega: 'Contra entrega' };
const ADVANCE_MS = 8000;

export default function PedidoScreen() {
  const { id, nuevo } = useLocalSearchParams<{ id: string; nuevo?: string }>();
  const insets = useSafeAreaInsets();
  const order = useShop((s) => s.orders.find((o) => o.id === id));
  const updateOrder = useShop((s) => s.updateOrder);
  const fresh = nuevo === '1';

  useEffect(() => {
    if (!order || order.status === 'entregado') return;
    const t = setTimeout(() => {
      const i = STATUS_FLOW.findIndex((s) => s.id === order.status);
      updateOrder(order.id, { status: STATUS_FLOW[i + 1].id });
    }, ADVANCE_MS);
    return () => clearTimeout(t);
  }, [order?.id, order?.status, updateOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg }}>
        <ScreenHeader back title="Pedido" />
        <EmptyState icon="bag" title="Pedido no encontrado" actionLabel="Ver mis pedidos" onAction={() => router.replace('/(tabs)/cuenta')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      {fresh ? <View style={{ height: insets.top }} /> : <ScreenHeader back title={order.id} />}
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xl }}>
        {fresh && (
          <View style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.lg }}>
            <SuccessCheck />
            <Animated.Text entering={FadeInDown.delay(500)} style={[font.h1, { textAlign: 'center', marginTop: space.md }]}>¡Gracias por tu compra!</Animated.Text>
            <Animated.Text entering={FadeInDown.delay(650)} style={[font.body, { color: color.ink2 }]}>Pedido {order.id}</Animated.Text>
          </View>
        )}
        <View style={s.card}>
          <Text style={font.label}>Estado</Text>
          <StatusTimeline status={order.status} />
        </View>
        <View style={s.card}>
          <Text style={font.label}>Productos</Text>
          {order.items.map((l) => (
            <View key={`${l.productId}-${l.size}-${l.color}`} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
              <Image source={img(l.image, 200)} cachePolicy="memory-disk" recyclingKey={l.image} style={{ width: 48, height: 60, borderRadius: radius.sm, backgroundColor: color.surface2 }} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={[font.body, { fontWeight: '600' }]} numberOfLines={1}>{l.name}</Text>
                <Text style={[font.small, { color: color.ink2 }]}>{l.size} · {l.color} · x{l.qty}</Text>
              </View>
              <Text style={font.price}>{money(l.price * l.qty)}</Text>
            </View>
          ))}
          <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line }} />
          <Row label="Subtotal" value={money(order.subtotal)} />
          {order.discount > 0 && <Row label="Descuento" value={`- ${money(order.discount)}`} tint={color.sale} />}
          <Row label="Envío" value={order.shipping === 0 ? 'Gratis' : money(order.shipping)} />
          <Row label="Total" value={money(order.total)} bold />
        </View>
        <View style={s.card}>
          <Text style={font.label}>Entrega</Text>
          <Text style={[font.small, { color: color.ink2 }]}>{order.address}</Text>
          <Text style={[font.label, { marginTop: space.sm }]}>Pago</Text>
          <Text style={[font.small, { color: color.ink2 }]}>{PAY_LABEL[order.payment]} · {new Date(order.createdAt).toLocaleString('es-PE')}</Text>
        </View>
      </ScrollView>
      <View style={[s.footer, { paddingBottom: insets.bottom + space.md }]}>
        <Button title="Seguir comprando" variant="secondary" onPress={() => router.replace('/')} style={{ flex: 1 }} />
        <Button title="Ver mis pedidos" onPress={() => router.replace('/(tabs)/cuenta')} style={{ flex: 1 }} />
      </View>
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

const s = StyleSheet.create({
  card: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  footer: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderColor: color.line, backgroundColor: color.bg },
});
