import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Linking, ScrollView, Share, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND_NAME } from '@/theme/brand';
import { TAB_BAR_SPACE } from '@/components/ui/tab-bar';
import { Button, EmptyState, Icon, PressableScale } from '@/components/ui';
import type { OrderStatus } from '@/data/types';
import { money, useShop } from '@/store/shop';
import { color, font, radius, shadow, space } from '@/theme/tokens';
import { AuthSheet, type AuthMode } from './auth-sheet';
import { loyalty } from './loyalty';
import { initials, useSession } from './session';
import { Sheet } from './sheet';

type IonName = ComponentProps<typeof Ionicons>['name'];

const STATUS: Record<OrderStatus, { label: string; bg: string; fg: string }> = {
  pagado: { label: 'Pagado', bg: '#EEF0FF', fg: '#3B4BC8' },
  preparando: { label: 'Preparando', bg: '#FFF4E0', fg: '#A86A00' },
  en_camino: { label: 'En camino', bg: '#E8F3FF', fg: '#1F6FB8' },
  entregado: { label: 'Entregado', bg: '#E6F6EC', fg: color.ok },
};

const fmtDate = (t: number) => new Date(t).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtMonth = (t: number) => new Date(t).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });

type SheetId = 'pedidos' | 'direcciones' | 'pagos' | 'lista' | 'idioma' | 'ayuda' | 'terminos' | null;

const SHEETS: Record<Exclude<SheetId, null>, { title: string; body: string }> = {
  pedidos: { title: 'Mis pedidos', body: '' },
  direcciones: { title: 'Mis direcciones', body: 'Pronto podrás guardar tus direcciones de entrega para comprar en un toque. Por ahora la ingresas al finalizar tu compra.' },
  pagos: { title: 'Mis pagos', body: 'Aceptamos tarjeta, Yape, PagoEfectivo y pago contraentrega. Muy pronto podrás guardar tus tarjetas de forma segura.' },
  lista: { title: 'Lista de compras', body: 'Arma listas para tus próximas compras (regalos, temporada, viaje). Muy pronto disponible. Mientras tanto, usa tus favoritos.' },
  idioma: { title: 'Idioma', body: 'La app está en Español (Perú). Pronto añadiremos más idiomas.' },
  ayuda: { title: 'Ayuda', body: '¿Dudas con tu pedido, tallas o cambios? Escríbenos por WhatsApp y te respondemos de lunes a sábado, 9 a.m. a 7 p.m.' },
  terminos: { title: 'Términos y condiciones', body: 'Cambios y devoluciones dentro de los 30 días con la prenda sin uso y con etiqueta. Los envíos a Lima demoran de 1 a 3 días hábiles y a provincias de 3 a 7. Tus datos se usan solo para procesar tus pedidos.' },
};

function Row({ icon, label, onPress, right }: { icon: IonName; label: string; onPress?: () => void; right?: ReactNode }) {
  return (
    <PressableScale onPress={onPress} disabled={!onPress} scaleTo={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg, paddingHorizontal: space.lg }} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={20} color={color.ink} />
      <Text style={[font.body, { flex: 1, color: color.ink }]}>{label}</Text>
      {right ?? <Icon name="chevron-right" size={18} color={color.ink3} />}
    </PressableScale>
  );
}

const Divider = () => <View style={{ height: 1, backgroundColor: color.line, marginLeft: space.lg + 20 + space.md }} />;

