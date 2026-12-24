import type { ProjectMeta, ProjectVersion } from "./projects";

import { PROJECT_DETAILS_2 } from "./projectDetails2";
import { PARTIMOS_DETAIL } from "./projectDetailsPartimos";

// ── Detalle editorial ampliado por proyecto (ES + EN) ─────────────────────────
// Textos derivados del repo/documentación real de cada proyecto. La ficha
// (`pages/projects/[slug].tsx`) los combina con los campos base de
// `data/projects.ts` según el idioma activo, con fallback ES si falta EN.

export interface ProjectChallenge {
  title: string;
  problem: string;
  resolution: string;
}

export interface ProjectVersionEn {
  title?: string;
  motivation?: string;
  changes?: string[];
  sections?: { heading: string; items: string[] }[];
  notes?: string[];
  imagesCaption?: string;
}

export interface ProjectDetail {
  taglineEn?: string;
  roleEn?: string;
  descriptionEn?: string[];
  problem?: string[];
  problemEn?: string[];
  features?: string[];
  featuresEn?: string[];
  architecture?: string[];
  architectureEn?: string[];
  decisions?: string[];
  decisionsEn?: string[];
  challenges?: ProjectChallenge[];
  challengesEn?: ProjectChallenge[];
  lessonsEn?: string[];
  versionsEn?: Record<string, ProjectVersionEn>;
  extraLinks?: { labelEs: string; labelEn: string; href: string }[];
}

