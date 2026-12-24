// Detalle editorial ampliado (ES + EN) — proyectos gymgo, codexplore, ft-irc, cub3d y portfolio.
// Fusionado en PROJECT_DETAILS desde ./projectDetails. Textos derivados del repo real de cada proyecto.

export const PROJECT_DETAILS_2 = {
  gymgo: {
    taglineEn: "Workout routines with progress tracking",
    roleEn: "Author",
    descriptionEn: [
      "Web and mobile application for managing workout routines with personalized progress tracking: workouts, history and athlete evolution in one place.",
      "It started as a React web app with a Node backend and Supabase as database and auth, and took the natural leap to mobile with React Native to be in the gym bag.",
    ],
    problem: [
      "Entrenar sin un registro claro hace difícil ver el progreso: las rutinas quedan en notas sueltas, el móvil o la memoria, y es fácil perder la constancia de lo que funcionó la semana pasada.",
      "GymGO centraliza rutinas, sesiones e historial en un solo sitio, con cuentas compartidas entre web y móvil, para que el seguimiento no dependa del dispositivo.",
    ],
    problemEn: [
      "Training without a clear record makes progress hard to see: routines end up in scattered notes, on the phone or from memory, and it is easy to lose track of what worked last week.",
      "GymGO centralizes routines, sessions and history in one place, with accounts shared between web and mobile, so tracking does not depend on the device.",
    ],
    features: [
      "Gestión de rutinas de entrenamiento",
      "Registro de sesiones de entrenamiento",
      "Historial y evolución del progreso del atleta",
      "La misma cuenta y los mismos datos en web y en móvil",
      "Seguimiento personalizado del progreso",
    ],
    featuresEn: [
      "Workout routine management",
      "Workout session logging",
      "Athlete progress history and evolution",
      "The same account and data on web and mobile",
      "Personalized progress tracking",
    ],
    architecture: [
      "Frontend web en React con TypeScript; la versión móvil se construyó con React Native sobre el mismo modelo de datos.",
      "Backend en Node.js y Supabase como base de datos y servicio de autenticación, compartido por web y móvil desde el primer día.",
    ],
    architectureEn: [
      "React web frontend with TypeScript; the mobile version was built with React Native on the same data model.",
      "Node.js backend and Supabase as database and authentication service, shared by web and mobile from day one.",
    ],
    decisions: [
      "Validar primero en web, donde es más barato iterar el modelo de rutinas y progreso, y llevar después la misma experiencia al móvil.",
      "Un único backend (Supabase) para web y móvil: una sola cuenta y un solo historial, sin sincronizar dos sistemas.",
      "En el móvil, pensar en el uso real en el gimnasio: rapidez y uso con una mano entre series.",
    ],
    decisionsEn: [
      "Validate on the web first, where iterating on the routine and progress model is cheapest, then bring the same experience to mobile.",
      "A single backend (Supabase) for web and mobile: one account and one history, with no need to sync two systems.",
      "On mobile, design for real gym use: speed and one-handed use between sets.",
    ],
    challenges: [
      {
        title: "Del navegador al bolsillo sin duplicar el sistema",
        problem:
          "Mover la app a móvil arriesga tener dos cuentas, dos historiales y el doble de mantenimiento.",
        resolution:
          "Mismo backend Supabase y mismo modelo de datos para web y móvil desde la primera versión, de modo que el salto a React Native no creó un segundo sistema.",
      },
    ],
    challengesEn: [
      {
        title: "From browser to pocket without duplicating the system",
        problem:
          "Moving the app to mobile risks ending up with two accounts, two histories and double the maintenance.",
        resolution:
          "The same Supabase backend and data model for web and mobile from the first version, so the move to React Native did not create a second system.",
      },
    ],
    lessonsEn: [
      "A shared backend (Supabase) between web and mobile avoids duplicating accounts and data from day one.",
    ],
    versionsEn: {
      Web: {
        title: "The app in the browser",
        motivation:
          "Validate the routine and progress model where it is cheapest to iterate: the web.",
        changes: [
          "React + Node.js with Supabase (auth + data)",
          "Routines, workout session and progress history",
        ],
      },
      Móvil: {
        title: "React Native in the gym",
        motivation:
          "Training with the phone in hand changes the UX: speed, one hand and zero friction between sets.",
        changes: [
          "React Native app with the same data model",
          "Same Supabase backend for web and mobile",
        ],
      },
    },
  },

  codexplore: {
    taglineEn: "Educational platform to learn programming",
    roleEn: "Author",
    descriptionEn: [
      "Educational platform to learn programming at your own pace: a course catalogue organized by areas (programming languages, basic concepts…), with the Languages area already published and the rest planned and progressively enabled.",
      "Built with Next.js 15 and TypeScript, with HeroUI and Tailwind CSS for a consistent, fast interface on desktop and mobile, plus a 'which language should I learn?' page to guide beginners.",
    ],
    problem: [
      "Quien empieza no sabe qué estudiar ni en qué orden: hay miles de recursos sueltos y ninguna ruta clara. CodeXplore ordena el aprendizaje en áreas y cursos con descripciones de qué se va a aprender en cada uno.",
      "El proyecto está en fase inicial: el área de Lenguajes está publicada y el resto del catálogo (conceptos básicos, sistemas operativos, redes, seguridad, C, JavaScript, TypeScript, Java, PHP, HTML/CSS, frontend, backend, bases de datos, fullstack) está planificado y se irá habilitando por áreas.",
    ],
    problemEn: [
      "Beginners do not know what to study or in what order: there are thousands of loose resources and no clear path. CodeXplore organizes learning into areas and courses describing what each one teaches.",
      "The project is in an early phase: the Languages area is published and the rest of the catalogue (basic concepts, operating systems, networks, security, C, JavaScript, TypeScript, Java, PHP, HTML/CSS, frontend, backend, databases, fullstack) is planned and will be enabled area by area.",
    ],
    features: [
      "Portada con héroe, características y sección de lenguajes",
      "Catálogo de cursos por áreas con descripción de cada curso (solo «Lenguajes de programación» habilitado por ahora)",
      "Área de Lenguajes publicada: introducción, tipos de lenguajes, actualidad, futuro y tabla comparativa",
      "Páginas de curso de Introducción y Conceptos básicos",
      "Página «¿Qué lenguaje aprender?» para orientar a quien empieza",
      "Blog y página «Acerca de»",
      "Tema claro/oscuro con next-themes",
    ],
    featuresEn: [
      "Home page with hero, features and a languages section",
      "Course catalogue organized by areas with a description of each course (only “Programming languages” enabled for now)",
      "Published Languages area: introduction, types of languages, current landscape, future and a comparison table",
      "Course pages for Introduction and Basic concepts",
      "“Which language should I learn?” page to guide beginners",
      "Blog and About page",
      "Light/dark theme with next-themes",
    ],
    architecture: [
      "Frontend Next.js 15.5 (Pages Router) con React 18.3 y TypeScript 5.6; sin backend ni base de datos por el momento (la única ruta API es la plantilla de ejemplo).",
      "HeroUI 2.8 (componentes Button, Navbar, Input, Snippet…) sobre Tailwind CSS 4.1, con framer-motion para animaciones y next-themes para el tema.",
      "Contenido como páginas estáticas en `pages/` y componentes por sección en `components/` (home y lenguajes), con el catálogo declarativo en la página de cursos (flags `enable` por curso).",
    ],
    architectureEn: [
      "Next.js 15.5 frontend (Pages Router) with React 18.3 and TypeScript 5.6; no backend or database for now (the only API route is the sample one).",
      "HeroUI 2.8 (Button, Navbar, Input, Snippet components…) on Tailwind CSS 4.1, with framer-motion for animations and next-themes for theming.",
      "Content as static pages under `pages/` and per-section components under `components/` (home and languages), with the catalogue declared on the courses page (`enable` flags per course).",
    ],
    decisions: [
      "Arrancar desde el template oficial de HeroUI/Next.js para validar la UI del catálogo sin invertir primero en infraestructura.",
      "Publicar por áreas con flags `enable`: el catálogo completo se diseña desde el inicio, pero solo se habilita lo que está terminado (Lenguajes), en vez de publicar cursos a medias.",
      "Organizar el contenido de cada área en componentes por sección (introducción, tipos, actualidad, futuro, tabla) reutilizables entre cursos.",
    ],
    decisionsEn: [
      "Start from the official HeroUI/Next.js template to validate the catalogue UI before investing in infrastructure.",
      "Publish area by area behind `enable` flags: the full catalogue is designed from the start, but only finished content is enabled (Languages), instead of shipping half-done courses.",
      "Organize each area's content into per-section components (introduction, types, current landscape, future, table) reusable across courses.",
    ],
    challenges: [
      {
        title: "De template genérico a plataforma de cursos",
        problem:
          "El repo nace de una plantilla de HeroUI con demos (pricing, about) que no encajan con una plataforma educativa.",
        resolution:
          "Reorganizar `pages/` en home, cursos (con sus áreas) y utilidades como «qué lenguaje aprender», manteniendo el sistema visual del template (HeroUI + Tailwind + tema).",
      },
      {
        title: "Alcance: 20 cursos planeados, uno publicado",
        problem:
          "El catálogo completo es demasiado para una primera versión y publicar todo a medias daría una mala primera impresión.",
        resolution:
          "Se diseñan todas las áreas en el índice con su descripción, pero solo se habilita Lenguajes; el resto queda `enable: false` hasta estar terminado.",
      },
    ],
    challengesEn: [
      {
        title: "From generic template to course platform",
        problem:
          "The repo starts from a HeroUI template with demos (pricing, about) that do not fit an educational platform.",
        resolution:
          "Reorganize `pages/` around home, courses (with their areas) and utilities like “which language to learn”, keeping the template's visual system (HeroUI + Tailwind + theme).",
      },
      {
        title: "Scope: 20 planned courses, one published",
        problem:
          "The full catalogue is too much for a first version, and publishing everything half-done would make a poor first impression.",
        resolution:
          "Every area is designed in the index with its description, but only Languages is enabled; the rest stays `enable: false` until finished.",
      },
    ],
    lessonsEn: [
      "Shipping one complete area (Languages) with the rest of the catalogue disabled validates the structure without spreading too thin across twenty half-done courses.",
    ],
    versionsEn: {
      v1: {
        title: "First steps: home and Languages area",
        motivation:
          "Start the platform structure: a home page presenting the catalogue, the first published area (Languages) and a helper page to choose a first language.",
        changes: [
          "Home with hero, features and languages sections",
          "Course catalogue by area: only “Programming languages” enabled, the rest planned",
          "Languages area with introduction, types, current landscape, future and comparison table",
          "“Which language to learn?” page, blog and about",
        ],
      },
    },
  },

  "ft-irc": {
    taglineEn: "IRC server in C++ with real-time channels",
    roleEn: "42 project (team of 3)",
    descriptionEn: [
      "Full IRC server in C++98 (42 project): real IRC protocol, multiple concurrent clients, channels, operators and private messages, all over sockets with a single event loop.",
      "No frameworks: just mature network programming fundamentals — sockets with a single poll(), protocol state per client and channel, and control errors like in the old days.",
    ],
    problem: [
      "Entender cómo funciona de verdad un servidor de red concurrente: aceptar clientes, mantener estado por sesión y canal, y responder al protocolo sin bloquear nunca el proceso.",
      "ft_irc implementa el núcleo del protocolo IRC (RFC 1459/2810-2812) desde cero en C++98, compatible con clientes reales como HexChat, irssi o WeeChat, también accesible por telnet/netcat.",
    ],
    problemEn: [
      "Understanding how a concurrent network server really works: accepting clients, keeping per-session and per-channel state, and speaking the protocol without ever blocking the process.",
      "ft_irc implements the core of the IRC protocol (RFC 1459/2810-2812) from scratch in C++98, compatible with real clients such as HexChat, irssi or WeeChat, and reachable via telnet/netcat too.",
    ],
    features: [
      "Autenticación de cliente: PASS, NICK y USER, con mensaje de bienvenida 001 al registrarse",
      "Canales: JOIN, PART, LIST, TOPIC (331/332) y lista de nombres (353/366)",
      "Mensajería privada y de canal con PRIVMSG (401/403/404 según destino)",
      "Operadores y modos de canal: +i (solo invitación), +t (solo ops), +k (clave), +o (operador), +l (límite) y +b (ban)",
      "Invitaciones (INVITE) y expulsiones (KICK) de canal",
      "Gestión de sesión: PING/PONG y QUIT, con límite de 10 canales por usuario",
      "Respuestas numéricas del protocolo (421 comando desconocido, 433 nick en uso, 482 no eres operador, 471 canal lleno, 473 solo invitación…)",
    ],
    featuresEn: [
      "Client authentication: PASS, NICK and USER, with the 001 welcome message on registration",
      "Channels: JOIN, PART, LIST, TOPIC (331/332) and names list (353/366)",
      "Private and channel messaging with PRIVMSG (401/403/404 depending on target)",
      "Operators and channel modes: +i (invite-only), +t (ops only), +k (key), +o (operator), +l (limit) and +b (ban)",
      "Channel invitations (INVITE) and kicks (KICK)",
      "Session management: PING/PONG and QUIT, with a limit of 10 channels per user",
      "Protocol numeric replies (421 unknown command, 433 nickname already in use, 482 you are not a channel operator, 471 channel is full, 473 invite only…)",
    ],
    architecture: [
      "Servidor en C++98 sin frameworks: un único bucle con `poll()` para E/S no bloqueante sobre sockets TCP, compila a un ejecutable único (`ircserv`) con make.",
      "Estado por cliente y por canal en memoria (sin persistencia entre ejecuciones ni SSL/TLS, limitaciones declaradas del proyecto), con dispatcher de comandos por prefijo (PASS/NICK/USER, gestión de canales, PRIVMSG, PING/QUIT).",
      "Código organizado en includes/, src/ y bot/, pensado para leerse como un servidor de eventos: aceptar, leer, despachar comando, responder numéricamente.",
    ],
    architectureEn: [
      "Server in framework-free C++98: a single `poll()` loop for non-blocking I/O over TCP sockets, compiled to one executable (`ircserv`) with make.",
      "Per-client and per-channel state in memory (no persistence across runs and no SSL/TLS, declared project limitations), with a command dispatcher by prefix (PASS/NICK/USER, channel management, PRIVMSG, PING/QUIT).",
      "Code organized into includes/, src/ and bot/, meant to be read as an event server: accept, read, dispatch command, reply numerically.",
    ],
    decisions: [
      "Un solo `poll()` y cero hilos: toda la concurrencia se resuelve en un bucle de eventos, sin condiciones de carrera ni bloqueos.",
      "Spec primero: implementar las respuestas numéricas del RFC (bienvenida, errores de canal/operador) como contrato, no como adorno.",
      "Compatibilidad real sobre perfección: el servidor se prueba con clientes reales (HexChat, irssi, WeeChat) y con netcat a mano, no solo con tests propios.",
    ],
    decisionsEn: [
      "A single `poll()` and zero threads: all concurrency is solved in one event loop, with no race conditions or blocking.",
      "Spec first: implement the RFC numeric replies (welcome, channel/operator errors) as a contract, not as decoration.",
      "Real compatibility over perfection: the server is tested with real clients (HexChat, irssi, WeeChat) and raw netcat, not only with home-made tests.",
    ],
    challenges: [
      {
        title: "Clientes concurrentes sin bloquearse nunca",
        problem:
          "Un cliente lento o un accept bloqueante congelaría a todos los demás; el servidor debe atender a muchos a la vez en un hilo.",
        resolution:
          "Sockets no bloqueantes con un único `poll()`: se acepta, se lee y se despacha por evento, y cada cliente conserva su buffer y su estado de sesión.",
      },
      {
        title: "El protocolo manda: errores exactos",
        problem:
          "Ante cada comando mal formado el cliente espera un numérico concreto (421, 433, 482…); sin él, los clientes reales se comportan de forma impredecible.",
        resolution:
          "Dispatcher de comandos con respuestas numéricas del RFC para autenticación, canales, modos y mensajería, validado contra clientes IRC reales.",
      },
    ],
    challengesEn: [
      {
        title: "Concurrent clients that never block",
        problem:
          "A slow client or a blocking accept would freeze everyone else; the server must serve many clients at once in one thread.",
        resolution:
          "Non-blocking sockets behind a single `poll()`: accept, read and dispatch by event, with each client keeping its own buffer and session state.",
      },
      {
        title: "The protocol rules: exact errors",
        problem:
          "For every malformed command the client expects a specific numeric reply (421, 433, 482…); without it, real clients behave unpredictably.",
        resolution:
          "A command dispatcher with RFC numeric replies for authentication, channels, modes and messaging, validated against real IRC clients.",
      },
    ],
    lessonsEn: [
      "A well-made event loop is worth more than ten threads: channel state rules, not the scheduler.",
    ],
    versionsEn: {
      "Entrega 42": {
        title: "The complete server",
        motivation:
          "Understand how a protocol chat server works from the socket to the last command.",
        changes: [
          "Client registration, channels with topic, operators and moderation",
          "IRC commands (JOIN, PRIVMSG, KICK, INVITE…) with numeric replies",
          "Concurrency with poll/select: a single thread, zero race conditions",
        ],
      },
    },
  },

  cub3d: {
    taglineEn: "3D raycasting graphics engine in C",
    roleEn: "42 project (team of 2)",
    descriptionEn: [
      "3D first-person raycasting graphics engine in C with real-time rendering, inspired by Wolfenstein 3D (42 project): textured maze, sprites, the player's mental minimap and collisions.",
      "The MiniLibX base leaves only the essential graphics, forcing everything else — DDA, projection, memory management — to be yours.",
    ],
    problem: [
      "Entender los gráficos 3D desde cero: convertir un mapa de celdas en una vista en primera persona creíble sin librerías de juego, resolviendo raycasting, texturas y colisiones a mano.",
      "cub3D parsea una escena `.cub` (texturas por orientación, colores de suelo/techo y el mapa) y la renderiza en tiempo real con MiniLibX, con manejo estricto de errores.",
    ],
    problemEn: [
      "Understanding 3D graphics from scratch: turning a grid map into a believable first-person view without game libraries, solving raycasting, textures and collisions by hand.",
      "cub3D parses a `.cub` scene (textures per orientation, floor/ceiling colours and the map) and renders it in real time with MiniLibX, with strict error handling.",
    ],
    features: [
      "Motor raycasting: paredes texturizadas (N/S/E/W), colores de suelo y techo, proyección con corrección de ojo de pez",
      "Parseo completo del fichero `.cub` (texturas NO/SO/WE/EA, colores F/C RGB y mapa) con validación de errores",
      "Controles WASD + rotación con flechas, ESC y cierre de ventana con salida limpia",
      "Bonus: colisiones con paredes, minimapa en tiempo real, puertas que se abren/cierran, sprites animados de enemigos y rotación con ratón",
      "Dos binarios: `cub3D` (parte obligatoria) y `cub3D_bonus` (con los extras)",
    ],
    featuresEn: [
      "Raycasting engine: textured walls (N/S/E/W), floor and ceiling colours, projection with fisheye correction",
      "Full `.cub` file parsing (NO/SO/WE/EA textures, F/C RGB colours and map) with error validation",
      "WASD controls + arrow-key rotation, ESC and window-close clean exit",
      "Bonus: wall collisions, real-time minimap, doors that open and close, animated enemy sprites and mouse rotation",
      "Two binaries: `cub3D` (mandatory part) and `cub3D_bonus` (with the extras)",
    ],
    architecture: [
      "C con `-Wall -Wextra -Werror`, MiniLibX y libft incluidos en el repo (`libs/`), y GNU Make con targets `make` (obligatorio), `bonus`, `clean`, `fclean` y `re`.",
      "Render por columnas con algoritmo DDA: un rayo por columna de pantalla, intersección con la rejilla, altura de pared por distancia y mapeo de textura según la cara impactada.",
      "Sprites ordenados por profundidad lejana→cercana (algoritmo del pintor) y colisiones contra la rejilla antes de mover al jugador.",
    ],
    architectureEn: [
      "C with `-Wall -Wextra -Werror`, MiniLibX and libft bundled in the repo (`libs/`), and GNU Make targets `make` (mandatory), `bonus`, `clean`, `fclean` and `re`.",
      "Column rendering with the DDA algorithm: one ray per screen column, grid intersection, wall height by distance and texture mapping by impacted face.",
      "Sprites sorted by depth far-to-near (painter's algorithm) and grid collisions checked before moving the player.",
    ],
    decisions: [
      "DDA en vez de fuerza bruta por pasos: cada rayo avanza de celda en celda calculando intersecciones exactas, sin perder paredes finas.",
      "Corrección de ojo de pez con la distancia perpendicular al plano de visión, para que las paredes rectas se vean rectas.",
      "Validación estricta del `.cub` antes de renderizar: si la escena no cumple el formato, el programa sale con `Error\\n` y un mensaje claro, como exige el proyecto.",
    ],
    decisionsEn: [
      "DDA instead of brute-force stepping: each ray advances cell by cell computing exact intersections, without missing thin walls.",
      "Fisheye correction using the perpendicular distance to the view plane, so straight walls look straight.",
      "Strict `.cub` validation before rendering: if the scene does not meet the format, the program exits with `Error\\n` and a clear message, as the project requires.",
    ],
    challenges: [
      {
        title: "Efecto ojo de pez",
        problem:
          "Sin corregir la distancia euclídea, las paredes laterales se curvan y el mundo parece una esfera.",
        resolution:
          "Proyectar con la distancia perpendicular al plano de visión: la altura de la pared deja de depender del ángulo del rayo.",
      },
      {
        title: "Sprites que se atraviesan",
        problem:
          "Pintar los sprites en cualquier orden los hace visibles a través de paredes ya renderizadas.",
        resolution:
          "Ordenar los sprites por profundidad (de lejos a cerca) aplicando el algoritmo del pintor en cada frame.",
      },
      {
        title: "Mapas inválidos que rompen todo",
        problem:
          "Un `.cub` mal formado (sin cerrar, con huecos, texturas inexistentes) puede crashear el render o leer fuera de la rejilla.",
        resolution:
          "Validación completa del fichero (elementos, rangos RGB, mapa cerrado por paredes y último en el fichero) con salida `Error\\n` descriptiva y mapas de prueba inválidos en `maps/`.",
      },
    ],
    challengesEn: [
      {
        title: "Fisheye effect",
        problem:
          "Without correcting Euclidean distance, side walls curve and the world looks like a sphere.",
        resolution:
          "Project using the perpendicular distance to the view plane: wall height no longer depends on the ray angle.",
      },
      {
        title: "Sprites showing through walls",
        problem:
          "Drawing sprites in any order makes them visible through already-rendered walls.",
        resolution:
          "Sort sprites by depth (far to near) applying the painter's algorithm on every frame.",
      },
      {
        title: "Invalid maps that break everything",
        problem:
          "A malformed `.cub` (unclosed, with gaps, missing textures) can crash the renderer or read outside the grid.",
        resolution:
          "Full file validation (elements, RGB ranges, map closed by walls and last in the file) with a descriptive `Error\\n` exit and invalid test maps in `maps/`.",
      },
    ],
    lessonsEn: [
      "Depth is painted far to near, without exception: the painter's algorithm is law in 2.5D.",
    ],
    versionsEn: {
      "Entrega 42": {
        title: "The real-time raycaster",
        motivation:
          "Turn a grid labyrinth into a believable 3D world at 60 fps, in C and without game libraries.",
        changes: [
          "DDA algorithm per ray with textured walls and fisheye correction",
          "Sprites sorted by depth (painter) and collisions with the map",
          "Full `.cub` map parsing with complete error validation",
          "Bonus: minimap, doors, animated sprites and mouse rotation",
        ],
      },
    },
  },

  portfolio: {
    taglineEn: "My home on the internet: projects, documentation and tools",
    roleEn: "Author",
    descriptionEn: [
      "This very site: a personal portfolio with projects documented by version, a technical knowledge base at /docs (long-form guides on C, C++, TypeScript, Git, Docker, databases…) and a drawer of web tools made in the browser.",
      "Behind it: Next.js 16 + React 19 + TypeScript, Tailwind 4 and HeroUI, Supabase for accounts and data, and a three.js 3D scene on the home page that loads only when needed.",
    ],
    problem: [
      "Un portfolio estático se queda corto cuando la actividad real es publicar proyectos con capturas, escribir documentación larga, mantener herramientas útiles y gestionar contenido privado (publicaciones programadas y búsqueda de empleo) desde el mismo sitio.",
      "Este sitio resuelve todo eso en una sola app: escaparate público bilingüe, documentación con buscador, herramientas en el navegador y paneles privados (dashboard, admin, publicaciones, empleo) tras autenticación.",
    ],
    problemEn: [
      "A static portfolio falls short when the real activity is publishing projects with screenshots, writing long-form documentation, maintaining useful tools and managing private content (scheduled publications and job search) from the same site.",
      "This site solves all of that in a single app: a bilingual public showcase, searchable documentation, in-browser tools and private panels (dashboard, admin, publications, empleo) behind authentication.",
    ],
    features: [
      "Proyectos documentados por versiones con capturas reales (pestañas en Partimos/Transcendence, timeline en el resto)",
      "Documentación técnica /docs con buscador, índice «en esta página», rutas de aprendizaje y contenido ES/EN",
      "Herramientas web en el navegador (constructor SQL, diagramador de esquemas, JSON→TypeScript, utilidades…) con buscador sin acentos",
      "Publicaciones de LinkedIn curadas desde un panel privado, con lector en Markdown y componentes, series, borradores y RSS/sitemap",
      "Panel privado de empleo (ofertas, candidaturas, reclutadores y chips) solo accesible con cuenta publisher/admin",
      "CV descargable en español e inglés con modal de idioma",
      "Panel de usuario y panel de administrador con analíticas de visitas (totales, por página, 14 días y vistas del CV)",
      "Analítica de visitas respetuosa con el consentimiento de cookies, SEO completo (metadatos, JSON-LD, sitemap) y tema claro/oscuro",
    ],
    featuresEn: [
      "Projects documented by version with real screenshots (tabs on Partimos/Transcendence, timeline elsewhere)",
      "Technical documentation at /docs with search, on-this-page index, learning paths and ES/EN content",
      "In-browser web tools (SQL builder, schema diagrammer, JSON→TypeScript, utilities…) with accent-insensitive search",
      "Curated LinkedIn publications from a private panel, with a Markdown-and-components reader, series, drafts and RSS/sitemap",
      "Private empleo panel (offers, applications, recruiters and chips) reachable only with a publisher/admin account",
      "Downloadable CV in Spanish and English behind a language modal",
      "User panel and admin panel with visit analytics (totals, by page, 14 days and CV views)",
      "Cookie-consent-respecting visit analytics, full SEO (metadata, JSON-LD, sitemap) and light/dark theme",
    ],
    architecture: [
      "Frontend Next.js 16 (Pages Router) + React 19 + TypeScript en Vercel, con Tailwind CSS 4, HeroUI 3 y tokens de diseño propios (ds-*); contenido editorial en código (`data/projects.ts`, registro de docs) versionado en git.",
      "Backend Express + TypeScript en Render con auth JWT (cookies httpOnly y Bearer), roles (admin/publisher/user) y API key compartida; el secreto nunca llega al navegador porque un BFF catch-all (`pages/api/[[…slug]]`) lo inyecta y reescribe las cookies al dominio del front.",
      "Supabase (Postgres 17 + Auth + Storage) como base de datos y almacén de imágenes WebP; analítica propia en la tabla `page_views` (eventos con consentimiento) consumida por los paneles.",
      "Resiliencia operativa: funciones con maxDuration 60s y reintentos ante el cold start del backend, ping de mantenimiento cada 5 min y autenticación por token API validada con cliente service-role dedicado.",
    ],
    architectureEn: [
      "Next.js 16 frontend (Pages Router) + React 19 + TypeScript on Vercel, with Tailwind CSS 4, HeroUI 3 and custom design tokens (ds-*); editorial content in code (`data/projects.ts`, docs registry) versioned in git.",
      "Express + TypeScript backend on Render with JWT auth (httpOnly cookies and Bearer), roles (admin/publisher/user) and a shared API key; the secret never reaches the browser because a catch-all BFF (`pages/api/[[…slug]]`) injects it and rewrites cookies to the front domain.",
      "Supabase (Postgres 17 + Auth + Storage) as database and WebP image store; first-party analytics in the `page_views` table (consent-gated events) consumed by the panels.",
      "Operational resilience: 60s function timeouts with retries against backend cold starts, a 5-minute keep-awake ping and API-token authentication validated through a dedicated service-role client.",
    ],
    decisions: [
      "Contenido editorial en código, datos vivos en BD: proyectos y docs se versionan en git; publicaciones, empleo y analítica viven en Supabase tras el backend.",
      "El BFF inyecta la API key en servidor: el cliente solo habla con su propio origen y las credenciales nunca aparecen en el bundle.",
      "Roles por tabla (`roles` + `user_roles`), nunca por email: publisher solo puede gestionar publicaciones y empleo; admin, todo el panel.",
      "Privacidad por diseño en los paneles privados: `/empleo` fuera de navegación, sitemap y buscadores (noindex), y la analítica solo con consentimiento.",
    ],
    decisionsEn: [
      "Editorial content in code, live data in a database: projects and docs are versioned in git; publications, empleo and analytics live in Supabase behind the backend.",
      "The BFF injects the API key server-side: the client only talks to its own origin and credentials never appear in the bundle.",
      "Roles by table (`roles` + `user_roles`), never by email: publisher can only manage publications and empleo; admin gets the full panel.",
      "Privacy by design on the private panels: `/empleo` stays out of navigation, sitemap and search engines (noindex), and analytics run only with consent.",
    ],
    challenges: [
      {
        title: "Cold starts de Render que parecían caídas (504)",
        problem:
          "El backend free se duerme y la primera petición tardaba más que el timeout de la función en Vercel, dejando secciones en error.",
        resolution:
          "maxDuration de 60s con reintentos en el BFF, reintento en cliente para lecturas de publicaciones, y ping de mantenimiento cada 5 minutos para mantener la instancia despierta.",
      },
      {
        title: "Tokens API que dejaban de validar solos",
        problem:
          "Las llamadas de sesión (login/refresh) sobre el cliente service-role compartido le quitaban el bypass de RLS y la validación de tokens pat_ empezaba a fallar con 401.",
        resolution:
          "Separar el cliente de auth (signIn/refresh/getUser) del cliente admin, y validar los tokens con un cliente service-role dedicado que nunca adquiere sesión de usuario.",
      },
      {
        title: "Sesiones y roles sin romper al agente publicador",
        problem:
          "La cuenta publisher (Muse) publica por API con token pat_ revocable, pero la consola web exige sesión con rol: una sesión con otra cuenta se encontraba con «sin permiso» sin explicación.",
        resolution:
          "Roles en BD comprobados en cada petición y, en la consola, diagnóstico visible de la sesión actual (email y roles) junto al mensaje de denegación.",
      },
    ],
    challengesEn: [
      {
        title: "Render cold starts that looked like outages (504)",
        problem:
          "The free backend sleeps and the first request took longer than the Vercel function timeout, leaving sections in error.",
        resolution:
          "60s function timeout with BFF retries, a client-side retry for publication reads, and a keep-awake ping every 5 minutes to keep the instance warm.",
      },
      {
        title: "API tokens that stopped validating on their own",
        problem:
          "Session calls (login/refresh) on the shared service-role client stripped its RLS bypass, and pat_ token validation started failing with 401s.",
        resolution:
          "Separate auth client (signIn/refresh/getUser) from the admin client, and validate tokens through a dedicated service-role client that never acquires a user session.",
      },
      {
        title: "Sessions and roles without breaking the publishing agent",
        problem:
          "The publisher account (Muse) publishes via API with a revocable pat_ token, but the web console requires a role-bearing session: a session with another account just got a bare “no permission”.",
        resolution:
          "DB-backed roles checked on every request and, in the console, visible current-session diagnostics (email and roles) next to the denial message.",
      },
    ],
    lessonsEn: [
      "A portfolio that redesigns itself is the best case study: evolution can be shown, not just told.",
      "Turning courses into documentation reuses the content without throwing the work away: the knowledge stays, the wrapper changes.",
    ],
    versionsEn: {
      v1: {
        title: "Apple-style portfolio",
        motivation:
          "A presentable first home: minimalist design, light/dark theme and classic sections (hero, skills, testimonials, blog).",
        changes: [
          "Hero with gradient, stats, skills and tech stack",
          "Light/dark theme with next-themes",
          "About, CV, Blog and Contact pages",
        ],
      },
      v2: {
        title: "Campus, tools and panel",
        motivation:
          "The portfolio becomes a product: learning (Campus with paths, challenges, XP and certificates), real in-browser utilities and a Supabase-powered dashboard.",
        changes: [
          "Blog with 100+ contents (articles, tutorials and tools) in ES/EN",
          "Campus with progress, quizzes, exercises and verifiable certificates (/cert)",
          "Client-side tools: PDF, QR, UUID, SQL builder, AI background remover…",
          "User dashboard, admin and notification system",
        ],
      },
      v3: {
        title: "Documentation and project case pages",
        motivation:
          "Less mini course platform, more professional memory: every project with its version evolution and knowledge served as long-form documentation people work from.",
        changes: [
          "Campus and Blog merge into /docs with search, guides and guided reading",
          "Project case pages with version timelines and real galleries",
          "Visual redesign with scroll/page animations and bounded 3D with reduced-motion support",
          "Permanent redirects from every legacy campus/blog URL",
        ],
      },
    },
  },
};
