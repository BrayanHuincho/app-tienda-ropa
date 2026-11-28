import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMG_HERO, img } from '@/lib/img';

import { formatPrice, type Post } from './data';

export function StoryViewer({ post, onClose }: { post: Post | null; onClose: () => void }) {
  return (
    <Modal visible={!!post} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>{post && <Viewer post={post} onClose={onClose} />}</GestureHandlerRootView>
    </Modal>
  );
}

function Viewer({ post, onClose }: { post: Post; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const y = useSharedValue(0);
  const pan = Gesture.Pan()
    .activeOffsetY(12)
    .onUpdate((e) => {
      y.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 140 || e.velocityY > 900) {
        y.value = withTiming(900, { duration: 200 }, () => runOnJS(onClose)());
      } else {
        y.value = withSpring(0, { damping: 18 });
      }
    });
  const card = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: 1 - Math.min(y.value, 400) / 2000 }],
    borderRadius: Math.min(y.value / 6, 24),
  }));
  const backdrop = useAnimatedStyle(() => ({ opacity: 1 - Math.min(y.value, 400) / 500 }));

  const openProduct = () => {
    onClose();
    router.push({ pathname: '/producto/[id]', params: { id: post.product.id } });
  };

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, backdrop]} />
      <GestureDetector gesture={pan}>
        <Animated.View style={[s.card, card]}>
          <Image source={img(post.image, IMG_HERO)} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" recyclingKey={post.id} priority="high" />
          <View style={[s.top, { paddingTop: insets.top + 10 }]}>
            <View style={s.progress} />
            <View style={s.row}>
              <Image source={img(post.brand.avatar, 200)} style={s.avatar} cachePolicy="memory-disk" />
              <Text style={s.brand}>{post.brand.name}</Text>
              <Pressable hitSlop={12} onPress={onClose} accessibilityLabel="Cerrar">
                <Ionicons name="close" size={26} color="#fff" />
              </Pressable>
            </View>
          </View>
          <View style={[s.bottom, { paddingBottom: insets.bottom + 20 }]}>
            <Text style={s.name} numberOfLines={2}>{post.product.name}</Text>
            <Text style={s.price}>{formatPrice(post.product.price)}</Text>
            <Pressable onPress={openProduct} style={s.cta} accessibilityRole="button">
              <Text style={s.ctaText}>Ver producto</Text>
              <Ionicons name="arrow-forward" size={16} color="#111" />
            </Pressable>
            <Text style={s.hint}>Desliza hacia abajo para cerrar</Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flex: 1, overflow: 'hidden', backgroundColor: '#111', justifyContent: 'space-between' },
  top: { paddingHorizontal: 16, gap: 12, backgroundColor: 'rgba(0,0,0,0.25)', paddingBottom: 12 },
  progress: { height: 2.5, borderRadius: 2, backgroundColor: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: '#fff' },
  brand: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '700' },
  bottom: { paddingHorizontal: 20, paddingTop: 40, gap: 6, backgroundColor: 'rgba(0,0,0,0.45)' },
  name: { color: '#fff', fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  price: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '600' },
  cta: { marginTop: 12, height: 50, borderRadius: 25, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { color: '#111', fontSize: 15, fontWeight: '700' },
  hint: { marginTop: 8, textAlign: 'center', color: 'rgba(255,255,255,0.6)', fontSize: 12 },
});
