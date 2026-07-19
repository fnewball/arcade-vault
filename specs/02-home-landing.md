# SPEC 02 — Home landing y página Acerca de

> **Status:** Aprobado
> **Depends on:** SPEC 01
> **Date:** 2026-07-18
> **Objective:** Convertir `/` en la landing de marketing (hero, features, juegos destacados, stats, actividad, pricing, CTA final), mover la Biblioteca actual a `/games` (con `/games/[id]` y `/games/[id]/jugar`), y agregar el link "Acerca de" al Nav sin implementar todavía la página, reutilizando el diseño de `references/templates/home-about/home.jsx`.

## Scope

**In:**

- `/` (Home): hero con silhouettes flotantes, sección "Por qué Arcade Vault" (4 features), preview de 6 juegos (desde GAMES), stats, actividad en vivo (datos estáticos), pricing (plan único gratis + FAQ), CTA final. Animaciones reveal-on-scroll con IntersectionObserver.
- `/games` (antes `/`): pantalla actual de Biblioteca (buscador + chips + grid), sin cambios de comportamiento, solo de ruta.
- `/games/[id]` y `/games/[id]/jugar`: mismas pantallas de detalle y reproductor de SPEC 01, renombradas desde `/juego/[id]`.
- Nav actualizado: Inicio (/), Juegos (/games), Salón de la Fama, y **Acerca de** como ítem visual sin navegación (sin `href`, sin `onClick`); resaltado activo correcto en Inicio/Juegos/Salón.
- Migrar a `app/globals.css` las reglas CSS de Home que falten (home-hero, feature-grid, mini-rail, home-stats, activity-grid, pricing-grid) — **no** se portan los estilos de about/contacto (about-hero, highlight-row, contact-grid, terminal-success, etc.) porque no se implementa esa página.
- Actualizar enlaces internos que apuntaban a `/juego/...` (GameCard, GamePlayerClient, salon-de-la-fama) para que apunten a `/games/...`.

**Out of scope (for future specs):**

- Página `/about` (About + formulario de contacto) — queda para un spec futuro; el link en el Nav es solo visual.
- Lógica de juego real, backend, tests automatizados (igual que SPEC 01).
- Datos dinámicos para "Actividad en vivo" (queda hardcodeada, como el template).

## Data model

Esta spec no introduce estructuras de datos nuevas compartidas. Reutiliza `GAMES` de `lib/data.ts` (SPEC 01) para el preview de juegos en Home.

Los arreglos de ejemplo de "Actividad en vivo" (últimas puntuaciones y top jugadores del día) quedan hardcodeados directamente dentro del componente de Home (no en `lib/data.ts`), igual que en el template — son contenido decorativo fijo, no datos reales del sistema de puntuaciones.

## Implementation plan

1. Portar a `app/globals.css` las reglas CSS de Home que falten (home-hero, home-silos, feature-grid, mini-rail, home-stats, activity-grid, pricing-grid, etc.).
2. Renombrar `app/juego/[id]/page.tsx` y `app/juego/[id]/jugar/page.tsx` a `app/games/[id]/page.tsx` y `app/games/[id]/jugar/page.tsx`; actualizar enlaces en `components/GameCard.tsx`, `components/GamePlayerClient.tsx` y `app/salon-de-la-fama/page.tsx` de `/juego/...` a `/games/...`. Prueba: `npm run dev`, navegar Salón → detalle → reproductor.
3. Mover el contenido actual de `app/page.tsx` (Biblioteca) a `app/games/page.tsx`, sin cambios de comportamiento.
4. Crear componentes de Home (`components/home/FloatingSilhouettes.tsx`, `FeatureIcon.tsx`, `MiniCard.tsx`) portados de `home.jsx`, tipados.
5. Crear `app/page.tsx` (nuevo Home): hero + CTAs ("Explorar juegos" → `/games`, "Crear cuenta" → `/auth`) + sección "Por qué Arcade Vault". Prueba: `npm run dev`, ver hero y features.
6. Agregar preview de 6 juegos (`GAMES.slice(0,6)` + `MiniCard`, enlaza a `/games/[id]`) y sección de stats.
7. Agregar sección "Actividad en vivo" (ticker + top jugadores hardcodeados) con enlace "Ver salón" a `/salon-de-la-fama`.
8. Agregar sección de pricing (plan único + FAQ) y CTA final. Verificar animaciones reveal-on-scroll.
9. Actualizar `components/Nav.tsx`: agregar "Inicio" (/), renombrar "Biblioteca" a "Juegos" (`/games`), agregar "Acerca de" como `<span>` sin navegación (mismo estilo visual que los demás links pero sin `href`/`onClick`, no clickeable). Corregir `isActive` para que `/games/[id]` y `/games/[id]/jugar` resalten "Juegos".
10. `npm run lint` y `npm run build`; ajuste final de responsive/breakpoints si algo no calza.

