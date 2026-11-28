import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { OrderStatus } from '@/data/types';
import { Icon } from '@/components/ui';
import { color, font, radius, space } from '@/theme/tokens';

export const STATUS_FLOW: { id: OrderStatus; label: string; hint: string }[] = [
  { id: 'pagado', label: 'Pagado', hint: 'Recibimos tu pedido' },
  { id: 'preparando', label: 'Preparando', hint: 'Estamos empacando tu pedido' },
  { id: 'en_camino', label: 'En camino', hint: 'El motorizado va hacia ti' },
  { id: 'entregado', label: 'Entregado', hint: '¡Disfruta tu compra!' },
];

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const cur = STATUS_FLOW.findIndex((s) => s.id === status);
  return (
    <View>
      {STATUS_FLOW.map((st, i) => {
        const done = i <= cur;
        return (
          <View key={st.id} style={s.row}>
            <View style={{ alignItems: 'center' }}>
              <View style={[s.dot, done && { backgroundColor: color.ink, borderColor: color.ink }, i === cur && s.current]}>
                {done && <Icon name="check" size={12} color={color.white} />}
              </View>
              {i < STATUS_FLOW.length - 1 && <View style={[s.line, i < cur && { backgroundColor: color.ink }]} />}
            </View>
            <View style={{ flex: 1, paddingBottom: space.lg }}>
              <Text style={[font.body, { color: done ? color.ink : color.ink3, fontWeight: i === cur ? '700' : '400' }]}>{st.label}</Text>
              {i === cur && <Animated.Text key={status} entering={FadeIn} style={[font.small, { color: color.ink2 }]}>{st.hint}</Animated.Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  dot: { width: 22, height: 22, borderRadius: radius.pill, borderWidth: 2, borderColor: color.ink3, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  current: { transform: [{ scale: 1.15 }], shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, elevation: 3 },
  line: { width: 2, flex: 1, minHeight: 20, backgroundColor: color.surface2 },
});
