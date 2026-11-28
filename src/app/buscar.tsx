import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, Platform } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Chip, EmptyState, Icon, IconButton, ProductCard } from '@/components/ui';
import { categories, search } from '@/data/catalog';
import type { CategoryId, Product } from '@/data/types';
import { countActive, EMPTY_FILTERS, POPULAR, SORT_LABELS, SORTS, toSearchFilters, useDebounced, type FilterState } from '@/features/search/constants';
import { FilterSheet } from '@/features/search/filter-sheet';
import { useRecentSearches } from '@/features/search/recent-store';
import { color, font, radius, space } from '@/theme/tokens';

const PAD = space.lg;
const GAP = space.md;

export default function BuscarScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ category?: string; q?: string; sale?: string; sort?: string }>();
  const [query, setQuery] = useState(typeof params.q === 'string' ? params.q : '');
  const [category, setCategory] = useState<CategoryId | undefined>(undefined);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sheet, setSheet] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const { recent, add, remove, clear } = useRecentSearches();

  useEffect(() => {
    const c = params.category;
    if (typeof c === 'string' && categories.some((x) => x.id === c)) setCategory(c as CategoryId);
  }, [params.category]);

  useEffect(() => {
    setSaleOnly(params.sale === '1' || params.sale === 'true');
  }, [params.sale]);

  useEffect(() => {
    const s = params.sort;
    if (typeof s === 'string' && (SORTS as string[]).includes(s)) setFilters((f) => ({ ...f, sort: s as FilterState['sort'] }));
  }, [params.sort]);

  const debounced = useDebounced(query.trim(), 250);
  const run = useCallback(
    (f: FilterState) => {
      const r = search(debounced, toSearchFilters(f, category));
      return saleOnly ? r.filter((p) => p.compareAt != null && p.compareAt > p.price) : r;
    },
    [debounced, category, saleOnly],
  );
  const results = useMemo(() => run(filters), [run, filters]);
  const countFor = useCallback((f: FilterState) => run(f).length, [run]);

  useEffect(() => {
    if (debounced.length >= 3) {
      const t = setTimeout(() => add(debounced), 1200);
      return () => clearTimeout(t);
    }
  }, [debounced, add]);

  const active = countActive(filters);
  const showDiscovery = query.length === 0 && !category && active === 0 && !saleOnly;
  const cardW = (width - PAD * 2 - GAP) / 2;

  const cycleSort = () => {
    const i = SORTS.indexOf(filters.sort);
    setFilters({ ...filters, sort: SORTS[(i + 1) % SORTS.length] });
  };
  const pick = (q: string) => {
    setQuery(q);
    add(q);
    Keyboard.dismiss();
  };
  const resetAll = () => {
    setQuery('');
    setCategory(undefined);
    setFilters(EMPTY_FILTERS);
    setSaleOnly(false);
  };

  const header = (
    <View>
      <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
        <View style={styles.titleRow}>
          <IconButton name="back" accessibilityLabel="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <Text style={font.h1}>Buscar</Text>
        </View>
        <View style={styles.inputWrap}>
          <Icon name="search" size={20} color={color.ink3} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => add(query)}
            placeholder="Prendas, marcas, estilos…"
            placeholderTextColor={color.ink3}
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
          {query.length > 0 && (
            <Pressable hitSlop={10} onPress={() => setQuery('')} accessibilityLabel="Borrar búsqueda" style={styles.clearBtn}>
              <Icon name="close" size={14} color={color.white} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
        <Chip label="Todo" selected={!category} onPress={() => setCategory(undefined)} />
        <Chip label="Ofertas" selected={saleOnly} onPress={() => setSaleOnly(!saleOnly)} />
        {categories.map((c) => (
          <Chip key={c.id} label={c.name} selected={category === c.id} onPress={() => setCategory(category === c.id ? undefined : c.id)} />
        ))}
      </ScrollView>

      {showDiscovery && (
        <Animated.View entering={FadeIn.duration(250)} style={styles.discovery}>
          {recent.length > 0 && (
            <View style={styles.block}>
              <View style={styles.blockHead}>
                <Text style={styles.label}>Búsquedas recientes</Text>
                <Pressable hitSlop={8} onPress={clear}>
                  <Text style={styles.link}>Borrar</Text>
                </Pressable>
              </View>
              {recent.map((r) => (
                <View key={r} style={styles.recentRow}>
                  <Pressable style={styles.recentMain} onPress={() => pick(r)}>
                    <Icon name="search" size={16} color={color.ink3} />
                    <Text style={font.body} numberOfLines={1}>{r}</Text>
                  </Pressable>
                  <Pressable hitSlop={10} onPress={() => remove(r)} accessibilityLabel={`Quitar ${r}`}>
                    <Icon name="close" size={16} color={color.ink3} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
          <View style={styles.block}>
            <Text style={[styles.label, { marginBottom: space.md }]}>Populares</Text>
            <View style={styles.wrap}>
              {POPULAR.map((p) => (
                <Chip key={p} label={p} onPress={() => pick(p)} />
              ))}
            </View>
          </View>
        </Animated.View>
      )}

      <View style={styles.toolbar}>
        <Text style={styles.count}>
          {results.length} {results.length === 1 ? 'producto' : 'productos'}
        </Text>
        <View style={styles.tools}>
          <Pressable onPress={cycleSort} style={styles.sortBtn} accessibilityLabel="Cambiar orden">
            <Text style={styles.sortText}>{SORT_LABELS[filters.sort]}</Text>
            <Icon name="chevron-right" size={14} color={color.ink2} />
          </Pressable>
          <Pressable onPress={() => setSheet(true)} style={[styles.filterBtn, active > 0 && styles.filterBtnOn]} accessibilityLabel="Filtrar">
            <Icon name="filter" size={16} color={active > 0 ? color.white : color.ink} />
            <Text style={[styles.filterText, active > 0 && { color: color.white }]}>Filtrar</Text>
            {active > 0 && (
              <View style={styles.badge}>
                <Badge count={active} />
              </View>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 30).duration(220)} style={{ width: cardW }}>
      <ProductCard product={item} width={cardW} priority={index < 4} />
    </Animated.View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={results}
        key={`${debounced}|${category}|${saleOnly}|${JSON.stringify(filters)}`}
        keyExtractor={(p) => p.id}
        numColumns={2}
        renderItem={renderItem}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        ListHeaderComponent={header}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: PAD }}
        contentContainerStyle={{ paddingBottom: insets.bottom + space.xl, rowGap: space.xl }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title="Sin resultados"
            text={debounced ? `No encontramos nada para “${debounced}”. Prueba con otra palabra o quita filtros.` : 'Ningún producto coincide con estos filtros.'}
            actionLabel="Limpiar búsqueda"
            onAction={resetAll}
          />
        }
      />
      <FilterSheet
        visible={sheet}
        value={filters}
        onClose={() => setSheet(false)}
        onApply={(f) => {
          setFilters(f);
          setSheet(false);
        }}
        countFor={countFor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  top: { paddingHorizontal: PAD, gap: space.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 48, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: color.surface2 },
  input: { flex: 1, ...font.body, color: color.ink, paddingVertical: 0 },
  clearBtn: { width: 22, height: 22, borderRadius: 11, backgroundColor: color.ink3, alignItems: 'center', justifyContent: 'center' },
  catRow: { paddingHorizontal: PAD, paddingVertical: space.lg, gap: space.sm },
  discovery: { paddingHorizontal: PAD, gap: space.xl, paddingBottom: space.lg },
  block: {},
  blockHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.xs },
  label: { ...font.label, color: color.ink2 },
  link: { ...font.small, color: color.ink2, textDecorationLine: 'underline' },
  recentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  recentMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingBottom: space.md },
  count: { ...font.small, color: color.ink2 },
  tools: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: space.sm, height: 36 },
  sortText: { ...font.small, fontWeight: '600', color: color.ink },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, height: 36, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line, backgroundColor: color.surface },
  filterBtnOn: { backgroundColor: color.ink, borderColor: color.ink },
  filterText: { ...font.small, fontWeight: '600', color: color.ink },
  badge: { position: 'absolute', top: -6, right: -6 },
});
