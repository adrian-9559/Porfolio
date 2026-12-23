// ── Proyectos del portfolio ──────────────────────────────────────────────────
// Fuente única de verdad para el grid (/projects), la home y las fichas
// (/projects/[slug]). Las versiones solo incluyen hitos con evidencia en
// cada repo (tags, builds de lanzamiento, README/fases del proyecto).

export type ProjectCategory = "web" | "mobile" | "systems" | "desktop";

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
  /** "screenshot" = captura real de la app · "illustration" = portada diseñada */
  kind: "screenshot" | "illustration";
}

export interface ProjectVersion {
  /** Etiqueta: versión real (tag/build) o fase del proyecto */
  label: string;
  date?: string;
  title: string;
  motivation: string;
  changes: string[];
  stackDelta?: string;
  images?: string[];
  /** Pie de foto para las capturas de la versión */
  imagesCaption?: string;
  /** Plataforma/etiqueta corta para pestañas (p. ej. "iOS · .ipa") */
  platform?: string;
  /** Imagen real de la versión (icono/splash extraído del binario) */
  asset?: string;
}

export interface ProjectMeta {
  slug: string;
  title: string;
  tagline: string;
  description: string[];
  role: string;
  yearLabel: string;
  stack: string[];
  category: ProjectCategory;
  github?: string;
  demo?: string;
  cover: ProjectImage;
  gallery: ProjectImage[];
  versions: ProjectVersion[];
  lessons: string[];
  featured?: boolean;
  /** Mostrar la evolución como pestañas por versión en vez de timeline */
  versionTabs?: boolean;
}

