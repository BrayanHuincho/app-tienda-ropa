import { Text, View } from 'react-native';

import { color, font, space } from '@/theme/tokens';
import { Button } from './button';
import { Icon, type IconName } from './icon';

export interface EmptyStateProps { icon: IconName; title: string; text?: string; actionLabel?: string; onAction?: () => void }

export function EmptyState({ icon, title, text, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, gap: space.md }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: color.surface2, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm }}>
        <Icon name={icon} size={30} color={color.ink2} />
      </View>
      <Text style={[font.h2, { color: color.ink, textAlign: 'center' }]}>{title}</Text>
      {!!text && <Text style={[font.body, { color: color.ink2, textAlign: 'center', maxWidth: 280 }]}>{text}</Text>}
      {!!actionLabel && onAction && <Button title={actionLabel} onPress={onAction} style={{ marginTop: space.md }} />}
    </View>
  );
}
