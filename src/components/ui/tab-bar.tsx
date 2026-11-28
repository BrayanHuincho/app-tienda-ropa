import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShop } from '@/store/shop';
import { color } from '@/theme/tokens';

type BottomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const BAR_HEIGHT = 58;
export const TAB_BAR_SPACE = BAR_HEIGHT;

type IonName = keyof typeof Ionicons.glyphMap;
const ICONS: Record<string, [IonName, IonName]> = {
  index: ['home-outline', 'home'],
  categorias: ['grid-outline', 'grid'],
  descubre: ['compass-outline', 'compass'],
  carrito: ['bag-outline', 'bag'],
  cuenta: ['person-outline', 'person'],
};
const INACTIVE = '#8A8A86';

export function TabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const qty = useShop((s) => s.cart.reduce((n, c) => n + c.qty, 0));
  return (
    <View style={[s.bar, { paddingBottom: insets.bottom, height: BAR_HEIGHT + insets.bottom }]}>
      {state.routes.map((r, i) => {
        const opts = descriptors[r.key].options;
        const icons = ICONS[r.name] ?? ICONS.index;
        const label = typeof opts.title === 'string' ? opts.title : r.name;
        const active = state.index === i;
        return (
          <TabItem key={r.key} active={active} icons={icons} label={label} badge={r.name === 'carrito' ? qty : 0}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              if (!active) navigateToTab(r.key);
            }} />
        );
      })}
    </View>
  );
}

function TabItem({ active, icons, label, badge, onPress }: { active: boolean; icons: [IonName, IonName]; label: string; badge: number; onPress: () => void }) {
  const p = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    p.value = withTiming(active ? 1 : 0, { duration: 180 });
  }, [active, p]);
  const press = useSharedValue(1);
  const line = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scaleX: p.value }] }));
  const icon = useAnimatedStyle(() => ({ transform: [{ scale: press.value * (1 + p.value * 0.06) }] }));
  const tint = active ? color.ink : INACTIVE;
  return (
    <Pressable onPress={onPress} onPressIn={() => { press.value = withSpring(0.88, { damping: 15, stiffness: 400 }); }}
      onPressOut={() => { press.value = withSpring(1, { damping: 12, stiffness: 260 }); }}
      accessibilityRole="tab" accessibilityLabel={badge > 0 ? `${label}, ${badge} productos` : label} accessibilityState={{ selected: active }} style={s.item}>
      <Animated.View style={[s.indicator, line]} />
      <Animated.View style={icon}>
        <Ionicons name={active ? icons[1] : icons[0]} size={23} color={tint} />
        {badge > 0 && (
          <View style={s.badge}>
            <Text style={s.badgeText}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        )}
      </Animated.View>
      <Text numberOfLines={1} style={[s.label, { color: tint, fontWeight: active ? '700' : '500' }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: color.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(17,17,17,0.14)' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: BAR_HEIGHT },
  indicator: { position: 'absolute', top: 0, width: 28, height: 2, borderRadius: 1, backgroundColor: color.ink },
  label: { fontSize: 10.5, letterSpacing: 0.1 },
  badge: { position: 'absolute', top: -4, right: -9, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 4, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color.white },
  badgeText: { color: color.white, fontSize: 9, fontWeight: '700' },
});
