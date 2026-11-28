import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { IMG_HERO, img } from '@/lib/img';
import { color, space } from '@/theme/tokens';

function Bar({ active }: { active: boolean }) {
  const s = useAnimatedStyle(() => ({ width: withTiming(active ? 22 : 8), opacity: withTiming(active ? 1 : 0.5) }));
  return <Animated.View style={[styles.bar, s]} />;
}

export function Gallery({ images, width, height, onOpen }: { images: string[]; width: number; height: number; onOpen: (i: number) => void }) {
  const [page, setPage] = useState(0);
  return (
    <View style={{ width, height, backgroundColor: color.surface2 }}>
      <FlatList
        data={images} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        keyExtractor={(u, i) => `${u}-${i}`}
        onScroll={(e) => { const p = Math.round(e.nativeEvent.contentOffset.x / width); if (p !== page) setPage(p); }}
        scrollEventThrottle={32}
        renderItem={({ item, index }) => (
          <Pressable onPress={() => onOpen(index)} accessibilityLabel={`Ampliar imagen ${index + 1}`}>
            <Image source={img(item, IMG_HERO)} style={{ width, height }} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={item} priority="high" />
          </Pressable>
        )}
      />
      {images.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {images.map((_, i) => <Bar key={i} active={i === page} />)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', bottom: space.xxl + space.md, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  bar: { height: 3, borderRadius: 2, backgroundColor: color.white },
});
