import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { color, font, radius } from '@/theme/tokens';

export function OtpInput({ value, onChange, length = 6, error }: { value: string; onChange: (v: string) => void; length?: number; error?: string }) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel="Código de aprobación de 6 dígitos">
        {Array.from({ length }, (_, i) => {
          const active = focused && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <View key={i} style={{ flex: 1, height: 52, borderRadius: radius.sm, borderWidth: active ? 1.5 : 1, borderColor: error ? color.sale : active ? color.ink : color.line, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={[font.h2, { fontVariant: ['tabular-nums'] }]}>{value[i] ?? ''}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput ref={ref} value={value} onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, length))} keyboardType="number-pad" maxLength={length}
        textContentType="oneTimeCode" autoComplete="sms-otp" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} caretHidden />
      {!!error && <Text style={[font.small, { color: color.sale }]}>{error}</Text>}
    </View>
  );
}
