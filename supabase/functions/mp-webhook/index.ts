// @ts-nocheck
import { createClient } from 'npm:@supabase/supabase-js@2';

const enc = new TextEncoder();
async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const url = new URL(req.url);
  let body: any = {};
  try { body = await req.json(); } catch {  }

  const type = body?.type ?? url.searchParams.get('type') ?? url.searchParams.get('topic');
  const dataId = String(url.searchParams.get('data.id') ?? body?.data?.id ?? '');
  if (type !== 'payment' || !dataId) return new Response('ignored', { status: 200 });

  const secret = Deno.env.get('MP_WEBHOOK_SECRET');
  if (secret) {
    const xSig = req.headers.get('x-signature') ?? '';
    const xReq = req.headers.get('x-request-id') ?? '';
    let ts = '';
    let v1 = '';
    for (const part of xSig.split(',')) {
      const [k, v] = part.split('=').map((s) => s.trim());
      if (k === 'ts') ts = v;
      if (k === 'v1') v1 = v;
    }
    if (!ts || !v1) return new Response('bad signature', { status: 401 });
    const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
    let manifest = `id:${id};`;
    if (xReq) manifest += `request-id:${xReq};`;
    manifest += `ts:${ts};`;
    if (!safeEqual(await hmacHex(secret, manifest), v1)) return new Response('bad signature', { status: 401 });
  } else {
    console.warn('MP_WEBHOOK_SECRET no configurado: firma NO verificada (solo aceptable en pruebas)');
  }

  const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`, {
    headers: { Authorization: `Bearer ${Deno.env.get('MP_ACCESS_TOKEN')}` },
  });
  if (!mpRes.ok) return new Response('mp fetch failed', { status: 502 });
  const pay = await mpRes.json();
  const orderId = pay.external_reference;
  if (!orderId) return new Response('no ref', { status: 200 });

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { data: order } = await admin.from('orders').select('id, total, status').eq('id', orderId).maybeSingle();
  if (!order) return new Response('order not found', { status: 200 });

  await admin.from('payments').upsert({
    order_id: order.id, provider: 'mercadopago', provider_payment_id: String(pay.id),
    status: pay.status, status_detail: pay.status_detail, method: pay.payment_method_id,
    amount: pay.transaction_amount, raw: pay,
  }, { onConflict: 'provider,provider_payment_id' });

  if (pay.status === 'approved') {
    if (Math.abs(Number(pay.transaction_amount) - Number(order.total)) > 0.01 || pay.currency_id !== 'PEN') {
      console.error('Monto no coincide', { orderId, paid: pay.transaction_amount, total: order.total });
      return new Response('amount mismatch', { status: 200 });
    }
    if (order.status === 'pendiente' || order.status === 'rechazado') {
      await admin.from('orders').update({ status: 'pagado', paid_at: pay.date_approved ?? new Date().toISOString() }).eq('id', order.id);
    }
  } else if (['rejected', 'cancelled'].includes(pay.status) && order.status === 'pendiente') {
    await admin.from('orders').update({ status: 'rechazado' }).eq('id', order.id);
  }
  return new Response('ok', { status: 200 });
});
