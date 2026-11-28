import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector, GestureHandlerRootView, useExclusiveGestures, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IMG_HERO, img } from '@/lib/img';
import { IconButton } from '@/components/ui';
import { color, font, space } from '@/theme/tokens';

function ZoomableImage({ uri, width, height }: { uri: string; width: number; height: number }) {
  const scale = useSharedValue(1);
  const saved = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const stx = useSharedValue(0);
  const sty = useSharedValue(0);

  const reset = () => {
    'worklet';
    scale.value = withTiming(1); saved.value = 1;
    tx.value = withTiming(0); ty.value = withTiming(0); stx.value = 0; sty.value = 0;
  };

  const pinch = usePinchGesture({
    onUpdate: (e) => { 'worklet'; scale.value = Math.min(Math.max(saved.value * e.scale, 0.8), 4); },
    onDeactivate: () => { 'worklet'; if (scale.value < 1.05) reset(); else saved.value = scale.value; },
  });
  const pan = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      if (saved.value <= 1) return;
      const mx = (width * (scale.value - 1)) / 2;
      const my = (height * (scale.value - 1)) / 2;
      tx.value = Math.min(Math.max(stx.value + e.translationX, -mx), mx);
      ty.value = Math.min(Math.max(sty.value + e.translationY, -my), my);
    },
    onDeactivate: () => { 'worklet'; stx.value = tx.value; sty.value = ty.value; },
  });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: () => { 'worklet'; if (saved.value > 1) reset(); else { scale.value = withTiming(2.5); saved.value = 2.5; } },
  });
  const both = useSimultaneousGestures(pinch, pan);
  const gesture = useExclusiveGestures(doubleTap, both);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }] }));
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ width, height }, style]}>
        <Image source={img(uri, IMG_HERO)} style={{ width, height }} contentFit="contain" transition={120} cachePolicy="memory-disk" recyclingKey={uri} />
      </Animated.View>
    </GestureDetector>
  );
}

export function ZoomViewer({ images, index, visible, onClose }: { images: string[]; index: number; visible: boolean; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(index);
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
        <FlatList
          data={images} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          initialScrollIndex={index} getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(u, i) => `${u}-${i}`}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <View style={{ width, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <ZoomableImage uri={item} width={width} height={height} />
            </View>
          )}
        />
        <View style={[styles.top, { top: insets.top + space.sm }]} pointerEvents="box-none">
          <Text style={[font.small, { color: color.white }]}>{page + 1} / {images.length}</Text>
          <IconButton name="close" onPress={onClose} accessibilityLabel="Cerrar" />
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: space.lg, right: space.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
