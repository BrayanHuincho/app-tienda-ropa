import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, useAnimatedRef, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/components/ui/tab-bar';
import { homeData, tabParams, type HomeTab } from '@/features/home/data';
import { HEADER_H, HomeHeader } from '@/features/home/header';
import { HeroCarousel } from '@/features/home/hero-carousel';
import { BackToTop, BrandGrid, ProductRail, PromoCards, PromoStrip, ShoeCollection } from '@/features/home/sections';
import { color, space } from '@/theme/tokens';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const [tab, setTab] = useState<HomeTab>('todo');
  const [belowFold, setBelowFold] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setBelowFold(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const changeTab = useCallback((t: HomeTab) => {
    if (t === tab) return;
    setTab(t);
    ref.current?.scrollTo({ y: 0, animated: false });
  }, [tab, ref]);

  const d = useMemo(() => homeData(tab), [tab]);
  const params = useMemo(() => tabParams(tab), [tab]);
  const newsParams = useMemo(() => ({ ...params, sort: 'nuevo' }), [params]);
  const bottom = insets.bottom + TAB_BAR_SPACE;

  return (
    <View style={{ flex: 1, backgroundColor: color.white }}>
      <HomeHeader top={insets.top} scrollY={scrollY} tab={tab} onTab={changeTab} />
      <Animated.ScrollView ref={ref} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: bottom + space.xl }}>
        <Animated.View key={tab} entering={FadeIn.duration(150)} style={{ gap: space.lg }}>
          <HeroCarousel tab={tab} />
          <PromoCards />
          <PromoStrip />
          {belowFold && (
            <>
              <BrandGrid brands={d.brands} />
              <ShoeCollection />
              <ProductRail title="Sugerido para ti" data={d.suggested} params={params} />
              <ProductRail title="Novedades" data={d.news} params={newsParams} delay={60} />
              <ProductRail title="Más vendidos" data={d.best} params={params} delay={120} />
            </>
          )}
        </Animated.View>
      </Animated.ScrollView>
      <BackToTop scrollY={scrollY} bottom={bottom + space.sm} onPress={() => ref.current?.scrollTo({ y: 0, animated: true })} />
    </View>
  );
}
