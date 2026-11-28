# Backend (Supabase)

La app funciona hoy con datos mock. Todo el acceso a datos pasa por `src/lib/api.ts`; al poner las
variables de entorno cambia a Supabase sin tocar pantallas.

## Archivos

| Archivo | Qué es |
|---|---|
| `supabase/schema.sql` | Tablas, índices, RLS, triggers (perfil al registrarse, rating, **stock al pagar**), rpc `validate_coupon` |
| `supabase/seed.sql` | Zonas de envío Lima/Callao, cupones `BIENVENIDA10` y `KORA20`, categorías |
| `supabase/functions/create-payment` | Recalcula precios, crea pedido `pendiente` y preferencia de Mercado Pago |
| `supabase/functions/mp-webhook` | Verifica `x-signature`, consulta el pago y marca `pagado` |
| `src/lib/supabase.ts` | Cliente REST mínimo por `fetch` (no requiere paquetes) + `isSupabaseEnabled` |
| `src/lib/api.ts` | `getProducts`, `getProduct`, `search`, `getCategories`, `getShippingPrice`, `validateCoupon`, `startPayment`/`createOrder`, `getOrders`, `getOrder`, `waitForOrderPaid` |
| `src/lib/shipping.ts` | Tarifas por distrito (espejo del seed) para modo offline |

## Puesta en marcha

1. Crea un proyecto en <https://supabase.com/dashboard> (región `sa-east-1` São Paulo es la más cercana a Lima).
2. **SQL Editor** → pega y ejecuta `supabase/schema.sql`, luego `supabase/seed.sql`.
3. Carga productos: tablas `products`, `product_images`, `variants` (el `sku` debe ser único). Puedes
   exportar `src/data/catalog.ts` a SQL/CSV con un script e importarlo desde *Table editor → Import CSV*.
4. Hazte admin:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'tu@correo.com');
   ```
5. **Project Settings → API**: copia `Project URL` y `anon public` a `.env` en la raíz:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   Reinicia `npx expo start -c`. **Nunca** pongas la `service_role` en la app.
6. Despliega las funciones y secretos de pago: ver `docs/PAGOS.md`.
7. Añade a `supabase/config.toml` (lo crea `npx supabase init`):
   ```toml
   [functions.mp-webhook]
   verify_jwt = false
   ```

## Seguridad (RLS)

- Catálogo, variantes, imágenes, zonas de envío y reseñas: lectura pública; escritura solo `admin`.
- Direcciones, favoritos y carrito: cada usuario solo los suyos.
- Pedidos, ítems y pagos: el usuario solo **lee** los suyos. Se crean/actualizan únicamente desde
  Edge Functions con `service_role`, así nadie puede fijar precios ni marcar un pedido como pagado.
- Cupones: no se listan; se validan con `rpc('validate_coupon')`.
- Un usuario no puede cambiarse su propio `role`.

Los compradores invitados (sin sesión) pueden pagar, pero no podrán listar sus pedidos con la anon key;
para "Mis pedidos" en real se necesita login.

## Auth y SDK oficial (cuando haga falta)

`@supabase/supabase-js` **no está instalado** (a propósito: la app compila sin él). Para login,
realtime o storage:

```bash
npx expo install @supabase/supabase-js react-native-url-polyfill
```
y en `src/lib/supabase.ts`:
```ts
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});
supabase.auth.onAuthStateChange((_e, s) => setAccessToken(s?.access_token ?? null));
```
`setAccessToken` hace que las llamadas REST de `api.ts` usen el JWT del usuario (RLS por usuario).

## Estados de pedido

`pendiente → pagado → preparando → en_camino → entregado` (más `rechazado`, `cancelado`).
`src/data/types.ts` aún no incluye `pendiente/rechazado/cancelado`; `api.ts` exporta `ApiOrderStatus`
para el modo real. Conviene ampliar `OrderStatus` cuando se active el backend.
