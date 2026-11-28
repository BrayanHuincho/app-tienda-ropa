import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { QuickAddProvider, ToastProvider } from '@/components/ui';
import { HEADER_BG, TABS, homeData } from '@/features/home/data';
import { HERO_SLIDES } from '@/features/home/hero-carousel';
import { IMG_THUMB, img } from '@/lib/img';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

const PREFETCH = [
  HEADER_BG,
  ...HERO_SLIDES.filter((h) => h.tabs.includes('todo')).map((h) => h.image),
  ...TABS.map((t) => img(t.image, 200)),
  ...homeData('todo').suggested.slice(0, 4).map((p) => img(p.images[0], IMG_THUMB)),
];

export default function RootLayout() {
  useEffect(() => {
    Image.prefetch(PREFETCH, 'memory-disk').catch(() => {});
    SplashScreen.hideAsync();
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ToastProvider><QuickAddProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="producto/[id]" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="pedido/[id]" />
        <Stack.Screen name="buscar" options={{ animation: 'fade' }} />
        <Stack.Screen name="favoritos" />
      </Stack>
      </QuickAddProvider></ToastProvider>
    </GestureHandlerRootView>
  );
}
