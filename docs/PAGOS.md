# Pagos (Mercado Pago Checkout Pro, Perú)

Mientras no existan claves, la app usa **modo mock**: `src/lib/api.ts` calcula el total con
`src/data/catalog` + `src/lib/shipping.ts` y simula un pago aprobado en ~1,2 s.
Al definir `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` se activa el flujo real.

## Flujo completo

```
 App (checkout)                  Edge Function                     Mercado Pago
 ─────────────                   ─────────────                     ────────────
 startPayment({items,address,
   method,couponCode}) ───────▶  create-payment
                                 1. lee precios/stock de la BD
                                 2. valida cupón (rpc validate_coupon)
                                 3. envío por distrito (shipping_zones)
                                 4. INSERT orders 'pendiente' + order_items
                                 5. POST /checkout/preferences ───────▶ crea preferencia
 ◀─────────── { orderId, initPoint } ◀──────────────────────────────── init_point
 WebBrowser.openAuthSessionAsync(initPoint, 'apptiendaropa://pedido/<id>')
        │ el cliente paga (tarjeta / Yape / PagoEfectivo) en la web de MP
        │                                                        ┌──── POST notification_url
        │                        mp-webhook  ◀───────────────────┘   (x-signature)
        │                        1. valida firma HMAC
        │                        2. GET /v1/payments/{id} ───────────▶ estado real
        │                        3. upsert payments
        │                        4. orders.status = 'pagado'
        │                           └─ trigger apply_stock_on_paid: descuenta stock + uso de cupón
        ▼
 back_url ─▶ apptiendaropa://pedido/<id>  ─▶ pantalla de pedido
 waitForOrderPaid(id)  (consulta orders hasta que deje de estar 'pendiente')
```

Reglas clave:
- **Nunca** se confía en precios del cliente; el servidor recalcula todo.
- La redirección `back_urls` **no** confirma el pago; solo el webhook (que consulta la API de MP) lo hace.
- El webhook es idempotente (`payments` tiene `unique(provider, provider_payment_id)` y el trigger usa `stock_applied`).
- `contraentrega` crea el pedido sin MP; el admin lo marca `pagado` al cobrar.

### Uso en la pantalla de checkout (cuando se active)

```ts
import * as WebBrowser from 'expo-web-browser';
import { startPayment, waitForOrderPaid } from '@/lib/api';

const r = await startPayment({ items: cart, address, method, couponCode: coupon?.code });
if (r.mock) { addOrder(r.order!); clearCart(); router.replace(`/pedido/${r.orderId}`); }
else if (r.initPoint) {
  await WebBrowser.openAuthSessionAsync(r.initPoint, `apptiendaropa://pedido/${r.orderId}`);
  const order = await waitForOrderPaid(r.orderId);
}
```
(`expo-web-browser` se instala con `npx expo install expo-web-browser`.)

> **Scheme:** `app.json` declara `"scheme": "apptiendaropa"`. La función usa `APP_SCHEME`
> (por defecto `apptiendaropa`). Si cambias el scheme a `tiendaropa`, actualiza ambos.
> MP a veces no acepta esquemas custom en `back_urls` con `auto_return`; en ese caso define
> `MP_BACK_URL_BASE=https://tu-dominio/pedido` con una página que redirija a `apptiendaropa://pedido/<id>`.

## Credenciales de prueba

1. Crea cuenta en <https://www.mercadopago.com.pe/developers> → **Tus integraciones** → *Crear aplicación* (producto: Checkout Pro).
2. En la aplicación → **Credenciales de prueba**: copia el *Access Token* (`APP_USR-...` / `TEST-...`).
3. **Cuentas de prueba**: crea un usuario *vendedor* y uno *comprador* (país Perú). Paga siempre logueado con el comprador de prueba en una ventana incógnito.
4. **Webhooks** → *Configurar notificaciones*: URL `https://<ref>.supabase.co/functions/v1/mp-webhook`, evento **Pagos**. Copia la **clave secreta** → `MP_WEBHOOK_SECRET`. Usa el botón "Simular" para probar la firma.

### Tarjetas de prueba (Perú)

| Tarjeta | Número | CVV | Vence |
|---|---|---|---|
| Visa | 4009 1753 3280 6176 | 123 | 11/30 |
| Mastercard | 5031 7557 3453 0604 | 123 | 11/30 |
| American Express | 3711 803032 57522 | 1234 | 11/30 |

