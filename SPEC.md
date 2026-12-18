# Especificación del Proyecto — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática de oficina postal navideña donde cualquier persona puede escribir y enviar una carta a Santa Claus indicando su nombre y ciudad, y recibir de inmediato una respuesta personalizada en formato de postal, además de consultar las cartas enviadas recientemente.

---

## 2. Stack técnico

- **Framework**: Next.js 16 (App Router) con `output: "standalone"` en `next.config.ts`.
- **Lenguaje**: TypeScript en modo estricto (`strict: true`).
- **UI y Estilos**: React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), íconos con `lucide-react`, ilustración temática en `public/santa-detective.png` y tipografías `Fraunces`, `Plus Jakarta Sans` y `Caveat` (manuscrita para postales) cargadas vía `next/font/google`.
- **Backend**: Route Handlers de Next.js (`src/app/api/carta/route.ts`).
- **Contenedor y Despliegue**: Docker multi-etapa (`node:22-alpine`) escuchando en `0.0.0.0:8080`, listo para **Google Cloud Run**.

---

## 3. Funcionalidades

### Encabezado, temática y contador de cartas
- Estética **Santa Detective (estilo Batman navideño)**: paleta oscura de medianoche (`#0B0F17` / `#121826`), tarjetas pizarra nocturnas (`#171F2E`), rojo carmesí navideño (`#B91C1C`), verde pino nocturno (`#166534`) y acentos dorado farol/batiseñal (`#EAB308`).
- Incluye la ilustración de Santa Detective (`public/santa-detective.png`) integrada en el encabezado sin marco ni subtítulo adicional, con un tamaño amplio y equilibrado para apreciarse bien sin obstruir la visibilidad ni la interacción del aplicativo.
- Muestra un **contador visible de cartas recibidas** a la altura del título principal, actualizado dinámicamente con el total de cartas en el buzón.

### Formulario de envío
- Ubicado en el panel izquierdo de `src/app/page.tsx`.
- Incluye tres campos obligatorios: **"Tu nombre"**, **"Tu ciudad"** y **"Tu carta para Santa"** (con límite de **500 caracteres** y contador en tiempo real).
- Ofrece **chips de sugerencias rápidas** para rellenar la carta con un clic, incluyendo **"Quiero un kit de detectives"** y **"Quiero viajar a otro país"**.
- Al enviar mediante el botón **"Enviar carta al Polo Norte"**, valida los campos tanto en el cliente como en el servidor y muestra el estado de carga **"Los elfos están entregando tu carta..."**.

### Postal de Santa
- Ubicada en la primera pestaña (**"Postal de Santa"**) del buzón postal navideño en el panel derecho.
- Presenta la respuesta generada por `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` con tono de **Santa Detective** (mencionando pistas, lupa, el archivo confidencial del Polo Norte, los elfos investigadores, Rodolfo y el trineo sigiloso).
- Tiene apariencia de postal real integrada al tema nocturno: **borde troquelado tipo sello postal**, paleta oscura navideña y detectivesca (`#161E2E` con tinta clara cálida `#F6EFE2`, acentos dorado farol, rojo carmesí y verde pino), detalle de correo aéreo navideño, destinatario, ciudad, matasellos del **"Polo Norte • Correo Oficial"**, **tipografía manuscrita** (`Caveat`) para el mensaje, la firma **"Santa Claus, Polo Norte"** y un extracto del mensaje original enviado.

### Ambiente invernal sutil
- Animación ligera de nieve cayendo en el fondo (`pointer-events: none`, detrás del contenido principal) implementada con transformaciones CSS aceleradas por GPU y alto contraste visible sobre el fondo nocturno.
- Diseñada con baja densidad en móvil, opacidad sutil y soporte para `prefers-reduced-motion`, garantizando que no afecte la legibilidad ni el rendimiento en celular.

