import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IMG_THUMB, img } from '@/lib/img';
import { TAB_BAR_SPACE } from '@/components/ui/tab-bar';
import { useShop } from '@/store/shop';
import { BRANDS, formatLikes, POSTS, toColumns, type Post } from './data';
import { StoryViewer } from './story-viewer';

const BG = '#0B0B0C';
const PAD = 12;
const GAP = 10;
const COLUMNS = toColumns(POSTS);

export function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  useFocusEffect(useCallback(() => { setStatusBarStyle('light'); return () => setStatusBarStyle('dark'); }, []));
  const qty = useShop((st) => st.cart.reduce((n, c) => n + c.qty, 0));
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<Post | null>(null);
  const colW = (width - PAD * 2 - GAP) / 2;

  const toggle = (id: string) => setLiked((l) => ({ ...l, [id]: !l[id] }));
  const openBrand = (name: string) => {
    const p = POSTS.find((x) => x.brand.name === name);
    if (p) setOpen(p);
  };

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Text style={s.title}>Descubre</Text>
        <Pressable hitSlop={10} onPress={() => router.navigate('/carrito')} accessibilityLabel="Bolsa">
          <Ionicons name="bag-outline" size={24} color="#fff" />
          {qty > 0 && (
            <View style={s.dot}>
              <Text style={s.dotText}>{qty > 9 ? '9+' : qty}</Text>
            </View>
          )}
        </Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom + 24 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stories}>
          {BRANDS.map((b) => (
            <Pressable key={b.name} style={s.story} onPress={() => openBrand(b.name)} accessibilityLabel={`Historias de ${b.name}`}>
              <View style={s.ring}>
                <Image source={img(b.avatar, 200)} style={s.storyImg} contentFit="cover" cachePolicy="memory-disk" recyclingKey={b.avatar} />
              </View>
              <Text style={s.storyName} numberOfLines={1}>{b.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={s.feed}>
          {COLUMNS.map((col, ci) => (
            <View key={ci} style={{ width: colW, gap: GAP + 6 }}>
              {col.map((p, i) => (
                <PostCard key={p.id} post={p} width={colW} index={i * 2 + ci} liked={!!liked[p.id]} onLike={() => toggle(p.id)} onPress={() => setOpen(p)} />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <StoryViewer post={open} onClose={() => setOpen(null)} />
    </View>
  );
}

function PostCard({ post, width, index, liked, onLike, onPress }: { post: Post; width: number; index: number; liked: boolean; onLike: () => void; onPress: () => void }) {
  const heart = useSharedValue(1);
  const hs = useAnimatedStyle(() => ({ transform: [{ scale: heart.value }] }));
  const like = () => {
    heart.set(withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1)));
    onLike();
  };
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 50).duration(320)}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={post.product.name}>
        <Image source={img(post.image, IMG_THUMB)} style={{ width, height: width * post.ratio, borderRadius: 14, backgroundColor: '#1C1C1E' }} contentFit="cover" transition={120} cachePolicy="memory-disk" recyclingKey={post.id} />
      </Pressable>
      <Text style={s.postName} numberOfLines={2}>{post.product.name}</Text>
      <View style={s.meta}>
        <Image source={img(post.brand.avatar, 200)} style={s.avatar} cachePolicy="memory-disk" />
        <Text style={s.brand} numberOfLines={1}>{post.brand.name}</Text>
        <Pressable hitSlop={10} onPress={like} style={s.likes} accessibilityLabel={liked ? 'Quitar me gusta' : 'Me gusta'}>
          <Animated.View style={hs}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={15} color={liked ? '#FF3B5C' : 'rgba(255,255,255,0.7)'} />
          </Animated.View>
          <Text style={s.likeText}>{formatLikes(post.likes + (liked ? 1 : 0))}</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700', letterSpacing: -0.6 },
  dot: { position: 'absolute', top: -4, right: -8, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dotText: { color: '#111', fontSize: 9, fontWeight: '800' },
  stories: { paddingHorizontal: 16, paddingVertical: 12, gap: 14 },
  story: { width: 68, alignItems: 'center', gap: 6 },
  ring: { width: 66, height: 66, borderRadius: 33, borderWidth: 2, borderColor: '#F2C14E', padding: 3 },
  storyImg: { flex: 1, borderRadius: 30, backgroundColor: '#1C1C1E' },
  storyName: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '500' },
  feed: { flexDirection: 'row', gap: GAP, paddingHorizontal: PAD, paddingTop: 6 },
  postName: { color: '#fff', fontSize: 13, fontWeight: '600', marginTop: 8, lineHeight: 17 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  avatar: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#333' },
  brand: { flex: 1, color: 'rgba(255,255,255,0.6)', fontSize: 11.5 },
  likes: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  likeText: { color: 'rgba(255,255,255,0.7)', fontSize: 11.5 },
});
