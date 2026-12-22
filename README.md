# FRANCY & RACIEL — Boutique Premium

Tienda online completa (e-commerce real, no una maqueta) para **FRANCY & RACIEL**: catálogo dinámico, carrito persistente, cuentas de cliente, checkout con validación en servidor, gestión de pedidos y un panel de administración con autenticación, permisos y bitácora de auditoría.

---

## 1. Identidad de marca

| Elemento | Valor |
| --- | --- |
| Nombre | FRANCY & RACIEL |
| Eslogan por defecto | *Elegancia que define tu estilo* |
| Color principal (burdeos) | `#72243A` / oscuro `#4A182B` |
| Dorado | `#D4A373` / oscuro `#B8863D` |
| Crema (fondo) | `#FAF7F4` / superficie alterna `#F3EEE9` |
| Tipografías | Playfair Display (títulos, `next/font`) + Inter (texto, `next/font`) |

Recursos de marca (originales, SVG escritos a mano):

- `public/brand-mark.svg` — monograma **FR** en cuadrado burdeos con filete dorado (cabecera, footer, admin, login).
- `public/favicon.svg` — favicon vectorial.
- `public/apple-touch-icon.png` — icono táctil 180×180 (generado desde SVG).
- `public/logo-light.svg` / `public/logo-dark.svg` — versiones claras/oscura para fondos oscuros/claros.
- `src/app/opengraph-image.tsx` — imagen Open Graph / Twitter (1200×630) generada en build con `next/og`.

Todos los datos comerciales (nombre, logo, descripción, teléfono, WhatsApp, email, dirección, redes, moneda, envíos, impuestos, textos legales) son **editables desde el panel de administración**; los valores de la semilla son de demostración.

---

## 2. Stack técnico

- **Next.js 16** (App Router, Turbopack, Server Actions) + **React 19** + **TypeScript** estricto.
- **Tailwind CSS 4** (`@theme inline` en `src/app/globals.css`).
- **Prisma 5** + **SQLite** en desarrollo / **PostgreSQL** en producción (ver §9).
- **Sesiones**: JWT firmado con `jose` en cookie `httpOnly` (`fr_session`), contraseñas con **bcrypt** (coste 12).
- **Validación**: esquemas **Zod** compartidos entre formularios y Server Actions.
- **Imágenes**: subida local a `public/uploads` en desarrollo; **Cloudinary** si se configuran sus variables.
- **Iconos**: `lucide-react` (+ SVG propios para Instagram/Facebook, que Lucide ya no incluye).

---

## 3. Funcionalidades

### Tienda
- Inicio con hero de marca, barra de beneficios, categorías, destacados, novedades, ofertas, más vendidos, cupón activo, etc.
- Catálogo (`/products`) con búsqueda, filtro por categoría y precio, orden por precio, novedad, popularidad y ofertas.
- Ficha de producto (`/products/[slug]`): galería, variantes (talla/color) con stock por variante, precio con ajuste, disponibilidad, productos relacionados, JSON-LD, metadatos SEO por producto y URL amigable.
- Carrito lateral + página `/cart`: añadir, eliminar, cambiar cantidad, subtotales, persistencia en `localStorage` (`fr_cart_v2`), validación de stock.
- Checkout (`/checkout`): datos de contacto y entrega precargados desde la cuenta, cupones, cálculo de envío/impuestos, métodos de pago activos, aceptación de términos. **El precio y el stock siempre se recalculan en el servidor.**
- Confirmación de pedido (`/checkout/success?order=...`).
- Página de contacto con formulario (guardado en base de datos), datos de la tienda, redes y botón flotante de WhatsApp configurable; FAQ pública; páginas legales editables (`/legal/terms`, `/legal/privacy`, `/legal/shipping`).

### Clientes
- Registro, inicio y cierre de sesión, recuperación y restablecimiento de contraseña (token con hash SHA-256 y caducidad).
- Mi cuenta: perfil (nombre, apellidos, email, teléfono), cambio de contraseña, direcciones, historial de pedidos y detalle con estado.
- Los clientes desactivados por administración no pueden iniciar sesión.

