import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated as RNAnimated, FlatList, Pressable, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ColorSwatches, EmptyState, IconButton, Price, ProductCard, SizeSelector, useToast } from '@/components/ui';
import { byCategory, getProduct } from '@/data/catalog';
import { Collapsible, Stars } from '@/features/product/collapsible';
import { Gallery } from '@/features/product/gallery';
import { SizeGuide } from '@/features/product/size-guide';
import { ZoomViewer } from '@/features/product/zoom-viewer';
import { money, useShop } from '@/store/shop';
import { color, font, radius, shadow, space } from '@/theme/tokens';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(String(id));
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [headerY] = useState(() => new RNAnimated.Value(0));
  const toast = useToast();
  const isFav = useShop((s) => (product ? s.favorites.includes(product.id) : false));
  const toggleFavorite = useShop((s) => s.toggleFavorite);
  const addToCart = useShop((s) => s.addToCart);

  const colors = useMemo(() => {
    const m = new Map<string, string>();
    product?.variants.forEach((v) => { if (!m.has(v.color)) m.set(v.color, v.colorHex); });
    return [...m].map(([c, hex]) => ({ color: c, colorHex: hex }));
  }, [product]);
  const [selColor, setSelColor] = useState<string | null>(colors[0]?.color ?? null);
  const [size, setSize] = useState<string | null>(null);
  const [zoomAt, setZoomAt] = useState<number | null>(null);
  const [guide, setGuide] = useState(false);

  const sizes = useMemo(
    () => (product?.variants ?? []).filter((v) => v.color === selColor).map((v) => ({ size: v.size, stock: v.stock })),
    [product, selColor],
  );
  const variant = product?.variants.find((v) => v.color === selColor && v.size === size);
  useEffect(() => {
    if (size && !sizes.some((s) => s.size === size && s.stock > 0)) setSize(null);
  }, [sizes, size]);
  const related = useMemo(() => (product ? byCategory(product.category).filter((p) => p.id !== product.id).slice(0, 8) : []), [product]);

  const fly = useSharedValue(0);
  const pulse = useSharedValue(1);
  const flyStyle = useAnimatedStyle(() => ({
    opacity: fly.value === 0 ? 0 : 1 - fly.value * 0.6,
    transform: [{ translateY: -fly.value * height * 0.75 }, { translateX: fly.value * width * 0.3 }, { scale: 1 - fly.value * 0.6 }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  if (!product) {
    return (
      <View style={{ flex: 1, backgroundColor: color.bg, paddingTop: insets.top }}>
        <IconButton name="back" onPress={() => router.back()} accessibilityLabel="Volver" style={{ margin: space.lg }} />
        <EmptyState icon="search" title="Producto no encontrado" text="Puede que ya no esté disponible." actionLabel="Ir al inicio" onAction={() => router.replace('/')} />
      </View>
    );
  }

  const imgH = Math.round(height * 0.65);
  const onAdd = () => {
    if (!size || !selColor) return;
    addToCart({ productId: product.id, size, color: selColor });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    fly.value = 0;
    fly.value = withSequence(withTiming(1, { duration: 550, easing: Easing.out(Easing.cubic) }), withTiming(0, { duration: 0 }));
    pulse.set(withSequence(withTiming(0.94, { duration: 90 }), withSpring(1, { damping: 8 })));
    toast.show('Agregado al carrito', { icon: 'bag', actionLabel: 'Ver carrito', onAction: () => router.push('/(tabs)/carrito') });
  };
  const onShare = () => {
    Share.share({ message: `${product.name} de ${product.brand} — ${money(product.price)}` }).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={RNAnimated.event([{ nativeEvent: { contentOffset: { y: headerY } } }], { useNativeDriver: false })}>
        <Gallery images={product.images} width={width} height={imgH} onOpen={setZoomAt} />

        <View style={styles.sheet}>
          <Text style={[font.label, { color: color.ink2 }]}>{product.brand}</Text>
          <Text style={[font.h1, { marginTop: space.xs }]}>{product.name}</Text>
          <View style={styles.rowBetween}>
            <Price price={product.price} compareAt={product.compareAt} size="lg" />
            <View style={styles.rating}>
              <Stars rating={product.rating} />
              <Text style={[font.small, { color: color.ink2 }]}>{product.rating.toFixed(1)} ({product.reviews} reseñas)</Text>
            </View>
          </View>

          <View style={styles.block}>
            <ColorSwatches colors={colors} value={selColor} onChange={setSelColor} />
          </View>

          <View style={styles.block}>
            <View style={[styles.rowBetween, { marginTop: 0, marginBottom: space.md }]}>
              <Text style={font.label}>Talla</Text>
              <Pressable onPress={() => setGuide(true)} hitSlop={8} accessibilityRole="button">
                <Text style={[font.small, { textDecorationLine: 'underline', color: color.ink }]}>Guía de tallas</Text>
              </Pressable>
            </View>
            <SizeSelector sizes={sizes} value={size} onChange={setSize} />
            {variant && variant.stock > 0 && variant.stock <= 3 && (
              <Text style={[font.small, { color: color.sale, marginTop: space.sm, fontWeight: '600' }]}>Quedan {variant.stock}</Text>
            )}
          </View>

          <View style={{ marginTop: space.lg }}>
            <Collapsible title="Descripción" initiallyOpen>
              <Text style={[font.body, { color: color.ink2 }]}>{product.description}</Text>
            </Collapsible>
            <Collapsible title="Envío y devoluciones">
              <Text style={[font.body, { color: color.ink2 }]}>
                {'Envío en Lima Metropolitana en 24–48 h. Provincias de 3 a 5 días hábiles.\nDevoluciones gratis dentro de los 30 días.'}
              </Text>
            </Collapsible>
          </View>
        </View>

        {related.length > 0 && (
          <View style={{ marginTop: space.xl }}>
            <Text style={[font.h2, { paddingHorizontal: space.lg, marginBottom: space.md }]}>Completa el look</Text>
            <FlatList
              data={related} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(p) => p.id}
              contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.md }}
              initialNumToRender={3} maxToRenderPerBatch={3} windowSize={3}
              renderItem={({ item }) => <ProductCard product={item} width={Math.round(width * 0.42)} />}
            />
          </View>
        )}
      </ScrollView>

      <RNAnimated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 64, backgroundColor: color.bg, borderBottomWidth: 1, borderColor: color.line, opacity: headerY.interpolate({ inputRange: [height * 0.45, height * 0.6], outputRange: [0, 1], extrapolate: 'clamp' }) }} />
      <View style={[styles.floating, { top: insets.top + space.sm }]} pointerEvents="box-none">
        <IconButton name="back" onPress={() => router.back()} accessibilityLabel="Volver" />
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Pressable onPress={onShare} accessibilityLabel="Compartir" accessibilityRole="button" style={styles.round}>
            <Ionicons name="share-social-outline" size={20} color={color.ink} />
          </Pressable>
          <IconButton
            name={isFav ? 'heart-filled' : 'heart'} iconColor={isFav ? color.sale : undefined}
            onPress={() => { Haptics.selectionAsync().catch(() => {}); toggleFavorite(product.id); }}
            accessibilityLabel={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          />
        </View>
      </View>

      <View style={[styles.bar, { paddingBottom: insets.bottom + space.md }]}>
        <View>
          <Text style={[font.small, { color: color.ink2 }]}>Precio</Text>
          <Text style={font.price}>{money(product.price)}</Text>
        </View>
        <Animated.View style={[{ flex: 1 }, pulseStyle]}>
          <Button title={size ? 'Agregar al carrito' : 'Elige una talla'} icon={size ? 'bag' : undefined} disabled={!size} onPress={onAdd} size="lg" fullWidth />
          <Animated.View pointerEvents="none" style={[styles.flyDot, flyStyle]} />
        </Animated.View>
      </View>

      {zoomAt !== null && <ZoomViewer images={product.images} index={zoomAt} visible onClose={() => setZoomAt(null)} />}
      <SizeGuide visible={guide} onClose={() => setGuide(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { marginTop: -space.xl, backgroundColor: color.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingHorizontal: space.lg, paddingTop: space.xl },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.md },
  rating: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  block: { marginTop: space.xl },
  floating: { position: 'absolute', left: space.lg, right: space.lg, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: space.lg,
    paddingHorizontal: space.lg, paddingTop: space.md, backgroundColor: color.surface,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line, ...shadow.card,
  },
  flyDot: { position: 'absolute', top: 14, left: '50%', width: 22, height: 22, borderRadius: 11, backgroundColor: color.ink },
});
