# Instrucciones para Agentes — La Correspondencia de Santa

Este archivo define las directrices permanentes que todo agente debe seguir al trabajar en este repositorio.

---

## Tecnología

- **Framework**: Next.js (App Router) con `output: 'standalone'` configurado en `next.config.ts`.
- **Lenguaje**: TypeScript en modo estricto (`strict: true`).
- **Estilos**: Tailwind CSS con variables/tokens consistentes en `src/app/globals.css` y tipografías cargadas mediante `next/font/google`.
- **Backend / API**: Route Handlers de Next.js (`src/app/api/**/route.ts`) con validación explícita de entradas y códigos de estado HTTP adecuados.
- **Lógica de dominio**: Mantener la lógica de generación de respuestas desacoplada en `src/lib/santa.ts` para facilitar su futura evolución (por ejemplo, hacia un modelo de IA) sin romper los endpoints ni la UI.
- **Despliegue y Contenedores**: Producción orientada a Google Cloud Run mediante `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080`, junto con `.dockerignore`, `.gcloudignore` y `.gitignore` actualizados.

---

## Diseño

- Siempre que se trabaje en interfaz, estilos o componentes visuales, seguir los lineamientos definidos en `.agents/DESIGN.md` y aplicar la skill `santa-design-system` (`.agents/skills/santa-design-system/SKILL.md`).
- Mantener la estética de **oficina postal navideña cálida**: papel crema, alto contraste, tipografía serif para postales y sans-serif legible para formularios.
- Priorizar la legibilidad en dispositivos móviles (inputs cómodos, botones con área táctil suficiente, diseño responsivo sin desbordamientos horizontales).

---

## Copy

- **Idioma**: Todo el texto visible para el usuario (etiquetas, botones, mensajes de error, estados de carga y cartas de Santa) debe estar redactado en **español** natural y correcto.
- **Tono**: Cálido, cercano, festivo y encantador, acorde con una oficina postal navideña dirigida a personas de cualquier edad.
- **Evitar patrones comunes de IA**:
  - No usar frases genéricas o grandilocuentes típicas de modelos de lenguaje (por ejemplo: *"En un mundo donde..."*, *"¡Por supuesto!"*, *"Espero que este mensaje te encuentre bien"*, *"Sin duda alguna"*, *"Sumérgete en la magia"*).
  - Evitar listas con exceso de emojis, adjetivos inflados repetitivos o estructuras robóticas idénticas en todas las respuestas.
  - Escribir textos concisos, humanos, concretos y con variedad natural en las plantillas de respuesta.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
