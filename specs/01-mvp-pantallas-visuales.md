# SPEC 01 — MVP visual de Arcade Vault (pantallas sin lógica de juego)

> **Status:** Implementado
> **Depends on:** Ninguno (primer spec del proyecto)
> **Date:** 2026-07-18
> **Objective:** Construir las 5 pantallas visuales de Arcade Vault (biblioteca, detalle de juego, reproductor placeholder, autenticación y salón de la fama) como rutas reales de Next.js App Router, reutilizando los datos mock y el CSS ya migrado a globals.css, sin implementar ningún juego jugable.

## Scope

**In:**

- 5 rutas de Next.js App Router:
  - `/` — Biblioteca (home): hero, buscador, chips de categoría, grid de tarjetas de juego.
  - `/juego/[id]` — Detalle: info del juego, tabla de mejores puntuaciones, botones "Jugar ahora" / "Volver".
  - `/juego/[id]/jugar` — Reproductor (placeholder visual): HUD (jugador, puntuación fija en 0, vidas, nivel), pantalla CRT decorativa sin animación de gameplay, botones Pausa/Fin/Salir, modal de fin de partida con guardado de puntuación (score fijo en 0).
  - `/auth` — Inicio de sesión / registro (tabs), botón "jugar como invitado", botones sociales decorativos (sin funcionalidad real).
  - `/salon-de-la-fama` — Podio top 3 + tabla de mejores puntuaciones por juego, con tabs por juego.
- Nav (desktop + menú hamburguesa móvil) y footer en el layout raíz, compartidos por todas las rutas.
- Datos mock tipados (`GAMES`, `CATS`, generador `seededScores`) portados desde `references/templates/data.jsx`.
- Autenticación simulada: cualquier usuario/contraseña es válido, sesión guardada en `localStorage` (`av_user`), sin backend.
- Guardado de puntuaciones simulado en `localStorage` (`av_scores`) desde el modal de fin de partida.
- Estilos: reutilizar `app/globals.css` (ya migrado) y usar utilidades de Tailwind v4 para cualquier ajuste o pieza nueva.
- Componentes tipados con TypeScript (`strict`), consistente con la config del proyecto.

**Out of scope (for future specs):**

- Lógica de juego real para cualquiera de los 8 juegos (Bloque Buster, Caída, Serpentina, etc.).
- Simulación de puntaje en tiempo real (timer que sube el score, subida de nivel automática, vidas que bajan).
- Backend real / API / base de datos — todo sigue siendo mock y local al navegador.
- Validación real de credenciales, recuperación de contraseña, login social funcional (Google/GitHub).
- Sistema de créditos/monedas (el contador "CRÉDITOS · 03" queda como elemento visual estático).
- Persistencia entre dispositivos o cuentas reales de usuario.
- Tests automatizados (no hay test runner configurado todavía).

## Data model

Se introduce un módulo tipado `lib/data.ts` (reemplaza `references/templates/data.jsx`) con los mismos datos mock:

```ts
export interface Game {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
  cover: string;   // clase CSS de portada, p.ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;   // p.ej. "12.4K"
}

export const GAMES: Game[] = [ /* los 8 juegos del template, sin cambios */ ];
export const CATS = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"] as const;

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/AAAA"
}

export function seededScores(seed: number, count?: number): ScoreRow[];
```

Estado guardado en `localStorage` del navegador (mismo esquema que el template):

```ts
// clave: "av_user"
export interface StoredUser {
  name: string; // iniciales/usuario en mayúsculas, máx. 10 caracteres
}

// clave: "av_scores"
export interface SavedScoreEntry {
  game: string;   // Game.id
  score: number;
  name: string;
  at: number;     // Date.now()
}
```

Convenciones:

- Los nombres de usuario/jugador se normalizan a mayúsculas y se truncan a 10 caracteres (igual que el template).
- Las puntuaciones de las tablas (leaderboard, podio, salón de la fama) se generan con `seededScores`, no vienen de `av_scores` — son datos de ejemplo determinísticos por `id` de juego.

## Implementation plan

