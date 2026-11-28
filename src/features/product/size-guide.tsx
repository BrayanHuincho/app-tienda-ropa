import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/ui';
import { color, font, radius, space } from '@/theme/tokens';

const HEAD = ['Talla', 'Pecho', 'Cintura', 'Cadera'];
const ROWS = [
  ['XS', '80–84', '62–66', '86–90'],
  ['S', '84–88', '66–70', '90–94'],
  ['M', '88–94', '70–76', '94–100'],
  ['L', '94–100', '76–82', '100–106'],
  ['XL', '100–106', '82–88', '106–112'],
];

export function SizeGuide({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.header}>
          <Text style={font.h2}>Guía de tallas</Text>
          <IconButton name="close" onPress={onClose} accessibilityLabel="Cerrar" />
        </View>
        <Text style={[font.small, { color: color.ink2, marginBottom: space.lg }]}>Medidas del cuerpo en centímetros.</Text>
        <View style={styles.table}>
          {[HEAD, ...ROWS].map((r, i) => (
            <View key={i} style={[styles.row, i === 0 && { backgroundColor: color.surface2 }]}>
              {r.map((c, j) => <Text key={j} style={[font.small, styles.cell, (i === 0 || j === 0) && { fontWeight: '600' }]}>{c}</Text>)}
            </View>
          ))}
        </View>
        <Text style={[font.small, { color: color.ink3, marginTop: space.md }]}>Si estás entre dos tallas, elige la mayor.</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { backgroundColor: color.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.xs },
  table: { borderRadius: radius.md, borderWidth: 1, borderColor: color.line, overflow: 'hidden' },
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  cell: { flex: 1, paddingVertical: space.md, textAlign: 'center', color: color.ink },
});