const DETAILS_1: Record<string, ProjectDetail> = {
  transcendence: {
    taglineEn:
      "Arcade lunar lander with real-time online multiplayer on Unity WebGL",
    roleEn: "Technical Lead / Architect + Backend and database (team of 4)",
    descriptionEn: [
      "Lunar Lander (Transcendence) is the final project of the 42 common core, developed by a team of 4 — Irene Diaz Carmona, Adrián García Torrente, Simón García Barea and Adrián Escribano —: a vector arcade lunar lander with a complete web application around it — login, two game modes (solo ENDLESS and real-time online RACE), pilot profile, achievements, ranking, match history, friends and real-time chat.",
      "The parent repository orchestrates two submodules: an Express 5 + TypeScript backend with WebSocket servers for chat and racing (an authoritative server referee), and a Next.js 16 frontend embedding the Unity WebGL game and safely bridging to it with httpOnly cookies. Production on Vercel + Render + Supabase, with Postgres 17 and Drizzle ORM.",
    ],
    problem: [
      "El proyecto final del tronco común de 42 exige mucho más que un juego: una aplicación web completa y publicable alrededor, con cuentas, perfil, sistema social y un multijugador online justo.",
      "La justicia de la carrera no puede depender del cliente: hacen falta un árbitro en servidor (semilla de terreno compartida y veredictos autoritativos), identidad también para invitados efímeros y credenciales que nunca toquen el JavaScript del navegador.",
    ],
    problemEn: [
      "The final project of the 42 common core demands far more than a game: a complete, publishable web application around it, with accounts, profile, social system and fair online multiplayer.",
      "Race fairness cannot depend on the client: it needs a server referee (shared terrain seed and authoritative verdicts), identity for ephemeral guests too, and credentials that never touch browser JavaScript.",
    ],
    features: [
      "Landing arcade con secuencia de arranque; registro/login con email, Google OAuth, invitado sin cuenta y recuperación de contraseña",
      "ENDLESS en solitario: terreno procedural infinito generado por chunks (un solo depósito), controles reasignables y modo táctil",
      "RACE online en tiempo real: salas por código de 6 caracteres, cola aleatoria, revancha y modo espectador, con árbitro en servidor (semilla compartida, handshake ready/GO y telemetría relaida a 4 Hz)",
      "Chat por WebSocket con presencia en vivo, mensajes directos y grupos persistentes, con reconexión automática con backoff",
      "Amigos: solicitudes, aceptación y estado online en tiempo real",
      "Perfil de piloto con avatar generado o foto, nivel derivado de la puntuación, 8 temas neón personalizables e interfaz ES/EN/FR",
      "Logros con tiers en base de datos, ranking global con filtros por modo/métrica/periodo/alcance e historial de partidas paginado",
      "Páginas legales (Privacidad/Términos) en los tres idiomas",
      "21 puntos en módulos de 42 reclamados (14 requeridos + bonus): frameworks front/back, WebSockets, interacción y gestión de usuarios, juego web y jugadores remotos como módulos major; ORM, gamificación, estadísticas/historial, espectador, idiomas, OAuth, sistema de diseño y búsqueda como minor",
    ],
    featuresEn: [
      "Arcade landing page with boot sequence; sign-in/register with email, Google OAuth, guest play and password recovery",
      "Solo ENDLESS: endless procedural terrain generated in chunks (single fuel tank), rebindable controls and touch mode",
      "Real-time online RACE: 6-character code rooms, random queue, rematch and spectator mode, with a server referee (shared seed, ready/GO handshake and telemetry relayed at 4 Hz)",
      "WebSocket chat with live presence, direct messages and persistent groups, with automatic reconnection with backoff",
      "Friends: requests, acceptance and real-time online status",
      "Pilot profile with generated avatar or photo, score-derived level, 8 customizable neon themes and ES/EN/FR interface",
      "DB-backed tiered achievements, global ranking with mode/metric/period/scope filters and paginated match history",
      "Legal pages (Privacy/Terms) in all three languages",
      "21 points in 42 modules claimed (14 required + bonus): front/back frameworks, WebSockets, user interaction and management, web game and remote players as major modules; ORM, gamification, statistics/history, spectator, languages, OAuth, design system and search as minor",
    ],
    architecture: [
      "Frontend Next.js 16 (App Router, SSR y Server Actions) con React 19, TypeScript y Tailwind CSS 4: el juego Unity 6000 WebGL va incrustado y web↔Unity hablan por un puente de eventos/SendMessage.",
      "Backend Express 5 + TypeScript con validación Zod en cada ruta/formulario, Helmet + CORS y dos servidores `ws` dedicados (chat y carrera), desplegado en Render.",
      "Datos en Supabase Postgres 17 gestionados con Drizzle ORM (migraciones tipadas) manteniendo Supabase Auth y RLS; en local (Docker) los datos viven en un Postgres 17 vanilla con un stub de auth mientras la autenticación sigue en Supabase Cloud.",
      "Seguridad por puente: el navegador nunca llama al backend (salvo el WebSocket); las rutas Next guardan la cookie httpOnly y adjuntan el Bearer, así ningún token toca el JS del cliente.",
      "Despliegue: Vercel (web) + Render (backend) + Supabase (auth y datos), con Docker y proxy HTTPS local para desarrollo.",
      "Esquema de datos documentado tabla a tabla en `database/`: profiles, friendships, groups, group_members, messages, achievements, achievement_progress y matches, con columnas, claves, RLS, quién lee/escribe y los flujos entre tablas (auth y perfil, partidas→logros→ranking, carrera, chat y amistades) y las migraciones 0000–0006.",
      "Estructura en meta-repo: el repo raíz orquesta los submódulos `frontend/` y `backend/` y comparte la carpeta `database/` (no es submódulo, por decisión documentada en `docs/ARQUITECTURA.md`). En local se levanta todo con Docker (recomendado) o sin él (backend en :3000 y frontend en :5500), con las variables de entorno en la raíz para Docker.",
      "Reparto por módulos de 42 con responsable en el README del repo: frameworks (front: agarcia/idiaz-ca, back: adiescr), WebSockets (servidores adiescr, clientes agarcia/idiaz-ca), juego Unity (simgarci) y servidor de carreras (adiescr), entre otros; 21 puntos reclamados sobre 14 requeridos.",
    ],
    architectureEn: [
      "Next.js 16 frontend (App Router, SSR and Server Actions) with React 19, TypeScript and Tailwind CSS 4: the Unity 6000 WebGL game is embedded and web↔Unity talk over an events/SendMessage bridge.",
      "Express 5 + TypeScript backend with Zod validation on every route/form, Helmet + CORS and two dedicated `ws` servers (chat and racing), deployed on Render.",
      "Data in Supabase Postgres 17 managed with Drizzle ORM (typed migrations) while keeping Supabase Auth and RLS; locally (Docker) data lives in a vanilla Postgres 17 with an auth stub while authentication stays on Supabase Cloud.",
      "Bridge security: the browser never calls the backend (except the WebSocket); Next routes hold the httpOnly cookie and attach the Bearer token, so no token ever touches client JS.",
      "Deployment: Vercel (web) + Render (backend) + Supabase (auth and data), with Docker and a local HTTPS proxy for development.",
      "Data schema documented table by table in `database/`: profiles, friendships, groups, group_members, messages, achievements, achievement_progress and matches, with columns, keys, RLS, who reads/writes and the flows between tables (auth and profile, matches→achievements→ranking, race, chat and friendships) and migrations 0000–0006.",
      "Meta-repo structure: the root repo orchestrates the `frontend/` and `backend/` submodules and shares the `database/` folder (not a submodule, by the decision documented in `docs/ARQUITECTURA.md`). Locally everything runs with Docker (recommended) or without it (backend on :3000 and frontend on :5500), with environment variables at the root for Docker.",
      "42 module ownership documented in the repo README: frameworks (front: agarcia/idiaz-ca, back: adiescr), WebSockets (servers adiescr, clients agarcia/idiaz-ca), Unity game (simgarci) and race server (adiescr), among others; 21 points claimed over 14 required.",
    ],
    decisions: [
      "Árbitro en servidor para RACE: semilla de terreno compartida, handshake ready/GO, veredictos de aterrizaje autoritativos y logros de carrera alimentados por el árbitro al cerrar la sala (ACH-010…013).",
      "Cookie httpOnly en el dominio web como puente de credenciales: el token nunca vive en JavaScript del navegador.",
      "Invitados con identidad efímera por pestaña (nada se guarda, y se les dice): un solo sistema de juego para cuentas e invitados en vez de dos paralelos.",
      "Drizzle sobre Supabase: esquema y migraciones tipados sin renunciar a Supabase Auth + RLS.",
      "Meta-repo con submódulos por capa (frontend/backend) y `database/` compartida: cada subrepo evoluciona con su flujo feature → develop → main, y la carpeta de datos se versiona con el proyecto (decisión y costes evaluados en `docs/ARQUITECTURA.md`, operativa diaria en `docs/GUIA-EQUIPO.md`).",
    ],
    decisionsEn: [
      "Server referee for RACE: shared terrain seed, ready/GO handshake, authoritative landing verdicts and race achievements fed by the referee when the room closes (ACH-010…013).",
      "httpOnly cookie on the web domain as the credential bridge: the token never lives in browser JavaScript.",
      "Guests with an ephemeral per-tab identity (nothing is stored, and they are told so): one game system for accounts and guests instead of two parallel ones.",
      "Drizzle on Supabase: typed schema and migrations without giving up Supabase Auth + RLS.",
      "Meta-repo with per-layer submodules (frontend/backend) and a shared `database/`: each sub-repo evolves on its feature → develop → main flow, and the data folder is versioned with the project (decision and costs evaluated in `docs/ARQUITECTURA.md`, daily operations in `docs/GUIA-EQUIPO.md`).",
    ],
    challenges: [
      {
        title: "Justicia bajo latencia y desconexiones",
        problem:
          "En una carrera online, fiar el resultado al cliente permite trampas y desincroniza ganadores cuando hay lag o alguien se desconecta.",
        resolution:
          "El servidor arbitra: genera la semilla compartida, sincroniza ready/GO, relaida telemetría a 4 Hz y emite veredictos de aterrizaje; los logros de carrera se calculan al cerrar la sala.",
      },
      {
        title: "Credenciales fuera del navegador",
        problem:
          "Guardar el JWT en localStorage lo expone a cualquier XSS; llamarlo desde el cliente complica la seguridad de toda la app.",
        resolution:
          "Las rutas Next actúan de puente: guardan la cookie httpOnly y adjuntan el Bearer al llamar al backend; he browser nunca ve el token.",
      },
      {
        title: "Invitados sin romper el sistema",
        problem:
          "Permitir jugar sin cuenta sin crear un segundo camino de juego duplicado (partidas, logros, identidad).",
        resolution:
          "Identidad efímera por pestaña: los invitados juegan con las mismas reglas, nada se persiste y la UI lo comunica explícitamente.",
      },
      {
        title: "Submódulos: que el equipo no se pierda entre repos",
        problem:
          "Con frontend y backend en submódulos, clonar, actualizar y mergear el trabajo de cuatro personas puede desincronizar los punteros entre repos.",
        resolution:
          "Modelo de ramas feature → develop → main por repo hijo, guía de equipo con la operativa diaria (actualizar, crear features, checklist de release) y carpeta `database/` compartida fuera de los submódulos.",
      },
    ],
    challengesEn: [
      {
        title: "Fairness under latency and disconnects",
        problem:
          "In an online race, trusting the result to the client allows cheating and desyncs winners when there is lag or someone disconnects.",
        resolution:
          "The server referees: it generates the shared seed, syncs ready/GO, relays telemetry at 4 Hz and issues landing verdicts; race achievements are computed when the room closes.",
      },
      {
        title: "Credentials out of the browser",
        problem:
          "Storing the JWT in localStorage exposes it to any XSS; calling the backend from the client complicates the security of the whole app.",
        resolution:
          "Next routes act as a bridge: they hold the httpOnly cookie and attach the Bearer token when calling the backend; the browser never sees the token.",
      },
      {
        title: "Guests without breaking the system",
        problem:
          "Allowing play without an account without creating a second duplicated game path (matches, achievements, identity).",
        resolution:
          "Ephemeral per-tab identity: guests play under the same rules, nothing is persisted, and the UI states it explicitly.",
      },
      {
        title: "Submodules: keeping a team of four in sync",
        problem:
          "With frontend and backend as submodules, cloning, updating and merging four people's work can desync the pointers between repos.",
        resolution:
          "A feature → develop → main branch model per child repo, a team guide with daily operations (update, create features, release checklist) and the shared `database/` folder kept outside the submodules.",
      },
    ],
    lessonsEn: [
      "A server referee is worth more than a thousand client validations: shared seed + authoritative verdicts make racing fair under latency and disconnects.",
      "The httpOnly cookie on the web domain is the most profitable security decision: the token never touches browser JavaScript.",
      "Guests are not a degenerate case: designing their ephemeral identity from the start avoided two parallel game systems.",
    ],
    extraLinks: [
      {
        labelEs: "Arquitectura de repositorios",
        labelEn: "Repository architecture",
        href: "https://github.com/adrian-9559/Transcendence/blob/main/docs/ARQUITECTURA.md",
      },
      {
        labelEs: "Esquema y flujos de datos",
        labelEn: "Data schema & flows",
        href: "https://github.com/adrian-9559/Transcendence/tree/main/database",
      },
      {
        labelEs: "Spec de diseño RACE",
        labelEn: "RACE design spec",
        href: "https://github.com/adrian-9559/Transcendence/blob/main/docs/specs/2026-12-17-race-multiplayer-design.md",
      },
      {
        labelEs: "Guía de equipo (submódulos)",
        labelEn: "Team guide (submodules)",
        href: "https://github.com/adrian-9559/Transcendence/blob/main/docs/GUIA-EQUIPO.md",
      },
    ],
    versionsEn: {
      "Fase 1": {
        title: "The game: ENDLESS",
        motivation:
          "The 42 core is the game. Before any website, landing in Unity WebGL had to be fun and robust.",
        changes: [
          "Vector Lunar Lander in Unity 6000 exported to WebGL",
          "Endless procedural terrain generated in chunks (single fuel tank)",
          "Rebindable controls, touch mode and a legible HUD",
        ],
      },
      "Fase 2": {
        title: "The web application and accounts",
        motivation:
          "A game with no identity stores nothing: accounts, profile and a credible web shell were needed.",
        changes: [
          "Next.js 16 frontend (SSR + Server Actions) with arcade landing and boot",
          "Supabase Auth (email, Google OAuth) and guest play without an account",
          "The browser never calls the backend: Next routes hold the httpOnly cookie and attach the Bearer token",
          "Editable profile with generated avatar or uploaded photo, customizable neon themes",
        ],
      },
      "Fase 3": {
        title: "Social: friends and real-time chat",
        motivation:
          "The interaction module demands real, persistent chat — not a form in disguise.",
        changes: [
          "WebSocket chat server with live presence, DMs and persistent groups",
          "Friends: requests, acceptance and real-time online status",
          "Automatic reconnection with backoff on the client",
        ],
      },
      "Fase 4": {
        title: "RACE: refereed online racing",
        motivation:
          "The leap from 'game with chat' to 'real online game': two pilots, the same terrain, one winner. Fairness cannot depend on the client.",
        changes: [
          "The server referees: shared terrain seed, ready/GO handshake and landing verdicts",
          "6-character code rooms, random queue, rematch and spectator mode",
          "Guests play with an ephemeral per-tab identity (nothing is stored, and they are told so)",
          "Race achievements (ACH-010…013) fed by the referee when the room closes",
        ],
      },
      "Fase 5": {
        title: "Gamification, languages and production",
        motivation:
          "Turn loose matches into a season: long-term motivation and a presentable deployment.",
        changes: [
          "DB tiered achievements, score-derived level, leaderboard and paginated /matches history",
          "ES/EN/FR interface with TypeScript-enforced parity (382 keys × 3 languages)",
          "Deployment: Vercel (web) + Render (backend) + Supabase (auth and data), Docker with local HTTPS proxy",
          "Legal pages (Privacy/Terms) accessible in all three languages",
        ],
      },
    },
  },

  "asa-organics": {
    taglineEn:
      "Bilingual website for an organic hair-straightening salon: services, catalogue and WhatsApp lead capture",
    roleEn: "WordPress development · Custom tailoring",
    descriptionEn: [
      "Corporate website for ASA Organics by Zol, an organic hair-straightening and hair-care salon in Polanco (Mexico City): bioliso, caviar keratin, treatments, colour and beauty. The site presents services with a page per treatment, a product catalogue with its own product pages, the salon's story, the blog and direct WhatsApp contact, in Spanish and English with Polylang.",
      "Content is maintained by the salon team without coding: editing with Elementor on laid-out pages and a protected-structure classic editor on service and product pages. Its own ASA Ajustes panel concentrates contact details, WhatsApp chat, the time-bound promotional announcement, maintenance mode, users and editable roles — all without touching code.",
      "The technical layer is minimal but bespoke: 15 of its own mu-plugins coexist with Astra and Elementor without modifying them — login at /login/ with per-role destinations, a /cuenta/ page, category-based cookie consent with server-side third-party blocking, WhatsApp pre-fill with a consent checkbox, BeautySalon and product JSON-LD schema, 301 redirects and hardening. The homepage went from 12 MB to 6 MB on desktop (2.6 MB on mobile) by recompressing video and images.",
      "Production operation (asaorganics.mx, Hostinger) under a mandatory local-first flow: every change is tested locally (MariaDB + PHP server with a router for clean permalinks), with database and content backups before touching production. The work was documented in two manuals — user (14 pages) and developer (41) — with over 60 screenshots, so the team can maintain the site without relying on the technician day to day.",
    ],
    problem: [
      "Un salón como ASA Organics (Polanco, CDMX) necesita captar clientes desde Google con una web en español e inglés, mostrar servicios y productos con nivel profesional y convertir visitas en conversaciones de WhatsApp, sin que el equipo tenga que llamar a un programador para cada cambio.",
      "El riesgo habitual de WordPress con editores visuales es que cualquier edición no técnica rompa el diseño o la estructura; el contenido debía ser editable sin poder romper la maquetación.",
    ],
    problemEn: [
      "A salon like ASA Organics (Polanco, Mexico City) needs to win clients from Google with a Spanish-and-English website, present services and products at a professional level and turn visits into WhatsApp conversations, without the team having to call a developer for every change.",
      "The usual WordPress-with-visual-editors risk is that any non-technical edit breaks the design or structure; content had to be editable without being able to break the layout.",
    ],
    features: [
      "21 páginas publicadas: home, servicios y tratamientos (bioliso, renovación capilar, terapias, color y estilo, beauty), quién somos, blog y contacto",
      "Catálogo de 5 productos con fichas de diseño propio: hero, beneficios, ingredientes y rutina guiada «Completa tu rutina»",
      "Bilingüe ES/EN con Polylang: menús, portada gemela y detección de idioma del navegador",
      "Cabecera y pie como plantillas Elementor únicas (#1134 / #1122): un cambio de logo, menú o datos se refleja en toda la web a la vez",
      "Reseñas de Google integradas (Trustindex), Instagram y chat de WhatsApp con mensaje pre-rellenado",
      "Sistema propio ASA (15 mu-plugins): login en /login/ con límite de intentos y destino según rol, página /cuenta/ con ASA Ajustes (contacto, horario, WhatsApp, anuncio promocional con vigencia y cuenta atrás, modo mantenimiento con 503, usuarios y roles editables)",
      "Panel Productos: crear/editar fichas desde formulario (foto obligatoria, secciones y tira «Completa tu rutina» automática) sin tocar HTML",
      "Consentimiento de cookies por categorías con bloqueo server-side de terceros y modal accesible con focus-trap; modal de WhatsApp con casilla de consentimiento",
      "SEO con AIOSEO: titles, OG images, sitemap limpio sin /index.php/, un H1 por página y schema JSON-LD propio (BeautySalon con NAP/geo, Product y Article)",
    ],
    featuresEn: [
      "21 published pages: home, services and treatments (bioliso, hair renewal, therapies, colour and style, beauty), about, blog and contact",
      "Catalogue of 5 products with bespoke product pages: hero, benefits, ingredients and guided «Complete your routine» strip",
      "Bilingual ES/EN with Polylang: menus, twin homepage and browser-language detection",
      "Header and footer as single Elementor templates (#1134 / #1122): a logo, menu or data change reflects across the whole site at once",
      "Integrated Google reviews (Trustindex), Instagram and WhatsApp chat with a pre-filled message",
      "Custom ASA system (15 mu-plugins): /login/ with attempt limits and per-role destinations, /cuenta/ page with ASA Ajustes (contact, hours, WhatsApp, time-bound promo announcement with countdown, maintenance mode with 503, users and editable roles)",
      "Products panel: create/edit product pages from a form (mandatory photo, sections and automatic «Complete your routine» strip) without touching HTML",
      "Category-based cookie consent with server-side third-party blocking and an accessible focus-trap modal; WhatsApp modal with a consent checkbox",
      "SEO with AIOSEO: titles, OG images, clean sitemap without /index.php/, one H1 per page and custom JSON-LD schema (BeautySalon with NAP/geo, Product and Article)",
    ],
    architecture: [
      "WordPress 7.1 sobre Astra + Elementor Pro, con Polylang para el bilingüismo y LiteSpeed Cache en Hostinger (producción en asaorganics.mx).",
      "Capa a medida en PHP como 15 mu-plugins propios que conviven con tema y plugins sin modificarlos: login por roles, ASA Ajustes, panel de productos, consentimiento, schema, redirects 301 y hardening.",
      "Contenido en dos modos: Elementor para las páginas maquetadas y editor clásico con estructura protegida para servicios y productos, para que el equipo edite textos sin poder romper el diseño.",
      "Flujo local-first obligatorio: MariaDB + servidor PHP local con router para permalinks limpios, copias de BD/contenido antes de producción y checklist de verificación por mu-plugin.",
    ],
    architectureEn: [
      "WordPress 7.1 on Astra + Elementor Pro, with Polylang for bilingual content and LiteSpeed Cache on Hostinger (production at asaorganics.mx).",
      "Bespoke PHP layer as 15 of its own mu-plugins coexisting with theme and plugins without modifying them: role-based login, ASA Ajustes, products panel, consent, schema, 301 redirects and hardening.",
      "Content in two modes: Elementor for laid-out pages and a protected-structure classic editor for services and products, so the team edits text without being able to break the design.",
      "Mandatory local-first flow: local MariaDB + PHP server with a permalink router, database/content backups before production and a per-mu-plugin verification checklist.",
    ],
    decisions: [
      "Plantillas únicas de cabecera/pie (#1134/#1122) para que logo, menú y datos cambien en toda la web desde un solo sitio.",
      "Separar campos seguros (panel propio) de estructura visual (diseño a código): el salón edita sin riesgo y el diseño no depende de cada edición.",
      "Login propio con destino por rol (admin → ASA Ajustes, equipo → escritorio, resto → /cuenta/): cada persona aterriza donde le toca.",
      "Consentimiento con bloqueo server-side: los terceros no cargan hasta aceptar su categoría, no solo se ocultan con JS.",
      "Un solo stack SEO (AIOSEO fuera Yoast duplicado) y schema propio sin duplicar el del plugin.",
    ],
    decisionsEn: [
      "Single header/footer templates (#1134/#1122) so logo, menu and data change site-wide from one place.",
      "Separate safe fields (own panel) from visual structure (design locked in code): the salon edits risk-free and the design does not depend on each edit.",
      "Custom login with per-role destinations (admin → ASA Ajustes, team → dashboard, everyone else → /cuenta/): everyone lands where they belong.",
      "Consent with server-side blocking: third parties do not load until their category is accepted, not merely hidden with JS.",
      "One SEO stack (AIOSEO, Yoast duplicate removed) and custom schema without duplicating the plugin's.",
    ],
    challenges: [
      {
        title: "Portada de 12 MB en hosting compartido",
        problem:
          "La home pesaba 12 MB entre vídeo, slides y fuentes, con el impacto que eso tiene en carga y SEO.",
        resolution:
          "Re-codificado el vídeo (6,4→2,5 MB), retiradas las fuentes variables (1,7 MB) y slides a versiones ligeras: 6 MB en escritorio y 2,6 MB en móvil sin tocar el diseño.",
      },
      {
        title: "URLs con /index.php/ y schema duplicado",
        problem:
          "Restos de la instalación y dos plugins SEO generaban URLs feas en el sitemap y schema duplicado en el HTML.",
        resolution:
          "Redirects 301 de /index.php/ a URLs limpias, un único plugin SEO y JSON-LD propio (BeautySalon/Product/Article) sin solapar con el del plugin.",
      },
      {
        title: "Equipo no técnico editando producción",
        problem:
          "Cada cambio de contenido arriesgaba romper la maquetación o dejar la web en mantenimiento sin querer.",
        resolution:
          "Paneles con campos protegidos, modo mantenimiento controlado desde ASA Ajustes y manuales de usuario (14 pp.) y desarrollador (41 pp.) con más de 60 capturas.",
      },
    ],
    challengesEn: [
      {
        title: "A 12 MB homepage on shared hosting",
        problem:
          "The home page weighed 12 MB across video, slides and fonts, hurting load times and SEO.",
        resolution:
          "Re-encoded the video (6.4→2.5 MB), removed the 1.7 MB variable fonts and lightened the slides: 6 MB on desktop and 2.6 MB on mobile without touching the design.",
      },
      {
        title: "/index.php/ URLs and duplicated schema",
        problem:
          "Installation leftovers and two SEO plugins produced ugly sitemap URLs and duplicated schema in the HTML.",
        resolution:
          "301 redirects from /index.php/ to clean URLs, a single SEO plugin and custom JSON-LD (BeautySalon/Product/Article) without overlapping the plugin's.",
      },
      {
        title: "A non-technical team editing production",
        problem:
          "Every content change risked breaking the layout or accidentally putting the site into maintenance mode.",
        resolution:
          "Panels with protected fields, controlled maintenance mode from ASA Ajustes, and user (14 pp.) and developer (41 pp.) manuals with over 60 screenshots.",
      },
    ],
    lessonsEn: [
      "Editing without breaking: separating safe fields (own panel) from visual structure (locked-in design) saves incidents with non-technical teams.",
      "A role-based custom login lands each person where they belong and keeps standard dashboard away from those who do not need it.",
      "On shared hosting, performance is won with LiteSpeed, light images and removing dead weight (12 MB → 6 MB without touching the design).",
      "Documenting with manuals and screenshots (user + developer) turns handover into real client autonomy.",
      "Bilingualism must be decided early: late Polylang duplicates menus, pages and maintenance.",
    ],
    versionsEn: {
      "Fase 1": {
        title: "Bilingual corporate website",
        motivation:
          "Present the salon and win clients from Google: per-treatment service pages, products and direct contact, in Spanish and English from day one.",
        changes: [
          "21 published pages: home, services, treatments, bioliso, hair renewal, therapies, colour and style, beauty, about, blog and contact",
          "Catalogue of 5 products with bespoke product pages (hero, benefits, ingredients and guided routine)",
          "ES/EN bilingual with Polylang: menus, twin homepage and browser-language detection",
          "Header and footer as single Elementor templates (#1134 / #1122) to change logo, menu or data site-wide at once",
          "Integrated Google reviews (Trustindex), Instagram and WhatsApp chat with a pre-filled message",
          "Domain asaorganics.mx and hosting contracted, full WordPress installation and configuration to production",
        ],
      },
      "Fase 2": {
        title: "ASA custom system (mu-plugins)",
        motivation:
          "The salon team needed autonomy without risk: creating products, changing data or capturing leads without touching structure or code.",
        changes: [
          "Custom /login/ with attempt limits and per-role destinations (admin to ASA Ajustes, team to dashboard, everyone else to /cuenta/)",
          "ASA Ajustes inside /cuenta/: contact, hours, WhatsApp, time-bound promo announcement with countdown, maintenance mode with designed page and 503",
          "User and editable-role management: sign-ups, removals, per-account sheets and per-role permissions without touching the administrator",
          "Products panel: create and edit product pages from a form (mandatory photo, sections and automatic «Complete your routine» strip) without touching HTML",
          "Category-based cookie consent (technical, preferences, analytics and external content) with server-side blocking and an accessible focus-trap modal",
          "WhatsApp modal with a consent checkbox: the Accept button opens the chat with the message already written",
        ],
      },
      "Fase 3": {
        title: "Performance, SEO and hardening",
        motivation:
          "With content stabilized, the work becomes loading fast on shared hosting, ranking on Google and closing the attack surface.",
        changes: [
          "Homepage from 12 MB to 6 MB on desktop and 2.6 MB on mobile: re-encoded video (6.4→2.5 MB), 1.7 MB variable fonts removed and lightened slides",
          "Single SEO stack with AIOSEO (duplicate Yoast removed): titles, OG images, clean sitemap without /index.php/ and one H1 per page",
          "Custom JSON-LD schema without duplicating the SEO plugin's: BeautySalon with Polanco NAP and geo, Product on product pages and Article on the blog",
          "301 redirects from legacy /index.php/ URLs to clean ones and from retired articles to the blog index",
          "Hardening (asa-hardening) and rate-limited login; LiteSpeed Cache + image optimization",
          "Local-first flow with backups before each deployment and a per-mu-plugin verification checklist (PHP lint, 3 consent states, browser E2E)",
        ],
      },
    },
  },

  notch: {
    taglineEn: "Control room in the macOS notch for all your AI agents",
    roleEn: "Sole author",
    descriptionEn: [
      "NOTCH places a control centre in the Mac notch that monitors every active AI agent on the machine (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI and more, 16 in total), without Screen Recording and entirely locally: nothing leaves the computer.",
      "It detects live agents from processes and recent local session files, and classifies their state (working, waiting, done, crashed, idle). The window includes Office, Shelf, Focus timer, statistics, quick notes and settings, with assignable keyboard shortcuts.",
    ],
    problem: [
      "Si trabajas con agentes de IA en la terminal o el editor, conoces el problema: tu agente termina, se bloquea esperando un «yes», o lleva minutos trabajando… y tú estás mirando otra ventana.",
      "Las alternativas habituales (grabar la pantalla, observers de accesibilidad, servicios en la nube) son invasivas o sacan tus sesiones del ordenador. NOTCH lo resuelve desde el notch, en local y sin Screen Recording: ves el estado de cada agente de un vistazo y respondes en un clic.",
    ],
    problemEn: [
      "If you work with AI agents in the terminal or editor, you know the problem: your agent finishes, blocks waiting for a “yes”, or has been working for minutes… and you are looking at another window.",
      "The usual alternatives (screen recording, accessibility observers, cloud services) are invasive or take your sessions off the computer. NOTCH solves it from the notch, locally and without Screen Recording: you see every agent's state at a glance and answer in one click.",
    ],
    features: [
      "16 agentes detectados en vivo (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI y más) con fila de luces por estado: trabajando, esperando, terminado, caído, idle",
      "Cuando un agente te necesita: su tarjeta aparece con la pregunta y botones Allow, Responder… y Abrir; cuando termina de verdad, píldora de color que se oculta sola",
      "Notch cerrado que sigue hablando: canción con el color de la carátula, halo de música, icono del clima y temperatura",
      "Shelf: estantería temporal para soltar archivos y enviarlos por AirDrop o comprimirlos (ZIP, JPG, PDF)",
      "Terminal integrada, temporizador Focus con cronómetro y keep-awake, Office, notas rápidas y portapapeles",
      "Mac: mediciones del sistema, procesos, limpieza; pestaña Servidores con puertos a la escucha (proceso, PID, título web y latencia HTTP)",
      "Clima siguiendo la ubicación real del Mac, música, agenda y tareas, actividad",
      "Lanzador global y paleta de comandos (⌘K), atajos globales asignables (incluidos acordes), snooze y App Intents",
      "Ajustes reestructurados, asistente de permisos con simulaciones animadas y comprobación de actualizaciones",
      "En Macs sin notch físico dibuja un notch virtual centrado arriba que funciona igual",
    ],
    featuresEn: [
      "16 live-detected agents (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI and more) with a per-state row of lights: working, waiting, done, crashed, idle",
      "When an agent needs you: its card appears with the question and Allow, Reply… and Open buttons; when it truly finishes, a colour pill that hides itself",
      "Closed notch that keeps talking: song pill coloured by cover art, music halo, weather icon and temperature",
      "Shelf: temporary drop shelf to send files via AirDrop or compress them (ZIP, JPG, PDF)",
      "Integrated terminal, Focus timer with stopwatch and keep-awake, Office, quick notes and clipboard",
      "Mac: system measurements, processes, cleanup; Servers tab with listening ports (process, PID, web title and HTTP latency)",
      "Weather following the Mac's real location, music, agenda and tasks, activity",
      "Global launcher and command palette (⌘K), assignable global shortcuts (including chords), snooze and App Intents",
      "Restructured settings, permissions assistant with animated simulations and update checking",
      "On Macs without a physical notch it draws a centred virtual notch at the top that works the same",
    ],
    architecture: [
      "App nativa macOS 14+ en Swift con SwiftUI/AppKit, paquete SPM con el núcleo separado de la UI (`NotchCore` testeable frente a `NotchApp`) y suite XCTest para geometría, hover y lógica de estado.",
      "Detección sin permisos invasivos: procesos vivos (`ps`) y mtime de los archivos de sesión locales de cada agente, clasificados en working/waiting/done/crashed/idle con degradación elegante por agente (sin Screen Recording, todo en local).",
      "Sistema de diseño «instrumento de precisión»: tokens de grafito casi negro, filetes de un píxel, acento único y tipografía Departure Mono empaquetada en la app; el notch cerrado se ajusta al borde físico en pasos de 1 mm.",
      "Distribución como app macOS (`dist/`) con CI en GitHub Actions y releases etiquetados (v1.1.0 a v1.8.x).",
    ],
    architectureEn: [
      "Native macOS 14+ app in Swift with SwiftUI/AppKit, an SPM package with the core separated from the UI (`NotchCore` testable versus `NotchApp`) and an XCTest suite for geometry, hover and state logic.",
      "Detection without invasive permissions: live processes (`ps`) and local session-file mtimes per agent, classified as working/waiting/done/crashed/idle with graceful per-agent degradation (no Screen Recording, all local).",
      "«Precision instrument» design system: near-black graphite tokens, hairline borders, a single accent and the Departure Mono typeface bundled in the app; the closed notch adjusts to the physical bezel in 1 mm steps.",
      "Distributed as a macOS app (`dist/`) with GitHub Actions CI and tagged releases (v1.1.0 to v1.8.x).",
    ],
    decisions: [
      "Detectar por proceso + mtime de sesión: funciona sin Screen Recording ni APIs de terceros y degrada con gracia por agente.",
      "Privacidad por diseño: todo se observa en local (`ps` y ficheros de sesión del propio Mac); nada sale del ordenador.",
      "El estado manda en la UI: luces por agente, tarjeta accionable cuando necesita respuesta y píldoras efímeras al terminar, sin spam entre subtareas.",
      "Precisión percibida como diseño: pasos de 1 mm sobre el borde físico, servo de scroll amortiguado que no cierra el panel con el ratón quieto y gestos por token.",
    ],
    decisionsEn: [
      "Detect by process + session mtime: works without Screen Recording or third-party APIs and degrades gracefully per agent.",
      "Privacy by design: everything is observed locally (`ps` and the Mac's own session files); nothing leaves the computer.",
      "State drives the UI: per-agent lights, an actionable card when it needs a response and ephemeral pills on completion, with no spam between subtasks.",
      "Perceived precision as design: 1 mm steps on the physical bezel, a damped scroll servo that does not close the panel while the mouse is still, and token-based gestures.",
    ],
    challenges: [
      {
        title: "Crash en arranque por una clave i18n duplicada",
        problem:
          "Una clave de localización duplicada tumbaba la app al arrancar (v1.7.0), el crash más tonto posible.",
        resolution:
          "Corrección de la clave duplicada más un test guardián de i18n que falla si vuelve a repetirse, junto al asistente de permisos con simulaciones por permiso.",
      },
      {
        title: "Geometría del notch en cada Mac",
        problem:
          "El panel vive pegado al borde físico: en distintas máquinas y sin notch físico, un píxel fuera de sitio se nota como un mueble torcido.",
        resolution:
          "Motor de geometría dedicado con tests (NotchGeometry/NotchHoverLogic), ajuste en pasos de 1 mm y notch virtual centrado en Macs sin muesca.",
      },
      {
        title: "Detectar «me necesita» sin falsos positivos",
        problem:
          "Distinguir un agente trabajando de uno bloqueado esperando tu respuesta sin leer la pantalla.",
        resolution:
          "Clasificación por proceso + mtime de sesión con estados working/waiting/done/crashed/idle y estado «necesita-respuesta» (v1.8.5) para la tarjeta accionable.",
      },
    ],
    challengesEn: [
      {
        title: "Startup crash from a duplicated i18n key",
        problem:
          "A duplicated localization key crashed the app on launch (v1.7.0) — the dumbest crash possible.",
        resolution:
          "Fixed the duplicated key and added a guardian i18n test that fails if it recurs, alongside the permissions assistant with per-permission simulations.",
      },
      {
        title: "Notch geometry on every Mac",
        problem:
          "The panel lives flush with the physical bezel: on different machines — and without a physical notch — being a pixel off looks like crooked furniture.",
        resolution:
          "A dedicated geometry engine with tests (NotchGeometry/NotchHoverLogic), 1 mm adjustment steps and a centred virtual notch on notch-less Macs.",
      },
      {
        title: "Detecting “needs me” without false positives",
        problem:
          "Distinguishing a working agent from one blocked waiting for your reply without reading the screen.",
        resolution:
          "Process + session-mtime classification with working/waiting/done/crashed/idle states and a “needs-response” state (v1.8.5) for the actionable card.",
      },
    ],
    lessonsEn: [
      "Detecting by process + session mtime works with no special permissions and degrades gracefully per agent.",
      "Guardian i18n tests cost an afternoon and save the dumbest possible startup crash.",
      "Perceived precision (mm, damped servo) is design just as much as colour.",
    ],
    versionsEn: {
      "v1.1 – v1.2": {
        title: "Detection engine",
        motivation:
          "Knowing which agents are alive without invasive permissions or third-party APIs.",
        changes: [
          "16 detectors by process (ps) and local session-file mtime",
          "State classification: working / waiting / done / crashed / idle",
          "Visible refresh button (v1.2.0) and --check-update flag",
        ],
      },
      "v1.4 – v1.5": {
        title: "Servers, palette and shortcuts",
        motivation:
          "The notch stops being a traffic light: it also shows your servers and speeds up the keyboard.",
        changes: [
          "Servers tab with status, web titles and HTTP latency (v1.4.0)",
          "⌘K palette, global shortcuts, snooze and App Intents",
          "Weather follows the Mac's real location (v1.5.1); CPU/latency performance session (v1.5.2)",
        ],
      },
      "v1.6": {
        title: "Settings and fine notch adjustment",
        motivation:
          "Settings restructured into a single grid and the closed notch flush with the physical bezel to millimetre precision.",
        changes: [
          "Settings restructure and full shortcuts review (v1.6.4)",
          "The closed notch moves up/down in 1 mm steps according to the physical bezel",
        ],
      },
      "v1.7": {
        title: "Robustness: i18n, permissions and focus",
        motivation:
          "A startup crash from a duplicated i18n key forced hardening the basics.",
        changes: [
          "Duplicated i18n fix with a guardian test (v1.7.0)",
          "Permissions assistant, animated per-permission simulations and duplicate warnings",
          "Header and weather icons in their real colours (v1.7.2–v1.7.3)",
        ],
      },
      "v1.8.6": {
        title: "«Precision instrument» redesign",
        motivation:
          "The UI already worked; now it had to look like what it is: a precision instrument attached to the hardware.",
        changes: [
          "New token system and redesigned panel (v1.8.0)",
          "Quick note with toggle, assignable chord shortcuts (v1.8.2)",
          "Shelf buddy with face, antenna and hop; numbered-rail navbar (v1.8.3–v1.8.4)",
          "Calm agents + needs-response state (v1.8.5); damped scroll that does not close with a still mouse (v1.8.6)",
        ],
      },
    },
  },
};

