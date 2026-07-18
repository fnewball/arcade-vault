# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

Arcade Vault — una plataforma para jugar online y competir por la mayor cantidad de puntos (según README.md). Actualmente es un proyecto recién generado con `create-next-app` (App Router), sin funcionalidades de juego implementadas todavía.

El proyecto sigue Spec Driven Design usando los skills `/spec` y `/spec-impl` de https://github.com/Klerith/fernando-skills (instalados con `npx skills@latest add Klerith/fernando-skills`). Antes de implementar una funcionalidad, revisa si existen specs generados con `/spec` — definen el comportamiento esperado.

## Comandos

- `npm run dev` — inicia el servidor de desarrollo
- `npm run build` — genera el build de producción
- `npm run start` — ejecuta el build de producción
- `npm run lint` — corre ESLint (config flat: reglas core-web-vitals + typescript de `eslint-config-next`)

Todavía no hay un test runner configurado.

## Skills
Usa siempre /frontend-design para hacer interfaces de usuario

## Arquitectura

- **Next.js 16.2.10 / React 19.2.4, App Router** — las rutas y layouts están en `app/`. Esta es una versión de Next.js con cambios incompatibles respecto a datos de entrenamiento anteriores: **antes de escribir código que toque routing, data fetching, caching o configuración, lee la guía correspondiente en `node_modules/next/dist/docs/` (`01-app/` para App Router, `03-architecture/` para conceptos de arquitectura) y respeta los avisos de deprecación.**
- **Estilos**: Tailwind CSS v4 vía `@tailwindcss/postcss` (no hay `tailwind.config.*` — v4 se configura desde CSS, en `app/globals.css`).
- **Alias de rutas**: `@/*` apunta a la raíz del proyecto (ver `tsconfig.json`).
- **TypeScript**: modo `strict` activado.
