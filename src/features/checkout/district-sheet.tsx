import { useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui';
import { SHIPPING_ZONES } from '@/lib/shipping';
import { money } from '@/store/shop';
import { color, font, radius, space } from '@/theme/tokens';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function DistrictSheet({ visible, onClose, onSelect, selected }: { visible: boolean; onClose: () => void; onSelect: (d: string) => void; selected?: string }) {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const data = useMemo(() => SHIPPING_ZONES.filter((z) => norm(z.distrito).includes(norm(q.trim()))), [q]);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.backdrop} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.sheet, { paddingBottom: insets.bottom + space.md }]}>
        <View style={s.handle} />
        <Text style={[font.h2, { marginBottom: space.md }]}>Elige tu distrito</Text>
        <View style={s.search}>
          <Icon name="search" size={18} color={color.ink3} />
          <TextInput value={q} onChangeText={setQ} placeholder="Buscar distrito" placeholderTextColor={color.ink3} style={[font.body, { flex: 1, color: color.ink }]} autoCorrect={false} />
        </View>
        <FlatList
          data={data}
          keyExtractor={(z) => z.distrito}
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 420 }}
          ListEmptyComponent={<Text style={[font.body, { color: color.ink2, padding: space.lg }]}>Sin resultados. Por ahora solo enviamos a Lima y Callao.</Text>}
          renderItem={({ item }) => (
            <Pressable onPress={() => { onSelect(item.distrito); setQ(''); onClose(); }} style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={[font.body, { color: color.ink, fontWeight: item.distrito === selected ? '700' : '400' }]}>{item.distrito}</Text>
                <Text style={[font.small, { color: color.ink3 }]}>{item.provincia} · {item.etaDays === 1 ? '24 h' : `${item.etaDays} días`}</Text>
              </View>
              <Text style={[font.small, { color: color.ink2 }]}>{money(item.price)}</Text>
              {item.distrito === selected && <Icon name="check" size={18} />}
            </Pressable>
          )}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.lg },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.line, marginBottom: space.md },
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: color.surface2, borderRadius: radius.md, paddingHorizontal: space.md, height: 44, marginBottom: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line },
});
