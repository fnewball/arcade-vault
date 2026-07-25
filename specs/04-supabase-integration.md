# SPEC 04 — Integración de Supabase

> **Status:** Implementado
> **Depends on:** Ninguno
> **Date:** 2026-07-25
> **Objective:** Instalar y configurar el cliente de Supabase (`@supabase/supabase-js` + `@supabase/ssr`) en la aplicación Next.js, con clientes de navegador y de servidor listos para usar, variables de entorno documentadas, y una ruta de diagnóstico que confirme la conexión — sin implementar todavía ninguna funcionalidad de auth, puntuaciones o catálogo (quedan para specs futuros).

## Scope

**In:**

- Instalar `@supabase/supabase-js` y `@supabase/ssr` como dependencias npm.
- `lib/supabase/client.ts`: factory `createClient()` para el navegador (Client Components), usando `createBrowserClient` de `@supabase/ssr`.
- `lib/supabase/server.ts`: factory `createClient()` (async) para Server Components/Server Actions/Route Handlers, usando `createServerClient` de `@supabase/ssr` con el API async de `cookies()` (`await cookies()`) propia de esta versión de Next.js.
- Variables de entorno `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, agregadas a `.env.template` (sin valores reales) y a `.env.local` (con los valores reales del proyecto ya existente `gdcxfbxlhibvocryojfp`, gitignored).
- Ruta de diagnóstico `app/api/health/supabase/route.ts` (`GET`): usa el cliente de servidor para hacer una llamada trivial a Supabase (ej. `auth.getSession()` o una consulta simple que no dependa de tablas existentes) y responde `{ ok: true }` / `{ ok: false, error }` según el resultado.
- `npm run build` y `npm run lint` deben pasar con las nuevas dependencias y archivos.

**Out of scope (queda para specs futuros):**

- Autenticación real (login/signup, OAuth con Google/GitHub, sesiones de usuario) — reemplazo de `UserProvider`/`lib/storage.ts`.
- `proxy.ts` para refresco de sesión en cada request (no tiene efecto sin auth todavía).
- Persistencia de puntuaciones en una tabla de Supabase (reemplazo de `saveScore()`/`seededScores()`).
- Migrar el catálogo de juegos (`GAMES` en `lib/data.ts`) a una tabla de Supabase.
- Creación de cualquier tabla, migración SQL o política RLS — el proyecto queda sin tablas (`list_tables` confirma que está vacío), listo para que specs futuros las definan.
- Tests automatizados.

## Data model

Esta spec no introduce estructuras de datos persistentes ni tablas en Supabase (el proyecto queda sin tablas, listo para que specs futuros las definan). Solo define un tipo efímero para la respuesta de la ruta de diagnóstico:

```ts
// app/api/health/supabase/route.ts
type HealthResponse =
  | { ok: true }
  | { ok: false; error: string };
```

## Implementation plan

1. Instalar `@supabase/supabase-js` y `@supabase/ssr` (`npm install @supabase/supabase-js @supabase/ssr`). Prueba: `npm run build` sigue pasando (sin uso todavía, no debería romper nada).
2. Agregar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` a `.env.template` (sin valores) y a `.env.local` (con los valores reales del proyecto `gdcxfbxlhibvocryojfp`: URL `https://gdcxfbxlhibvocryojfp.supabase.co` y la publishable key `sb_publishable_...` obtenida del proyecto). Prueba: las variables están disponibles vía `process.env` en dev (`npm run dev`, sin errores).
3. Crear `lib/supabase/client.ts` con `createClient()` usando `createBrowserClient` de `@supabase/ssr`, tipado con TypeScript strict. Prueba: el archivo compila sin errores de tipos (`npm run build`).
4. Crear `lib/supabase/server.ts` con `createClient()` async usando `createServerClient` de `@supabase/ssr` y `await cookies()` de `next/headers` (API async propia de esta versión de Next.js). Prueba: el archivo compila sin errores de tipos.
5. Crear `app/api/health/supabase/route.ts` con un `GET` que llama al cliente de servidor (ej. `supabase.auth.getSession()`), captura cualquier error y responde `{ ok: true }` o `{ ok: false, error: string }`. Prueba manual: `npm run dev`, visitar `/api/health/supabase` y confirmar `{ ok: true }` con las credenciales reales configuradas.
6. `npm run lint` y `npm run build`; confirmar que el build no requiere las variables de Supabase en build-time (el cliente de servidor solo se instancia en runtime dentro del route handler).

## Acceptance criteria

- [ ] `npm install` incluye `@supabase/supabase-js` y `@supabase/ssr` en `package.json`.
- [ ] `.env.template` documenta `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sin valores reales; `.env.local` tiene los valores reales y no se commitea (ya cubierto por `.gitignore` existente).
- [ ] `lib/supabase/client.ts` exporta un `createClient()` utilizable desde Client Components sin errores de tipos.
- [ ] `lib/supabase/server.ts` exporta un `createClient()` async utilizable desde Server Components/Server Actions/Route Handlers, usando `await cookies()`.
- [ ] `npm run dev` levanta la app sin errores en consola.
- [ ] Visitar `/api/health/supabase` con las variables de entorno reales configuradas responde `{ ok: true }`.
- [ ] Visitar `/api/health/supabase` con una `NEXT_PUBLIC_SUPABASE_URL` o key inválida responde `{ ok: false, error: "..." }` sin crashear el servidor.
- [ ] `npm run lint` y `npm run build` pasan sin errores.
- [ ] `mcp__supabase__list_tables` sigue mostrando el esquema `public` sin tablas (esta spec no crea ninguna).

## Decisions

- **Sí:** Instalar `@supabase/supabase-js` + `@supabase/ssr` (no solo `supabase-js`) — deja lista la base de cliente navegador/servidor con cookies que necesitarán los specs futuros de auth y persistencia, evitando tener que migrar después.
- **Sí:** Usar la `publishable key` moderna (`sb_publishable_...`) en vez de la `anon key` legacy — es la recomendada por Supabase para apps nuevas por mejor seguridad y rotación independiente.
- **Sí:** Agregar una ruta de diagnóstico temporal (`/api/health/supabase`) como criterio de aceptación verificable, en vez de depender solo de que el build pase — confirma la conexión real contra el proyecto, no solo que el código compile.
- **No:** Crear `proxy.ts` para refresco de sesión en esta spec — sin auth todavía no tiene efecto observable; se agrega en el spec de autenticación. Nota registrada: en esta versión de Next.js `middleware.ts` fue renombrado a `proxy.ts` (breaking change respecto a versiones anteriores).
- **No:** Crear tablas, migraciones o políticas RLS en Supabase — el proyecto queda vacío (`list_tables` confirma cero tablas), listo para que cada spec futuro (auth, puntuaciones, catálogo) defina su propio esquema.
- **No:** Reemplazar `UserProvider`/`lib/storage.ts` (auth falsa) ni `seededScores()` (puntuaciones falsas) — quedan intactos hasta sus specs correspondientes.

## Risks

| Riesgo | Mitigación |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ausentes o mal configuradas en producción rompen silenciosamente cualquier feature futura que use el cliente | La ruta `/api/health/supabase` sirve como chequeo verificable en cualquier entorno; el cliente de servidor solo se instancia en runtime, así que un valor faltante no rompe el build, solo se detecta al llamar la ruta. |
| Confundir `middleware.ts` con `proxy.ts` al implementar auth en el spec futuro, por ser un cambio no estándar de esta versión de Next.js | Documentado explícitamente en la sección de Decisiones para que el próximo spec no lo pase por alto. |
