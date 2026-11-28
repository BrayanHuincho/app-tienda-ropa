import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { color, font, radius, space } from '@/theme/tokens';
import { detectBrand, type CardBrand } from './card';
import { BrandMark } from './payment-logos';

const tone: Record<CardBrand, string> = { visa: '#1A1F71', mastercard: '#1C1C1E', amex: '#1F5E8C', diners: '#0B3D5C', unknown: '#111111' };

export function CardPreview({ number, name, expiry }: { number: string; name: string; expiry: string }) {
  const b = detectBrand(number);
  const shown = (number || '').padEnd(b === 'amex' ? 17 : 19, '•');
  return (
    <View style={{ borderRadius: radius.lg, padding: space.xl, height: 196, justifyContent: 'space-between', backgroundColor: tone[b], overflow: 'hidden' }}>
      <View pointerEvents="none" style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -90, top: -120, backgroundColor: 'rgba(255,255,255,0.06)' }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 32 }}>
        <View style={{ width: 40, height: 28, borderRadius: 6, backgroundColor: '#D4B46A' }} />
        {b !== 'unknown' && (
          <Animated.View key={b} entering={FadeIn.duration(200)}>
            <BrandMark name={b} size={b === 'visa' ? 22 : 30} tint={b === 'mastercard' ? undefined : '#FFFFFF'} />
          </Animated.View>
        )}
      </View>
      <Text style={{ color: color.white, fontSize: 20, letterSpacing: 2, fontVariant: ['tabular-nums'] }}>{shown}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[font.small, { color: color.white, textTransform: 'uppercase', flex: 1, opacity: 0.9 }]} numberOfLines={1}>{name || 'NOMBRE DEL TITULAR'}</Text>
        <Text style={[font.small, { color: color.white, opacity: 0.9 }]}>{expiry || 'MM/AA'}</Text>
      </View>
    </View>
  );
}