export const PROJECT_CATEGORIES: {
  id: ProjectCategory | "all";
  label: string;
}[] = [
  { id: "all", label: "Todos" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Móvil" },
  { id: "systems", label: "Sistemas · 42" },
  { id: "desktop", label: "Desktop" },
];

export const projects: ProjectMeta[] = [
  {
    slug: "transcendence",
    title: "Transcendence — Lunar Lander",
    tagline:
      "Arcade lunar con multijugador online en tiempo real sobre Unity WebGL",
    description: [
      "Lunar Lander (Transcendence) es el proyecto final del tronco común de 42, desarrollado en equipo de 4 personas — Irene Diaz Carmona, Adrián García Torrente, Simón García Barea y Adrián Escribano —: un arcade vectorial de aterrizaje lunar con una aplicación web completa alrededor — login, dos modos de juego (ENDLESS en solitario y RACE online en tiempo real), perfil de piloto, logros, ranking, historial de partidas, amigos y chat en tiempo real.",
      "El repositorio padre orquesta dos submódulos: un backend Express 5 + TypeScript con servidores WebSocket de chat y carrera (un árbitro autoritativo en servidor), y un frontend Next.js 16 que embebe el juego Unity WebGL y hace de puente seguro con cookies httpOnly. Producción en Vercel + Render + Supabase, con Postgres 17 y Drizzle ORM.",
    ],
    role: "Technical Lead / Arquitecto + Backend y base de datos (equipo de 4)",
    yearLabel: "2026 · 42 Madrid",
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Express 5",
      "WebSockets",
      "Supabase",
      "Drizzle",
      "Unity WebGL",
      "Docker",
    ],
    category: "web",
    github: "https://github.com/adrian-9559/Transcendence",
    demo: "https://transcendence-frontend-vert.vercel.app/",
    cover: {
      src: "/images/projects/transcendence/01-landing.png",
      alt: "Landing arcade de Lunar Lander con el menú principal del juego",
      caption:
        "Landing del juego: acceso directo a jugar como invitado o con cuenta",
      kind: "screenshot",
    },
    gallery: [
      {
        src: "/images/projects/transcendence/03-game-modes.png",
        alt: "Selector de modos ENDLESS y RACE",
        caption:
          "Selector de modos: ENDLESS en solitario o RACE contra otro piloto",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/10-gameplay.png",
        alt: "Gameplay del módulo lunar en ENDLESS",
        caption:
          "Gameplay ENDLESS: terreno procedural infinito generado por chunks",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/14-race-menu.png",
        alt: "Menú de carrera online con código de sala",
        caption:
          "Modo RACE: sala por código, cola aleatoria y espectador en vivo",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/15-race-result.png",
        alt: "Resultado de una carrera online",
        caption:
          "Resultado de carrera arbitrado por el servidor (semilla de terreno compartida)",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/04-achievements.png",
        alt: "Página de logros con niveles por tiers",
        caption: "Logros con tiers, nivel de jugador y buscador con filtros",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/06-leaderboard.png",
        alt: "Ranking global con filtros por modo y periodo",
        caption:
          "Ranking global con filtros por modo, métrica, periodo y alcance",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/08-friends.png",
        alt: "Lista de amigos con presencia en línea",
        caption:
          "Amigos con presencia en vivo y chat directo/grupal persistente",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/05-profile.png",
        alt: "Perfil del piloto con estadísticas",
        caption:
          "Perfil de piloto: avatar generado o foto, nivel y resumen de partidas",
        kind: "screenshot",
      },
      {
        src: "/images/projects/transcendence/07-settings.png",
        alt: "Ajustes de tema neón, idioma y accesibilidad",
        caption: "Ajustes: 8 temas neón, ES/EN/FR y movimiento reducido",
        kind: "screenshot",
      },
    ],
    versions: [
      {
        label: "Fase 1",
        title: "El juego: ENDLESS",
        motivation:
          "El núcleo 42 es el juego. Antes de cualquier web, había que demostrar que aterrizar en Unity WebGL era divertido y robusto.",
        changes: [
          "Lunar Lander vectorial en Unity 6000 exportado a WebGL",
          "Terreno procedural infinito generado por chunks (un solo depósito de combustible)",
          "Controles reasignables, modo táctil y HUD legible",
        ],
        stackDelta: "Unity WebGL embebido en web",
      },
      {
        label: "Fase 2",
        title: "La aplicación web y las cuentas",
        motivation:
          "Un juego sin identidad no guarda nada: hacían falta cuentas, perfil y un caparazón web creíble.",
        changes: [
          "Frontend Next.js 16 (SSR + Server Actions) con landing arcade y boot",
          "Auth con Supabase (email, Google OAuth) y juego como invitado sin cuenta",
          "El navegador nunca llama al backend: las rutas Next guardan la cookie httpOnly y adjuntan el Bearer",
          "Perfil editable con avatar generado o foto subida, temas neón personalizables",
        ],
        stackDelta: "Next.js 16 · Supabase Auth · cookie httpOnly",
      },
      {
        label: "Fase 3",
        title: "Social: amigos y chat en tiempo real",
        motivation:
          "El módulo de interacción exige chat real y persistente, no un formulario disfrazado.",
        changes: [
          "Servidor WebSocket de chat con presencia en vivo, DMs y grupos persistentes",
          "Amigos: solicitudes, aceptación y estado online en tiempo real",
          "Reconexión automática con backoff en el cliente",
        ],
        stackDelta: "ws · Express 5 · Drizzle ORM",
      },
      {
        label: "Fase 4",
        title: "RACE: carrera online arbitrada",
        motivation:
          "El salto de 'juego con chat' a 'juego online de verdad': dos pilotos, el mismo terreno, un ganador. La justicia no puede depender del cliente.",
        changes: [
          "El servidor actúa de árbitro: semilla de terreno compartida, handshake ready/GO y veredictos de aterrizaje",
          "Salas por código de 6 caracteres, cola aleatoria, revancha y modo espectador",
          "Invitados juegan con identidad efímera por pestaña (nada se guarda, y se les dice)",
          "Logros de carrera (ACH-010…013) alimentados por el árbitro al cerrar la sala",
        ],
        stackDelta: "WebSocket de carrera dedicado · telemetría relaida a 4 Hz",
      },
      {
        label: "Fase 5",
        title: "Gamificación, idiomas y producción",
        motivation:
          "Convertir partidas sueltas en una temporada: motivación a largo plazo y despliegue presentable.",
        changes: [
          "Logros con tiers en BD, nivel derivado de la puntuación, leaderboard e historial /matches paginado",
          "Interfaz ES/EN/FR con paridad forzada por TypeScript (382 claves × 3 idiomas)",
          "Despliegue: Vercel (web) + Render (backend) + Supabase (auth y datos), Docker con proxy HTTPS local",
          "Páginas legales (Privacidad/Términos) accesibles en los tres idiomas",
        ],
        stackDelta: "Docker · Vercel · Render · Postgres 17",
        images: [
          "/images/projects/transcendence/11-result.png",
          "/images/projects/transcendence/13-loading.png",
          "/images/projects/transcendence/02-signin.png",
        ],
      },
    ],
    lessons: [
      "Un árbitro en servidor vale más que mil validaciones en cliente: semilla compartida + veredicto autoritativo hacen la carrera justa bajo latencia y desconexiones.",
      "La cookie httpOnly en el dominio web es la decisión de seguridad más rentable: el token nunca toca JavaScript del navegador.",
      "Los invitados no son un caso degenerado: diseñar su identidad efímera desde el principio evitó dos sistemas de juego paralelos.",
    ],
    featured: true,
  },
  {
    slug: "asa-organics",
    title: "ASA Organics",
    tagline:
      "Web bilingüe de salón de alisado orgánico: servicios, catálogo y captación por WhatsApp",
    description: [
      "Web corporativa de ASA Organics by Zol, salón de alisado orgánico y cuidado capilar en Polanco (CDMX): bioliso, keratina con caviar, tratamientos, color y beauty. La web presenta los servicios con una página por tratamiento, el catálogo de productos con fichas propias, la historia del salón, el blog y el contacto directo por WhatsApp, en español e inglés con Polylang.",
      "El contenido lo mantiene el equipo del salón sin programar: editar con Elementor en las páginas maquetadas y editor clásico con estructura protegida en las de servicio y producto. Un panel propio, ASA Ajustes, concentra los datos de contacto, el chat de WhatsApp, el anuncio promocional con vigencia, el modo mantenimiento, los usuarios y los roles editables, todo sin tocar código.",
      "La capa técnica es mínima pero a medida: 15 mu-plugins propios conviven con Astra y Elementor sin modificarlos — login en /login/ con destino según rol, página /cuenta/, consentimiento de cookies por categorías con bloqueo server-side de terceros, pre-relleno de WhatsApp con casilla de consentimiento, schema JSON-LD de BeautySalon y productos, redirects 301 y endurecimiento. La portada pasó de 12 MB a 6 MB en escritorio (2,6 MB en móvil) recomprimiendo vídeo e imágenes.",
      "Operación en producción (asaorganics.mx, Hostinger) con flujo local-first obligatorio: todo cambio se prueba en local (MariaDB + servidor PHP con router para permalinks limpios), con copias de la base de datos y del contenido antes de tocar producción. El trabajo quedó documentado en dos manuales —usuario (14 páginas) y desarrollador (41)—, con más de 60 capturas, para que el equipo pueda mantener la web sin depender del técnico en el día a día.",
    ],
    role: "Desarrollo WordPress · Personalización a medida",
    yearLabel: "2026 · WordPress en producción",
    stack: [
      "WordPress 7.1",
      "Elementor Pro",
      "Astra",
      "Polylang",
      "PHP (mu-plugins)",
      "LiteSpeed",
      "Hostinger",
    ],
    category: "web",
    demo: "https://asaorganics.mx",
    github: "https://github.com/adrian-9559/asaorganics",
    cover: {
      src: "/images/projects/asa-organics/cover.jpg",
      alt: "Portada de asaorganics.mx",
      caption:
        "Portada de asaorganics.mx — captura real de la web en producción",
      kind: "screenshot",
    },
    gallery: [
      {
        src: "/images/projects/asa-organics/productos.jpg",
        alt: "Catálogo de productos ASA Organics",
        caption: "Catálogo de productos: 5 fichas con diseño propio",
        kind: "screenshot",
      },
      {
        src: "/images/projects/asa-organics/ficha.jpg",
        alt: "Ficha de producto ASA Organics",
        caption:
          "Ficha de producto: hero, beneficios, ingredientes y rutina «Completa tu rutina»",
        kind: "screenshot",
      },
      {
        src: "/images/projects/asa-organics/bioliso.jpg",
        alt: "Página del servicio Bioliso",
        caption:
          "Página de servicio editada sin Elementor, con estructura protegida",
        kind: "screenshot",
      },
      {
        src: "/images/projects/asa-organics/consentimiento.jpg",
        alt: "Modal de consentimiento de cookies",
        caption:
          "Consentimiento por categorías con bloqueo server-side de terceros",
        kind: "screenshot",
      },
      {
        src: "/images/projects/asa-organics/admin.jpg",
        alt: "Escritorio de administración de WordPress",
        caption:
          "Administración: escritorio, plantillas y accesos propios del sistema ASA",
        kind: "screenshot",
      },
    ],
    versions: [
      {
        label: "Fase 1",
        date: "2026",
        title: "Web corporativa bilingüe",
        motivation:
          "Presentar el salón y captar clientes desde Google: servicios con página propia, productos y contacto directo, en español e inglés desde el primer día.",
        changes: [
          "21 páginas publicadas: home, servicios, tratamientos, bioliso, renovación capilar, terapias, color y estilo, beauty, quién somos, blog y contacto",
          "Catálogo de 5 productos con fichas de diseño propio (hero, beneficios, ingredientes y rutina guiada)",
          "Bilingüe ES/EN con Polylang: menús, portada gemela y detección de idioma del navegador",
          "Cabecera y pie como plantillas Elementor únicas (#1134 / #1122) para cambiar logo, menú o datos en toda la web a la vez",
          "Reseñas de Google integradas (Trustindex), Instagram y chat de WhatsApp con mensaje pre-rellenado",
          "Contratación del dominio asaorganics.mx y del hosting, instalación y configuración completa de WordPress hasta producción",
        ],
        stackDelta: "WordPress 7.1 · Astra · Elementor Pro · Polylang",
        images: ["/images/projects/asa-organics/servicios.jpg"],
      },
      {
        label: "Fase 2",
        date: "2026",
        title: "Sistema propio ASA (mu-plugins)",
        motivation:
          "El equipo del salón necesitaba autonomía sin riesgo: crear productos, cambiar datos o captar leads sin tocar la estructura ni el código.",
        changes: [
          "Login propio en /login/ con límite de intentos y destino según el rol (administrador a ASA Ajustes, equipo al escritorio, resto a /cuenta/)",
          "ASA Ajustes integrado en /cuenta/: contacto, horario, WhatsApp, anuncio promocional con vigencia y cuenta atrás, mantenimiento con página diseñada y 503",
          "Gestión de usuarios y roles editables: altas, bajas, fichas por cuenta y permisos por rol sin tocar al administrador",
          "Panel Productos: crear y editar fichas desde formulario (foto obligatoria, secciones y tira «Completa tu rutina» automática) sin tocar HTML",
          "Consentimiento de cookies por categorías (técnicas, preferencias, analíticas y contenido externo) con bloqueo server-side y modal accesible con focus-trap",
          "Modal de WhatsApp con casilla de consentimiento: el botón Aceptar abre el chat con el mensaje ya escrito",
        ],
        stackDelta:
          "PHP · 15 mu-plugins propios · sin tocar Elementor ni BD de contenido",
        images: ["/images/projects/asa-organics/login.jpg"],
      },
      {
        label: "Fase 3",
        date: "nov 2026",
        title: "Rendimiento, SEO y hardening",
        motivation:
          "Con el contenido estabilizado, el trabajo pasa a cargar rápido en hosting compartido, posicionar en Google y cerrar la superficie de ataque.",
        changes: [
          "Portada de 12 MB a 6 MB en escritorio y 2,6 MB en móvil: vídeo re-codificado (6,4→2,5 MB), fuera las fuentes variables de 1,7 MB y slides a versiones ligeras",
          "SEO único con AIOSEO (fuera Yoast duplicado): titles, OG images, sitemap limpio sin /index.php/ y un H1 por página",
          "Schema JSON-LD propio sin duplicar al plugin SEO: BeautySalon con NAP y geo de Polanco, Product en fichas y Article en el blog",
          "Redirects 301 de las URLs antiguas /index.php/ a limpias y de los artículos retirados al índice del blog",
          "Endurecimiento (asa-hardening) y login protegido con rate-limit; LiteSpeed Cache + optimización de imágenes",
          "Flujo local-first con copias previas en cada despliegue y checklist de verificación por mu-plugin (lint PHP, 3 estados de consentimiento, E2E en navegador)",
        ],
        stackDelta: "LiteSpeed Cache · Site Kit · AIOSEO · Hostinger",
        images: ["/images/projects/asa-organics/consentimiento.jpg"],
      },
    ],
    lessons: [
      "Editar sin romper: separar los campos seguros (panel propio) de la estructura visual (diseño a código) ahorra incidencias con equipos no técnicos.",
      "Un login propio por roles aterriza a cada persona donde le toca y evita el escritorio estándar para quien no lo necesita.",
      "En hosting compartido, el rendimiento se gana con LiteSpeed, imágenes ligeras y fuera fuentes/peso muerto (12 MB → 6 MB sin tocar el diseño).",
      "Documentar con manuales y capturas (usuario + desarrollador) convierte el traspaso en autonomía real del cliente.",
      "El bilingüismo hay que decidirlo pronto: Polylang tardío duplica menús, páginas y mantenimiento.",
    ],
    featured: true,
  },
  {
    slug: "notch",
    title: "NOTCH",
    tagline: "Control room en el notch de macOS para todos tus agentes de IA",
    description: [
      "NOTCH coloca un centro de control en el notch del Mac que monitoriza todos los agentes de IA activos en la máquina (Claude Code, Codex, Cursor, Copilot, OpenCode, Gemini CLI y más, 16 en total), sin Screen Recording y todo en local: no sale nada del ordenador.",
      "Detecta agentes vivos por procesos y archivos de sesión locales recientes, y clasifica su estado (working, waiting, done, crashed, idle). La ventana incluye Office, Shelf, temporizador Focus, estadísticas, notas rápidas y ajustes, con atajos de teclado asignables.",
    ],
    role: "Autor único",
    yearLabel: "2026 · macOS",
    stack: ["Swift", "SwiftUI / AppKit", "macOS 14+", "Xcode", "Tests XCTest"],
    category: "desktop",
    github: "https://github.com/adrian-9559/NOTCH",
    cover: {
      src: "/images/projects/notch/panel-tiempo.jpg",
      alt: "Panel del Clima de NOTCH desplegado desde el notch con la previsión de Madrid",
      caption:
        "Primera página del panel: el Clima desplegado desde el notch — captura real en el Mac del autor",
      kind: "screenshot",
    },
    gallery: [
      {
        src: "/images/projects/notch/panel-servidores.jpg",
        alt: "Pestaña de servidores activos con puertos abiertos y procesos",
        caption:
          "Pestaña Servidores: puertos a la escucha con proceso, PID y título web",
        kind: "screenshot",
      },
      {
        src: "/images/projects/notch/panel-shelf.jpg",
        alt: "Shelf del notch para soltar archivos y enviarlos por AirDrop o comprimirlos",
        caption: "Shelf: zona para soltar archivos (AirDrop, ZIP, JPG, PDF)",
        kind: "screenshot",
      },
      {
        src: "/images/projects/notch/notch-compacto.jpg",
        alt: "Notch compacto de NOTCH integrado en la muesca del Mac mostrando el tiempo",
        caption:
          "Estado compacto: el panel vive integrado en la muesca del Mac",
        kind: "screenshot",
      },
    ],
    versions: [
      {
        label: "v1.1 – v1.2",
        date: "1–2 dic 2026",
        title: "Motor de detección",
        motivation:
          "Saber qué agentes están vivos sin permisos invasivos ni APIs de terceros.",
        changes: [
          "16 detectores por proceso (ps) y mtime de archivos de sesión locales",
          "Clasificación de estado: working / waiting / done / crashed / idle",
          "Botón de actualización a la vista (v1.2.0) y flag --check-update",
        ],
        stackDelta:
          "NotchCore: motor testeado, degradación elegante por agente",
      },
      {
        label: "v1.4 – v1.5",
        date: "3–11 dic 2026",
        title: "Servidores, paleta y atajos",
        motivation:
          "El notch deja de ser un semáforo: también muestra tus servidores y acelera el teclado.",
        changes: [
          "Pestaña Servidores con estado, títulos web y latencia HTTP (v1.4.0)",
          "Paleta ⌘K, atajos globales, snooze y App Intents",
          "El clima sigue la ubicación real del Mac (v1.5.1); sesión de rendimiento CPU/latencia (v1.5.2)",
        ],
        images: ["/images/projects/notch/panel-servidores.jpg"],
      },
      {
        label: "v1.6",
        date: "12 dic 2026",
        title: "Ajustes y ajuste fino del notch",
        motivation:
          "Ajustes reestructurados en retícula única y el notch cerrado pegado al borde físico con precisión de milímetros.",
        changes: [
          "Reestructuración de Ajustes y revisión completa de atajos (v1.6.4)",
          "El notch cerrado sube/baja en pasos de 1 mm según el borde físico",
        ],
      },
      {
        label: "v1.7",
        date: "12–13 dic 2026",
        title: "Robustez: i18n, permisos y foco",
        motivation:
          "Un crash en arranque por una clave i18n duplicada obligó a blindar lo básico.",
        changes: [
          "Fix de i18n duplicada con test guardián (v1.7.0)",
          "Asistente de permisos, simulaciones animadas por permiso y aviso de duplicados",
          "Iconos de cabecera y clima con su color real (v1.7.2–v1.7.3)",
        ],
      },
      {
        label: "v1.8.6",
        date: "13–16 dic 2026",
        title: "Rediseño «Instrumento de precisión»",
        motivation:
          "La UI ya resolvía; ahora tenía que parecer lo que es: un instrumento de precisión pegado al hardware.",
        changes: [
          "Nuevo sistema de tokens y panel rediseñado (v1.8.0)",
          "Nota rápida con toggle, atajos con acordes asignables (v1.8.2)",
          "Muñeco de Shelf con cara, antena y salto; navbar en riel numerado (v1.8.3–v1.8.4)",
          "Agentes 'con calma' + estado necesita-respuesta (v1.8.5); scroll amortiguado que no cierra con el ratón quieto (v1.8.6)",
        ],
        stackDelta: "Release actual: v1.8.6",
        images: [
          "/images/projects/notch/panel-agentes.jpg",
          "/images/projects/notch/panel-shelf.jpg",
        ],
      },
    ],
    lessons: [
      "Detectar por proceso + mtime de sesión funciona sin permisos especiales y degrada con gracia por agente.",
      "Los tests guardianes de i18n cuestan una tarde y ahorran el crash en arranque más tonto posible.",
      "La precisión percibida (mm, servo amortiguado) es diseño tanto como el color.",
    ],
    featured: true,
  },
  {
    slug: "partimos",
    title: "Partimos",
    tagline: "Gastos compartidos con grupos, insights y mercados",
    description: [
      "Partimos es una app para dividir gastos con tu gente sin discusiones: grupos para pisos, viajes o planes grandes, gastos con reparto igual, por porcentaje o por cantidades exactas, y saldos automáticos que dicen quién debe a quién y cuánto. Pensada para el uso real —apuntar un gasto en dos toques, ver quién debe en el grupo y liquidar sin hojas de cálculo—, con el estado global en Zustand y los datos en Supabase con backend propio.",
      "Más allá de los grupos, Partimos es un hub financiero personal: cuentas multimoneda con consolidado convertido, patrimonio neto, inversiones con retorno total, presupuestos con ritmo diario, gastos recurrentes programados, metas de ahorro, calendario de pagos, estadísticas con drill-down y un mapa de calor del gasto. Las herramientas (calculadoras, conversor, TAE) viven a un toque desde el inicio.",
      "En lo social suma amigos por QR o teléfono, deudas manuales entre contactos, retos cooperativos del mes, reacciones y «te lo devuelvo» en los gastos, chat por grupo y un asistente con chat local-first que solo ejecuta acciones tras tu aprobación. La búsqueda global encuentra movimientos, metas y notas con ranking por relevancia.",
      "Por dentro: Expo 57 con React Native y Expo Router, backend Node con API propia (auth con JWT, refresh y 2FA sin tokens en la URL), cifrado AES-GCM por usuario, PWA instalable con fallback offline, skeletons y ErrorBoundary en cada sección, i18n completo es/en y accesibilidad cuidada (44 px, foco visible, Dynamic Type). Se distribuye como builds instalables para Android e iOS y como PWA web servida desde el mismo código.",
    ],
    role: "Autor",
    yearLabel: "2026 · Android / iOS / PWA",
    stack: [
      "React Native 0.86",
      "Expo 57",
      "Expo Router",
      "Zustand",
      "TypeScript",
      "Supabase",
      "Node.js (backend)",
      "PWA",
    ],
    category: "mobile",
    github: "https://github.com/adrian-9559/Partimos-App",
    versionTabs: true,
    cover: {
      src: "/images/projects/partimos/collage-cover.jpg",
      alt: "Collage de pantallas de Partimos: detalle de grupo, accesos de V2 y V4 y home de V3",
      caption:
        "Collage de capturas reales de la app (V1 → V4) en Expo Go · simulador de iOS",
      kind: "screenshot",
    },
    gallery: [],
    versions: [
      {
        label: "V1",
        date: "sep 2026",
        platform: "iOS · Android",
        title: "La base completa (app 0.3.7)",
        motivation:
          "Primera versión completa de Partimos: el núcleo de gastos compartidos funcional de principio a fin, todavía con el lenguaje visual violeta original.",
        changes: [
          "Auth con Supabase + backend propio: sesión persistente, refresh proactivo y verificación en dos pasos",
          "Grupos, gastos compartidos y saldos automáticos: crear grupo, añadir gasto, repartir y liquidar",
          "Finanzas personales e inversiones con preferencias unificadas",
          "Amigos con código QR, notificaciones y herramientas del día a día",
          "Login localizado (es/en) con toggle de contraseña visible",
          "Finanzas completas: calendario de pagos, heatmap de gasto y puntuación de salud financiera con tendencia mensual",
          "Cuentas propias con sparklines, paleta de 30 colores e importación CSV universal con auto-mapeo",
          "Inversiones en backend: hero de retorno total, coste aportado y operaciones en detalle y lista",
          "Herramientas v2: hub de 19 pantallas con destacadas fijables, recientes, favoritas y borradores",
          "Widgets de Android funcionales con datos reales, push en vivo y toque que abre la app",
          "ErrorBoundary global con reintento y pantalla de Estado de conexión para diagnosticar datos ausentes",
          "17 fuentes lazy (se cargan al elegirlas, coste cero en el arranque) y canon visual con accesibilidad crítica",
        ],
        stackDelta: "Expo 57 · Supabase · Backend API · Zustand",
        images: [
          "/images/projects/partimos/v1-login.jpg",
          "/images/projects/partimos/v1-home.jpg",
          "/images/projects/partimos/v1-grupos.jpg",
          "/images/projects/partimos/v1-detalle.jpg",
        ],
        imagesCaption:
          "Capturas reales en Expo Go · simulador de iOS (misma cuenta de pruebas en todas las versiones): acceso, inicio, grupos y detalle de grupo",
      },
      {
        label: "V2",
        date: "oct 2026",
        platform: "iOS · Android",
        title: "Home premium y finanzas personales",
        motivation:
          "La home pasa a ser un hub: el balance del mes en un carrusel de tres páginas y las herramientas a un toque, con la capa de cumplimiento que pide publicar.",
        changes: [
          "Carrusel de gasto mensual en 3 páginas (ritmo, reparto y proyección) con chip de neto mensual",
          "Parrilla de herramientas, objetivos de ahorro y pase visual completo de la home",
          "Datos reales en toda la home, sin textos ni símbolos hardcodeados",
          "Calculadora TAE con disclaimer informativo",
          "Consentimiento en el registro, borrado público de cuenta, disclaimer financiero y reporte de contenido (UGC)",
          "Selector de periodo como desplegable y gráfica bicolor de ingresos/gastos en el balance",
          "Cifras más compactas y saludo simple con el nombre, sin títulos duplicados",
          "Home 5.0 limpia y notificaciones 2.0 como paso previo al pase premium",
        ],
        stackDelta: "Expo 57 · Supabase · Backend API",
        images: [
          "/images/projects/partimos/v2-login.jpg",
          "/images/projects/partimos/v2-home.jpg",
          "/images/projects/partimos/v2-grupos.jpg",
          "/images/projects/partimos/v2-detalle.jpg",
        ],
        imagesCaption:
          "Capturas reales en Expo Go · simulador de iOS (misma cuenta de pruebas en todas las versiones): acceso, inicio, grupos y detalle de grupo",
      },
      {
        label: "V3",
        date: "nov 2026",
        platform: "iOS · Android · PWA",
        title: "Asistente, contactos y finanzas en dos vistas",
        motivation:
          "El salto grande (368 commits): Partimos deja de ser solo grupos y se convierte en el hub financiero personal, con asistente incluido.",
        changes: [
          "Contactos: deudas manuales con emparejamiento por teléfono",
          "Finanzas en 2 vistas (hub extraído a features/finance) y cuentas multimoneda con consolidado convertido",
          "Búsqueda global con ranking por relevancia: metas, notas y movimientos",
          "Asistente con chat local-first y aprobación explícita de las acciones",
          "Plantillas de gasto frecuentes por categoría en 1 toque y memoria con contexto en herramientas",
          "PWA con service worker, fallback offline y push; saldo total rediseñado desde cero",
          "UX: formularios más claros y feedback de errores por campo",
          "Grupos a fondo: agrupar gastos por día o semana, barras de reparto por miembro, liquidación parcial con resto visible y presets de «míos sin liquidar»",
          "Termómetro del grupo que premia aportar y liquidar; reto cooperativo mensual con barra en vivo",
          "Reacciones con significado en los gastos, «te lo devuelvo» en 1 toque y tarjeta «Lo que pasó» con deep-link a actividad",
          "Cierre de mes guiado, resumen ejecutivo mensual (monthDigest) y tarjeta del mes estilo cuaderno para compartir",
          "Patrimonio neto y vista Cuaderno (LedgerRow con número de asiento, reglas y firmas)",
          "Presupuestos con ritmo diario y proyección de cierre; patrones por categoría y sugerencia al añadir un gasto",
          "Transferencias programadas con destino, conciliación de movimientos y evolución a 30 días en cuentas",
          "Diseño: NumericHero editorial en patrimonio, tintes AA verificados (matriz 20×4) y set SVG propio en finanzas",
        ],
        stackDelta: "Expo 57 · Supabase · PWA · Zustand",
        images: [
          "/images/projects/partimos/v3-welcome.jpg",
          "/images/projects/partimos/v3-home.jpg",
          "/images/projects/partimos/v3-grupos.jpg",
          "/images/projects/partimos/v3-detalle.jpg",
        ],
        imagesCaption:
          "Capturas reales en Expo Go · simulador de iOS (misma cuenta de pruebas en todas las versiones): bienvenida, inicio, grupos y detalle de grupo",
      },
      {
        label: "V4",
        date: "dic 2026",
        platform: "iOS · Android · PWA",
        title: "Rediseño: tokens monocromos, acento rojo y pill",
        motivation:
          "La identidad se afila: fuera el violeta y el azul, entra el monocromo con un único acento rojo (#D71921) y geometría pill en botones y tarjetas.",
        changes: [
          "Tokens monocromos con acento rojo #D71921 en toda la app",
          "Geometría pill en controles y superficies",
          "Defaults técnicos: cifras en mono, bold real y presets de movimiento",
          "Test de contrato que fija los defaults de diseño para que no se desvíen",
          "Paleta monocroma con un único acento (rojo #D71921) aplicado de forma consistente en botones, tabs, badges y gráficos",
          "Tipografía técnica: cifras en fuente mono, bold real y escala editorial en titulares y saldos",
          "Presets de movimiento compartidos (150/200/300 ms) para que toda la app se sienta igual",
        ],
        stackDelta: "Expo 57 · Supabase · Backend API",
        images: [
          "/images/projects/partimos/v4-login.jpg",
          "/images/projects/partimos/v4-home.jpg",
          "/images/projects/partimos/v4-grupos.jpg",
          "/images/projects/partimos/v4-detalle.jpg",
        ],
        imagesCaption:
          "Capturas reales en Expo Go · simulador de iOS (misma cuenta de pruebas en todas las versiones): acceso, inicio, grupos y detalle de grupo",
      },
    ],
    lessons: [
      "Distribuir builds reales pronto (aunque sea en v1) enseña más que debatir el diseño en abstracto.",
      "El estado global (Zustand) sencillo gana a la arquitectura heroica cuando la app tiene tres pantallas calientes.",
      "Datos reales antes que maqueta: la home de V2 obligó a quitar cada texto hardcodeado y el producto ganó claridad.",
      "Un rediseño por tokens + test de contrato (V4) cambia toda la app sin tocar pantalla a pantalla.",
      "El guard de navegación debe ser idempotente: un redirect que oscila entre bienvenida y login bloquea la pantalla de acceso.",
      "Offline-first con frescura visible: caché por sección con reintento y skeletons conservando la forma evitan pantallas en blanco.",
    ],
    featured: true,
  },
  {
    slug: "gymgo",
    title: "GymGO",
    tagline: "Rutinas de entrenamiento con seguimiento de progreso",
    description: [
      "Aplicación web y móvil para la gestión de rutinas de entrenamiento con seguimiento de progreso personalizado: entrenos, historial y evolución del atleta en un solo sitio.",
      "Nació como web React con backend Node y Supabase como base de datos y auth, y dio el salto natural a móvil con React Native para estar en el bolsillo del gimnasio.",
    ],
    role: "Autor",
    yearLabel: "Full Stack",
    stack: ["React", "Node.js", "Supabase", "React Native", "TypeScript"],
    category: "mobile",
    cover: {
      src: "/images/projects/gymgo.svg",
      alt: "Portada ilustrada de GymGO",
      caption: "Portada ilustrada — capturas de la app pendientes de añadir",
      kind: "illustration",
    },
    gallery: [],
    versions: [
      {
        label: "Web",
        title: "La app en el navegador",
        motivation:
          "Validar el modelo de rutinas y progreso donde es más barato iterar: la web.",
        changes: [
          "React + Node.js con Supabase (auth + datos)",
          "Rutinas, sesión de entrenamiento e historial de progreso",
        ],
        stackDelta: "React · Node · Supabase",
      },
      {
        label: "Móvil",
        title: "React Native en el gimnasio",
        motivation:
          "Entrenar con el móvil en la mano cambia la UX: rapidez, una mano y cero fricción entre series.",
        changes: [
          "App React Native con el mismo modelo de datos",
          "Mismo backend Supabase para web y móvil",
        ],
        stackDelta: "+ React Native",
      },
    ],
    lessons: [
      "Un backend (Supabase) compartido entre web y móvil evita duplicar cuentas y datos desde el día uno.",
    ],
  },
  {
    slug: "codexplore",
    title: "CodeXplore",
    tagline: "Plataforma educativa para aprender programación",
    description: [
      "Plataforma educativa para aprender programación con cursos interactivos y seguimiento de progreso: rutas ordenadas, práctica guiada y feedback inmediato en cada paso.",
      "Construida con Next.js y TypeScript, con Tailwind y HeroUI para una interfaz consistente y rápida tanto en escritorio como en móvil.",
    ],
    role: "Autor",
    yearLabel: "Next.js",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "HeroUI"],
    category: "web",
    cover: {
      src: "/images/projects/codexplore.svg",
      alt: "Portada ilustrada de CodeXplore",
      caption:
        "Portada ilustrada — capturas de la plataforma pendientes de añadir",
      kind: "illustration",
    },
    gallery: [],
    versions: [
      {
        label: "v1",
        title: "Cursos interactivos con progreso",
        motivation:
          "Aprender programando, no mirando: cada lección termina tocando código y queda registrada.",
        changes: [
          "Cursos interactivos paso a paso",
          "Seguimiento de progreso del alumno",
          "UI con Tailwind + HeroUI sobre Next.js",
        ],
      },
    ],
    lessons: [
      "El seguimiento visible (progreso por lección) es el motivador más barato y efectivo en educación.",
    ],
  },
  {
    slug: "ft-irc",
    title: "ft_irc",
    tagline: "Servidor IRC en C++ con canales en tiempo real",
    description: [
      "Servidor IRC completo en C++ (proyecto de 42): protocolo IRC real, múltiples clientes concurrentes, canales, operadores y mensajes privados, todo sobre sockets con un único hilo de eventos.",
      "Sin frameworks: solo la red, el protocolo y el control de errores como en los viejos tiempos de los BBS.",
    ],
    role: "Proyecto 42",
    yearLabel: "42 · C++",
    stack: ["C++", "Sockets", "Linux", "Redes"],
    category: "systems",
    github: "https://github.com/adrigar25/ft_irc",
    cover: {
      src: "/images/projects/ft-irc.svg",
      alt: "Portada ilustrada de ft_irc",
      caption: "Portada ilustrada — captura de terminal pendiente de añadir",
      kind: "illustration",
    },
    gallery: [],
    versions: [
      {
        label: "Entrega 42",
        title: "El servidor completo",
        motivation:
          "Entender un protocolo de chat real desde el socket hasta el último comando.",
        changes: [
          "Registro de clientes, canales con topic, operadores y moderación",
          "Comandos IRC (JOIN, PRIVMSG, KICK, INVITE…) con respuestas numéricas",
          "Concurrencia con poll/select: un solo hilo, cero condiciones de carrera",
        ],
      },
    ],
    lessons: [
      "Un bucle de eventos bien hecho vale más que diez hilos: el estado del canal manda, no el planificador.",
    ],
  },
  {
    slug: "cub3d",
    title: "cub3D",
    tagline: "Motor gráfico 3D tipo raycasting en C",
    description: [
      "Motor gráfico 3D tipo raycasting en C con renderización en tiempo real, inspirado en Wolfenstein 3D (proyecto de 42): laberinto texturizado, sprites, minimapa mental del jugador y colisiones.",
      "La base MLX (MiniLibX) deja solo lo esencial gráfico y obliga a que todo lo demás —DDA, proyección, gestión de memoria— sea tuyo.",
    ],
    role: "Proyecto 42",
    yearLabel: "42 · C",
    stack: ["C", "Graphics", "MLX", "Algoritmos"],
    category: "systems",
    github: "https://github.com/adrigar25/cub3D",
    cover: {
      src: "/images/projects/cub3d.svg",
      alt: "Portada ilustrada de cub3D",
      caption: "Portada ilustrada — captura del juego pendiente de añadir",
      kind: "illustration",
    },
    gallery: [],
    versions: [
      {
        label: "Entrega 42",
        title: "El raycaster en tiempo real",
        motivation:
          "Que un laberinto de celdas se convierta en un mundo 3D creíble a 60 fps, en C y sin librerías de juego.",
        changes: [
          "Algoritmo DDA por rayo con paredes texturizadas y corrección de ojo de pez",
          "Sprites ordenados por profundidad (pintor) y colisiones con el mapa",
          "Parseo del mapa .cub con validación completa de errores",
        ],
      },
    ],
    lessons: [
      "La profundidad se pinta de lejos a cerca sí o sí: el algoritmo de artista del pintor es ley en 2.5D.",
    ],
  },
  {
    slug: "portfolio",
    title: "Este portfolio",
    tagline: "Mi casa en internet: proyectos, documentación y herramientas",
    description: [
      "Este mismo sitio: portfolio personal con proyectos documentados por versiones, una base de conocimiento técnica en /docs (guías largas de C, C++, TypeScript, Git, Docker, bases de datos…) y un cajón de herramientas web hechas en el navegador.",
      "Detrás: Next.js 16 + React 19 + TypeScript, Tailwind 4 y HeroUI, Supabase para cuentas y datos, y una escena 3D con three.js en la home que se carga solo cuando toca.",
    ],
    role: "Autor",
    yearLabel: "2026 · Next.js",
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "HeroUI",
      "Supabase",
      "Three.js",
    ],
    category: "web",
    demo: "https://adrianescribano.dev",
    github: "https://github.com/adrian-9559/Porfolio",
    cover: {
      src: "/images/projects/portfolio/home-v3.png",
      alt: "Home del rediseño v3 del portfolio",
      caption:
        "Home del rediseño v3: hero 3D, proyectos destacados y nueva sección de documentación",
      kind: "screenshot",
    },
    gallery: [
      {
        src: "/images/projects/portfolio/docs-v3.png",
        alt: "Índice de la documentación técnica",
        caption:
          "/docs: buscador, 19 rutas de aprendizaje y 60 documentos largos",
        kind: "screenshot",
      },
      {
        src: "/images/projects/portfolio/transcendence-ficha.png",
        alt: "Ficha de proyecto con timeline de versiones",
        caption:
          "Ficha de proyecto: captura real, stack y evolución por versiones",
        kind: "screenshot",
      },
    ],
    versions: [
      {
        label: "v1",
        title: "Portfolio estilo Apple",
        motivation:
          "Primera casa presentable: diseño minimalista, tema claro/oscuro y secciones clásicas (hero, skills, testimonios, blog).",
        changes: [
          "Hero con gradiente, stats, skills y tech stack",
          "Tema claro/oscuro con next-themes",
          "Páginas About, CV, Blog y Contacto",
        ],
      },
      {
        label: "v2",
        title: "Campus, herramientas y panel",
        motivation:
          "El portfolio se convierte en producto: aprender (Campus con rutas, retos, XP y certificados), utilidades reales en el navegador y un dashboard con Supabase.",
        changes: [
          "Blog con 100+ contenidos (artículos, tutoriales y herramientas) en ES/EN",
          "Campus con progreso, quizzes, ejercicios y certificados verificables (/cert)",
          "Herramientas cliente: PDF, QR, UUID, SQL builder, removedor de fondo con IA…",
          "Dashboard de usuario, admin y sistema de notificaciones",
        ],
        stackDelta: "Supabase · i18n ES/EN · PWA",
      },
      {
        label: "v3",
        title: "Documentación y fichas de proyecto",
        motivation:
          "Menos plataformita de cursos y más memoria profesional: cada proyecto con su evolución por versiones y el conocimiento servido como documentación larga para trabajar.",
        changes: [
          "Campus y Blog se fusionan en /docs con buscador, guías y lectura guiada",
          "Fichas de proyecto con timeline de versiones y galerías reales",
          "Rediseño visual con animaciones de scroll, página y 3D acotado con reduced-motion",
          "Redirects permanentes desde todas las URLs antiguas de campus/blog",
        ],
        stackDelta: "Esta misma versión",
      },
    ],
    lessons: [
      "Un portfolio que se rediseña a sí mismo es el mejor caso de estudio: la evolución se puede enseñar, no solo contar.",
      "Convertir cursos en documentación reutiliza el contenido sin tirar el trabajo: el conocimiento queda, cambia el envoltorio.",
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectMeta | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): ProjectMeta[] {
  return projects.filter((p) => p.featured);
}

export function getProjectSlugs(): string[] {
  return projects.map((p) => p.slug);
}