1. Crear `lib/data.ts` con los tipos `Game`/`ScoreRow`, el arreglo `GAMES`, `CATS` y la función `seededScores`, portados desde `references/templates/data.jsx`. Prueba manual: `console.log` en un componente temporal o test rápido en `npm run dev`.
2. Crear `lib/storage.ts` con helpers tipados sobre `localStorage`: `getStoredUser`, `setStoredUser`, `clearStoredUser`, `saveScore` (usa las claves `av_user` y `av_scores`).
3. Crear `components/UserProvider.tsx`: contexto de React (`UserContext` + hook `useUser`) que carga el usuario desde `lib/storage.ts` al montar y expone `login`, `logout`.
4. Crear `components/Nav.tsx`: navbar con logo, links (Biblioteca / Salón de la Fama), contador de créditos estático, botón de sesión (usa `useUser`), menú hamburguesa móvil. Resalta el link activo con `usePathname()`.
5. Actualizar `app/layout.tsx`: envolver `children` con `UserProvider`, renderizar `Nav` y el footer (contenido que hoy vive en `app.jsx`) dentro del layout raíz.
6. Reemplazar `app/page.tsx` por la pantalla Biblioteca completa (`/`): hero, buscador, chips de categoría y grid de `GameCard`, usando `lib/data.ts`. Prueba manual: `npm run dev`, ver grid, filtrar por texto y categoría.
7. Crear `app/juego/[id]/page.tsx` (Detalle): portada, tags, descripción, stat-strip, leaderboard con `seededScores`, botones "Jugar ahora" (enlaza a `/juego/[id]/jugar`) y "Volver".
8. Crear `app/juego/[id]/jugar/page.tsx` (Reproductor placeholder): HUD con puntuación fija en 0, pantalla CRT decorativa estática, botones Pausa/Fin/Salir, modal de fin de partida (input de iniciales + guardar vía `saveScore`).
9. Crear `app/auth/page.tsx`: tabs iniciar sesión / crear cuenta, formulario que llama a `login` del contexto y redirige a `/`, botón "jugar como invitado", botones sociales decorativos.
10. Crear `app/salon-de-la-fama/page.tsx`: tabs por juego, podio top 3, tabla de puntuaciones con fila destacada "tu mejor marca" cuando hay sesión iniciada.
11. Revisar `npm run lint` y `npm run build` sin errores; ajuste final de estilos/breakpoints si algo no calza con `globals.css`.

## Acceptance criteria

- [ ] `npm run dev` levanta la app sin errores en consola.
- [ ] `npm run lint` y `npm run build` pasan sin errores.
- [ ] La ruta `/` muestra el hero, el buscador, los chips de categoría y el grid de las 8 tarjetas de juego.
- [ ] Escribir en el buscador o cambiar de chip filtra el grid en tiempo real, sin recargar la página.
- [ ] Buscar un texto que no coincide con ningún juego muestra el mensaje "NO HAY RESULTADOS".
- [ ] Hacer clic en una tarjeta o en su botón "JUGAR" navega a `/juego/[id]` con la información correcta de ese juego.
- [ ] `/juego/[id]` muestra la portada, tags, descripción, stat-strip y el leaderboard con 10 filas ordenadas por puntuación descendente.
- [ ] El botón "JUGAR AHORA" en `/juego/[id]` navega a `/juego/[id]/jugar`.
- [ ] `/juego/[id]/jugar` muestra el HUD (jugador, puntuación en 0, vidas, nivel) y la pantalla CRT sin ninguna animación de puntaje o gameplay.
- [ ] El botón "PAUSA" en el reproductor alterna el overlay "EN PAUSA" sin afectar la puntuación (que permanece en 0).
- [ ] El botón "FIN" abre el modal de fin de partida con la puntuación final en 0.
- [ ] Ingresar iniciales y presionar "GUARDAR PUNTUACIÓN" persiste una entrada en `localStorage` bajo la clave `av_scores` y muestra el mensaje "PUNTUACIÓN GUARDADA".
- [ ] El botón "SALIR" en el reproductor vuelve a `/juego/[id]`.
- [ ] `/auth` permite alternar entre las pestañas "INICIAR SESIÓN" y "CREAR CUENTA".
- [ ] Enviar el formulario de `/auth` (con cualquier usuario/contraseña) guarda la sesión en `localStorage` bajo la clave `av_user`, redirige a `/` y el nombre de usuario aparece en el botón de sesión del navbar.
- [ ] El botón "JUGAR COMO INVITADO" en `/auth` navega a `/` sin crear sesión (`av_user` permanece vacío o se limpia).
- [ ] Con sesión iniciada, el botón de sesión del navbar muestra el nombre de usuario y permite cerrar sesión (limpia `av_user`).
- [ ] `/salon-de-la-fama` muestra el podio (top 3) y la tabla completa de puntuaciones del juego seleccionado en las tabs.
- [ ] Cambiar de tab en `/salon-de-la-fama` actualiza el podio y la tabla con los datos del juego correspondiente.
- [ ] Con sesión iniciada, `/salon-de-la-fama` muestra la fila destacada "TU MEJOR MARCA EN [juego]"; sin sesión, esa fila no aparece.
- [ ] El link activo en el navbar (Biblioteca / Salón de la Fama) se resalta según la ruta actual, incluyendo cuando se está en `/juego/[id]` o `/juego/[id]/jugar` (resalta Biblioteca).
- [ ] El menú hamburguesa funciona correctamente en viewport móvil (< 840px).