## Acceptance criteria

- [ ] `npm run dev` levanta la app sin errores en consola.
- [ ] `npm run lint` y `npm run build` pasan sin errores.
- [ ] `/` muestra el hero, la sección de features (4 tarjetas), el preview de 6 juegos, la sección de stats, la actividad en vivo y el pricing con CTA final.
- [ ] Las secciones con clase `reveal` de `/` aparecen animadas al hacer scroll (se les agrega la clase `in` al entrar en viewport).
- [ ] El botón "EXPLORAR JUEGOS" del hero navega a `/games`.
- [ ] El botón "CREAR CUENTA" del hero navega a `/auth`.
- [ ] Hacer clic en una `MiniCard` del preview de juegos navega a `/games/[id]` con el juego correcto.
- [ ] El botón "VER SALÓN" de la sección de actividad navega a `/salon-de-la-fama`.
- [ ] El botón "EMPEZAR GRATIS" del pricing y el CTA final navegan a `/auth`.
- [ ] `/games` muestra exactamente la misma pantalla de Biblioteca que antes vivía en `/` (buscador, chips, grid, filtrado en tiempo real).
- [ ] `/games/[id]` y `/games/[id]/jugar` funcionan igual que antes en `/juego/[id]` y `/juego/[id]/jugar` (detalle, HUD, modal de fin de partida, guardado de puntuación).
- [ ] Ningún enlace interno del proyecto (GameCard, reproductor, salón de la fama) apunta a `/juego/...`; todos usan `/games/...`.
- [ ] El Nav muestra Inicio, Juegos, Salón de la Fama y Acerca de; los primeros tres son navegables y el link activo se resalta correctamente según la ruta (incluyendo `/games/[id]` y `/games/[id]/jugar` resaltando "Juegos").
- [ ] "Acerca de" se ve en el Nav (desktop y móvil) pero al hacer clic no navega a ninguna parte ni produce errores en consola.
- [ ] El menú hamburguesa funciona correctamente en viewport móvil (< 840px) en la nueva Home.

## Decisions

- **Sí:** `/` pasa a ser la landing de marketing (Home) y la Biblioteca se mueve a `/games`. Coincide con la intención original del template (Inicio vs Biblioteca como pantallas distintas) y con el pedido explícito del usuario.
- **Sí:** Renombrar `/juego/[id]` y `/juego/[id]/jugar` a `/games/[id]` y `/games/[id]/jugar` para mantener consistencia de idioma bajo el mismo prefijo `/games`.
- **No:** Implementar `/about` (página About + Contacto) en este spec. El usuario pidió explícitamente dejarla fuera; el link queda en el Nav solo como elemento visual, sin `href` ni `onClick`.
- **Sí:** Actividad en vivo con datos hardcodeados en el componente Home (no en `lib/data.ts`), igual que el template — es contenido decorativo, no datos reales de partidas.
- **Sí:** Reutilizar `app/globals.css` y portar solo las reglas CSS de Home que faltan; no se portan estilos de about/contacto ya que esa página no se implementa.

## Risks

| Riesgo                                                                                     | Mitigación                                                                                                                                                    |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mover `/juego/[id]` a `/games/[id]` puede dejar enlaces rotos si se omite algún archivo    | Buscar todas las referencias a `/juego` en el proyecto antes de dar el paso 2 por terminado (`GameCard.tsx`, `GamePlayerClient.tsx`, `app/salon-de-la-fama/page.tsx`, y cualquier otro que aparezca). |
| El link "Acerca de" sin `href` puede verse o comportarse distinto a los demás links del Nav (por ejemplo, sin cursor pointer o sin foco de teclado) | Aceptable para este spec: se marca explícitamente como no interactivo; se revisa visualmente en `npm run dev` que no rompa el layout del Nav.                  |

## Qué **no** está en este spec

- Página `/about` (About + formulario de contacto).
- Lógica de juego real para ninguno de los 8 juegos del catálogo.
- Simulación de puntaje, vidas o niveles en tiempo real.
- Backend, API o base de datos reales.
- Sistema de créditos/monedas funcional.
- Tests automatizados.

Cada uno de estos, si se implementa, va en su propio spec.
