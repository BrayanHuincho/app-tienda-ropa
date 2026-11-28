# App Tienda de Ropa — base para e-commerce móvil

Base de app móvil para tiendas de ropa, hecha con Expo y React Native: catálogo, carrito y checkout listos para adaptarse a una marca real.

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-backend-3FCF8E?logo=supabase&logoColor=white)
![Mercado Pago](https://img.shields.io/badge/Mercado%20Pago-pagos-00B1EA?logo=mercadopago&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)

> **Importante:** esto **no es un producto terminado**. Es una base o plantilla para personalizar e integrar en una tienda real. Para usarla en producción hay que:
>
> - cambiar la marca, el logo, los colores y los productos;
> - conectar Supabase y Mercado Pago con claves reales;
> - agregar un panel de administración.

## Estado del proyecto

| Funciona ahora | Pendiente de integrar |
| --- | --- |
| UI completa (inicio, categorías, descubre, búsqueda, producto, cuenta) | Backend en vivo (Supabase) |
| Carrito con cupones y envío gratis | Pagos reales (Mercado Pago en producción) |
| Checkout simulado de punta a punta | Autenticación real |
| Datos de prueba (catálogo mock) | Panel de administración |
| Favoritos, búsquedas recientes y seguimiento de pedidos | Notificaciones push |

## Capturas

<p align="center"><img src="docs/screenshots/00-productos.jpg" width="300" alt="Productos"/></p>

| Inicio | Categorías | Descubre |
|:---:|:---:|:---:|
| ![Inicio](docs/screenshots/01-inicio.jpg) | ![Categorías](docs/screenshots/02-categorias.jpg) | ![Descubre](docs/screenshots/03-descubre.jpg) |

| Producto | Bolsa | Checkout |
|:---:|:---:|:---:|
| ![Producto](docs/screenshots/04-producto.jpg) | ![Bolsa](docs/screenshots/05-bolsa.jpg) | ![Checkout](docs/screenshots/06-checkout.jpg) |

Demo: [video (MP4)](docs/demo.mp4) · [GIF](docs/demo.gif)

![Demo](docs/demo.gif)

## Funcionalidades

- Inicio estilo marketplace: carrusel de banners, pestañas por categoría, marcas y carriles de productos.
- Categorías, sección "Descubre" con historias y feed visual.
- Búsqueda con filtros (talla, color, precio y orden) y búsquedas recientes.
- Ficha de producto con galería, zoom, guía de tallas, selector de talla y color.
- Agregar rápido desde la tarjeta, carrito con cantidades, cupones y barra de envío gratis.
- Checkout en pasos: entrega o recojo, distrito, método de pago (tarjeta, Yape, Plin, PagoEfectivo).
- Pedidos con línea de tiempo de estado.
- Cuenta, favoritos y programa de puntos.
- Imágenes optimizadas: tamaños por uso, formato WebP, caché en memoria y disco, precarga al iniciar.

## Stack

| Capa | Tecnología |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, React 19 |
| Lenguaje | TypeScript |
| Navegación | Expo Router (rutas por archivo, rutas tipadas) |
| Estado | Zustand con persistencia en AsyncStorage |
| Animación | Reanimated 4, Gesture Handler |
| Imágenes | expo-image |
| Backend | Supabase (Postgres + Edge Functions) |
| Pagos | Mercado Pago (Checkout Pro) |

## Arquitectura

```
src/
├── app/                # Rutas (Expo Router)
│   ├── (tabs)/         # Inicio, Categorías, Descubre, Carrito, Cuenta
│   ├── producto/[id].tsx
│   ├── pedido/[id].tsx
│   ├── buscar.tsx
│   ├── checkout.tsx
│   └── favoritos.tsx
├── components/ui/      # Componentes reutilizables (botones, tarjeta de producto, barra de pestañas…)
├── features/<feature>/ # Lógica y vistas por dominio: home, cart, checkout, product, search…
├── data/               # Catálogo de prueba y tipos
├── store/              # Estado global (Zustand)
├── lib/                # API, Supabase, envíos, helper de imágenes
└── theme/              # Tokens de diseño y nombre de marca
supabase/               # Esquema SQL, datos semilla y Edge Functions
docs/                   # Documentación de backend y pagos
```

### Personalizar la marca

El nombre de la marca que aparece en la app es un marcador de posición definido en una sola constante:

```ts
// src/theme/brand.ts
export const BRAND_NAME = 'ANDINA';
```

Los colores y tipografías están en `src/theme/tokens.ts`, y los productos de prueba en `src/data/catalog.ts`.

## Cómo ejecutar

Requisitos: Node.js 20 o superior y la app **Expo Go** en tu teléfono, o un emulador Android / simulador iOS.

```bash
npm install
npx expo start
```

- **Teléfono:** escanea el código QR con Expo Go.
- **Emulador Android:** presiona `a` en la terminal.
- **Simulador iOS (macOS):** presiona `i`.

Otros comandos:

```bash
npx expo lint      # lint
npx tsc --noEmit   # verificación de tipos
```

## Backend y pagos

- [docs/BACKEND.md](docs/BACKEND.md): esquema de Supabase, datos semilla y cómo conectar la app.
- [docs/PAGOS.md](docs/PAGOS.md): integración con Mercado Pago mediante Edge Functions y webhook.

## Roadmap

- [ ] Panel de administración (productos, stock, pedidos)
- [ ] Supabase en vivo (catálogo, pedidos y autenticación)
- [ ] Mercado Pago en producción
- [ ] Notificaciones push

## Licencia

[MIT](LICENSE) © Brayan Huincho