## Decisions

- **Sí:** Rutas reales de Next.js App Router (`/`, `/juego/[id]`, `/juego/[id]/jugar`, `/auth`, `/salon-de-la-fama`) en vez de portar el hash-router SPA del template. Es el patrón nativo de App Router y ya está indicado como preferido en `CLAUDE.md`/`AGENTS.md`.
- **No:** Mantener el routing por hash (`location.hash` + JSON) del template original. Iría contra las convenciones del framework y complicaría SEO/navegación nativa.
- **Sí:** Pantalla reproductor como placeholder visual puro (sin timer que suba puntaje, sin vidas que bajen, sin subida de nivel automática). El usuario fue explícito: no se implementa ningún juego.
- **Sí:** Mantener el modal de "fin de partida" con guardado de puntuación (puntuación fija en 0) para conservar el flujo visual completo de esa pantalla, activado manualmente con el botón FIN.
- **Sí:** Reutilizar `app/globals.css` (ya migrado con las clases del template) como base visual, y usar Tailwind v4 solo para piezas nuevas o ajustes puntuales — no se reescribe el diseño existente con utilidades.
- **Sí:** Autenticación y puntuaciones simuladas con `localStorage` (`av_user`, `av_scores`), sin backend, replicando el comportamiento del template (cualquier usuario/contraseña es válido).
- **No:** Backend real, base de datos o API para usuarios/puntuaciones. Fuera de alcance para este MVP visual.
- **Sí:** Estado de sesión centralizado en un `UserProvider` (contexto de React) en el layout raíz, en vez de repetir lectura de `localStorage` en cada página. Necesario porque el Nav y varias páginas necesitan el mismo estado de usuario.
- **No:** Sistema de créditos/monedas funcional. El contador "CRÉDITOS · 03" del navbar queda como elemento visual estático, igual que en el template.

## Risks

| Riesgo                                                        | Mitigación                                                                                     |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `localStorage` deshabilitado (modo privado/incógnito)          | Los helpers de `lib/storage.ts` deben envolver lecturas/escrituras en try/catch; la app sigue navegable, solo no persiste sesión ni puntuaciones. |
| Fuentes de Google Fonts (`Press_Start_2P`, `JetBrains_Mono`) tardan en cargar y provocan salto visual | Ya usan `next/font/google` (self-hosted, sin FOUC) — solo verificar que las nuevas páginas no agreguen fuentes fuera de ese mecanismo. |

## Qué **no** está en este spec

- Lógica de juego real para ninguno de los 8 juegos del catálogo.
- Simulación de puntaje, vidas o niveles en tiempo real.
- Backend, API o base de datos reales.
- Validación real de credenciales, recuperación de contraseña o login social funcional.
- Sistema de créditos/monedas funcional.
- Tests automatizados.

Cada uno de estos, si se implementa, va en su propio spec.
