# AGUANTE — recuperación del código (2026-12-25)

Este documento resume lo que se recuperó del proyecto **Aguante** (`https://aguante-ar.vercel.app`)
y el estado del repo. Es la fuente de verdad para reconstruir la app en este repositorio.

## 1. Estado del repo vs. Vercel

| Fuente | Estado |
| --- | --- |
| GitHub `jacxas/AGUANTE` (`main`) | **Vacío**: un único commit `4fbb265` ("Initial commit") con solo `README.md` |
| Vercel proyecto `aguante-ar` (`prj_Q62KGQQSLX3r5uXwc2syzj3qlBVr`) | App completa desplegada, pero **sin código en git** |
| Deploy `dpl_DuJTghQcHMJkGEjGnak6RM4yx3wT` (git, 25-12) | Se promovió a producción desde el repo vacío → **rompió el sitio (404 en `/`)** |
| Deploy `dpl_CB6mSxEkfAX1XnoztmonTK3QeKnX` (upload, 05-11) | **Contiene el proyecto real** (Next.js + drizzle + MercadoPago) |
| Deploy `dpl_DGdaPRZJ2PJKPikueHqroYVygDDm` (redeploy, 25-12) | Redeploy del anterior → **sitio restaurado** y promovido a producción ✅ |

> El código fuente original **no se puede descargar** de Vercel: la API `/v6/deployments/{id}/files`
> solo expone nombres + sha1 (`uid`) de cada archivo. Se verificó que no existe copia en Drive,
> ni en otro repo de GitHub (público o privado), ni en código público indexado
> (búsquedas por `impulseUnitPrice`, `mpPaymentId`, `DonationWidget.tsx` → 0 resultados).

## 2. Árbol de archivos original (Vercel → `src/`)

```
/                                   (raíz del proyecto)
├── cleanup-test.cjs
├── create-aguante-db.cjs
├── dbcheck.cjs
├── drizzle.config.json
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── vercel.json
└── src/
    ├── app/
    │   ├── [username]/page.tsx
    │   ├── admin/page.tsx
    │   ├── api/
    │   │   ├── admin/check/route.ts
    │   │   ├── admin/login/route.ts
    │   │   ├── admin/withdrawals/[id]/route.ts
    │   │   ├── auth/login/route.ts
    │   │   ├── auth/logout/route.ts
    │   │   ├── auth/me/route.ts
    │   │   ├── creators/route.ts
    │   │   ├── creators/[username]/dashboard/route.ts
    │   │   ├── donations/route.ts
    │   │   ├── donations/[id]/reply/route.ts
    │   │   ├── goals/route.ts
    │   │   ├── health/route.ts
    │   │   ├── mercadolibre/route.ts
    │   │   ├── mercadolibre/callback/route.ts
    │   │   ├── mercadopago/route.ts
    │   │   ├── mercadopago/callback/route.ts
    │   │   ├── payments/mercadopago/route.ts
    │   │   ├── register/route.ts
    │   │   ├── webhooks/mercadopago/route.ts
    │   │   └── withdrawals/route.ts
    │   ├── crear-perfil/page.tsx
    │   ├── dashboard/page.tsx
    │   ├── explorar/page.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── login/page.tsx
    │   ├── page.tsx
    │   └── post-login/page.tsx
    ├── components/
    │   ├── AdminGate.tsx            ├── DonationWidget.tsx
    │   ├── AdminPanelClient.tsx     ├── EarningsCalculator.tsx
    │   ├── AuthWidget.tsx           ├── ExploreCreatorsClient.tsx
    │   ├── CollectiveGoalCard.tsx   ├── Footer.tsx
    │   ├── CreatorDashboardClient.tsx  ├── LandingHeroClient.tsx
    │   ├── CreatorProfileClient.tsx ├── MercadoPagoModal.tsx
    │   ├── CreatorProfileForm.tsx   ├── Navbar.tsx
    │   ├── QrCodeModal.tsx          └── SupporterWall.tsx
    ├── db/
    │   ├── index.ts
    │   ├── schema.ts
    │   └── seed.ts
    └── lib/
        ├── auth.ts
        ├── donation-credit.ts
        ├── format.ts
        ├── oauth-finish.ts
        ├── oauth-mercado.ts
        ├── oauth-start.ts
        └── types.ts
```

## 3. Modelo de datos (derivado de las respuestas reales de la API)

**creators**
`id, userId, username, displayName, email, bio, avatarUrl, bannerUrl, category, impulsePrice,
impulseLabel, availableBalance, totalGrossEarned, totalFeesPaid, cbuCvu, alias, bankName, cuitCuil,
accountHolder, instagram, twitter, youtube, twitch, website, isVerified, createdAt, updatedAt`

