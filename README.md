# AGUANTE 🇦🇷

Micro-mecenazgo e impulsos **100 % en Pesos Argentinos (ARS)** para creadores independientes.

Recibí impulsos de tu comunidad, activá **metas colectivas** con progreso en vivo, cobrá por
**Mercado Pago** y retirá directo a tu **CBU, CVU o alias** con una comisión fija del **5 %**.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** (tema propio Aguante/night)
- **Postgres** con la capa de datos propia (`src/db/index.ts`) que resuelve los nombres reales de
  columna en runtime y normaliza las filas a camelCase
- **Mercado Pago / Mercado Libre** OAuth (PKCE) + checkout por preferencias + webhook

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completá DATABASE_URL y ADMIN_PASSWORD
npm run db:create             # crea el esquema (idempotente)
npm run db:seed               # opcional: datos de ejemplo
npm run dev
```

Scripts disponibles:

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y server de producción |
| `npm run lint` | ESLint |
| `npm run db:create` | Crea el esquema en Postgres (`create-aguante-db.cjs`) |
| `npm run db:check` | Chequea la conexión y cuenta filas (`dbcheck.cjs`) |
| `npm run db:seed` | Siembra los datos de ejemplo |
| `npm run db:push` / `db:generate` | Drizzle Kit |

## Rutas

- `/` — landing (creadores destacados, cómo funciona, metas, calculadora, FAQ)
- `/explorar` — comunidad de creadores con buscador y filtros
- `/[username]` — perfil público del creador (muro de la comunidad + widget de impulso)
- `/crear-perfil` — alta de creador
- `/login` · `/post-login` — acceso con Mercado Pago, Mercado Libre o email
- `/dashboard` — panel del creador (balance, metas, retiros, respuestas)
- `/admin` — panel de administración (gate con `ADMIN_PASSWORD`)

## API

| Endpoint | Qué hace |
| --- | --- |
| `GET /api/health` | Estado del servicio |
| `GET /api/creators` | Creadores públicos (sin datos bancarios) |
| `GET /api/creators/[username]` | Perfil público + meta + muro (sin emails) |
| `GET /api/creators/[username]/dashboard` | Panel completo — **sólo el creador o admin** |
| `GET /api/goals` | Metas colectivas |
| `GET /api/donations` | Donaciones de un creador (sin email del donante) |
| `POST /api/donations` | Crea un impulso (checkout de Mercado Pago o modo demo) |
| `POST /api/donations/[id]/reply` | Respuesta del creador |
| `GET · POST /api/withdrawals` | Retiros — **listado sólo para el creador o admin** |
| `POST /api/auth/login` · `logout` · `GET me` | Sesión por cookie firmada |
| `GET /api/auth/mercadopago` · `mercadolibre` (+ `/callback`) | OAuth con PKCE |
| `POST /api/register` | Alta de creador |
| `POST /api/payments/mercadopago` | Preferencia de checkout |
| `POST /api/webhooks/mercadopago` | Confirmación/reembolso del pago |
| `POST /api/admin/check` · `admin/login` | Gate de administración |
| `PATCH /api/admin/withdrawals/[id]` | Aprobar / rechazar un retiro |

## Reglas de negocio

- 1 impulso = `impulsePrice` del creador; total = `impulsos × precio`.
- Comisión fija **5 %**: el creador acredita el **95 %** de inmediato en su balance.
- Retiro mínimo: **$1.000 ARS** (CBU/CVU o alias + titular).
- Mensaje del donante: hasta **280 caracteres**; el creador puede responder.
- Donación anónima: no se expone nombre ni email.
- Sin credenciales de Mercado Pago el checkout corre en **modo demostración** (no cobra dinero real).

## Privacidad

Los datos que la app original exponía sin filtro (email de los donantes, datos bancarios de los
creadores y retiros completos desde rutas públicas) **no se reproducen**:

- `/api/creators` y `/api/creators/[username]` devuelven los datos de cobro vacíos.
- `/api/donations` no devuelve el email del donante.
- `/api/withdrawals` y `/api/creators/[username]/dashboard` exigen sesión del creador o de admin.

Ver [`RECOVERY.md`](./RECOVERY.md) para el detalle de la recuperación y de las diferencias con la
versión original.
