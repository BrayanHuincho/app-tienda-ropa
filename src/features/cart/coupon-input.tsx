import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Button, Icon } from '@/components/ui';
import { findCoupon } from '@/data/catalog';
import { useShop } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

export function CouponInput() {
  const coupon = useShop((s) => s.coupon);
  const setCoupon = useShop((s) => s.setCoupon);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    if (!code.trim()) return;
    const c = findCoupon(code);
    if (!c) {
      setError('Cupón no válido o vencido');
      return;
    }
    setCoupon(c);
    setCode('');
    setError(null);
  };

  if (coupon) {
    return (
      <Animated.View entering={FadeIn} exiting={FadeOut} style={s.applied}>
        <Icon name="check" size={18} color={color.ok} />
        <View style={{ flex: 1 }}>
          <Text style={s.code}>{coupon.code}</Text>
          <Text style={s.label}>{coupon.label}</Text>
        </View>
        <Pressable onPress={() => setCoupon(null)} hitSlop={10} accessibilityLabel="Quitar cupón">
          <Text style={s.remove}>Quitar</Text>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={FadeIn} style={{ gap: space.xs }}>
      <View style={s.row}>
        <TextInput
          value={code}
          onChangeText={(t) => { setCode(t); if (error) setError(null); }}
          onSubmitEditing={apply}
          placeholder="Código de cupón"
          placeholderTextColor={color.ink3}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="done"
          style={[s.input, !!error && { borderColor: color.sale }]}
        />
        <Button title="Aplicar" variant="secondary" onPress={apply} disabled={!code.trim()} />
      </View>
      {!!error && <Animated.Text entering={FadeIn} style={s.error}>{error}</Animated.Text>}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  input: { flex: 1, height: 48, borderRadius: radius.pill, paddingHorizontal: space.lg, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, fontSize: 15, color: color.ink, letterSpacing: 1 },
  error: { ...font.small, color: color.sale, paddingLeft: space.lg },
  applied: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: 'rgba(31,157,85,0.08)' },
  code: { ...font.label, color: color.ink },
  label: { ...font.small, color: color.ink2, marginTop: 2 },
  remove: { ...font.small, color: color.ink, fontWeight: '600', textDecorationLine: 'underline' },
});
