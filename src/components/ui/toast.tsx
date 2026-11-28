import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, withTiming, type EntryExitAnimationFunction } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, radius, shadow, space } from '@/theme/tokens';
import { Icon, type IconName } from './icon';

export interface ToastOptions { icon?: IconName | null; duration?: number; actionLabel?: string; onAction?: () => void }
interface ToastState extends ToastOptions { id: number; message: string }
type Show = (message: string, opts?: ToastOptions) => void;

const enter: EntryExitAnimationFunction = () => {
  'worklet';
  const cfg = { duration: 240, easing: Easing.out(Easing.cubic) };
  return {
    initialValues: { opacity: 0, transform: [{ translateY: 12 }] },
    animations: { opacity: withTiming(1, cfg), transform: [{ translateY: withTiming(0, cfg) }] },
  };
};
const exit: EntryExitAnimationFunction = () => {
  'worklet';
  const cfg = { duration: 180, easing: Easing.in(Easing.cubic) };
  return {
    initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
    animations: { opacity: withTiming(0, cfg), transform: [{ translateY: withTiming(8, cfg) }] },
  };
};

const Ctx = createContext<{ show: Show } | null>(null);

export function ToastProvider({ children, bottomOffset = 96 }: { children: ReactNode; bottomOffset?: number }) {
  const [t, setT] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const show = useCallback<Show>((message, opts = {}) => {
    if (timer.current) clearTimeout(timer.current);
    setT({ id: Date.now(), message, icon: 'check', ...opts });
    timer.current = setTimeout(() => setT(null), opts.duration ?? 2200);
  }, []);
  const value = useMemo(() => ({ show }), [show]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: space.lg, right: space.lg, bottom: insets.bottom + bottomOffset, alignItems: 'center' }}>
        {t && (
          <Animated.View key={t.id} entering={enter} exiting={exit} accessibilityLiveRegion="polite" accessibilityRole="alert"
            style={[{ width: '100%', maxWidth: 420, minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: '#111111', borderRadius: radius.pill, paddingVertical: 10, paddingLeft: 12, paddingRight: t.actionLabel ? 8 : 20 }, shadow.card, { shadowOpacity: 0.18, elevation: 8 }]}>
            {t.icon && (
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: t.icon === 'check' ? color.ok : 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={t.icon} size={14} color={color.white} />
              </View>
            )}
            <Text style={{ flex: 1, color: color.white, fontSize: 14, fontWeight: '500', letterSpacing: -0.1 }} numberOfLines={2}>{t.message}</Text>
            {!!t.actionLabel && (
              <Pressable onPress={() => { t.onAction?.(); setT(null); }} hitSlop={8} accessibilityRole="button"
                style={({ pressed }) => ({ paddingHorizontal: 14, height: 34, borderRadius: radius.pill, justifyContent: 'center', backgroundColor: pressed ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.12)' })}>
                <Text style={{ color: color.white, fontSize: 13, fontWeight: '600' }}>{t.actionLabel}</Text>
              </Pressable>
            )}
          </Animated.View>
        )}
      </View>
    </Ctx.Provider>
  );
}

export function useToast() {
  const c = useContext(Ctx);
  return c ?? { show: ((m: string) => console.warn('ToastProvider no está montado:', m)) as Show };
}
