# SPEC 03 — Página Acerca de y formulario de contacto con Resend

> **Status:** Aprobado
> **Depends on:** SPEC 02
> **Date:** 2026-07-18
> **Objective:** Implementar `/about` reutilizando exactamente el diseño de `references/templates/home-about/about.jsx` (hero + highlights + formulario de contacto), con el envío del formulario funcionando de verdad vía un Server Action que usa Resend para mandar un correo real al equipo.

## Scope

**In:**

- `app/about/page.tsx`: página `/about` con hero ("Acerca de Arcade Vault", misión, highlight-row de 3 items) y sección de contacto (formulario nombre/correo/mensaje), replicando 1:1 el markup y clases de `about.jsx` (`about-hero`, `kicker`, `highlight-row`, `about-divider`, `about-contact`, `contact-grid`, `contact-form`, `terminal-success`).
- Migrar a `app/globals.css` las reglas de estilo faltantes de About/Contacto (`about-hero`, `highlight-row`, `about-divider`, `contact-grid`, `terminal-success`, etc.) desde `references/templates/home-about/styles.css`.
- Animación reveal-on-scroll para `.about-contact` y `.about-divider`, con el mismo patrón `IntersectionObserver` usado en `app/page.tsx`.
- Server Action `sendContactMessage` en `app/about/actions.ts` que valida los campos (no vacíos + formato de email) y llama a la API de Resend para enviar un correo real a `CONTACT_TO_EMAIL` con los datos del formulario.
- Integración del SDK `resend` (nueva dependencia npm) y variables de entorno `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` en `.env.local` (gitignored) + un `.env.example` documentando las claves sin valores reales.
- Estados de UI del formulario: idle → enviando (pending) → éxito (`terminal-success`, igual al template) → error (mensaje de error visible, formulario conserva lo escrito, permite reintentar).
- Actualizar `components/Nav.tsx`: reemplazar el `<span className="nav-static">Acerca de</span>` por `<Link href="/about">` con resaltado activo (desktop y móvil).

**Out of scope (queda para specs futuros):**

- Protección anti-spam (honeypot, rate limiting, captcha).
- Persistencia de los mensajes de contacto en base de datos — solo se envían por correo, no se guardan.
- Notificaciones o confirmación por correo al usuario que llenó el formulario (solo se notifica al equipo).
- Tests automatizados.
- Internacionalización / múltiples idiomas.

## Data model

Esta spec no introduce estructuras de datos persistentes nuevas en `lib/data.ts` ni `lib/storage.ts`. Solo define tipos efímeros para la validación del formulario y el resultado del Server Action:

```ts
// app/about/actions.ts
type ContactFormState = {
  status: "idle" | "success" | "error";
  message?: string; // texto de error a mostrar, si status === "error"
  sentName?: string; // nombre de quien envió, si status === "success" (para el terminal-success)
};
```

No se crea ninguna tabla, archivo JSON, ni entrada en `localStorage`. El correo enviado por Resend es el único efecto persistente (fuera del sistema).

## Implementation plan

1. Instalar la dependencia `resend` (`npm install resend`). Agregar `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` a un nuevo `.env.example` (sin valores reales) y crear `.env.local` local con valores de prueba (gitignored, no se commitea). Prueba: `npm run build` sigue pasando sin la clave real configurada (el build no debe fallar por falta de env var en build time).
2. Portar a `app/globals.css` las reglas CSS de About/Contacto faltantes desde `references/templates/home-about/styles.css` (`about-hero`, `highlight-row`, `about-divider`, `contact-grid`, `terminal-success`, `contact-tips`, `shake`, etc.).
3. Crear `app/about/actions.ts` con el Server Action `sendContactMessage(prevState, formData)`: valida nombre/correo/mensaje no vacíos + formato de email con regex simple; si es inválido retorna `{ status: "error", message: "..." }`; si es válido, llama a Resend (`resend.emails.send`) con `from: CONTACT_FROM_EMAIL`, `to: CONTACT_TO_EMAIL`, `subject: "Nuevo mensaje de contacto — Arcade Vault"`, cuerpo con nombre/correo/mensaje; si Resend lanza error, captura y retorna `{ status: "error", message: "No se pudo enviar el mensaje. Intenta de nuevo." }`; si es exitoso retorna `{ status: "success", sentName: nombre }`.
4. Crear `app/about/page.tsx` como client component (`"use client"`) portando el JSX de `about.jsx`: hero con highlight-row (íconos `HighlightIcon` portados como componente separado o inline), divider, y formulario conectado a `sendContactMessage` vía `useActionState`. Reemplazar el `setSent`/`shake` simulados por el estado real del Server Action (`pending` de `useActionState`/`useFormStatus` para el estado "enviando", `shake` solo en validación de campos vacíos en cliente antes de invocar el action). Prueba: `npm run dev`, navegar a `/about`, ver hero y formulario.
5. Conectar el estado de error del Server Action a un bloque de error visible en el formulario (estilo pixel/terminal acorde, reutilizando clases existentes como `.tip` o similar del propio template). Prueba manual: usar una `RESEND_API_KEY` inválida y confirmar que se muestra el error sin perder los datos escritos.
6. Actualizar `components/Nav.tsx`: reemplazar el `<span className="nav-static">` (desktop y móvil) por `<Link href="/about">` con `isActive` cuando `pathname === "/about"`, replicando el patrón de los demás links del Nav. Prueba: clic en "Acerca de" navega a `/about` y se resalta correctamente.
7. `npm run lint` y `npm run build`; verificar que el build no requiera `RESEND_API_KEY` en tiempo de build (la llamada a Resend debe ocurrir solo en runtime, dentro del Server Action).