export const PROJECT_DETAILS: Record<string, ProjectDetail> = {
  ...DETAILS_1,
  partimos: PARTIMOS_DETAIL,
  ...(PROJECT_DETAILS_2 as Record<string, ProjectDetail>),
};

export interface LocalizedProject {
  tagline: string;
  description: string[];
  lessons: string[];
  role: string;
  versions: ProjectVersion[];
  detail: ProjectDetail | null;
  problem: string[];
  features: string[];
  architecture: string[];
  decisions: string[];
  challenges: ProjectChallenge[];
  extraLinks: { label: string; href: string }[];
}

export function localizeProject(
  project: ProjectMeta,
  locale: string,
): LocalizedProject {
  const detail: ProjectDetail | null = PROJECT_DETAILS[project.slug] ?? null;
  const en = locale === "en";
  const pick = (es: string[] | undefined, enArr?: string[]): string[] =>
    en && enArr && enArr.length > 0 ? enArr : (es ?? []);

  const versions: ProjectVersion[] = project.versions.map((v) => {
    const ve = en ? detail?.versionsEn?.[v.label] : undefined;

    if (!ve) return v;

    return {
      ...v,
      title: ve.title ?? v.title,
      motivation: ve.motivation ?? v.motivation,
      changes: ve.changes ?? v.changes,
      sections: ve.sections ?? v.sections,
      notes: ve.notes ?? v.notes,
      imagesCaption: ve.imagesCaption ?? v.imagesCaption,
    };
  });

  return {
    tagline: en && detail?.taglineEn ? detail.taglineEn : project.tagline,
    description: pick(project.description, detail?.descriptionEn),
    lessons: pick(project.lessons, detail?.lessonsEn),
    role: en && detail?.roleEn ? detail.roleEn : project.role,
    versions,
    detail,
    problem: pick(detail?.problem, detail?.problemEn),
    features: pick(detail?.features, detail?.featuresEn),
    architecture: pick(detail?.architecture, detail?.architectureEn),
    decisions: pick(detail?.decisions, detail?.decisionsEn),
    challenges:
      en && detail?.challengesEn?.length
        ? detail.challengesEn
        : (detail?.challenges ?? []),
    extraLinks: (detail?.extraLinks ?? []).map((l) => ({
      label: en ? l.labelEn : l.labelEs,
      href: l.href,
    })),
  };
}
