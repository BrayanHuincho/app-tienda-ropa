import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { BRAND_NAME } from '@/theme/brand';
import { Icon } from '@/components/ui';
import { getProduct } from '@/data/catalog';
import type { CartItem } from '@/data/types';
import { money } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

export function ShareBag({ cart, total }: { cart: CartItem[]; total: number }) {
  const onShare = () => {
    const lines = cart
      .map((c) => {
        const p = getProduct(c.productId);
        return p ? `• ${p.name} (${c.size} · ${c.color}) x${c.qty} — ${money(p.price * c.qty)}` : '';
      })
      .filter(Boolean);
    Share.share({ message: `Mi bolsa en ${BRAND_NAME}:\n${lines.join('\n')}\nTotal: ${money(total)}` }).catch(() => {});
  };
  return (
    <Pressable onPress={onShare} style={s.card} accessibilityRole="button" accessibilityLabel="Compartir tu bolsa">
      <View style={s.icon}><Ionicons name="share-social-outline" size={20} color={color.ink} /></View>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>Compartir tu bolsa</Text>
        <Text style={s.text}>Envía tu selección a amigos o familia</Text>
      </View>
      <Icon name="chevron-right" size={18} color={color.ink3} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginHorizontal: space.lg, padding: space.md, borderRadius: radius.md, backgroundColor: color.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface2, alignItems: 'center', justifyContent: 'center' },
  title: { ...font.body, fontWeight: '600', color: color.ink },
  text: { ...font.small, color: color.ink2 },
});
