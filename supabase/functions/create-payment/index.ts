// @ts-nocheck
import { createClient } from 'npm:@supabase/supabase-js@2';

const FREE_SHIPPING_FROM = 199;
const DEFAULT_SHIPPING = 20;
const SCHEME = Deno.env.get('APP_SCHEME') ?? 'apptiendaropa';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const round2 = (n: number) => Math.round(n * 100) / 100;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const MP_TOKEN = Deno.env.get('MP_ACCESS_TOKEN');
  if (!MP_TOKEN) return json({ error: 'MP_ACCESS_TOKEN no configurado' }, 500);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  let userId: string | null = null;
  let userEmail: string | null = null;
  const jwt = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (jwt) {
    const { data } = await admin.auth.getUser(jwt);
    userId = data.user?.id ?? null;
    userEmail = data.user?.email ?? null;
  }

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'json_invalido' }, 400); }
  const { items, address, method, couponCode } = body ?? {};
  const email = body?.email ?? userEmail ?? undefined;

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) return json({ error: 'carrito_vacio' }, 400);
  if (!address?.distrito || !address?.line1 || !address?.recipient || !address?.phone) return json({ error: 'direccion_incompleta' }, 400);
  if (!['tarjeta', 'yape', 'pagoefectivo', 'contraentrega'].includes(method)) return json({ error: 'metodo_invalido' }, 400);

  const productIds = [...new Set(items.map((i: any) => String(i.productId)))];
  const { data: products, error: pErr } = await admin
    .from('products')
    .select('id, name, price, active, product_images(url, sort), variants(sku, size, color, stock)')
    .in('id', productIds);
  if (pErr) return json({ error: pErr.message }, 500);

  const lines: any[] = [];
  for (const it of items) {
    const qty = Math.floor(Number(it.qty));
    if (!(qty > 0 && qty <= 20)) return json({ error: 'cantidad_invalida', item: it }, 400);
    const p = products?.find((x: any) => x.id === String(it.productId));
    if (!p || !p.active) return json({ error: 'producto_no_disponible', productId: it.productId }, 409);
    const v = p.variants.find((x: any) => x.size === it.size && x.color === it.color);
    if (!v) return json({ error: 'variante_no_existe', item: it }, 409);
    if (v.stock < qty) return json({ error: 'sin_stock', sku: v.sku, disponible: v.stock }, 409);
    const image = [...(p.product_images ?? [])].sort((a: any, b: any) => a.sort - b.sort)[0]?.url ?? null;
    lines.push({ product_id: p.id, sku: v.sku, name: p.name, size: v.size, color: v.color, image, unit_price: Number(p.price), qty });
  }
  const subtotal = round2(lines.reduce((s, l) => s + l.unit_price * l.qty, 0));

  let discount = 0;
  let coupon_code: string | null = null;
  if (couponCode) {
    const { data: c } = await admin.rpc('validate_coupon', { p_code: String(couponCode), p_subtotal: subtotal });
    if (!c?.[0]) return json({ error: 'cupon_invalido' }, 400);
    coupon_code = c[0].code;
    discount = round2(subtotal * (c[0].percent / 100));
  }

  const { data: zone } = await admin.from('shipping_zones').select('price')
    .ilike('distrito', String(address.distrito)).eq('active', true).maybeSingle();
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : Number(zone?.price ?? DEFAULT_SHIPPING);
  const total = round2(subtotal - discount + shipping);

  const { data: order, error: oErr } = await admin.from('orders').insert({
    user_id: userId, status: 'pendiente', payment_method: method,
    subtotal, shipping, discount, total, coupon_code,
    address, distrito: address.distrito, email,
  }).select('id').single();
  if (oErr) return json({ error: oErr.message }, 500);
  const { error: iErr } = await admin.from('order_items').insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (iErr) return json({ error: iErr.message }, 500);

  if (method === 'contraentrega') return json({ orderId: order.id, initPoint: null, total });

  const factor = subtotal > 0 ? (subtotal - discount) / subtotal : 1;
  const mpItems: any[] = lines.map((l) => ({
    id: l.sku, title: `${l.name} (${l.size}/${l.color})`, quantity: l.qty,
    unit_price: round2(l.unit_price * factor), currency_id: 'PEN', picture_url: l.image ?? undefined,
  }));
  const diff = round2(subtotal - discount - mpItems.reduce((s, i) => s + i.unit_price * i.quantity, 0));
  if (diff > 0) mpItems.push({ id: 'ajuste', title: 'Ajuste de redondeo', quantity: 1, unit_price: diff, currency_id: 'PEN' });
  else if (diff < 0) mpItems[0].unit_price = round2(mpItems[0].unit_price + diff / mpItems[0].quantity);

  const fnBase = `${Deno.env.get('SUPABASE_URL')}/functions/v1`;
  const back = Deno.env.get('MP_BACK_URL_BASE');
  const deep = `${SCHEME}://pedido/${order.id}`;
  const backUrl = (r: string) => (back ? `${back}/${order.id}?r=${r}` : `${deep}?r=${r}`);

  const pref = {
    items: mpItems,
    shipments: shipping > 0 ? { cost: shipping, mode: 'not_specified' } : undefined,
    payer: email ? { email, name: address.recipient } : undefined,
    external_reference: order.id,
    notification_url: `${fnBase}/mp-webhook`,
    back_urls: { success: backUrl('success'), pending: backUrl('pending'), failure: backUrl('failure') },
    auto_return: 'approved',
    statement_descriptor: Deno.env.get('MP_STATEMENT') ?? 'TIENDA ROPA',
    payment_methods: {
      installments: 6,
      excluded_payment_types: method === 'tarjeta' ? [{ id: 'ticket' }, { id: 'atm' }] : [],
    },
    metadata: { order_id: order.id, method },
    expires: true,
    date_of_expiration: new Date(Date.now() + 48 * 3600e3).toISOString(),
  };

  const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${MP_TOKEN}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': order.id },
    body: JSON.stringify(pref),
  });
  const mp = await mpRes.json();
  if (!mpRes.ok) {
    await admin.from('orders').update({ status: 'cancelado' }).eq('id', order.id);
    return json({ error: 'mercadopago', detail: mp }, 502);
  }
  await admin.from('orders').update({ mp_preference_id: mp.id }).eq('id', order.id);

  return json({ orderId: order.id, preferenceId: mp.id, initPoint: mp.init_point, sandboxInitPoint: mp.sandbox_init_point, total });
});
