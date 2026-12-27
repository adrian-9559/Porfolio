# Portafolio de Adrián Escribano Pérez

Portafolio personal y plataforma de contenido de **Adrián Escribano** (Full Stack Developer, Madrid): proyectos con documentación por versiones, tutoriales técnicos con figuras, herramientas web (SQL, diagramas, utilidades), trayectoria, CV descargable y **publicaciones de LinkedIn** curadas desde un panel privado.

**En producción:** [adrianescribano.vercel.app](https://adrianescribano.vercel.app) · Backend en Render · Datos en Supabase

![Página principal del portfolio de Adrián Escribano: navegación, hero con foto y título Full Stack Developer](public/images/portfolio/home-cover.jpg)

> Captura real de la home del portfolio en producción ([adrianescribano.vercel.app](https://adrianescribano.vercel.app)), a 1600 px. Las capturas de los proyectos documentados están en sus fichas enlazadas más abajo.

---

## Índice

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Secciones del sitio](#secciones-del-sitio)
  - [Home](#home-)
  - [Proyectos](#proyectos)
  - [Publicaciones](#publicaciones)
  - [Documentación / Blog](#documentación--blog)
  - [Herramientas](#herramientas)
  - [Contacto](#contacto)
  - [CV](#cv)
- [Sistema de publicaciones (LinkedIn)](#sistema-de-publicaciones-linkedin)
- [Desarrollo local](#desarrollo-local)
- [Variables de entorno](#variables-de-entorno)
- [Despliegue](#despliegue)
- [Convenciones del proyecto](#convenciones-del-proyecto)
- [Documentación relacionada](#documentación-relacionada)

## Características

- **Bilingüe ES/EN** con conmutador en la navegación; la home y el hero están traducidos por claves i18n (`locales/es.json` / `en.json`, indentación con tabuladores).
- **Tema claro/oscuro** persistente y diseño mobile-first con tokens propios (`ds-*` en `styles/`).
- **Proyectos como modelo de datos único** (`data/projects.ts`): la home, el grid `/projects` y cada ficha (`/projects/[slug]`) se generan desde ahí. Sin base de datos para el contenido editorial.
- **Versiones documentadas**: cada proyecto puede tener pestañas por versión (`VersionTabs`, con ARIA y navegación por teclado ←/→/Inicio/Fin) o línea temporal (`VersionTimeline`), con capturas reales optimizadas a JPEG (~420 px).
- **Publicaciones de LinkedIn** servidas desde el backend (tabla `publications` en Supabase): listado público en `/publicaciones`, preview en la home y consola privada en `/publicaciones/nueva` para una cuenta con rol `publisher` (solo puede publicar).
- **Documentación técnica** (`/docs/[slug]`): tutoriales como componentes React con figuras (`ResourceFigure`), TOC «En esta página» con scrollspy, escala de texto A−/A+ persistente y sección «Recurso en profundidad» curada por tema.
- **Herramientas web** en `/tools`: constructor SQL, diagramador de esquemas de bases de datos (importa/exporta SQL y JSON), JSON→TypeScript, utilidades y más, con buscador sin acentos (atajo `/`) y tarjetas uniformes.
- **Contacto** con validación compartida con el backend, honeypot anti-spam, guardado en Supabase y email best-effort.
- **CV descargable** desde el Hero (botón con icono de descarga), con variante EN automática si el fichero existe (ver [CV](#cv)).
- **SEO**: metadatos por página (`components/Seo`), JSON-LD `Person/ProfilePage`, Open Graph y sitemap.

## Stack tecnológico

| Pieza | Tecnología | Notas |
|---|---|---|
| Frontend | Next.js 16 (Pages Router) + React 19 + TypeScript | Sin App Router; rutas en `pages/` |
| Estilos | Tailwind CSS 4 + HeroUI 3 | Tokens propios `ds-*`, variables CSS por tema |
| Iconos | `@gravity-ui/icons` + SVG propios (`components/ui/Icons.tsx`) | Nada de emojis en la interfaz |
| Estado global | Zustand | Locale, tema y preferencias locales |
| Backend | Express 5 + TypeScript (repo `backend/`) | Auth JWT con cookies httpOnly, roles, rate-limit por IP |
| Datos | Supabase (Postgres 17 + Auth + Storage) | Proyecto `Porfolio` (`vujibqrmlpcmrtktdanw`) |
| BFF | Proxy catch-all `pages/api/[[...slug]].ts` | Inyecta la API key en servidor y reescribe cookies al dominio del front |
| Despliegue | Vercel (front) + Render (back) | Ver [Despliegue](#despliegue) |
| Apps documentadas | React Native 0.86 / Expo 57 (Partimos y NOTCH) | Capturas reales vía Expo Go en simulador de iOS |

## Arquitectura

```
┌──────────────────────────── Vercel (Next.js, Pages Router) ────────────────────────────┐
│  pages/index · projects/[slug] · publicaciones · publicaciones/nueva · docs/[slug]    │
│  tools/* · contact · CV                                                                 │
│        │ fetch (mismo origen)                                                           │
│        ▼                                                                                │
│  pages/api/[[...slug]].ts  ── BFF: inyecta X-API-Key, reescribe Set-Cookie             │
└────────┼────────────────────────────────────────────────────────────────────────────────┘
         │ BACKEND_API_URL (http://localhost:3001 en local)
         ▼
┌──────────────────────────── Render / local (Express 5, :3001) ─────────────────────────┐
│  /auth (JWT cookies+Bearer, roles) · /publications · /contact · /api/tricount (Partimos)│
│  /api/repositories (GitHub) · /api/finances · … (ver backend/src/app.ts)               │
└────────┼────────────────────────────────────────────────────────────────────────────────┘
         │ supabase-js (service role solo en servidor)
         ▼
┌──────────────────────────── Supabase (Postgres + Auth) ────────────────────────────────┐
│  profiles · roles · user_roles · publications · contact_messages · tricount_* · …     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Decisiones clave:

- **Contenido editorial en código, datos vivos en BD.** Proyectos, docs y herramientas viven en el repo (versionables, sin CMS). Lo que cambia en runtime (contacto, publicaciones, finanzas de Partimos) va a Supabase a través del backend.
- **El secreto nunca llega al navegador.** La API key del backend la inyecta el BFF (`pages/api/[[...slug]].ts`); el cliente solo habla con `/api/*` de su propio dominio y las cookies httpOnly se reescriben a ese dominio.
- **Roles por tabla, no por email.** `roles` + `user_roles` en Supabase; el middleware `requireAnyRole` cachea la verificación 30 s (`backend/src/middlewares/auth.ts`). Roles: `admin`, `editor`, `author`, `publisher`, `user`.

## Estructura del repositorio

```
frontend/web/Porfolio/            ← este paquete (Next.js)
├── components/
│   ├── Hero.tsx                  # Hero home: typewriter de títulos (altura fija 2 líneas), CV y GitHub
│   ├── hero/                     # Fondo 3D (HeroScene, ParticleField, FloatingShapes)
│   ├── projects/                 # VersionTabs (pestañas ARIA) y VersionTimeline
│   ├── publications-preview.tsx  # Últimas 3 publicaciones en la home (se oculta si no hay)
│   ├── trayectoria-preview.tsx   # Timeline corta de la home (claves home.tray*)
│   ├── experience.tsx            # Timeline completa (claves about.tl*)
│   ├── docs/                     # Tutoriales (components/blog/tutorials) y figuras
│   └── ui/                       # ScrollReveal, Icons (SVG), etc.
├── pages/
│   ├── index.tsx                 # Home
│   ├── projects/                 # Grid + ficha [slug]
│   ├── publicaciones/            # Listado público y consola /nueva (publisher)
│   ├── docs/[slug].tsx           # Lector de documentación con TOC y escala de texto
│   ├── tools/                    # Herramientas (sql-builder, schema-diagram, …)
│   ├── contact/ · CV/            # Contacto y página CV
│   └── api/[[...slug]].ts        # BFF proxy hacia el backend
├── data/
│   ├── projects.ts               # Modelo único de proyectos (grid + fichas)
│   └── …                         # metadatos de docs/tools
├── lib/
│   ├── publications.ts           # Cliente API de publicaciones (tipos + fetch)
│   ├── i18n.ts · docs/           # Traducciones y datos de documentación
├── locales/                      # es.json / en.json (indentación con tabuladores)
├── config/site.ts                # Nombre, nav, enlaces sociales y contacto
├── layouts/default.tsx           # Layout global (header, footer, enlaces)
├── public/
│   ├── cv/                       # Adrian_Escribano_CV.pdf (ES) + Adrian_Escribano_CV_EN.pdf (EN)
│   └── images/projects/         # Capturas optimizadas (partimos/, asa-organics/, notch/, …)
└── styles/                       # Tokens ds-*, tema y utilidades globales

backend/                          ← API Express (repo backend propio, :3001)
├── src/routes · controllers · services · models (zod) · middlewares
├── supabase/migrations/          # SQL versionado (aplicar con supabase db push o SQL editor)
└── scripts/seed-publisher.ts     # Crea la cuenta publicadora (rol publisher)
```

## Secciones del sitio

### Home (`/`)

Hero con foto, typewriter de roles (altura **fija de 2 líneas** para que la página no salte al cambiar el texto), botones a proyectos, descarga de CV y GitHub; preview *Sobre mí*, **trayectoria** (formación + experiencia laboral), proyectos destacados, **publicaciones recientes**, destacados de documentación, preview de herramientas y CTA final.

La trayectoria combina formación y trabajo en dos componentes sincronizados (preview en home y timeline completa en `/about`): 42 Madrid (2025), **MelIT Technologies** — prácticas Full Stack may–jul 2024 (Angular, Java/Spring Boot, PHP/Laravel, MySQL)—, **Caredesk Soluciones** — becario multifunción abr–jul 2022 en Madrid (soporte IT y tienda WordPress)—, además de los hitos de aprendizaje 2021–2023. Las fechas del **DAW son sep 2022 – jul 2024** y se muestran como «2022 — 2024».

### Proyectos

Modelo único en `data/projects.ts` (`ProjectMeta`): slug, título, tagline, descripción (párrafos), rol, año, stack, categoría, enlaces (`github`/`demo`), portada (`cover`, screenshot o ilustración), galería, versiones y lessons. La ficha (`pages/projects/[slug].tsx`) pinta:

- **Pestañas por versión** si `versionTabs: true` (`components/projects/VersionTabs.tsx`): ARIA completo, teclado ←/→/Inicio/Fin, captura(s) por versión con pie y lista de cambios.
- **Línea temporal** en caso contrario (`VersionTimeline`), con imágenes por hito.

Proyectos documentados:

| Proyecto | Qué es | Portada |
|---|---|---|
| Transcendence — Lunar Lander | Arcade Unity WebGL + web completa (42 Madrid, equipo de 4: Irene Diaz Carmona, Adrián García Torrente, Simón García Barea y Adrián Escribano) | ![Transcendence](public/images/projects/transcendence/01-landing.png) |
| **ASA Organics** | Web en producción de estudio capilar en Polanco (CDMX), bilingüe ES/EN | ![ASA Organics](public/images/projects/asa-organics/cover.jpg) |
| Partimos | App de gastos compartidos + hub financiero (documentada V1–V4 con capturas reales) | ![Partimos](public/images/projects/partimos/collage-cover.jpg) |
| NOTCH | Utilidad macOS para la Dynamic Island (capturas reales de la app) | En `public/images/projects/notch/` |
| GymGO · CodeXplore · ft_irc · cub3D · Portfolio |…| Portadas en `public/images/projects/` |

**ASA Organics** ([asaorganics.mx](https://asaorganics.mx), [repo público](https://github.com/adrian-9559/asaorganics)): la hice entera desde cero —contratación de dominio y hosting, instalación y configuración completa de WordPress y puesta en producción—. Sitio bilingüe (Polylang) con servicios y tratamientos (página por servicio), catálogo de 5 productos con fichas de diseño propio, blog, reseñas de Google y captación de citas por WhatsApp con mensajes pre-rellenados. Desarrollo a medida con 15 mu-plugins PHP sin tocar Elementor ni la BD de contenido: login propio con hardening y destino por rol, página de cuenta con **ASA Ajustes** (contacto, WhatsApp, anuncio promocional con vigencia, mantenimiento, usuarios y roles editables), panel de productos, consentimiento de cookies por categorías con bloqueo server-side, schema JSON-LD (BeautySalon/Product/Article), redirects 301, optimización de imágenes y caché LiteSpeed (portada de 12 MB a 6 MB). Operación local-first con MariaDB local y despliegues controlados a Hostinger, documentada en manuales de usuario y desarrollador.

![Catálogo de productos de ASA Organics](public/images/projects/asa-organics/productos.jpg)
![Ficha de producto ASA Organics](public/images/projects/asa-organics/ficha.jpg)

### Publicaciones

Apartado para republicar en el portfolio lo que se publica en LinkedIn (ver [sistema completo](#sistema-de-publicaciones-linkedin)). Lectura pública en `/publicaciones` y preview de las 3 últimas en la home; alta/borrado solo desde `/publicaciones/nueva` con la cuenta `publisher`.

### Documentación / Blog

El conocimiento vive en `/docs` (absorbe el antiguo Campus y Blog, con redirects 308 desde `/campus/**` y `/blog/**`). Cada documento (`pages/docs/[slug].tsx`) incluye: cabecera sin degradado, índice «En esta página» con scrollspy, escala de texto A−/A+ persistente, figuras `ResourceFigure` dentro de los tutoriales, separación «Antes de empezar» y sección curada «Recurso en profundidad» (`lib/docs/deepDive.ts`). Los índices internos se pintan como tarjeta.

### Herramientas

Índice en `/tools` por apartados con lateral izquierdo (desplegables en móvil), buscador sin acentos con ranking y atajo `/`, deep-links y tarjetas relacionadas. Incluye el **SQL Builder**, el **diagramador de esquemas** (lienzo arrastrable, import `.sql`/`.json`, export SQL/JSON/SVG), conversor JSON→TypeScript, gestor de repos GitHub y utilidades varias. Tarjeta única `ToolCard` reutilizada en home, índice y relacionadas.

### Contacto

Formulario rehecho con validación alineada al backend (honeypot, `subject` separado), guardado en Supabase y email best-effort si faltan credenciales SMTP. Verificado E2E en local.

### CV

El Hero y la página `/CV` enlazan la descarga a través de `CvDownloadModal`: al pulsar se pregunta el idioma y cada opción descarga su PDF (`public/cv/Adrian_Escribano_CV.pdf` en español, `public/cv/Adrian_Escribano_CV_EN.pdf` en inglés, ambos de una página). Para actualizar el CV basta sustituir esos dos ficheros, sin tocar código.

## Sistema de publicaciones (LinkedIn)

Flujo para que una publicación de LinkedIn (u otro canal) aparezca en el portfolio:

1. La cuenta **`muse@adrianescribano.es`** (rol `publisher`, ver abajo) entra en **`/publicaciones/nueva`** con email y contraseña.
2. Rellena título, texto, enlace a LinkedIn (opcional) e imagen por URL (opcional) y pulsa **Publicar**.
3. El alta va a `POST /api/publications` (vía proxy BFF) → backend valida rol → fila en la tabla `publications` de Supabase.
4. Aparece al instante en `/publicaciones` y en el preview de la home (sin tocar código). Borrado desde la misma consola.

**Borradores y programación**: la cuenta publicadora puede crear la publicación como borrador (`"status": "draft"`, invisible para el público) o programarla (`"status": "published"` con `"published_at"` futuro, visible al llegar la fecha). Adrián la revisa en la consola (filtro **Programadas**, con vista previa) y la publica con **Publicar ahora** o deja que salga en su fecha. El orden en home y listado es por fecha (más reciente arriba, sin fijadas). Detalle completo en [PORTFOLIO_GUIDE.md §7](./PORTFOLIO_GUIDE.md#7-sistema-de-publicaciones-linkedin) y en la guía web `/publicaciones/guia`.

Piezas:

| Pieza | Dónde |
|---|---|
| Tabla + RLS + rol | `backend/supabase/migrations/20261223_publications.sql` (lectura pública; escritura solo service-role desde el backend) |
| API | `GET /publications` pública; `POST/PATCH/DELETE /publications/:id` con `authenticate + requireAnyRole(['publisher','admin'])` |
| Usuario publicador | `backend/scripts/seed-publisher.ts` (idempotente; crea rol, usuario y fila en `profiles`) |
| Proxy | `pages/api/[[...slug]].ts` — `publications` está en `ROOT_PREFIXES` (se quita `/api` al reenviar) |
| Front público | `pages/publicaciones/index.tsx` + `components/publications-preview.tsx` |
| Consola | `pages/publicaciones/nueva.tsx` (login → `/api/auth/me` comprueba el rol → formulario y listado con borrado) |
| Cliente | `lib/publications.ts` (sobres `{success,data}`, cookies `credentials: include`) |

Crear la cuenta publicadora (una sola vez):

```bash
cd backend
PUBLISHER_PASSWORD='TuClaveSegura' PUBLISHER_RESET_PASSWORD=1 npx tsx scripts/seed-publisher.ts
```

La cuenta solo puede gestionar publicaciones: `requireAnyRole(['publisher','admin'])` protege escritura y el resto de rutas sensibles exigen `admin`. Cambiar la contraseña después con `PUBLISHER_RESET_PASSWORD=1`.

Migración de BD (si se recrea el entorno):

```bash
# Opción A: SQL Editor de Supabase pegando supabase/migrations/20261223_publications.sql
# Opción B: supabase db push (con el proyecto enlazado)
```

## Desarrollo local

Requisitos: Node.js 20+, npm. El front necesita el backend en marcha para contacto, publicaciones y herramientas con datos.

```bash
# 1) Backend (terminal 1) — Supabase ya configurado en backend/.env
cd backend
npm install
npm start            # http://localhost:3001  (health: /health)

# 2) Frontend (terminal 2)
cd frontend/web/Porfolio
npm install
BACKEND_API_URL=http://localhost:3001 PORT=3200 npm run dev
# http://localhost:3200
```

> En esta máquina el puerto **3000 lo usa el backend de Transcendence** (no tocar). Por eso el portfolio corre en **3200/3001**.
>
> Con Metro/Expo (capturas de apps): usar `--host lan`; con `--localhost` Metro enlaza solo IPv6 y el simulador no conecta por IPv4. El modo `--no-dev` de Expo 57 falla cargando chunks lazy («Unable to determine the production URL…»): para capturas, modo dev normal.

Scripts útiles (front):

```bash
npm run dev      # desarrollo
npm run build    # build de producción
npm run start    # servidor de producción
npm run lint     # ESLint (0 errores; warnings de formato prettier se corrigen con --fix acotado)
npx tsc --noEmit --skipLibCheck   # chequeo de tipos rápido
```

## Variables de entorno

Frontend (servidor, nunca `NEXT_PUBLIC_` para secretos):

| Variable | Uso |
|---|---|
| `BACKEND_API_URL` | URL del backend tras el proxy (defecto `http://localhost:3001`) |
| `BACKEND_API_KEY` o `API_KEY` | Clave que el BFF inyecta como `X-API-Key` |
| `PORT` | Puerto del dev server (3200 en local) |

Backend (`backend/.env`): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `API_KEY`, JWT/cookies y SMTP. Publicaciones: `PUBLISHER_EMAIL` (defecto `muse@adrianescribano.es`), `PUBLISHER_PASSWORD` y `PUBLISHER_RESET_PASSWORD=1` (solo para el seed).

⚠️ La `API_KEY` de la app (`.env`) y la del backend deben coincidir: si Render rota su clave y no se actualiza la del front, las rutas `/api/*` devuelven 401 «Invalid API key» y la sesión rebota al login.

## Despliegue

- **Frontend → Vercel**: variables `BACKEND_API_URL` (URL de Render) y `BACKEND_API_KEY`. Build estándar de Next.js (Pages Router).
- **Backend → Render**: proceso Node (`npm start`, tsx). Debe tener las mismas `SUPABASE_*` y `API_KEY` que el front.
- **Supabase**: proyecto `Porfolio`; los cambios de esquema van como ficheros en `backend/supabase/migrations/` y se aplican con `supabase db push` o pegándolos en el SQL Editor. La migración de publicaciones ya está aplicada (2026-12-23).

## Convenciones del proyecto

- **Ramas**: `feature/*` o `fix/*` → `develop` → `main`. Nada a `main` ni push sin petición expresa de Adrián; revisión siempre en local primero.
- **i18n**: textos visibles por claves en `locales/es.json` y `locales/en.json` (indentación con **tabuladores**; al editarlos, mantener el formato). Los datos de proyectos (`data/projects.ts`) están en español por decisión editorial.
- **Diseño**: sin degradados decorativos en cabeceras/portadas; iconos de interfaz en SVG (nada de emoji); componentes uniformes entre secciones (`ds-card`, `ds-badge`, `ds-btn-*`, `ToolCard`).
- **Imágenes**: capturas optimizadas a JPEG ~420 px de ancho para móvil (`sips -z 914 420 -s format jpeg -s formatOptions 82`) en `public/images/projects/<slug>/`; las de escritorio a ~1100 px.
- **Datos de portfolio**: `data/projects.ts` es la única fuente para grid/home/fichas; las versiones solo se documentan con evidencia (repo, tags, binarios o capturas).
- **Capturas de apps**: Partimos/NOTCH se capturan ejecutando la app real en simulador de iOS con Expo Go (misma cuenta de pruebas en todas las versiones), nunca maquetas.

## Documentación relacionada

- [Guía completa del portfolio](./PORTFOLIO_GUIDE.md) — modelo de datos, componentes, API y troubleshooting en detalle.
- [CLAUDE.md](./CLAUDE.md) — guía rápida para agentes (comandos, convenciones y pegas conocidas).
- Backend: `backend/supabase/migrations/` (esquema versionado) y `backend/scripts/seed-publisher.ts` (cuenta de publicaciones).
- Partimos (app documentada): repo local `frontend/apps/Partimos` (ramas `v1`…`v3`, `revisalo-v4`) y su `CHANGELOG.md`.
- ASA Organics: manuales en `Trabajo/wordpress/DOCUMENTACION_ASA_ORGANICS/` (usuario y desarrollador) y repo público [adrian-9559/asaorganics](https://github.com/adrian-9559/asaorganics).

---