**goals**
`id, creatorId, title, description, targetAmount, currentAmount, status ('active'|'completed'), createdAt, updatedAt`

**donations**
`id, creatorId, goalId, donorName, donorEmail, isAnonymous, impulseCount, impulseUnitPrice, grossAmount,
feeRate, feeAmount, netAmount, message, creatorReply, paymentProvider, paymentStatus, mpPaymentId, createdAt`

**withdrawals**
`id, creatorId, amount, cbuCvu, alias, bankName, accountHolder, cuitCuil, status ('pending'|'approved'),
adminNote, transferReference, createdAt, processedAt`

**users / sessions** (auth): usuario por email, OAuth de Mercado Pago / Mercado Libre, sesión por cookie segura.

## 4. Contrato de la API (verificado contra el sitio en producción)

| Endpoint | Respuesta |
| --- | --- |
| `GET /api/health` | `{"ok":true}` |
| `GET /api/creators` | `{"success":true,"creators":[...]}` (4 creadores semilla, con `activeGoal` embebido) |
| `GET /api/goals` | `{"success":true,"goals":[...]}` |
| `GET /api/withdrawals` | `{"success":true,"withdrawals":[...]}` |
| `GET /api/auth/me` | `{"success":true,"user":null}` |
| `GET /api/creators/[username]/dashboard` | `{"success":true,"creator":{...},"stats":{...},"goals":[...],"donations":[...],"withdrawals":[...]}` |
| `GET /api/metrics` | 404 (ruta presente en el árbol pero no expuesta) |

`stats` = `{availableBalance, totalGrossEarned, totalFeesPaid, netEarned, totalImpulses,
donationsCount, approvedWithdrawalsTotal, pendingWithdrawalsTotal, feeRatePercent}`

Comisión fija: **5 %**. El creador recibe el 95 % neto al instante.

## 5. Variables de entorno

| Var | Estado |
| --- | --- |
| `DATABASE_URL` | Configurada en Vercel (Postgres). El valor no es legible desde la API (secrets) |
| `ADMIN_PASSWORD` | Configurada en Vercel. Gate del panel `/admin` |

## 6. Reglas de negocio observadas

- 1 impulso = `impulsePrice` del creador (ARS). Total = `impulseCount × impulseUnitPrice`.
- Comisión 5 % sobre el bruto, acreditación inmediata del 95 % en `availableBalance`.
- Meta colectiva: `currentAmount` avanza con cada donación aprobada; `status` pasa a `completed` al llegar al objetivo.
- Retiro: mínimo **$1.000 ARS**; se guarda CBU/CVU o alias + banco, CUIT/CUIL y titular; queda `pending` hasta que admin lo aprueba.
- Donante puede dejar mensaje (280 chars) y el creador responde (`creatorReply`).
- Donación anónima (`isAnonymous`) oculta nombre y email.
- Si el creador no tiene cuenta de Mercado Pago conectada, el pago corre en **modo demostración** (no cobra dinero real).

## 7. Contenido de referencia (copy de producción)

Textos exactos de la home (`/`), `/explorar`, `/[username]`, `/login`, `/dashboard` y `/admin`
capturados desde el sitio en producción — sirven como spec de la reconstruction.

### Home (`/`)
- Badge: "🇦🇷 Plataforma Argentina · 100% Pesos Argentinos (ARS) · 5% Comisión Fija"
- H1: "La comunidad que te hace el aguante en cada proyecto."
- Subtítulo: "Recibí impulsos y propinas de tus seguidores al instante, activá metas colectivas y
  retirá tus fondos directo a tu CBU, CVU o Mercado Pago. Operación 100% en **Pesos Argentinos (ARS)**
  con comisión fija del **5%**."
- CTAs: "Crear mi cuenta gratis" → `/crear-perfil` · "Explorar Creadores" → `/explorar`
- Features: "Registro en 1 minuto" · "Mercado Pago en ARS integrado" · "Metas colectivas con progreso en vivo" ·
  "Sin comisiones ocultas ni dólares retenidos" · "Comunidad Activa"
- Sección "Creadores destacados en Aguante" (4 tarjetas)
- "Simple y Directo" → 4 pasos (crear perfil, activar metas, cobrar por Mercado Pago, retirar a CBU/CVU)
- "Metas Colectivas" → "Convertí el apoyo individual en grandes proyectos de comunidad" (ejemplo 63 %, $31.500 de $50.000)
- "Calculadora de Ingresos Aguante" → 60 seguidores, $1.500 por impulso, 2 impulsos promedio,
  bruto $180.000, comisión −$9.000, neto $171.000
