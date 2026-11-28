import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IMG_THUMB, img } from '@/lib/img';
import { TAB_BAR_SPACE } from '@/components/ui/tab-bar';
import { IconButton, PressableScale } from '@/components/ui';
import { color, font, radius, space } from '@/theme/tokens';
import { categoryImage, CLOTHING_CATEGORIES, type ClothingCategory } from './data';

const PAD = space.lg;
const GAP = space.md;

export function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tileW = (width - PAD * 2 - GAP) / 2;

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + space.sm }]}>
        <Text style={font.h1}>Categorías</Text>
        <IconButton name="search" accessibilityLabel="Buscar" onPress={() => router.push('/buscar')} />
      </View>
      <FlatList
        data={CLOTHING_CATEGORIES}
        keyExtractor={(c) => c.key}
        numColumns={2}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: PAD }}
        contentContainerStyle={{ rowGap: GAP, paddingTop: space.sm, paddingBottom: TAB_BAR_SPACE + insets.bottom + space.xl }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={5}
        renderItem={({ item, index }) => <Tile item={item} index={index} width={tileW} />}
      />
    </View>
  );
}

function Tile({ item, index, width }: { item: ClothingCategory; index: number; width: number }) {
  const uri = categoryImage(item);
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(300)}>
      <PressableScale accessibilityRole="button" accessibilityLabel={item.label}
        onPress={() => router.push({ pathname: '/buscar', params: item.params })}>
        <View style={[s.tile, { width, height: width * 0.92 }]}>
          {uri && <Image source={img(uri, IMG_THUMB)} style={s.img} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={uri} />}
          <Text style={s.label} numberOfLines={2}>{item.label}</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingBottom: space.md },
  tile: { backgroundColor: color.surface2, borderRadius: radius.lg, overflow: 'hidden' },
  label: { position: 'absolute', top: space.md, left: space.md, right: space.xl, fontSize: 15, fontWeight: '600', color: color.ink, letterSpacing: -0.2 },
  img: { position: 'absolute', right: 0, bottom: 0, width: '68%', height: '68%', borderTopLeftRadius: radius.lg },
});
