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

## Mercado Pago (pagos reales)

Sin credenciales el checkout corre en **modo demostración** (no cobra dinero real). Para cobrar de
verdad:

1. En la app de Mercado Pago (Dev Tools → *Tu negocio* → *Aplicaciones*) copiá el **Client ID** y
   generá un **Client Secret** y un **Access Token** de producción.
2. Registrá las URIs de callback:

   | Entorno | Callback OAuth | Webhook de pagos |
   | --- | --- | --- |
   | Producción | `https://aguante-ar.vercel.app/api/mercadopago/callback` | `https://aguante-ar.vercel.app/api/webhooks/mercadopago` |
   | Preview | `https://<alias-de-rama>.vercel.app/api/mercadopago/callback` | `https://aguante-ar.vercel.app/api/webhooks/mercadopago` |

   El webhook apunta al dominio de **producción** también desde los previews: los deployments con
   protección de Vercel piden login y Mercado Pago no podría llamar al webhook. La base de datos es
   la misma, así que el impulso se acredita igual.

3. Cargá las variables en el proyecto de Vercel (Project → Settings → Environment Variables):

   | Variable | Target | Para qué |
   | --- | --- | --- |
   | `MERCADOPAGO_CLIENT_ID` | production (+ preview) | OAuth |
   | `MERCADOPAGO_CLIENT_SECRET` | production (+ preview) | OAuth |
   | `MERCADOPAGO_ACCESS_TOKEN` | production (+ preview) | checkout y consulta de pagos |
   | `WEBHOOK_SECRET` | production (+ preview) | verifica la firma `x-signature` |
   | `MERCADOPAGO_REDIRECT_URI` | production (opcional) | si no se define se deduce del dominio |
   | `MERCADOPAGO_WEBHOOK_URL` | production (opcional) | fuerza una URL de webhook |
   | `SESSION_SECRET` | production (+ preview) | firma las cookies de sesión |

   Los secretos **no van al repositorio**: se cargan en Vercel y nunca se commitean.

4. Flujo del impulso:

   1. `POST /api/donations` crea la donación en `pending` y la preferencia de checkout
      (`external_reference` = id de la donación, `notification_url` = webhook, `back_urls` =
      `/post-donacion`).
   2. El donante paga en Mercado Pago.
   3. Llega el webhook: se verifica la firma `x-signature`, se **consulta el pago en la API** (el
      cuerpo del webhook no se toma como verdad) y se acredita el 95 % neto. Es idempotente: un
      webhook repetido no suma dos veces.
   4. Si el webhook se demora, `/post-donacion` llama a `POST /api/donations/[id]/sync`, que
      concilia el pago contra la API y acredita igual.
   5. Si el pago se rechaza o se devuelve, el webhook revierte el crédito.

### Probar sin cobrar de verdad

- Con un **Access Token de prueba** (`TEST-...`) el checkout abre el sandbox de Mercado Pago.
- Con `MERCADOPAGO_API_BASE_URL` se puede apuntar a un mock local de la API (sólo desarrollo).
- Si no hay `MERCADOPAGO_ACCESS_TOKEN`, la app corre en **modo demostración**: no cobra y acredita
  el impulso en el momento.

## Rutas

- `/` — landing (creadores destacados, cómo funciona, metas, calculadora, FAQ)
- `/explorar` — comunidad de creadores con buscador y filtros
- `/[username]` — perfil público del creador (muro de la comunidad + widget de impulso)
- `/crear-perfil` — alta de creador
- `/login` · `/post-login` — acceso con Mercado Pago, Mercado Libre o email
- `/post-donacion` — retorno del checkout: confirma el pago con Mercado Pago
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
| `POST /api/donations/[id]/sync` | Concilia el pago contra la API de Mercado Pago (retorno del donante) |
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
- Sin `MERCADOPAGO_ACCESS_TOKEN` el checkout corre en **modo demostración** (no cobra dinero real).
- El crédito del impulso se hace **idempotente** y siempre contra el estado real del pago en la API
  de Mercado Pago: ni el webhook ni el retorno del donante acreditan dos veces.

## Privacidad

Los datos que la app original exponía sin filtro (email de los donantes, datos bancarios de los
creadores y retiros completos desde rutas públicas) **no se reproducen**:

- `/api/creators` y `/api/creators/[username]` devuelven los datos de cobro vacíos.
- `/api/donations` no devuelve el email del donante.
- `/api/withdrawals` y `/api/creators/[username]/dashboard` exigen sesión del creador o de admin.

Ver [`RECOVERY.md`](./RECOVERY.md) para el detalle de la recuperación y de las diferencias con la
versión original.