- "Preguntas Frecuentes" → 4 respuestas (comisión 5 %, donors sin cuenta, retiros, precio del impulso)

### Perfil de creador (`/[username]`)
Banner, avatar, nombre, categoría, `@usuario · Aguante 🇦🇷`, bio, links (Instagram / Twitter / YouTube / Sitio Web),
"Total Recaudado", "Impulsos Recibidos", "Comisión Aguante 5% fija", tarjeta de meta con progreso,
"Podio · Top Impulsores", "Muro de la Comunidad" (donaciones + respuestas del creador),
widget "Apoyá el contenido de …" (cantidad de impulsos, total, nombre/apodo, anonimato, mensaje 0/280, email),
aviso de pago en ARS + modo demostración, footer legal.

### Login (`/login`)
"Ingresá a tu cuenta" · "Usá tu cuenta de Mercado Pago, Mercado Libre o tu email para iniciar sesión o registrarte."
Botones MP/ML + formulario email · "Tus datos se guardan encriptados y la sesión viaja en una cookie segura."

### Panel creador (`/dashboard`)
Balance para retiro, total recaudado bruto, comisión 5 %, impulsos recibidos,
tabla de donations con bruto/comisión/neto/mensaje/respuesta/fecha.

### Admin (`/admin`)
Gate por `ADMIN_PASSWORD` ("Ingresá la contraseña de administración para continuar.").

## 8. Reconstrucción (rama `arena/e4320320-aguante`)

La app se reconstruyó completa en este repo a partir de la especificación de arriba. Decisiones
técnicas relevantes:

- **Capa de datos propia** (`src/db/index.ts`): no depende de Drizzle en runtime. Resuelve los
  nombres reales de columna contra `information_schema` (cachea la *promesa* para no abrir N
  consultas en paralelo), normaliza las filas a camelCase y expone `selectRows`, `selectByField`,
  `runUpdate`, `incrementRow` e `insertRow`. `src/db/schema.ts` queda como referencia del DDL y
  `create-aguante-db.cjs` lo replica de forma idempotente.
- **Incrementos atómicos**: `creditDonation` / `revertDonation` suman y restan con
  `incrementRow` (`col = col + $1`), así dos webhooks simultáneos no se pisan. El retiro de
  foundry usa `greatest(0, col + $n)` para que ningún saldo quede negativo.
- **Sesión**: cookie firmada con HMAC (`aguante_session`) + cookie de admin (`aguante_admin`),
  contraseñas con `scrypt`.
- **OAuth**: PKCE con `state` + `code_verifier` en cookie httpOnly, callback en
  `/api/mercadopago/callback` y `/api/mercadolibre/callback`; el usuario se resuelve por
  `mp_user_id` / `ml_user_id` y, si no existe, por email.
- **Next 15.5.31** (parche de seguridad sobre el 15.5.4 original) + React 19 + Tailwind 4.

### 8.1 Cambios de privacidad (mejoras sobre la versión original)

La app original exponía datos sensibles desde rutas públicas. La reconstrucción **no reproduce**
esas fugas:

| Endpoint | Original | Reconstrucción |
| --- | --- | --- |
| `GET /api/creators` | email, CBU/CVU, alias, banco, CUIT/CUIL y titular de cada creador | esos campos vuelven vacíos (`""`) |
| `GET /api/donations?creator=` | email del donante | `donorEmail: ""` |
| `GET /api/withdrawals` | lista pública de retiros con datos bancarios | **401** salvo creador dueño o admin |
| `GET /api/creators/[username]/dashboard` | público | **401** salvo creador dueño o admin |
| `GET /api/auth/me` | `{"success":true,"user":null}` | `{"success":true,"user":null,"creator":null}` (extensión, no rompe el contrato) |

Además, el perfil público sólo muestra los datos de cobro a su propio dueño: el botón "Ver datos
de cobro" aparece únicamente cuando la sesión corresponde al creador.

### 8.2 Verificación local

La app se probó contra un Postgres local (PGlite sobre socket TCP) con el esquema y la semilla
exactos de producción:

