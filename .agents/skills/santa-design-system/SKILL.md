---
name: santa-design-system
description: >-
  Guía de diseño visual y UI para "La Correspondencia de Santa" (edición Santa
  Detective estilo Batman navideño), basada en .agents/DESIGN.md. Úsala al
  crear o modificar páginas, componentes, estilos Tailwind CSS, postales o
  formularios de la aplicación.
---

# Santa Design System Skill

Esta skill operacionaliza los lineamientos de `.agents/DESIGN.md` para mantener la estética **Santa Detective (estilo Batman navideño)** con alto contraste y legibilidad.

## Cuándo aplicar esta skill

- Al modificar `src/app/page.tsx`, `src/app/layout.tsx` o `src/app/globals.css`.
- Al crear componentes de UI (formularios, chips, pestañas, postales, contadores o tarjetas de historial).
- Al revisar contraste, tipografía, nieve de fondo o comportamiento responsivo móvil/escritorio.

## Reglas visuales esenciales

1. **Paleta nocturna navideña de detective**:
   - Fondo principal noche invernal (`#0B0F17`), tarjetas en `#121826` y superficies secundarias en `#1A2233` con bordes `#2A3447`.
   - Texto principal `#F8FAFC` y secundario `#CBD5E1` sobre fondos oscuros.
   - Acentos festivos y de detective: rojo carmesí (`#B91C1C`, hover `#991B1B`), verde pino (`#166534`) y dorado farol (`#EAB308`).
   - Postal integrada al tema nocturno navideño-detectivesco: fondo `#161E2E` con tinta clara cálida (`#F6EFE2`), acentos dorados, carmesí y verde pino para máximo contraste.
2. **Tipografía triple**:
   - Serif (`Fraunces`) para títulos, sans-serif (`Plus Jakarta Sans`) para formularios y listados (`>= 16px` en inputs), y manuscrita (`Caveat`) para el cuerpo de la postal.
3. **Elementos obligatorios de la interfaz**:
   - Contador visible de cartas recibidas a la altura del título principal.
   - Ilustración `/santa-detective.png` integrada en el encabezado sin marco ni subtítulo adicional, con tamaño amplio y sin obstruir el contenido ni la funcionalidad.
   - Postal con borde troquelado tipo sello postal y firma `"Santa Claus, Polo Norte"`.
   - Estado de carga `"Los elfos están entregando tu carta..."`.
4. **Nieve de fondo y accesibilidad**:
   - Copos visibles sobre el fondo oscuro, con `pointer-events: none`, `z-0`, menor cantidad en móvil y desactivados en `prefers-reduced-motion`.
   - Etiquetas `htmlFor`, `focus-visible` claro y `aria-live="polite"`.

## Referencia completa

Consulta `.agents/DESIGN.md` para ver todos los tokens hexadecimales y especificaciones detalladas.
