@AGENTS.md

# Guía para agentes — Portfolio de Adrián Escribano

> Resumen operativo para trabajar en este repo sin redescubrirlo. Documentación completa en [README.md](./README.md) y [PORTFOLIO_GUIDE.md](./PORTFOLIO_GUIDE.md). Esta versión de Next.js (16, Pages Router) tiene breaking changes: leer la guía relevante en `node_modules/next/dist/docs/` antes de usar APIs nuevas.

## Comandos

```bash
# Frontend (este repo) — el 3000 es el backend de Transcendence en esta máquina: usar 3200
BACKEND_API_URL=http://localhost:3001 PORT=3200 npm run dev     # http://localhost:3200
npm run build                                                  # build prod
npm run lint                                                   # ESLint (warnings prettier: --fix acotado al fichero)
npx tsc --noEmit --skipLibCheck                                # tipos rápido

# Backend (repo hermano ../backend, Express :3001)
npm start                                                      # tsx src/app.ts
npm run build                                                  # tsc (debe pasar limpio)
```

## Mapa rápido

| Ruta | Qué es |
|---|---|
| `pages/index.tsx` | Home: Hero → AboutPreview → TrayectoriaPreview → Projects → **PublicationsPreview** → DocsHighlights → ToolsPreview → CTA |
| `data/projects.ts` | **Fuente única** de proyectos (grid, home y fichas). `ProjectMeta`/`ProjectVersion` con `images[]` + `imagesCaption` |
| `components/projects/VersionTabs.tsx` | Pestañas por versión (ARIA + teclado). Pinta `images` como marcos de teléfono; `asset` legacy = splash |
| `components/projects/VersionTimeline.tsx` | Timeline con imágenes 16/10 (proyectos sin `versionTabs`) |
| `components/Hero.tsx` | Typewriter de roles — **altura fija `h-[2.08em]`** (2 líneas). No volver a `min-h`: los títulos largos envuelven y la página saltaba |
| `components/trayectoria-preview.tsx` + `components/experience.tsx` | Timeline (home y /about). Mismas claves: `home.tray*` y `about.tl*` — al añadir un hito, tocar las dos y los dos locales |
| `pages/publicaciones/index.tsx` | Listado público de publicaciones (LinkedIn) |
| `pages/publicaciones/nueva.tsx` | Consola del publisher: login → rol `publisher|admin` → alta/borrado |
| `components/publications-preview.tsx` | Últimas 3 en la home (se oculta si no hay) |
| `lib/publications.ts` | Cliente API (`/api/publications`, `/api/auth/*`, cookies `include`) |
| `pages/api/[[...slug]].ts` | BFF proxy: inyecta `X-API-Key`, reescribe cookies, quita `/api` a prefijos raíz |
| `locales/es.json` · `en.json` | i18n con **tabuladores**. Editar con script (`json.load/dump(indent="\t")`) o a mano manteniendo el formato |
| `config/site.ts` | Nav (`navItems`/`navMenuItems`, clave `nav.publications`), `links` (GitHub/LinkedIn), email |

## Backend de publicaciones (`../backend`)

- Tabla `publications` + RLS lectura pública: `supabase/migrations/20261223_publications.sql` (ya aplicada en el proyecto Supabase `Porfolio`).
- API: `GET /publications` pública; escritura con `authenticate + requireAnyRole(['publisher','admin'])` (`src/routes/publication.routes.ts`).
- Rol `publisher` en `RoleName` (`src/types/index.ts`) y en la tabla `roles`. Cuenta dedicada `muse@adrianescribano.es` creada con `scripts/seed-publisher.ts` (idempotente; contraseña por env `PUBLISHER_PASSWORD`, reset con `PUBLISHER_RESET_PASSWORD=1`). El seed también crea la fila en `profiles` (el alta admin no siempre dispara el trigger; sin esa fila la FK de `created_by` falla con 500).
- **Commitear solo los ficheros propios** en el backend: el árbol tiene WIP sin commitear de otros trabajos (contacto, tricount…). Nada de `git add -A`.

## Convenciones

- **Ramas**: `fix/*` o `feature/*` → `develop` → `main`. Nunca push ni tocar `main` sin petición expresa. El usuario revisa en local antes de publicar.
- **Idioma**: responder al usuario en español. UI en ES/EN por claves i18n; datos de proyectos en español.
- **Diseño**: sin degradados decorativos en portadas/cabeceras; iconos en SVG (prohibido emoji como icono); componentes uniformes (`ds-card`, `ds-badge`, `ds-btn-*`, `ToolCard`).
- **Imágenes**: optimizar antes de commitear (móvil 420×914 JPEG q82; escritorio ~1100 px q76) en `public/images/projects/<slug>/`. Capturas de apps: reales vía Expo Go en simulador iOS, con cuenta de pruebas compartida.
- **GitHub links**: solo si el repo es público (verificar contra la API de GitHub antes de enlazar).

## Pegadas conocidas (no redescubrir)

- **Metro/Expo Go**: usar `--host lan` (con `--localhost` enlaza solo IPv6 y el simulador no conecta por IPv4). `--no-dev` (Expo 57) rompe los chunks lazy («Unable to determine the production URL…»): para capturas usar modo dev y precalentar el bundle con curl.
- **Login v3/v4 de Partimos en dev**: entrar a `/auth/login` dispara «Maximum update depth» en expo-router (sincronización de navegación). En su día se rodeó neutralizando guard+gate solo en un worktree temporal (nunca commitear esos parches); la home/grupos funcionan con sesión persistida.
- **API key cruzada**: si `/api/*` devuelve 401 «Invalid API key», la clave del front no coincide con la del backend (p. ej. tras rotarla en Render). El BFF inyecta la del servidor: corregir en env del despliegue, no en cliente.
- **Proxy**: ruta raíz nueva ⇒ añadir su prefijo a `ROOT_PREFIXES` en `pages/api/[[...slug]].ts` o el front recibirá 404.
- **CV**: `public/cv/Adrian_Escribano_CV.pdf` (ES) y `public/cv/Adrian_Escribano_CV_EN.pdf` (EN). El Hero y `/CV` abren `CvDownloadModal` para elegir idioma; las descargas se llaman `CV-Adrian-Escribano-Perez.pdf` / `…-EN.pdf`. Actualizar = sustituir esos dos PDF.
- **Fechas DAW**: sep 2022 – jul 2024 («2022 — 2024» en la web). Son correctas, no tocar.