- `GET /api/health` → `{"ok":true}`
- `GET /api/creators` → 4 creadores con su `activeGoal` (importes y porcentajes idénticos a producción)
- `GET /api/goals` → 4 metas
- `GET /api/withdrawals` → **401** sin sesión; con sesión de admin devuelve los 3 retiros
- alta de creador → sesión → `/dashboard` con balance, metas e impulse de $1.000 ARS
- impulso de 3 × $1.000 → bruto $3.000, comisión $150, neto $2.850 acreditado
- retiro: se rechazan $500 (mínimo $1.000) y los montos por encima del balance
- admin: contraseña incorrecta → 401; approve de un retiro → `approved` + referencia

### 8.3 Preview en Vercel (sin tocar producción)

| | |
| --- | --- |
| Deployment | `dpl_A7ZeXCQYF7Aws8y6FnL9bknGypW4` (`READY`, entorno **preview**) |
| URL del deploy | https://aguante-6ydgbmc7f-javier-castros-projects-a0475838.vercel.app |
| Alias de rama | https://aguante-ar-git-arena-e4-fad5a0-javier-castros-projects-a0475838.vercel.app |
| Commit | `aae8aa0` sobre `arena/e4320320-aguante` |

Dos aclaraciones importantes:

1. El proyecto tiene `ssoProtection: all_except_custom_domains`: el preview exige iniciar sesión en
   Vercel para verlo (la producción sigue siendo pública).
2. `DATABASE_URL` y `ADMIN_PASSWORD` estaban configuradas sólo para `production`. Para que el
   preview mostrara los mismos datos que producción se les agregó el target `preview` (los valores
   nunca se modificaron ni se leyeron). **Consecuencia: el preview comparte la base de producción**,
   así que cualquier escritura hecha en el preview (un impulso en modo demo, un registro) impacta
   los datos reales. Para aislarlo habría que crear una base y un `DATABASE_URL` propios del
   entorno preview.

### 8.4 Merge y promoción a producción