function Welcome({ onOpen }: { onOpen: (m: AuthMode) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: color.bg, paddingTop: insets.top + space.xxxl, paddingHorizontal: space.xl, paddingBottom: TAB_BAR_SPACE + space.xl, justifyContent: 'space-between' }}>
      <View style={{ gap: space.lg }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="user" size={28} color={color.white} />
        </View>
        <Text style={[font.display, { color: color.ink }]}>Tu cuenta,{'\n'}tu estilo.</Text>
        <Text style={[font.body, { color: color.ink2, maxWidth: 300 }]}>Sigue tus pedidos, guarda favoritos y gana puntos con cada compra.</Text>
        <View style={{ gap: space.md, marginTop: space.md }}>
          {([['bag', 'Seguimiento de pedidos en tiempo real'], ['star', 'Puntos y beneficios exclusivos'], ['truck', 'Envíos a todo el Perú']] as const).map(([i, t]) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Icon name={i} size={18} color={color.ink2} />
              <Text style={[font.body, { color: color.ink }]}>{t}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: space.md }}>
        <Button title="Iniciar sesión" size="lg" fullWidth onPress={() => onOpen('login')} />
        <Button title="Crear cuenta" size="lg" variant="secondary" fullWidth onPress={() => onOpen('register')} />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.md }}>
      <Text style={[font.label, { color: color.ink2 }]}>{title}</Text>
      <View style={{ backgroundColor: color.surface, borderRadius: radius.lg, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

function OrdersList({ onGo }: { onGo: () => void }) {
  const orders = useShop((s) => s.orders);
  if (orders.length === 0) {
    return (
      <View style={{ minHeight: 240 }}>
        <EmptyState icon="bag" title="Aún no tienes pedidos" text="Cuando compres, verás aquí el estado de tus pedidos." actionLabel="Explorar" onAction={() => { onGo(); router.navigate("/"); }} />
      </View>
    );
  }
  return (
    <View style={{ backgroundColor: color.bg, borderRadius: radius.lg, overflow: 'hidden' }}>
      {orders.map((o, i) => {
        const st = STATUS[o.status];
        const count = o.items.reduce((a, it) => a + it.qty, 0);
        return (
          <View key={o.id}>
            {i > 0 && <View style={{ height: 1, backgroundColor: color.line, marginHorizontal: space.lg }} />}
            <PressableScale scaleTo={0.99} onPress={() => { onGo(); router.push(`/pedido/${o.id}`); }} accessibilityRole="button" accessibilityLabel={`Pedido ${o.id}`}
              style={{ flexDirection: 'row', alignItems: 'center', padding: space.lg, gap: space.md }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[font.body, { fontWeight: '600', color: color.ink }]}>#{o.id}</Text>
                <Text style={[font.small, { color: color.ink2 }]}>{fmtDate(o.createdAt)} · {count} {count === 1 ? 'prenda' : 'prendas'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={[font.price, { color: color.ink }]}>{money(o.total)}</Text>
                <View style={{ backgroundColor: st.bg, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 }}>
                  <Text style={[font.small, { fontSize: 11, fontWeight: '600', color: st.fg }]}>{st.label}</Text>
                </View>
              </View>
              <Icon name="chevron-right" size={16} color={color.ink3} />
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}

const nowMs = () => Date.now();

export function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, notifications, setNotifications } = useSession();
  const orders = useShop((s) => s.orders);
  const favCount = useShop((s) => s.favorites.length);
  const [auth, setAuth] = useState<AuthMode | null>(null);
  const [sheet, setSheet] = useState<SheetId>(null);
  const [lastAuth, setLastAuth] = useState<AuthMode>('login');

  const openAuth = (m: AuthMode) => { setLastAuth(m); setAuth(m); };
  const authSheet = <AuthSheet visible={auth !== null} mode={lastAuth} onClose={() => setAuth(null)} />;

  if (!user) return <>{<Welcome onOpen={openAuth} />}{authSheet}</>;

  const l = loyalty(orders);
  const info = sheet ? SHEETS[sheet] : null;
  const invite = () => Share.share({ message: `Te regalo S/ 20 para tu primera compra en ${BRAND_NAME}. Usa mi código al pagar y gana tú también.` }).catch(() => {});
  const count = (n: number) => (n > 0 ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}><Text style={[font.small, { color: color.ink2 }]}>{n}</Text><Icon name="chevron-right" size={18} color={color.ink3} /></View> : undefined);

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + space.md, paddingHorizontal: space.lg, paddingBottom: TAB_BAR_SPACE + space.xl, gap: space.xl }}>
        <Text style={[font.h1, { color: color.ink }]}>Mi cuenta</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[font.h2, { color: color.white }]}>{initials(user.name)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[font.h2, { color: color.ink }]} numberOfLines={1}>{user.name}</Text>
            <Text style={[font.small, { color: color.ink2 }]} numberOfLines={1}>Miembro desde {fmtMonth(user.since ?? nowMs())}</Text>
          </View>
        </View>

        <View style={[{ backgroundColor: color.ink, borderRadius: radius.lg, padding: space.xl, gap: space.lg }, shadow.card]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[font.label, { color: 'rgba(255,255,255,0.6)' }]}>Club de puntos</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: l.level.color }} />
              <Text style={[font.label, { color: color.white, fontSize: 11 }]}>{l.level.name}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
            <Text style={[font.display, { color: color.white, fontSize: 40, lineHeight: 44 }]}>{l.points}</Text>
            <Text style={[font.body, { color: 'rgba(255,255,255,0.6)' }]}>puntos</Text>
          </View>
          <View style={{ gap: space.sm }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
              <View style={{ width: `${Math.round(l.progress * 100)}%`, height: '100%', backgroundColor: l.next ? l.next.color : l.level.color, borderRadius: 3 }} />
            </View>
            <Text style={[font.small, { color: 'rgba(255,255,255,0.7)' }]}>
              {l.next ? `Te faltan ${l.toNext} puntos para ${l.next.name}` : '¡Nivel máximo alcanzado!'} · 1 punto por cada S/ 10
            </Text>
          </View>
        </View>

        <Section title="Gestionar">
          <Row icon="receipt-outline" label="Mis pedidos" onPress={() => setSheet('pedidos')} right={count(orders.length)} />
          <Divider />
          <Row icon="location-outline" label="Mis direcciones" onPress={() => setSheet('direcciones')} />
          <Divider />
          <Row icon="heart-outline" label="Mis favoritos" onPress={() => router.push('/favoritos')} right={count(favCount)} />
          <Divider />
          <Row icon="card-outline" label="Mis pagos" onPress={() => setSheet('pagos')} />
          <Divider />
          <Row icon="list-outline" label="Lista de compras" onPress={() => setSheet('lista')} />
          <Divider />
          <Row icon="bookmark-outline" label="Guardados para después" onPress={() => router.push('/favoritos')} />
          <Divider />
          <Row icon="gift-outline" label="Invita y gana" onPress={invite} />
        </Section>

        <Section title="Configuración">
          <Row icon="notifications-outline" label="Notificaciones" right={
            <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: color.ink, false: color.surface2 }} thumbColor={color.white} />
          } />
          <Divider />
          <Row icon="language-outline" label="Idioma" onPress={() => setSheet('idioma')} right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}><Text style={[font.small, { color: color.ink2 }]}>Español</Text><Icon name="chevron-right" size={18} color={color.ink3} /></View>} />
          <Divider />
          <Row icon="logo-whatsapp" label="Ayuda" onPress={() => setSheet('ayuda')} />
          <Divider />
          <Row icon="document-text-outline" label="Términos y condiciones" onPress={() => setSheet('terminos')} />
          <Divider />
          <Row icon="log-out-outline" label="Cerrar sesión" onPress={logout} right={<View />} />
        </Section>
      </ScrollView>

      <Sheet visible={!!info} onClose={() => setSheet(null)} title={info?.title ?? ''}>
        {sheet === 'pedidos' ? <OrdersList onGo={() => setSheet(null)} /> : <Text style={[font.body, { color: color.ink2 }]}>{info?.body}</Text>}
        {sheet === 'ayuda' && (
          <Button title="Escribir por WhatsApp" fullWidth size="lg" onPress={() => Linking.openURL('https://wa.me/51999999999?text=Hola%2C%20necesito%20ayuda%20con%20mi%20pedido').catch(() => {})} />
        )}
      </Sheet>
    </View>
  );
}