### Cartas recientes
- Ubicada en la segunda pestaña (**"Cartas recientes"**) del buzón postal.
- Se alimenta desde `GET /api/carta` al cargar la página y se actualiza al enviar nuevas cartas.
- Muestra el listado cronológico inverso (hasta 30 registros en memoria) con remitente, ciudad, fecha/hora y vista previa del mensaje; al seleccionar cualquier carta se abre su postal completa en la pestaña **"Postal de Santa"**.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── .agents/
│   ├── DESIGN.md                        # Sistema de diseño visual y tokens
│   └── skills/
│       └── santa-design-system/
│           └── SKILL.md                 # Skill con reglas de diseño para agentes
├── public/
│   ├── .gitkeep                         # Directorio público para assets estáticos
│   └── santa-detective.png              # Ilustración temática de Santa Detective
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts             # Endpoints GET y POST /api/carta
│   │   ├── globals.css                  # Tokens CSS y utilidades de estilo
│   │   ├── layout.tsx                   # Fuentes Google y metadatos en español
│   │   └── page.tsx                     # Interfaz principal en dos paneles
│   └── lib/
│       └── santa.ts                     # Plantillas de respuesta y almacén en memoria
├── .dockerignore                        # Exclusiones para build de Docker
├── .gcloudignore                        # Exclusiones para despliegue en GCP
├── .gitignore                           # Exclusiones estándar de Next.js y .env*
├── AGENTS.md                            # Directrices de tecnología, diseño y copy
├── Dockerfile                           # Build multi-etapa para Cloud Run (puerto 8080)
├── eslint.config.mjs                    # Configuración de ESLint para Next.js
├── next.config.ts                       # Configuración de Next.js (output: standalone)
├── package.json                         # Scripts y dependencias
├── postcss.config.mjs                   # Plugin PostCSS de Tailwind CSS
├── SPEC.md                              # Este documento de especificación
└── tsconfig.json                        # Configuración estricta de TypeScript
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

Para probar la compilación de producción localmente:

```bash
npm run build
npm run lint
```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye un `Dockerfile` multi-etapa configurado con `PORT=8080`, `HOSTNAME="0.0.0.0"` y `output: "standalone"`.

### Opción A: Despliegue directo desde el código fuente
Con Google Cloud CLI (`gcloud`) autenticado y el proyecto seleccionado:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

### Opción B: Construir y probar la imagen Docker localmente
```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora**: La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre varias plantillas cálidas en español y las personaliza con el nombre, la ciudad y un extracto de la carta. Se mantuvo desacoplada en su propio módulo para facilitar su reemplazo futuro.
- **Almacenamiento en memoria del servidor**: Las cartas se guardan en una lista en memoria (vinculada a `globalThis` en desarrollo y limitada a los últimos 30 envíos) en lugar de usar una base de datos externa, lo que simplifica la arquitectura inicial y evita dependencias de infraestructura.
- **Validación estricta en API y cliente**: Tanto el formulario como `POST /api/carta` validan que los tres campos no estén vacíos y que el cuerpo de la carta no exceda los 500 caracteres.
- **Modo `standalone` de Next.js**: Permite generar un `Dockerfile` ligero que copia únicamente los artefactos mínimos de ejecución (`server.js` y `.next/static`).

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas**: Reemplazar o extender `generarRespuesta` en `src/lib/santa.ts` para invocar un modelo de lenguaje (por ejemplo, Gemini) manteniendo el tono festivo y los lineamientos de copy definidos en `AGENTS.md`.
- **Persistencia permanente de cartas**: Migrar el almacén en memoria hacia una base de datos persistente (como Firestore, Cloud SQL o PostgreSQL) para que las cartas recientes no se pierdan al reiniciar o escalar las instancias en Cloud Run.
- **Pruebas automatizadas**: Incorporar pruebas unitarias para `src/lib/santa.ts` y pruebas de integración para `src/app/api/carta/route.ts`.
