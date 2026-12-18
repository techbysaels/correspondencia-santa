# Sistema de Diseño — La Correspondencia de Santa (Edición Detective Nocturno)

Este documento define la identidad visual, los tokens de color, la tipografía, la composición y las reglas de accesibilidad para **La Correspondencia de Santa** con temática de **Santa Detective (estilo Batman navideño)**.

---

## 1. Dirección estética

La interfaz combina el misterio de una **oficina de detective nocturna al estilo Batman** con la calidez artesanal de la **Navidad en el Polo Norte**: fondo de noche invernal profunda, tarjetas pizarra oscuras con iluminación cálida de farol dorado, detalles en rojo carmesí navideño y verde pino nocturno, y una postal oscura de expediente navideño que armoniza con el fondo nocturno manteniendo alto contraste y escritura manuscrita.

---

## 2. Paleta de colores y contraste

| Token | Valor Hex | Uso principal | Contraste / Notas |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#0B0F17` | Fondo nocturno principal | Base de noche invernal profunda |
| `--bg-surface` | `#121826` | Tarjetas principales (formulario y buzón) | Superficie elevada oscura |
| `--bg-surface-muted` | `#1A2233` | Inputs, chips inactivos y barra de pestañas | Diferenciación sutil con borde definido |
| `--text-primary` | `#F8FAFC` | Títulos y texto sobre fondos oscuros | Ratio > 14:1 sobre `--bg-surface` |
| `--text-secondary` | `#CBD5E1` | Subtítulos, etiquetas de ayuda, metadatos | Ratio > 9:1 sobre `--bg-surface` |
| `--postcard-bg` | `#161E2E` | Fondo de la postal de Santa (expediente nocturno) | Armoniza con el fondo nocturno |
| `--postcard-ink` | `#F6EFE2` | Tinta clara cálida dentro de la postal | Ratio > 12:1 sobre `--postcard-bg` |
| `--brand-red` | `#B91C1C` | Botón principal, sello postal, acentos navideños | Rojo carmesí festivo; texto blanco |
| `--brand-red-hover` | `#991B1B` | Hover del botón principal | Mayor profundidad al interactuar |
| `--brand-green` | `#166534` | Etiquetas de expediente, detalles de pino | Verde pino nocturno |
| `--accent-gold` | `#EAB308` | Insignia de detective, contador de cartas, farol | Dorado cálido tipo batiseñal |
| `--border-dark` | `#2A3447` | Bordes de tarjetas, inputs y divisores oscuros | Separación nítida en modo oscuro |
| `--error-bg` / `--error-text` | `#3F1518` / `#FCA5A5` | Mensajes de validación y error | Alto contraste en fondo oscuro |

---

## 3. Tipografía

- **Display / Títulos (`--font-serif`)**: `Fraunces` vía `next/font/google`. Se usa en el título principal y encabezados de sección.
- **Cuerpo / Formulario (`--font-sans`)**: `Plus Jakarta Sans` vía `next/font/google`. Se usa en etiquetas, inputs, botones, chips y listados, con mínimo `16px` (`text-base`) en inputs móviles.
- **Manuscrita / Postal (`--font-handwriting`)**: `Caveat` vía `next/font/google`. Se usa en el mensaje de la postal de Santa para dar sensación de carta escrita a mano.

---

## 4. Layout, imagen temática y contador

- **Contenedor principal**: `max-w-6xl mx-auto`, padding responsivo (`px-4 sm:px-6 lg:px-8 py-8 lg:py-12`), por encima de la capa de nieve (`relative z-10`).
- **Encabezado con ilustración y contador**:
  - A la altura del título principal se muestra un **contador visible de cartas recibidas** (píldora destacada con acento dorado).
  - La ilustración de Santa Detective (`/santa-detective.png`) se integra directamente en el encabezado sin marco ni subtítulo adicional, con tamaño amplio (`object-contain`) para lucir bien sin ocultar texto ni desplazar los controles principales.
- **Diseño en dos paneles**:
  - **Móvil (`< lg`)**: Columna única apilada (`grid-cols-1 gap-8`).
  - **Escritorio (`>= lg`)**: Dos columnas (`lg:grid-cols-12`: `lg:col-span-5` formulario y `lg:col-span-7` buzón).

---

## 5. Componentes clave y nieve de fondo

- **Formulario de despacho**: 3 campos (`Tu nombre`, `Tu ciudad`, `Tu carta para Santa` con límite de 500 caracteres), chips de sugerencias rápidas (incluyendo `"Quiero un kit de detectives"` y `"Quiero viajar a otro país"`) y botón `"Enviar carta al Polo Norte"`.
- **Postal de Santa**: Borde troquelado tipo sello postal (`.stamp-frame`), fondo nocturno de expediente navideño (`#161E2E`) con tinta clara cálida (`#F6EFE2`), detalle de correo aéreo navideño, matasellos del `"Polo Norte • Correo Oficial"`, texto en tipografía manuscrita (`Caveat`) y firma `"Santa Claus, Polo Norte"`.
- **Nieve sutil de fondo**: Capa `fixed inset-0 z-0 pointer-events-none` con copos blancos translúcidos visibles sobre `#0B0F17`, animación CSS por GPU (`translate3d`), menor densidad en móvil y desactivada con `prefers-reduced-motion: reduce`.