El **nombre del titular** decide el resultado: `APRO` (aprobado), `OTHE` (rechazo general), `CONT` (pendiente),
`CALL` (validar), `FUND` (fondos insuficientes), `SECU` (CVV inválido), `EXPI` (vencida), `FORM` (error de formulario).
Documento: DNI `123456789` (o el que pida el formulario). Verifica la tabla vigente en
*Developers → Checkout Pro → Integración → Tarjetas de prueba*, MP la cambia ocasionalmente.

### Yape en pruebas

- Yape aparece como medio de pago dentro de Checkout Pro Perú cuando la cuenta lo tiene habilitado.
- En sandbox, MP publica números de celular y OTP de prueba en la página *"Yape – Pruebas"* de su documentación
  (p. ej. celular `111111111` + OTP `123456` para aprobado); usa los que figuren allí, cambian por escenario
  (aprobado / rechazado).
- Para integración directa (Yape en tu propia UI) existe el flujo *Checkout API/Orders API*: se genera un `token`
  con el SDK `/platforms/pci/yape/v1/payment` usando celular + OTP y se crea el pago con `payment_method_id: "yape"`.
  Esta app usa Checkout Pro, que no requiere PCI ni SDK nativo.

### PagoEfectivo

Aparece como medio `ticket/atm` en Checkout Pro; el pago queda `pending` hasta que el cliente paga el CIP y
llega un webhook `approved`. Los pedidos quedan `pendiente` mientras tanto (la preferencia expira en 48 h).

## Variables de entorno

**App (`.env`, públicas):**
```
EXPO_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```
**Edge Functions (secretos, nunca en la app):**
```
supabase secrets set MP_ACCESS_TOKEN=APP_USR-xxxx
supabase secrets set MP_WEBHOOK_SECRET=xxxx
supabase secrets set APP_SCHEME=apptiendaropa
supabase secrets set MP_STATEMENT="TIENDA ROPA"
# opcional
supabase secrets set MP_BACK_URL_BASE=https://tu-dominio.pe/pedido
```
`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` ya vienen inyectadas en las funciones.

## Desplegar funciones

```bash
npx supabase login
npx supabase link --project-ref <ref>
npx supabase functions deploy create-payment
npx supabase functions deploy mp-webhook --no-verify-jwt   # MP no envía JWT
# logs
npx supabase functions logs mp-webhook
```
Local: `npx supabase functions serve --env-file supabase/.env.local` y expón con `ngrok http 54321` para recibir webhooks.

## Producción

- Cambia a credenciales de producción y vuelve a configurar el webhook (modo productivo tiene su propia clave secreta).
- Activa Yape y PagoEfectivo en la cuenta vendedora de MP.
- Revisa pedidos `pendiente` antiguos (job programado o manual) y pásalos a `cancelado`.

## Alternativa: Culqi

[Culqi](https://docs.culqi.com) es la pasarela peruana (BCP/Credicorp) con tarjetas, Yape, PagoEfectivo (CIP) y billeteras.

- Flujo: la app abre **Culqi Checkout** (web/JS v4 en un WebView, o *Custom Checkout*) con la **llave pública** `pk_test_...` → devuelve un `token` (tarjeta) o `order` (Yape/CIP).
- El servidor crea el cargo con la **llave secreta**: `POST https://api.culqi.com/v2/charges` `{ amount: <céntimos>, currency_code: "PEN", email, source_id: token }`, o `POST /v2/orders` para CIP/Yape.
- Webhooks: se configuran en el panel CulqiPanel (evento `charge.creation.succeeded`, `order.status.changed`).
- Para adaptarlo: crea `supabase/functions/culqi-charge` con la misma lógica de recálculo que `create-payment`
  (copiar las secciones de precios/cupón/envío) y guarda el resultado en `payments` con `provider='culqi'`.
  Montos en **céntimos** (`Math.round(total*100)`).
- Tarjeta de prueba Culqi: Visa `4111 1111 1111 1111`, CVV `123`, cualquier fecha futura (ver docs vigentes).

Ventajas Culqi: comisiones locales y depósito directo a banco peruano. Ventajas MP: Checkout Pro alojado
(sin PCI), cuotas, cuentas MP, setup más simple.
