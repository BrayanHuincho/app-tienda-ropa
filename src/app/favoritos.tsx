import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenHeader } from '@/components/ui';
import { getProduct } from '@/data/catalog';
import type { Product } from '@/data/types';
import { FavoritesGrid } from '@/features/favorites/favorites-grid';
import { useShop } from '@/store/shop';
import { color, font, space } from '@/theme/tokens';

export default function FavoritosScreen() {
  const insets = useSafeAreaInsets();
  const favorites = useShop((s) => s.favorites);
  const items = favorites.map((id) => getProduct(id)).filter((p): p is Product => !!p);

  if (items.length === 0) {
    return (
      <View style={s.screen}>
        <ScreenHeader title="Favoritos" back />
        <View style={{ flex: 1, paddingBottom: insets.bottom }}>
          <EmptyState icon="heart" title="Aún no tienes favoritos" text="Toca el corazón en cualquier prenda para guardarla aquí."
            actionLabel="Explorar tienda" onAction={() => router.navigate('/')} />
        </View>
      </View>
    );
  }

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space.xl }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Favoritos" back />
        <Text style={s.count}>{items.length} {items.length === 1 ? 'prenda guardada' : 'prendas guardadas'}</Text>
        <FavoritesGrid products={items} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  count: { ...font.small, color: color.ink2, paddingHorizontal: space.lg, marginBottom: space.lg },
});
