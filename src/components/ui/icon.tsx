import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { color } from '@/theme/tokens';

const map = {
  home: 'home-outline', 'home-filled': 'home', search: 'search-outline', heart: 'heart-outline', 'heart-filled': 'heart',
  bag: 'bag-outline', 'bag-filled': 'bag', user: 'person-outline', 'user-filled': 'person', back: 'chevron-back', close: 'close',
  plus: 'add', minus: 'remove', filter: 'options-outline', 'chevron-right': 'chevron-forward', check: 'checkmark',
  truck: 'cube-outline', card: 'card-outline', trash: 'trash-outline', star: 'star',
} as const satisfies Record<string, ComponentProps<typeof Ionicons>['name']>;

export type IconName = keyof typeof map;

export function Icon({ name, size = 22, color: c = color.ink }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={map[name]} size={size} color={c} />;
}
