import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { ProductCard } from '@/components/ui';
import type { Product } from '@/data/types';
import { space } from '@/theme/tokens';

export function FavoritesGrid({ products }: { products: Product[] }) {
  const { width } = useWindowDimensions();
  const cardW = Math.floor((width - space.lg * 2 - space.md) / 2);
  return (
    <View style={s.grid}>
      {products.map((p, i) => (
        <Animated.View key={p.id} entering={FadeIn.delay(Math.min(i, 8) * 40)} exiting={FadeOut.duration(160)} layout={LinearTransition.springify().damping(18)}>
          <ProductCard product={p} width={cardW} />
        </Animated.View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.lg, columnGap: space.md, rowGap: space.xl },
});
