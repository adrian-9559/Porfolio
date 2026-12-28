# Guía completa del portfolio — Adrián Escribano

Guía técnica profunda del portfolio personal (Next.js Pages Router + backend Express/Supabase): modelo de datos, componentes clave, sistema de publicaciones, i18n, despliegue y troubleshooting. Para una visión rápida, ver el [README](./README.md); para trabajar con un agente de IA, ver [CLAUDE.md](./CLAUDE.md).

![Página principal del portfolio de Adrián Escribano: navegación, hero con foto y título Full Stack Developer](public/images/portfolio/home-cover.jpg)

## Índice

1. [Modelo de datos de proyectos](#1-modelo-de-datos-de-proyectos)
2. [Fichas de proyecto](#2-fichas-de-proyecto)
3. [Home y trayectoria](#3-home-y-trayectoria)
4. [Contacto](#4-contacto)
5. [CV descargable](#5-cv-descargable)
6. [Internacionalización (ES/EN)](#6-internacionalización-es-en)
7. [Sistema de publicaciones (LinkedIn)](#7-sistema-de-publicaciones-linkedin)
8. [Backend: rutas, auth y roles](#8-backend-rutas-auth-y-roles)
9. [Proxy BFF](#9-proxy-bff)
10. [Documentación y herramientas](#10-documentación-y-herramientas)
11. [Imágenes y capturas](#11-imágenes-y-capturas)
12. [Troubleshooting](#12-troubleshooting)

## 1. Modelo de datos de proyectos

Todo el contenido editorial de proyectos vive en **`data/projects.ts`** (`projects: ProjectMeta[]`). De ahí salen la home (solo `featured`), el grid `/projects` y cada ficha `/projects/[slug]`. No hay CMS ni BD para esto.

```ts
interface ProjectMeta {
  slug: string;                 // "partimos", "asa-organics", "transcendence"…
  title: string;
  tagline: string;              // una línea para tarjetas/listados
  description: string[];        // párrafos de la ficha (render mono)
  role: string;                 // "Autor", "Desarrollo WordPress…", "Technical Lead…"
  yearLabel: string;            // "2026 · WordPress en producción"
  stack: string[];              // chips
  category: "web" | "mobile" | "systems" | "desktop";
  github?: string;              // solo si el repo es público (verificado contra la API de GitHub)
  demo?: string;                // enlace "Demo en vivo" en la ficha
  versionTabs?: boolean;        // true → VersionTabs; false → VersionTimeline
  cover: ProjectImage;          // { src, alt, caption, kind: "screenshot" | "illustration" }
  gallery: ProjectImage[];      // capturas adicionales de la ficha
  versions: ProjectVersion[];   // hitos con evidencia (repo, tags, binarios o capturas)
  lessons: string[];            // aprendizajes (bullets finales)
  featured?: boolean;           // aparece en la home
}

interface ProjectVersion {
  label: string;                // "V1"…"V4", "0.1.2", "Fase 1"…
  date?: string;
  platform?: string;            // "iOS · Android · PWA", "iOS · .ipa 11 MB"…
  title: string;
  motivation: string;           // por qué esa versión
  changes: string[];            // mejoras concretas (bullets con ✓)
  stackDelta?: string;          // chip inferior de stack
  images?: string[];            // capturas reales (JPEG optimizados)
  imagesCaption?: string;       // pie honesto (origen: Expo Go, simulador…)
  asset?: string;               // legacy: splash/icono extraído de un binario
}
```

Reglas editoriales del modelo:

- **Evidencia o no se documenta.** Las versiones solo incluyen hitos presentes en el repo (ramas/tags), binarios de lanzamiento o capturas ejecutadas. Nada inventado.
- **Portadas con gusto del autor.** Se han ido retirando fotos/splashes de portada por estética; la dirección actual es **collage original con capturas reales** (Partimos) o captura real de la web (ASA Organics, Transcendence) o ilustración SVG simple cuando no hay material.
- **Sin degradados** decorativos en cabeceras de ficha/guía (rechazados reiteradamente); fondo sólido o superficie del sistema de diseño.
- Enlazar GitHub solo si el repo es público (comprobar con `curl -o /dev/null -w "%{http_code}" https://api.github.com/repos/<u>/<r>` → 200). GymGO y CodeXplore quedaron sin enlace por no ser públicos.

Para añadir un proyecto: crear la entrada en `data/projects.ts` (tras su vecino temático), optimizar sus imágenes a `public/images/projects/<slug>/` y comprobar que la ficha renderiza (`/projects/<slug>`). La home lo recoge solo si `featured: true`.

## 2. Fichas de proyecto

`pages/projects/[slug].tsx` resuelve el proyecto por `slug` y compone:

- Cabecera: breadcrumb, año, título, tagline, chips de rol/stack, botones a demo/GitHub.
- Portada (`cover`) a ancho completo con pie de foto.
- Descripción (`description[]`).
- **Versiones**: `VersionTabs` si `versionTabs`, si no `VersionTimeline`.
- Galería (`gallery`) y «Lecciones» finales.

### VersionTabs (`components/projects/VersionTabs.tsx`)

- `role=tablist/tab/tabpanel`, selección automática de la **última** versión, teclado ←/→/Inicio/Fin con gestión de foco.
- Si la versión tiene `images[]`: rejilla de marcos de teléfono (borde oscuro + píldora superior) con pie `imagesCaption`. 1 imagen → columna estrecha; 3–4 → rejilla 2/3/4 columnas.
- Si no hay `images` pero sí `asset`: marco con el splash/icono centrado (legacy de los binarios .ipa/.apk).
- Sin imágenes: panel solo de texto (título, motivación, cambios, `stackDelta`).

### VersionTimeline (`components/projects/VersionTimeline.tsx`)

Línea vertical con hitos `label/date/title/motivation/changes/stackDelta` e imágenes en rejilla 16/10 con hover. Es la que usan ASA Organics (fases) y NOTCH (hitos).

## 3. Home y trayectoria

`pages/index.tsx` compone: Hero → AboutPreview → **TrayectoriaPreview** → Projects (solo destacados) → **PublicationsPreview** → DocsHighlights → ToolsPreview → CTA.

### Hero (`components/Hero.tsx`)

- Typewriter de roles (`TITLES`) con velocidad 80 ms/escribir, 40 ms/borrar, pausa de 2 s. **Altura fija de 2 líneas** (`h-[2.08em]`): sin esto, los títulos largos envolvían a 2 líneas en móvil y ≥1024 px y la página saltaba al cambiar el texto. Respeta `prefers-reduced-motion` (muestra el primer título fijo).
- Fondo 3D (`components/hero/HeroScene.tsx`, lazy) desactivado con movimiento reducido; glow radial que sigue el ratón; parallax ligero con scroll.
- Botones: proyectos (ancla), **descargar CV** (ver §5) y **GitHub** (icono SVG, enlace a `siteConfig.links.github`).

### Trayectoria (dos componentes, mismas claves)

| Componente | Dónde | Claves i18n |
|---|---|---|
| `components/trayectoria-preview.tsx` | Home (`home.tray*`) | `home.tray2025Title/Desc` … |
| `components/experience.tsx` | Página Sobre mí (`/about`) | `about.tl2025Title/Desc` … |

Ambas timelines deben contar lo mismo: si se añade un hito, se añaden **las dos** entradas (mismo orden e iconos/tags equivalentes) y las claves en `es.json` y `en.json`. Contenido actual:

- **2025 — 42 Madrid** (C/C++, algoritmos, sistemas). En home además se listan los proyectos de 42 (ft_irc, cub3D…).
- **2024 — MelIT Technologies** (may–jul 2024): prácticas Full Stack — Angular, Java/Spring Boot, PHP/Laravel, MySQL, Git, ágil.
- **2023 — Primeros proyectos Full Stack** (React, Node.js, Supabase, TypeScript).
- **2022 — Caredesk Soluciones** (abr–jul 2022, Madrid): becario multifunción — soporte IT (servidores, equipos, SO, redes) y tienda WordPress con gestión de productos y pagos.
- **2021 — Inicios en desarrollo web** (HTML/CSS/JavaScript).

Formación (tarjetas en About, `home.edu*`): **42 Common Core** (2025—), **DAW — FP Grado Superior Desarrollo de Aplicaciones Web (sep 2022 – jul 2024; en la web «2022 — 2024»)** y **SMR — Sistemas Microinformáticos y Redes (2020 — 2022)**. Las fechas DAW son las correctas: no «corregir» a 2023.

## 4. Contacto

`pages/contact/index.tsx` + `components/cta.tsx` enlazan email/LinkedIn/GitHub desde `config/site.ts`. El formulario hace POST a `/api/contact` (proxy → backend `POST /contact`):

- Validación compartida front/back (campos, longitudes, email), honeypot anti-spam y `subject` separado del mensaje.
- El backend guarda en Supabase (`contact_messages`) y envía email best-effort: si faltan credenciales SMTP, no falla el envío (queda registrado).
- Verificado E2E en local (validación, alta en BD con asunto `[Una consulta]`, limpieza posterior).

## 5. CV descargable

- Español: `public/cv/Adrian_Escribano_CV.pdf` (una página, optimizado para sistemas de selección).
- Inglés: `public/cv/Adrian_Escribano_CV_EN.pdf`, también de una página.
- Al pulsar «Descargar CV» (Hero) o «Descargar CV en PDF» (`/CV`), se abre `components/CvDownloadModal.tsx` preguntando el idioma; cada opción descarga su PDF con el nombre `CV-Adrian-Escribano-Perez.pdf` (ES) o `CV-Adrian-Escribano-Perez-EN.pdf` (EN). Para actualizar: sustituir los dos ficheros en `public/cv/` con esos nombres canónicos, sin tocar código.

## 6. Internacionalización (ES/EN)

- Recursos: `locales/es.json` y `locales/en.json` con **indentación de tabuladores** (al editarlos a mano, mantenerla; si se usa script con `json.dump`, usar `indent="\t"` y `ensure_ascii=False`).
- Hook `hooks/useT.ts` → `{ t, locale, setLocale }` sobre `store/localeStore` (Zustand) y `lib/i18n.ts`.
- El Hero y la sección de proyectos de la home están traducidos; los textos largos de datos (`data/projects.ts`) están en español por decisión editorial (las fichas se leen igual en ambos locales).

## 7. Sistema de publicaciones (LinkedIn)

Apartado para republicar en el portfolio las publicaciones de LinkedIn, mantenido por una cuenta dedicada (`muse@…`, rol `publisher`) que **solo** puede gestionar publicaciones.

### Flujo

1. **Lectura pública**: `GET /publications` (proxy `/api/publications`) → `pages/publicaciones/index.tsx` lista y `components/publications-preview.tsx` muestra las 3 últimas en la home (si no hay, la sección no se pinta). La home recibe las iniciales por ISR (`getStaticProps` en `pages/index.tsx`, 60 s) y solo hace fetch en cliente si el servidor no pudo obtenerlas.
2. **Escritura**: consola en `/publicaciones/nueva` (`pages/publicaciones/nueva.tsx`):
   - Sin sesión → formulario de login (`POST /api/auth/login`, guarda cookie httpOnly vía proxy).
   - Con sesión → `GET /api/auth/me`; si los roles no incluyen `publisher|admin`, mensaje de prohibido.
   - Formulario (título, texto, enlace a LinkedIn, imagen opcional) → `POST /api/publications`; listado con borrado (`DELETE /api/publications/:id`).
3. **Guardias backend**: `authenticate` + `requireAnyRole(['publisher','admin'])` (`backend/src/middlewares/auth.ts`). La lectura no exige sesión (pero sí la API key global, que inyecta el BFF).

### Borradores, programación y revisión

Muse/Jarvis (cuenta `publisher` o token `pat_`) puede dejar publicaciones preparadas para que Adrián las revise antes de que salgan:

- **Borrador**: `status: "draft"`. Invisible para el público: el listado público filtra `status = published` **y** `published_at <= ahora`, y el detalle sin sesión publisher da 404.
- **Programada automática**: `status: "published"` con `published_at` futuro (ISO) → no aparece hasta que llega la fecha; se publica sola.
- **Revisión**: en la consola (`/publicaciones/nueva`) el listado tiene filtros Todas / Publicadas / Borradores / **Programadas** (con insignia y fecha), enlace **Vista previa** (detalle visible solo con sesión publisher) y botón **Publicar ahora** (`PATCH` a `status: "published"` con `published_at = ahora`) para adelantarla cuando esté aprobada. El backend devuelve borradores/futuras solo a quien tiene rol publisher/admin (`includeDrafts`).

Orden y carga:

- **Orden editorial**: más reciente arriba (`published_at` desc) en home, listado y etiquetas — helper `sortByPublishedDesc` en `lib/publications.ts`; el flag `pinned` ya no privilegia ninguna publicación en la web.
- **ISR**: detalle (`fallback: "blocking"`), listado, etiquetas y el apartado de la home se generan en servidor (`lib/publications-server.ts`, con reintentos para el cold start de Render) y se revalidan cada 60 s. Una publicación nueva se genera en su primera visita y luego se sirve desde CDN; puede tardar ≤60 s en reflejarse en listados ya cacheados.

### Datos

Tabla `publications` (Supabase): `id, title, body, linkedin_url, image_url, published_at, created_by → profiles, created_at, updated_at`. RLS activado con lectura pública para `anon/authenticated`; la escritura va solo por service-role desde el backend. Migración versionada en `backend/supabase/migrations/20261223_publications.sql` (ya aplicada en el proyecto `Porfolio`).

### Cuenta publicadora

```bash
cd backend
PUBLISHER_PASSWORD='…' npx tsx scripts/seed-publisher.ts   # crea rol + usuario + profiles + user_roles (idempotente)
PUBLISHER_RESET_PASSWORD=1 PUBLISHER_PASSWORD='…' npx tsx scripts/seed-publisher.ts  # resetear clave
```

El rol `publisher` está en el tipo `RoleName` (`backend/src/types/index.ts`) y en la tabla `roles`; las rutas sensibles de administración exigen `admin`, así que la cuenta no puede tocar nada más que publicaciones.

## 8. Backend: rutas, auth y roles

Estructura (`backend/src/`): `config/` (env, supabase, rate-limits), `middlewares/` (auth, apiKey, validate, errores), `routes/` (auth, users, roles, tools, notifications, contact, agent, admin, api-keys, repositories, orchestrator, tricount/friends/finances… + **publications**), `controllers/`, `services/` (lógica + Supabase), `models/` (schemas zod), `types/` (`ok/fail`, `AuthRequest`, `RoleName`).

- **Auth**: JWT en cookies httpOnly + `Authorization: Bearer`; verificación y roles cacheados 30 s (`clearAuthCacheForUser` al cambiar roles). Refresh con rotación y límite por IP en rutas sensibles (`authLimit`, `refreshLimit`).
- **Roles**: tabla `roles` + join `user_roles`; middleware `requireRole` / `requireAnyRole`.
- **Respuesta API**: sobre `{ success, data, error }` (`ok()`/`fail()` en `types/index.ts`).
- **Errores**: clases en `utils/errors.ts` + `errorHandler` global.

Montaje de rutas raíz (sin `/api`) en `src/app.ts`: `/auth`, `/users`, `/roles`, `/tools`, `/notifications`, `/contact`, **`/publications`**…; el resto cuelga de `/api/*`. El front siempre llama a `/api/<ruta>` y el BFF retira el prefijo para las rutas raíz registradas en `ROOT_PREFIXES`.

## 9. Proxy BFF

`pages/api/[[...slug]].ts` (catch-all, `bodyParser: false`):

- Destino: `BACKEND_API_URL` (defecto `http://localhost:3001`).
- Inyecta `X-API-Key` desde `BACKEND_API_KEY`/`API_KEY` (secreto solo en servidor).
- Si la ruta empieza por un prefijo de `ROOT_PREFIXES` (`auth`, `users`, `roles`, `tools`, `notifications`, `contact`, **`publications`**, `api-keys`, `admin`, `health`), quita `/api` antes de reenviar — el backend monta esas rutas en la raíz.
- Reescribe `Set-Cookie` del backend al dominio del front para que la sesión funcione con cookies httpOnly.

⚠️ Si una ruta nueva no está en `ROOT_PREFIXES`, el proxy la reenvía con `/api` y el backend responde 404. Al añadir rutas raíz, registrar el prefijo aquí.

## 10. Documentación y herramientas

- **Docs** (`pages/docs/[slug].tsx` + `lib/docs/`): página a ancho completo (1600 px), cabecera sin degradado, TOC con scrollspy, escala A−/A+ persistente, divisor tras «Antes de empezar», índices internos en tarjeta y sección «Recurso en profundidad» (`lib/docs/deepDive.ts`). Absorbe Campus y Blog (redirects 308).
- **Figuras** `ResourceFigure`: capturas y diagramas dentro de los tutoriales (118+), con pie y marco consistente.
- **Herramientas** (`pages/tools/`): índice por apartados con lateral izquierdo, buscador sin acentos (ranking + atajo `/`), `ToolCard` única y relacionadas. Incluye SQL Builder, **diagramador de esquemas** (`schema-diagram`: lienzo arrastrable, import `.sql`/`.json`, export SQL/JSON/SVG; BD unificada en «SQL y bases de datos») y gestor de repos GitHub.
- **Iconos de interfaz en SVG** (`EmojiIcon` y set propio): nada de emoji como icono en laterales, toolbars o diagramas.

## 11. Imágenes y capturas

- Optimizar siempre antes de commitear: móvil `sips -z 914 420 -s format jpeg -s formatOptions 82`; escritorio `sips -Z 1100 … -s formatOptions 76`. Objetivo: <200 KB por imagen.
- **Capturas de apps reales** (Partimos, NOTCH): ejecutar la app en simulador de iOS con **Expo Go** (misma cuenta de pruebas en todas las versiones) y capturar con `simctl io screenshot`. Con Metro: `--host lan` (con `--localhost` enlaza solo IPv6 y el simulador no conecta por IPv4) y precalentar el bundle con curl para evitar el timeout de primera compilación. El modo `--no-dev` de Expo 57 rompe los chunks lazy («Unable to determine the production URL…»): usar modo dev.
- **Capturas web** (ASA Organics): carpeta `screenshots/` de su documentación (`01-home`, `05-productos`, `02-servicios`, `20-dashboard`, `44-modal-consentimiento`, `56-login-dorado`, `61-fichas-producto`…), optimizadas en `public/images/projects/asa-organics/`.
- Collages de portada (`partimos/collage-cover.jpg`): composición PIL con las capturas ya optimizadas (script reproducible fuera del repo; el JPEG final sí va versionado).

## 12. Troubleshooting

| Síntoma | Causa probable | Solución |
|---|---|---|
| La home «salta» al escribir el título rotativo | El texto envuelve a 2 líneas y empuja el contenido | Altura fija `h-[2.08em]` en el span del Hero (no volver a `min-h`) |
| Login de Partimos (v3/v4) crashea en Expo Go dev («Maximum update depth») | Bucle de sincronización de navegación al montar `/auth/login` | Confirmado en dev; en producción no aparece igual. Al capturar: sesión persistida o deep-link directo a login |
| 401 «Invalid API key» en `/api/*` | La `API_KEY` del front no coincide con la del backend (Render rotó la suya) | Alinear `API_KEY`/`BACKEND_API_KEY` con el backend; el BFF la inyecta en servidor |
| 404 en una ruta nueva tras el proxy | Prefijo ausente en `ROOT_PREFIXES` del BFF | Añadir el prefijo (p. ej. `publications`) |
| Publicaciones vacías en local | Backend parado o tabla inexistente | Levantar backend (:3001), aplicar migración, revisar `/health` |
| Expo Go no conecta al Metro | Metro enlazado solo IPv6 (`--localhost`) | Arrancar Metro con `--host lan` y abrir `exp://<IP-LAN>:8081` |
| Sesión «fantasma» tras reinstalar Expo Go | Keychain del simulador conserva el refresh token | Borrar el simulador (`simctl shutdown/erase/boot`) para empezar limpio |
| i18n roto tras editar locales | Indentación o comas al tocar `*.json` | Mantener tabuladores; validar con `python3 -m json.tool` |
| Puerto 3000 ocupado | Backend de Transcendence en esta máquina | Portfolio en 3200 (front) / 3001 (back) |

---
