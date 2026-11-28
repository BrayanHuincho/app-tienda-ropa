import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, font, space } from '@/theme/tokens';
import { IconButton } from './icon-button';

export interface ScreenHeaderProps {
  title?: string;
  back?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  large?: boolean;
  transparent?: boolean;
}

export function ScreenHeader({ title, back, onBack, right, large, transparent }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.lg, paddingBottom: space.md, backgroundColor: transparent ? 'transparent' : color.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 40, gap: space.md }}>
        {back && <IconButton name="back" accessibilityLabel="Volver" onPress={onBack ?? (() => router.back())} />}
        <Text style={[font.h2, { flex: 1, color: color.ink, textAlign: back ? 'center' : 'left', fontSize: 17 }]} numberOfLines={1}>
          {large ? '' : title}
        </Text>
        <View style={{ flexDirection: 'row', gap: space.sm, minWidth: back ? 40 : 0, justifyContent: 'flex-end' }}>{right}</View>
      </View>
      {large && !!title && <Text style={[font.display, { color: color.ink, marginTop: space.sm }]}>{title}</Text>}
    </View>
  );
}