## Acceptance criteria

- [ ] `npm run dev` levanta la app sin errores en consola.
- [ ] `npm run lint` y `npm run build` pasan sin errores.
- [ ] `/about` muestra el hero, la misión, el highlight-row de 3 items y la sección de contacto, con el mismo diseño visual que `about.jsx`.
- [ ] Las secciones con clase `reveal` en `/about` se animan al hacer scroll (reciben la clase `in` al entrar en viewport).
- [ ] Enviar el formulario con campos vacíos dispara la animación `shake` y no llama al Server Action.
- [ ] Enviar el formulario con un correo con formato inválido muestra un error de validación sin llamar a Resend.
- [ ] Enviar el formulario con datos válidos y `RESEND_API_KEY` configurada correctamente envía un correo real a `CONTACT_TO_EMAIL` y muestra el `terminal-success` con el nombre ingresado.
- [ ] Si Resend falla (API key inválida o error de red), se muestra un mensaje de error en el formulario, los datos escritos no se pierden y el usuario puede reintentar.
- [ ] El botón de envío muestra un estado "enviando" mientras el Server Action está pendiente.
- [ ] El botón "ENVIAR OTRO MENSAJE" del `terminal-success` limpia el formulario y permite enviar un nuevo mensaje.
- [ ] El Nav muestra "Acerca de" como link real (desktop y móvil) que navega a `/about` y se resalta como activo en esa ruta.
- [ ] `.env.example` documenta `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` sin valores reales; `.env.local` no se commitea (ya cubierto por `.gitignore` existente).

## Decisions

- **Sí:** Ruta `/about`, consistente con el resto de rutas del proyecto en inglés (`/games`, `/auth`).
- **Sí:** Server Action (`app/about/actions.ts`) en vez de Route Handler — patrón nativo de App Router para mutaciones desde un formulario cliente, sin necesidad de una API REST separada.
- **Sí:** Convertir el `<span className="nav-static">` del Nav a `<Link href="/about">` ahora que la página existe, cerrando la decisión "No" tomada en SPEC 02.
- **Sí:** Validación básica (no vacíos + formato de email) antes de invocar el Server Action, mejorando levemente el template original que solo validaba no-vacíos.
- **Sí:** Mostrar error real si Resend falla, en vez de fingir éxito siempre — evita que el equipo pierda mensajes silenciosamente.
- **No:** Protección anti-spam (honeypot, rate limiting) — fuera de alcance por ahora, se evalúa en un spec futuro si se vuelve necesario.
- **No:** Persistir los mensajes de contacto en base de datos — solo se envían por correo.
- **No:** Confirmación por correo al remitente — solo se notifica al equipo vía `CONTACT_TO_EMAIL`.

## Risks

| Riesgo | Mitigación |
|---|---|
| `RESEND_API_KEY` ausente o inválida en producción rompe silenciosamente el envío de correos | El Server Action captura cualquier error de Resend y lo traduce en un mensaje de error visible al usuario en vez de fallar silenciosamente o crashear la página. |
| El build de Next.js podría fallar si se intenta leer `RESEND_API_KEY` en build-time en vez de runtime | La inicialización del cliente Resend y la llamada a `emails.send` ocurren únicamente dentro del Server Action, que solo se ejecuta en runtime bajo demanda. |
| Sin protección anti-spam, el formulario podría recibir envíos automatizados una vez la página esté pública | Aceptado como riesgo conocido para este spec (decisión explícita de dejarlo fuera de alcance); se resuelve en un spec futuro si se detecta abuso real. |