### Pedidos
- Estados: `PENDIENTE`, `CONFIRMADO`, `PREPARANDO`, `ENVIADO`, `ENTREGADO`, `CANCELADO`.
- Estados de pago: `PENDIENTE`, `COMPLETADO`, `REEMBOLSADO`.
- Guardan número legible (`FR-AAAAMMDD-XXXXXX`), cliente, artículos con cantidades/precios/variante, subtotal, descuento, impuestos, envío, total, moneda, dirección, método de pago, notas del cliente y notas internas.
- Al cancelar se repone el stock; al reactivar se vuelve a descontar. El stock se descuenta de forma atómica dentro de una transacción (`updateMany` con condición de stock suficiente).

### Panel de administración (`/admin`)
Rutas protegidas por sesión + rol `ADMIN` (layout `src/app/admin/layout.tsx`); todas las Server Actions verifican el rol de nuevo.
- **Dashboard**: ventas totales, pedidos, pedidos pendientes, clientes, productos publicados, bajo stock, gráfica de ventas de 14 días, más vendidos, pedidos recientes y alertas de inventario.
- **Productos**: CRUD completo, publicación, destacado, novedad, oferta (precio anterior), SKU, stock y umbral de bajo stock, categoría, marca, etiquetas, variantes, imágenes (subida o URL, imagen principal, orden).
- **Categorías**: CRUD con orden y activación.
- **Pedidos**: listado con filtros, detalle, cambio de estado de pedido y de pago, notas internas.
- **Clientes**: listado, ficha con historial y activar/desactivar.
- **Cupones**: porcentaje o monto fijo, mínimo de compra, usos máximos, caducidad, activación.
- **Mensajes**: bandeja del formulario de contacto (leído/no leído, eliminar).
- **Configuración**: identidad, contacto, redes, envíos (coste y umbral de envío gratis), moneda/región/impuesto, textos legales; subida de logotipo; métodos de pago; FAQ.
- **Auditoría**: registro paginado y filtrable de acciones administrativas.

### Seguridad
- Validación con Zod en cliente y servidor; nunca se confía en precios, totales ni stock enviados por el navegador.
- Consultas parametrizadas vía Prisma (protección frente a inyección SQL).
- Hash bcrypt (12 rondas) y comparación con hash ficticio cuando el correo no existe (evita enumeración por tiempo).
- Cookie de sesión `httpOnly`, `sameSite=lax`, `secure` en producción, con caducidad.
- Rate limiting en memoria para login, registro, recuperación y contacto (`src/lib/rate-limit.ts`).
- Subida de imágenes validada por tamaño y firma binaria (magic bytes), nombre aleatorio.
- Pago digital bloqueado en servidor mientras no exista un proveedor real integrado.
- Bitácora `AuditLog` de acciones de administración.

### SEO y rendimiento
- Metadatos por producto y por página, URLs amigables, `sitemap.xml` dinámico, `robots.txt` (excluye `/admin`, `/account`, `/cart`, `/checkout`, `/api`), Open Graph/Twitter, JSON-LD de producto.
- Fuentes autohospedadas con `next/font`, animaciones CSS, componentes cliente solo donde se necesitan.

---

## 4. Estructura del proyecto

```
prisma/
  schema.prisma          Modelo de datos
  migrations/            Migraciones versionadas
  seed.ts                Datos demo idempotentes
public/
  brand-mark.svg, favicon.svg, logo-light.svg, logo-dark.svg, apple-touch-icon.png
  images/products/*.svg  Ilustraciones de producto de demostración
src/
  app/
    layout.tsx           Fuentes, metadata raíz, Toaster
    (store)/             Tienda: inicio, catálogo, producto, carrito, checkout, cuenta, contacto, faq, legal, auth
    admin/               Panel de administración (layout protegido)
    actions/             Server Actions: auth, checkout, contact, admin
    opengraph-image.tsx, sitemap.ts, robots.ts
  components/
    store/               Header, footer, carrito, producto, filtros, iconos sociales…
    admin/               Shell, formularios, editores, gráfica de ventas…
  lib/
    auth.ts              Sesión JWT, hash, requireAdmin, auditoría
    validations.ts       Esquemas Zod y constantes de estados
    settings.ts          Definición central de ajustes de tienda
    orders.ts            Números de pedido, cupones, totales
    uploads.ts           Validación y almacenamiento de imágenes (local/Cloudinary)
    rate-limit.ts, utils.ts, db.ts
```

---

## 5. Requisitos

- Node.js 20.12 o superior (recomendado 22 LTS).
- npm.
- Opcional: PostgreSQL 14+ para producción.

> Nota: ESLint 10 usa `util.styleText` (Node ≥ 20.12). En Node 20.11 `npm run lint` falla al formatear; usa Node 22 LTS.

---

