import { StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { color, font, radius, space } from '@/theme/tokens';

export function Field({ label, error, containerStyle, ...props }: TextInputProps & { label: string; error?: string; containerStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      <Text style={[font.label, { color: color.ink2, fontSize: 11 }]}>{label}</Text>
      <TextInput placeholderTextColor={color.ink3} accessibilityLabel={label} {...props} style={[s.input, error ? { borderColor: color.sale } : null]} />
      {!!error && <Text style={[font.small, { color: color.sale }]}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  input: { fontSize: 15, color: color.ink, backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, borderRadius: radius.md, paddingHorizontal: space.md, height: 48 },
});
