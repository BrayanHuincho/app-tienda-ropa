import { Pressable, Text, View } from 'react-native';

import { color, font, space } from '@/theme/tokens';
import { Icon } from './icon';

export interface SectionHeaderProps { title: string; actionLabel?: string; onAction?: () => void }

export function SectionHeader({ title, actionLabel = 'Ver todo', onAction }: SectionHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: space.lg, marginBottom: space.md }}>
      <Text style={[font.h2, { color: color.ink }]}>{title}</Text>
      {onAction && (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.5 : 1 })}>
          <Text style={[font.small, { color: color.ink2, fontWeight: '500' }]}>{actionLabel}</Text>
          <Icon name="chevron-right" size={14} color={color.ink2} />
        </Pressable>
      )}
    </View>
  );
}