## 6. Instalación y ejecución local

```bash
npm install
cp .env.example .env          # en Windows: copy .env.example .env
npx prisma generate
npx prisma migrate dev        # aplica migraciones y crea prisma/dev.db
npm run db:seed               # datos demo (idempotente)
npm run dev                   # http://localhost:3000
```

### Credenciales demo

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@francyraciel.com` | `admin123` |
| Cliente | `cliente@francyraciel.com` | `cliente123` |

Cupones demo: `BIENVENIDA10` (10 % de descuento) y `ENVIOGRATIS` ($150 de descuento en compras desde $800).

> Cambia estas credenciales y `NEXTAUTH_SECRET` antes de publicar.

---

## 7. Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | `prisma generate` + build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint (requiere Node ≥ 20.12) |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:deploy` | `prisma migrate deploy` (producción) |
| `npm run db:seed` | Semilla demo |
| `npm run db:studio` | Prisma Studio |
| `npm run db:push` | Sincroniza esquema sin migración (solo prototipado) |

---

## 8. Variables de entorno

Ver `.env.example`. Variables realmente usadas por el código:

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión Prisma. Dev: `file:./dev.db` |
| `NEXTAUTH_SECRET` | Firma de los JWT de sesión. **Obligatoria en producción** (mín. 32 caracteres) |
| `APP_URL` | URL pública para metadata, sitemap, robots y Open Graph |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Opcionales; si están las tres, las subidas van a Cloudinary |

Las claves de Stripe/SMTP que aparecen comentadas en `.env.example` son solo referencia para futuras integraciones; el código no las usa.

---

## 9. Producción

### Base de datos PostgreSQL
1. En `prisma/schema.prisma` cambia `provider = "sqlite"` por `provider = "postgresql"`.
2. Define `DATABASE_URL="postgresql://usuario:password@host:5432/francy_raciel?schema=public"`.
3. Genera la migración inicial de Postgres (las migraciones actuales son de SQLite):
   ```bash
   npx prisma migrate dev --name init_postgres
   ```
   y en el servidor aplica con `npm run db:deploy`.

### Despliegue
```bash
npm ci
npx prisma generate
npm run db:deploy
npm run db:seed      # solo si quieres datos demo; en tienda real crea tu admin y ajusta todo desde /admin
npm run build
npm run start
```
- Define `NEXTAUTH_SECRET` y `APP_URL` reales.
- En hosts serverless (Vercel, etc.) el sistema de archivos es efímero: configura **Cloudinary** para las imágenes y usa PostgreSQL.
- Sirve la app detrás de HTTPS (la cookie de sesión es `secure` en producción).

---

## 10. Pagos, correo y almacenamiento — estado real

- **Pagos**: los métodos *Efectivo*, *Transferencia* y *Contra entrega* registran el pedido y quedan pendientes de confirmación manual por la tienda. **No se simulan pagos reales.** El método *Pago digital* existe en el modelo y puede activarse en administración, pero el checkout lo rechaza en servidor con un mensaje explícito hasta integrar un proveedor externo (Stripe, PayPal, Mercado Pago…). No se almacenan datos de tarjetas.
- **Correo**: no hay proveedor configurado. La recuperación de contraseña guarda el token (hasheado) y registra el enlace en la consola del servidor; en desarrollo también lo devuelve al navegador. Para producción hay que integrar un proveedor SMTP/transaccional. Tampoco se envían correos de confirmación de pedido.
- **Imágenes**: en desarrollo se guardan en `public/uploads` (ignorado por git). En producción configura Cloudinary. Las fotos de producto de la semilla son ilustraciones SVG de marca (`public/images/products/`) como marcadores de posición; súbelas desde **Admin → Productos → Editar → Imágenes**.

---

## 11. Pruebas realizadas

- `npx tsc --noEmit` sin errores.
- `npm run build` correcto (todas las rutas compiladas; `/admin` y `/account` redirigen a login sin sesión).
- Prueba end-to-end con navegador headless (Microsoft Edge + Playwright):
  registro de cliente → selección de variantes → añadir al carrito → persistencia tras recargar → checkout con cupón `BIENVENIDA10` y pago en efectivo → confirmación → pedido visible en la cuenta → envío del formulario de contacto → login de administrador → cambio de estado del pedido a *Confirmado* → carga de todas las secciones del panel. Sin errores de consola.
- ESLint sin errores (ejecutado con Node ≥ 20.12 o formateador JSON).