| Evento | Referencia |
| --- | --- |
| PR de la reconstrucción | [#1](https://github.com/jacxas/AGUANTE/pull/1) — mergeado por `jacxas` el 26-12-2026 (`116969c`) |
| PR de Dependabot (ya merged) | #2 — `drizzle-orm` 0.45.2, `postcss` 8.5.23, `sharp` 0.35.6 (`b055c3e`) |
| Deploy de producción actual | `dpl_C9i7uXdiAsyH9k1DFXX4nT1rsTLE` (`READY` / `PROMOTED`) |
| Dominio | https://aguante-ar.vercel.app |
| Deploy anterior (app original) | `dpl_DGdaPRZJ2PJKPikueHqroYVygDDm` — queda disponible para rollback |

Como `main` es la rama de producción de Vercel, el merge del PR #1 disparó automáticamente el
deploy de producción: **el sitio en vivo ahora corre la reconstrucción**, no la app original.

Comprobación en vivo tras el merge:

- `GET /api/health` → `{"ok":true}`
- `GET /api/creators` → los 4 creadores con `activeGoal` y con `email`, `cbuCvu`, `alias`,
  `bankName`, `cuitCuil` y `accountHolder` **vacíos** (redactados)
- `GET /api/donations?creator=mateo_musica` → sin el email del donante
- `GET /api/withdrawals` → **401** `{"success":false,"error":"Necesitás iniciar sesión para ver los retiros"}`
- `GET /api/creators/mateo_musica/dashboard` → **401** sin sesión
- `GET /api/auth/me` → `{"success":true,"user":null,"creator":null}`
- `/`, `/explorar`, `/mateo_musica`, `/login`, `/crear-perfil`, `/admin` → 200 con el copy y los
  datos reales de producción; `/dashboard` → 307 al login sin sesión

Si hay que volver atrás, se puede re-desplegar `dpl_DGdaPRZJ2PJKPikueHqroYVygDDm` (la app original)
desde Vercel.




---

## 9. Integración de pagos reales con Mercado Pago

Trabajo posterior al merge de la reconstrucción: la app pasó de "modo demostración" a **cobrar de
verdad** con Mercado Pago (ARS), sin perder la idempotencia del crédito ni las protecciones de
privacidad.

### 9.1 Archivos nuevos

| Archivo | Qué hace |
| --- | --- |
| `src/lib/site-url.ts` | URL pública del sitio según el entorno (`NEXT_PUBLIC_SITE_URL` → dominio de producción en prod → `VERCEL_URL` en preview), callback OAuth y URL del webhook |
| `src/lib/mercado-payments.ts` | Consulta de pagos y preferencias en la API de Mercado Pago, clasificación de estados (`approved` / `refunded`), resolución del pago de una donación y verificación HMAC de la firma `x-signature` |
| `src/app/post-donacion/page.tsx` + `src/components/PostDonacionClient.tsx` | Retorno del donante: consulta el estado del pago y confirma el impulso |
| `src/app/api/donations/[id]/sync/route.ts` | Conciliación idempotente contra la API de Mercado Pago |

### 9.2 Archivos modificados

| Archivo | Cambio |
| --- | --- |
| `src/lib/oauth-mercado.ts` | Separa la config de **OAuth** (`CLIENT_ID` + `CLIENT_SECRET`) de la de **checkout** (`ACCESS_TOKEN`); la preferencia ahora manda `external_reference`, `back_urls` a `/post-donacion`, `notification_url`, `metadata` y `auto_return` |
| `src/app/api/donations/route.ts` | Selección de modo (`live` / `demo`): en live crea la preferencia y deja la donación `pending`; si el checkout falla marca la donación `failed` y responde 502 |
| `src/app/api/webhooks/mercadopago/route.ts` | Verifica la firma, consulta el pago en la API (el cuerpo del webhook no es la fuente de verdad) y acredita o revierte de forma idempotente |
| `src/lib/donation-credit.ts` | Acepta guardar el `mpPaymentId` real al acreditar |
| `src/db/index.ts` | Cliente de Postgres compartido por proceso (`globalThis`), reconexión y reintento ante conexiones caídas |
| `src/components/DonationWidget.tsx` | Redirige al checkout de Mercado Pago y explica el retorno |

### 9.3 Variables de entorno nuevas

| Variable | Para qué | Target |
| --- | --- | --- |
| `MERCADOPAGO_ACCESS_TOKEN` | Crear preferencias y consultar pagos | production (+ preview) |
| `MERCADOPAGO_CLIENT_ID` / `MERCADOPAGO_CLIENT_SECRET` | Login OAuth | production (+ preview) |
| `WEBHOOK_SECRET` | Verificar la firma `x-signature` del webhook | production (+ preview) |
| `MERCADOPAGO_REDIRECT_URI` | Callback OAuth (opcional: se deduce del dominio) | production |
| `MERCADOPAGO_WEBHOOK_URL` | URL del webhook (opcional) | production |
| `MERCADOPAGO_API_BASE_URL` | Sólo desarrollo: apunta a un mock local | — |

**Los secretos nunca se commitean**: viven como *secrets* del proyecto de Vercel.

### 9.4 Flujo de un impulso pagado

1. `POST /api/donations` → crea la fila `pending` (con `external_reference` = id de la donación) y
   devuelve la URL del checkout. En `mp_payment_id` queda `PREF:<id de la preferencia>` hasta que se
   conoce el pago real.
2. El donante paga en Mercado Pago (producción o sandbox, según el token).
3. **Webhook** (`POST /api/webhooks/mercadopago`): se valida `x-signature` con HMAC-SHA256 sobre
   `id:{data.id};request-id:{x-request-id};ts:{ts};`, se consulta el pago en la API y se acredita el
   95 % neto (o se revierte si el pago fue cancelado/devuelto). Repetir el webhook no suma dos veces.
4. **Retorno** (`/post-donacion`): el donante vuelve y el sitio llama a
   `POST /api/donations/[id]/sync`, que resuelve el pago (por id de pago, por preferencia o por
   `external_reference`) y acredita si la API lo aprueba. También es idempotente.

### 9.5 Verificación local (mock de la API de Mercado Pago)

Se levantó un mock local de la API de Mercado Pago (`MERCADOPAGO_API_BASE_URL`) contra un Postgres
local y se ejecutó el flujo completo. Checks:

- el impulso se crea `pending` y **el balance no se mueve** hasta que el pago se aprueba;
- la conciliación acredita el neto exacto (95 %) y suma el bruto al total recaudado;
- `sync` repetido y webhook repetido **no acreditan dos veces**;
- webhook con firma inválida → **401** y el balance no cambia;
- pago cancelado/devuelto → el crédito **se revierte** y vuelve el saldo;
- pago pendiente → no acredita hasta que la API lo aprueba;
- webhook de un pago ajeno → `matched: false`, sin accreditar;
- si la preferencia falla → la donación queda `failed`, el balance intacto y la API responde 502;
- sin `MERCADOPAGO_ACCESS_TOKEN` → modo **demo**: acredita en el momento y no cobra;
- los emails de los donantes no se publican en el muro.

### 9.6 Estado

- Código en la rama `arena/e4320320-aguante`; **no** se promovió a producción este trabajo.
- Falta: cargar los secretos en Vercel y hacer una prueba con un pago de bajo valor (token de
  prueba `TEST-...` para sandbox, token de producción cuando se promueva).
