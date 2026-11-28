import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip } from '@/components/ui';
import { allColors, allSizes } from '@/data/catalog';
import { color, font, radius, space } from '@/theme/tokens';
import { EMPTY_FILTERS, PRICE_PRESETS, SORT_LABELS, SORTS, type FilterState } from './constants';

interface Props {
  visible: boolean;
  value: FilterState;
  onClose: () => void;
  onApply: (f: FilterState) => void;
  countFor: (f: FilterState) => number;
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
const SPRING = { damping: 24, stiffness: 240 };

export function FilterSheet({ visible, value, onClose, onApply, countFor }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(value);
  const [mounted, setMounted] = useState(visible);
  const sheetH = Math.min(height * 0.85, 720);
  const y = useSharedValue(sheetH);

  useEffect(() => {
    if (visible) {
      setDraft(value);
      setMounted(true);
      y.value = sheetH;
      y.value = withSpring(0, SPRING);
    } else {
      y.value = withTiming(sheetH, { duration: 220, easing: Easing.in(Easing.quad) }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((e) => {
      y.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > sheetH * 0.25 || e.velocityY > 900) runOnJS(onClose)();
      else y.set(withSpring(0, SPRING));
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: 0.45 * (1 - y.value / sheetH) }));

  if (!mounted) return null;
  const n = countFor(draft);

  return (
    <Modal transparent visible statusBarTranslucent onRequestClose={onClose} animationType="none">
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Cerrar filtros" />
        </Animated.View>
        <Animated.View style={[styles.sheet, { height: sheetH }, sheetStyle]}>
          <GestureDetector gesture={pan}>
            <View style={styles.header}>
              <View style={styles.grabber} />
              <View style={styles.headRow}>
                <Text style={font.h2}>Filtrar</Text>
                <Pressable hitSlop={10} onPress={() => setDraft({ ...EMPTY_FILTERS })}>
                  <Text style={styles.clear}>Limpiar</Text>
                </Pressable>
              </View>
            </View>
          </GestureDetector>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Ordenar por</Text>
            <View style={styles.wrap}>
              {SORTS.map((s) => (
                <Chip key={s} label={SORT_LABELS[s]} selected={draft.sort === s} onPress={() => setDraft({ ...draft, sort: s })} />
              ))}
            </View>

            <Text style={styles.label}>Talla</Text>
            <View style={styles.wrap}>
              {allSizes.map((s) => (
                <Chip key={s} label={s} selected={draft.sizes.includes(s)} onPress={() => setDraft({ ...draft, sizes: toggle(draft.sizes, s) })} style={styles.sizeChip} />
              ))}
            </View>

            <Text style={styles.label}>Color</Text>
            <View style={styles.wrap}>
              {allColors.map((c) => {
                const on = draft.colors.includes(c.name);
                return (
                  <Pressable
                    key={c.name}
                    onPress={() => setDraft({ ...draft, colors: toggle(draft.colors, c.name) })}
                    style={styles.swatch}
                    accessibilityRole="button"
                    accessibilityLabel={c.name}
                    accessibilityState={{ selected: on }}>
                    <View style={[styles.ring, { borderColor: on ? color.ink : 'transparent' }]}>
                      <View style={[styles.dot, { backgroundColor: c.hex }]} />
                    </View>
                    <Text style={[styles.swatchText, on && { color: color.ink }]} numberOfLines={1}>{c.name}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Precio</Text>
            <View style={styles.wrap}>
              {PRICE_PRESETS.map((p) => (
                <Chip key={p.id} label={p.label} selected={draft.price === p.id} onPress={() => setDraft({ ...draft, price: draft.price === p.id ? null : p.id })} />
              ))}
            </View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
            <Button
              title={n === 0 ? 'Sin resultados' : `Ver ${n} ${n === 1 ? 'resultado' : 'resultados'}`}
              disabled={n === 0}
              fullWidth
              size="lg"
              onPress={() => onApply(draft)}
            />
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#000' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: color.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, overflow: 'hidden' },
  header: { paddingHorizontal: space.xl, paddingBottom: space.sm },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(17,17,17,0.15)', marginTop: space.sm, marginBottom: space.md },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clear: { ...font.small, color: color.ink2, fontWeight: '600', textDecorationLine: 'underline' },
  body: { paddingHorizontal: space.xl, paddingBottom: space.xl },
  label: { ...font.label, color: color.ink2, marginTop: space.xl, marginBottom: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  sizeChip: { minWidth: 56, justifyContent: 'center' },
  swatch: { width: 64, alignItems: 'center', gap: space.xs },
  ring: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.15)' },
  swatchText: { fontSize: 11, color: color.ink3 },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line, backgroundColor: color.surface },
});
