// Información rica por recurso: cuándo usarlo, primeros pasos reales,
// errores frecuentes y recursos oficiales. Curado por tema (regex sobre
// slug/título/tags) con fallback construido desde los metadatos del doc
// (objetivos y categoría) para que ningún documento se quede corto.

export interface DeepDive {
  when: string;
  steps: string[];
  pitfalls: string[];
  resources: { label: string; url: string }[];
}

interface DeepMeta {
  slug: string;
  title: string;
  categoryId?: string;
  category?: string;
  tags?: string[];
  objectives?: string[];
}

const R = (label: string, url: string) => ({ label, url });

const ENTRIES: [RegExp, DeepDive][] = [
  [
    /supabase/,
    {
      when: "Cuando quieres un backend completo sin montar servidor: Postgres real con Auth, Storage y Realtime integrados, y reglas de seguridad por fila (RLS) desde el primer día. Ideal para MVPs, dashboards y apps con login sin pelearte con la infraestructura.",
      steps: [
        "Crea el proyecto y copia la URL + anon key (pública) y la service_role (solo servidor, jamás en el cliente).",
        "Modela las tablas en el SQL Editor y define la PK antes que ninguna FK.",
        "Activa RLS en cada tabla y escribe las policies por rol (auth.uid() = propietario) ANTES de insertar datos.",
        "Genera tipos TypeScript desde el esquema para no perder la pista del contrato.",
        "Sube ficheros a Storage con buckets privados y policies propias, separadas de las de las tablas.",
      ],
      pitfalls: [
        "Dejar la service_role key en el frontend: salta todas las policies. Es el error más caro de Supabase.",
        "Activar RLS y olvidarse de crear policies: la app deja de leer/escribir en silencio (0 filas, sin error).",
        "Confiar en ocultar botones en la UI en lugar de policies: la seguridad real se define en la BD, no en React.",
        "No versionar migraciones: cambios a mano en el SQL Editor que nadie puede reproducir.",
      ],
      resources: [
        R("Documentación de Supabase", "https://supabase.com/docs"),
        R(
          "PostgreSQL — documentación oficial",
          "https://www.postgresql.org/docs/",
        ),
        R("Prisma (ORM tipado)", "https://www.prisma.io/docs"),
      ],
    },
  ],
  [
    /postgres/,
    {
      when: "Cuando necesitas una base de datos relacional seria, con transacciones ACID, JSONB, índices avanzados y extensiones. Es la opción por defecto para casi cualquier backend que no sea un prototipo desechable.",
      steps: [
        "Modela en clave primaria + foráneas con ON DELETE decidido a propósito (CASCADE, SET NULL, RESTRICT).",
        "Crea primero los índices de las columnas por las que filtras y ordenas (FKs incluidas).",
        "Usa tipos nativos: timestamptz, numeric para dinero (nunca float), uuid o bigint identity para IDs.",
        "Envuelve lo multi-tabla en transacciones y usa SELECT … FOR UPDATE para bloqueos pesimistas.",
        "Mide con EXPLAIN ANALYZE antes de optimizar nada.",
      ],
      pitfalls: [
        "Dinero en float/double: errores de redondeo garantizados. numeric(12,2) siempre.",
        "FKs sin índice: cada JOIN y cada DELETE del padre hace seq scan.",
        "N+1 de manual: 1 consulta para la lista y 30 para los detalles, cuando un JOIN lo resuelve.",
        "Tablas sin PK o con PK natural mutable (emails) que luego hay que cambiar.",
      ],
      resources: [
        R(
          "PostgreSQL — documentación oficial",
          "https://www.postgresql.org/docs/",
        ),
        R("Supabase (Postgres gestionado)", "https://supabase.com/docs"),
        R("Redis (caché/complemento)", "https://redis.io/docs/latest/"),
      ],
    },
  ],
  [
    /mysql/,
    {
      when: "Cuando tu stack ya vive en el ecosistema MySQL/MariaDB (hosting compartido clásico, WordPress, paneles legados) o necesitas compatibilidad con herramientas que lo esperan por defecto.",
      steps: [
        "Usa InnoDB (transacciones y FKs) y utf8mb4 para soportar emoji y unicode completo.",
        "Define la PK como entero autoincremental o uuid binario, nunca varchar sin pensar.",
        "Crea índices en las FK y en las columnas de filtro/orden habituales.",
        "Conéctate siempre con consultas preparadas/ORM: nada de concatenar SQL.",
      ],
      pitfalls: [
        "utf8 a secas en MySQL antiguo: es utf8mb3 y corta caracteres de 4 bytes (emoji). Usa utf8mb4.",
        "Confiar en la coacción silenciosa de tipos de MySQL (convierte 'abc' en 0 en vez de fallar).",
        "Olvidar que DELETE sin WHERE y TRUNCATE no son lo mismo (autoincrement no se reinicia igual).",
      ],
      resources: [
        R("MySQL — documentación oficial", "https://dev.mysql.com/doc/"),
        R("Docker (MySQL local reproducible)", "https://docs.docker.com/"),
      ],
    },
  ],
  [
    /mongo/,
    {
      when: "Cuando los datos son documentos de forma irregular (catálogos, eventos, contenido flexible) y quieres iterar sin migraciones de esquema en cada cambio de modelo.",
      steps: [
        "Modela pensando en la consulta: embebe lo que siempre se lee junto, referencia lo que cambia o crece sin límite.",
        "Crea los índices de las consultas reales (compound indexes para filtro + orden).",
        "Define un esquema de validación ($jsonSchema) aunque Mongo sea flexible: la flexibilidad sin contrato es deuda.",
        "Usa transacciones solo donde el dinero o la consistencia lo exijan; el resto, diseño idempotente.",
      ],
      pitfalls: [
        "Embeber arrays que crecen sin límite (historiales infinitos dentro del documento).",
        "OLE (object level) sin índices: colección pequeña va bien, a los 100k documentos se arrastra.",
        "Duplicar datos embebidos y luego no saber cuál copia es la verdad.",
      ],
      resources: [
        R("MongoDB — documentación oficial", "https://www.mongodb.com/docs/"),
        R("Redis (caché y estructuras)", "https://redis.io/docs/latest/"),
      ],
    },
  ],
  [
    /sql-basics|sql-builder|sql-vs-nosql|database-intro|^database$/,
    {
      when: "Cuando los datos tienen estructura estable y relaciones claras (SQL) o cuando decides entre relacional y documental. El 90% de las aplicaciones clásicas son SQL por una razón: integridad y consultas declarativas.",
      steps: [
        "Empieza por las entidades y sus relaciones (1:N, N:M con tabla puente), luego las columnas.",
        "Escribe la consulta en SELECT … FROM … JOIN … WHERE … GROUP BY … ORDER BY … LIMIT, en ese orden mental.",
        "Filtra antes de unir: JOIN sobre subconjuntos pequeños es órdenes de magnitud más rápido.",
        "Con nombres en snake_case y tipos correctos desde la primera migración.",
      ],
      pitfalls: [
        "SELECT * en producción: rompe al añadir columnas y arrastra datos innecesarios.",
        "Confundir WHERE con HAVING (filtra filas vs grupos) y no usar DISTINCT donde toca.",
        "Elegir NoSQL «por escalar» cuando el problema real era una consulta mal escrita.",
      ],
      resources: [
        R(
          "PostgreSQL — documentación oficial",
          "https://www.postgresql.org/docs/",
        ),
        R(
          "MDN — consultas SQL",
          "https://developer.mozilla.org/en-US/docs/Glossary/SQL",
        ),
        R("SQLite — documentación", "https://www.sqlite.org/docs.html"),
      ],
    },
  ],
  [
    /c-lang/,
    {
      when: "Cuando necesitas control total: sistemas, embebidos, rendimiento sin runtime... o entender de verdad qué pasa bajo cualquier lenguaje de alto nivel (punteros, memoria, ABI).",
      steps: [
        "Compila con -Wall -Wextra -Werror desde el primer día: el compilador es tu mejor revisor.",
        "Divide en .h/.c con include guards y compila cada unidad por separado.",
        "Usa Valgrind (o ASan con -fsanitize=address) en cuanto veas un crash raro: casi siempre es memoria.",
        "Acostúmbrate a ownership claro: quién reserva, quién libera, en qué orden.",
      ],
      pitfalls: [
        "Off-by-one clásico en bucles y buffers: reserva siempre +1 para el '\0' en strings.",
        "Usar después de liberar (use-after-free) o liberar dos veces: UB silencioso.",
        "Comparar con == en float o asignar en vez de comparar (if (x = 5)).",
      ],
      resources: [
        R("cppreference — C", "https://en.cppreference.com/w/c"),
        R(
          "MDN — JavaScript (contraste)",
          "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        ),
      ],
    },
  ],
  [
    /cpp/,
    {
      when: "Cuando necesitas el rendimiento de C con abstracciones seguras: STL, RAII y smart pointers te dan velocidad sin jugarte la memoria a cada línea.",
      steps: [
        "Piensa en RAII: cada recurso (memoria, fichero, socket) vive en un objeto que lo libera en su destructor.",
        "Usa std::unique_ptr por defecto y raw pointers solo como vistas no propietarias.",
        "Valgrind manda error a copy where shared_ptr basta: comparte propiedad solo si de verdad hay copropiedad.",
        "Compila con -Wall -Wextra y sanitizers igual que en C.",
      ],
      pitfalls: [
        "new/delete a mano en 2026: salvo que justifiques, hay un smart pointer o un contenedor para eso.",
        "Copiar objetos pesados en vez de pasar por const ref&.",
        "Olvidar virtual en destructores de clases base polimórficas (UB al borrar vía puntero base).",
      ],
      resources: [
        R("cppreference — C++", "https://en.cppreference.com/w/cpp"),
        R("cplusplus.com — tutorial", "http://www.cplusplus.com/doc/tutorial/"),
      ],
    },
  ],
  [
    /typescript/,
    {
      when: "Cuando el proyecto crece y los bugs de tipos cuestan más que escribirlos: APIs internas, equipos, refactors seguros. TypeScript es JavaScript con red de seguridad en tiempo de compilación.",
      steps: [
        "Tipa los bordes (respuestas de API, props, eventos) y deja que TS infiera el interior.",
        "Activa strict: true desde el primer commit; sin él pierdes la mitad del valor.",
        "Modela con union types y discriminated unions en vez de optionals por todas partes.",
        "Usa satisfies para validar literales sin ensanchar tipos.",
      ],
      pitfalls: [
        "any como escape habitual: vuelve el proyecto a JavaScript con pasos extra.",
        "¡Cuidado con as: miente al compilador; si miente, el runtime explota igual.",
        "Ignorar las opciones de tsconfig heredadas de la plantilla y pelearte con errores ajenos.",
      ],
      resources: [
        R(
          "TypeScript — documentación oficial",
          "https://www.typescriptlang.org/docs/",
        ),
        R(
          "MDN — JavaScript",
          "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        ),
      ],
    },
  ],
  [
    /javascript/,
    {
      when: "El lenguaje del navegador y, vía Node, del servidor. Todo lo demás en web lo presupone: dominarlo es dominar el modelo de ejecución, eventos y asincronía de la plataforma.",
      steps: [
        "Domina el event loop: microtareas (promesas) antes que macrotareas (setTimeout).",
        "const/let siempre, var nunca; funciones puras donde puedas.",
        "Aprende a leer stack traces y a usar el debugger (breakpoint) en vez de console.log por desesperación.",
        "Map/filter/reduce y destructuring como formas normales de transformar datos.",
      ],
      pitfalls: [
        "== con coerción sorpresa (0 == '' es true): usa === salvo que sepas exactamente qué haces.",
        "Olvidar await en una promesa y guardar la Promise en vez del dato.",
        "this dinámico en callbacks: arrow functions o bind, sin sorpresas.",
      ],
      resources: [
        R(
          "MDN — JavaScript",
          "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        ),
        R("javascript.info (tutorial completo)", "https://javascript.info/"),
      ],
    },
  ],
  [
    /python/,
    {
      when: "Cuando prima la velocidad de desarrollo y el ecosistema (datos, IA, scripts, backend pragmático). Python gana por legibilidad y librerías, no por micro-rendimiento.",
      steps: [
        "Crea un venv por proyecto (python3 -m venv .venv) y pincha dependencias en requirements/pyproject.",
        "List/dict comprehensions y funciones integradas antes que bucles manuales.",
        "Tipa con type hints y valida con pydantic en los bordes (FastAPI lo hace solo).",
        "Prueba con pytest desde el principio: sin tests, el dinamismo se vuelve fiesta sorpresa.",
      ],
      pitfalls: [
        "Argumentos mutables por defecto (def f(x=[])): el clásico que muerde a todo el mundo una vez.",
        "Ignorar el GIL al meter threads para CPU-bound: para eso está multiprocessing.",
        "Comparar floats con == o asumir orden de dicts antiguos (Python 3.7+ sí preserva inserción).",
      ],
      resources: [
        R("Documentación de Python", "https://docs.python.org/3/"),
        R("FastAPI", "https://fastapi.tiangolo.com/"),
        R("Django", "https://docs.djangoproject.com/en/stable/"),
      ],
    },
  ],
  [
    /java|spring/,
    {
      when: "Cuando el entorno es empresarial/JVM: Spring Boot te da APIs robustas, seguridad y ecosistema maduro a cambio de más ceremonia que un script en Python.",
      steps: [
        "Empieza con Spring Initializr y estructura por paquetes de dominio, no por capas técnicas solamente.",
        "Controladores finos, servicios con la lógica, repositorios JPA Spring Data sin SQL a mano salvo necesidad.",
        "Configura por perfiles (application-dev.yml/prod) y secretos fuera del repo.",
        "Advierte a los DTOs: nunca expongas la entidad JPA tal cual en la API.",
      ],
      pitfalls: [
        "Entidad JPA como respuesta REST: sesiones lazy que explotan = LazyInitializationException en producción.",
        "N+1 de manual vía LAZY no cargado o consultas en bucle.",
        "Circular dependencies entre beans: rediseña el servicio, no pongas @Lazy como parche.",
      ],
      resources: [
        R("Spring Guides oficiales", "https://spring.io/guides"),
        R("Java — documentación", "https://docs.oracle.com/javase/8/docs/api/"),
      ],
    },
  ],
  [
    /go/,
    {
      when: "Cuando quieres binarios pequeños, concurrencia simple con goroutines y despliegues sin runtime: servicios, CLIs y tooling de infraestructura.",
      steps: [
        "Elige interfaces pequeñas en el consumidor, no en quien las implementa.",
        "Contextos con cancelación en toda llamada bloqueante (red, BD).",
        "Maneja errores explícitamente en cada paso; log y envuelve con fmt.Errorf %w.",
        "gofmt siempre: si el código no está formateado, no está terminado.",
      ],
      pitfalls: [
        "Goroutine leak: lanzar goroutines sin canal de salida ni ctx de cancelación.",
        "Compartir memoria entre goroutines sin mutex/sync: el race detector (go run -race) lo caza.",
        "Ignorar errores devueltos «ya lo reviso luego» (luego no llega).",
      ],
      resources: [
        R("Go — documentación", "https://go.dev/doc/"),
        R("Effective Go", "https://go.dev/doc/effective_go"),
      ],
    },
  ],
  [
    /rust/,
    {
      when: "Cuando necesitas rendimiento y seguridad de memoria sin garbage collector: sistemas, tooling, parsers... y aprender un modelo de ownership que te cambia la forma de programar en todo.",
      steps: [
        "Piensa en ownership primero: quién posee cada valor y cómo se mueve/presta.",
        "Cargo desde el día 1: cargo build/check/test/clippy como bucle básico.",
        "Usa iteradores y map/filter en vez de bucles manuales con índices.",
        "Result y Option como tipos, nunca unwrap en producción (expect con mensaje o ?).",
      ],
      pitfalls: [
        "Pelearse con el borrow checker en vez de reestructurar el modelo de datos.",
        "unwrap/expect encadenados que explotan en runtime en el primer caso borde.",
        "Clonar todo para callar al compilador: clona consciente, no por defecto.",
      ],
      resources: [
        R("The Rust Book", "https://doc.rust-lang.org/book/"),
        R("Rust by Example", "https://doc.rust-lang.org/rust-by-example/"),
      ],
    },
  ],
  [
    /react/,
    {
      when: "Cuando la UI es estado + componentes: React brilla modelando interfaces reactivas donde el DOM sigue al estado, no al revés.",
      steps: [
        "Piensa en estado mínimo derivado: guards todo lo derivable (no dupliques estado).",
        "Componentes pequeños con props claras; la lógica a hooks reutilizables.",
        "Efectos solo para sincronizar con sistemas externos, nunca para derivar estado.",
        "Listas siempre con key estable (id real, nunca el índice si reordenan).",
      ],
      pitfalls: [
        "UseEffect para transformar datos: se recalcula en render, sin efecto.",
        "Deps arrays mintiendo a React (omitir dependencias): bugs fantasma imposibles de depurar.",
        "Estado espejo en useState de algo que viene por props.",
      ],
      resources: [
        R("React — documentación oficial", "https://react.dev/learn"),
        R("Vite (dev server)", "https://vite.dev/guide/"),
      ],
    },
  ],
  [
    /nextjs/,
    {
      when: "Cuando quieres React con SSR/SSG, rutas, Server Components y despliegue en un solo framework: el estándar full-stack de React hoy.",
      steps: [
        "Decide por ruta: estática (SSG), servidor por petición (SSR) o cliente, y sé consistente.",
        "Componentes servidor por defecto; 'use client' solo en hojas interactivas.",
        "Datos en el servidor (fetch en RSC o Server Actions), nunca secretos en cliente.",
        "Optimiza imágenes y fuentes con next/image y next/font desde el principio.",
      ],
      pitfalls: [
        "Importar librerías de código cliente en Server Components sin marcar la frontera.",
        "Hidratar todo por defecto: pierdes el beneficio SSR y pagas JS de más.",
        "Variables sin NEXT_PUBLIC_ expuestas por error (o al revés: la pública que no llega).",
      ],
      resources: [
        R("Next.js — documentación", "https://nextjs.org/docs"),
        R("React — documentación", "https://react.dev/learn"),
        R("Vercel (despliegue)", "https://vercel.com/docs"),
      ],
    },
  ],
  [
    /angular/,
    {
      when: "Cuando el equipo/empresa ya está en el ecosistema Angular: framework completo con DI, RxJS y tooling corporativo integrado.",
      steps: [
        "Estructura por features con módulos/rutas lazy y servicios singleton por dominio.",
        "Formularios reactivos para modelos complejos; template-driven solo en lo trivial.",
        "Señales (signals) para estado local reactivo y menos boilerplate de RxJS donde baste.",
        "Guards en rutas para auth, interceptores HTTP para token y errores.",
      ],
      pitfalls: [
        "Suscripciones sin unsubscribe (usa takeUntilDestroyed/async pipe).",
        "Lógica en templates complejos: muévela al componente o a pipes.",
        "Change detection con objetos mutados: la referencia debe cambiar.",
      ],
      resources: [
        R("Angular — documentación", "https://angular.dev/overview"),
        R("TypeScript — documentación", "https://www.typescriptlang.org/docs/"),
      ],
    },
  ],
  [
    /vue/,
    {
      when: "Cuando quieres reactividad Vue con curva suave: templates cercanos a HTML, Composition API y un ecosistema pragmático sin la ceremonia de otros frameworks.",
      steps: [
        "Composition API con <script setup> y refs/reactives en el setup.",
        "Componentes con props tipadas y emits explícitos; estado global con Pinia.",
        "Nuxt si necesitas SSR/SEO; si no, Vite + Vue pelado es suficiente.",
        "computed para derivados, watch/watchEffect solo para efectos secundarios.",
      ],
      pitfalls: [
        "Mutar props desde el hijo en vez de emitir eventos.",
        "watchEffect que se dispara por todo: prefiere computed/watch acotado.",
        "Keys de v-for con el índice cuando la lista se reordena.",
      ],
      resources: [
        R("Vue.js — guía oficial", "https://vuejs.org/guide/"),
        R("Vite — guía", "https://vite.dev/guide/"),
      ],
    },
  ],
  [
    /nestjs|node-express/,
    {
      when: "Cuando el backend es Node/TypeScript y quieres estructura (Nest, con módulos/DI/decoradores) o minimalismo (Express) según el tamaño del equipo y del servicio.",
      steps: [
        "Separa controller (HTTP) de service (lógica) y repository (datos): testeable sin HTTP.",
        "Valida SIEMPRE en el borde con DTOs (class-validator/zod): nunca confíes en el body.",
        "Config por entorno tipada al arrancar (fail-fast si falta una variable).",
        "Maneja errores con filtros/middleware centralizados y códigos correctos.",
      ],
      pitfalls: [
        "Respuestas ad-hoc con formas distintas por endpoint: define un envelope común.",
        "Queries concatenadas: preparadas/ORM siempre.",
        "Dejar el servidor sin timeouts ni graceful shutdown en despliegues.",
      ],
      resources: [
        R("NestJS — documentación", "https://docs.nestjs.com/"),
        R("Express — guía", "https://expressjs.com/en/guide/routing.html"),
        R("Node.js — documentación", "https://nodejs.org/docs/latest/api/"),
      ],
    },
  ],
  [
    /html-css|css-avanzado|tailwind/,
    {
      when: "La base de toda interfaz web: HTML semántico + CSS moderno (grid/flex, custom properties, animaciones)/Tailwind utility-first para construir rápido sin salir del HTML.",
      steps: [
        "HTML semántico primero (header/nav/main/article, alt en imágenes, labels en formularios).",
        "Layout con flex para 1D y grid para 2D; evita tablas de layout y floats heredados.",
        "Variables CSS para tokens (color, espaciado, radios) y un único sistema de diseño.",
        "Responsive mobile-first: breakpoints por contenido, no por dispositivo.",
      ],
      pitfalls: [
        "Divs para todo sin semántica: accesibilidad y SEO pagan la fiesta.",
        "z-index a lo bestia sin entender stacking contexts.",
        "Tailwind sin tokens: utilities infinitas que nadie mantiene (configura el tema).",
      ],
      resources: [
        R("MDN — HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML"),
        R("MDN — CSS", "https://developer.mozilla.org/en-US/docs/Web/CSS"),
        R("Tailwind CSS", "https://tailwindcss.com/docs"),
      ],
    },
  ],
  [
    /estado-global/,
    {
      when: "Cuando el estado deja de caber en un componente: caché de servidor (TanStack Query), estado global de cliente (Zustand/Redux) y estado de URL, cada uno en su capa.",
      steps: [
        "Separa: datos de servidor (React Query), estado de app (Zustand), estado local (useState), URL (search params).",
        "Deriva, no dupliques: cada dato vive en UN sitio.",
        "Invalidación por claves al mutar, no refetch global a ciegas.",
        "Persiste solo lo que debe sobrevivir a recarga (sesión, preferencias), no caché de servidor entera.",
      ],
      pitfalls: [
        "Meter datos de servidor en Redux/Zustand a mano: reinventas caché sin invalidación.",
        "useEffect para sincronizar dos stores: síntoma de que sobra una copia del estado.",
        "Keys de query inestables que impiden reutilizar la caché.",
      ],
      resources: [
        R(
          "TanStack Query",
          "https://tanstack.com/query/latest/docs/framework/react/overview",
        ),
        R("Zustand", "https://zustand.docs.pmnd.rs/"),
      ],
    },
  ],
  [
    /\bgit\b/,
    {
      when: "El control de versiones de facto: trabajo en equipo, ramas, revisión y recuperación de desastres del historial. Git bien usado guarda proyectos enteros.",
      steps: [
        "Commits pequeños y con mensaje que explique el porqué (imperativo, <72 caracteres).",
        "Ramas cortas feature/* → develop → main, PRs revisados antes de merge.",
        "Nunca reescribir historia pública (force push a main): crea revert commits.",
        "git status/diff/reflog como reflejo antes de cualquier comando destructivo.",
      ],
      pitfalls: [
        "Commit accidentales de .env/secrets: rota la credencial, no solo borres el fichero.",
        "Merge conflicts a ciegas aceptando ours/theirs sin leer.",
        "Trabajar directamente en main sin ramas: sin red de seguridad ni revisión.",
      ],
      resources: [
        R("Pro Git (libro oficial)", "https://git-scm.com/book/en/v2"),
        R("GitHub Docs", "https://docs.github.com/en"),
      ],
    },
  ],
  [
    /docker/,
    {
      when: "Cuando quieres que «en mi máquina funciona» sea reproducible en cualquier sitio: entornos idénticos, despliegues sin deriva y servicios compuestos con compose.",
      steps: [
        "Multi-stage build: imagen final con solo el runtime (node:alpine / distroless).",
        ".dockerignore siempre (node_modules, .git, .env) y capas ordenadas por frecuencia de cambio.",
        "Usuario no-root y puertos mínimos expuestos.",
        "Compose para dev local con los mismos servicios que producción.",
      ],
      pitfalls: [
        "Imagenes :latest sin pin de versión: builds irreproducibles.",
        "Secretos dentro de la imagen (quedan en capas aunque borres el fichero después).",
        "Correr como root: cualquier RCE es root en el contenedor.",
      ],
      resources: [
        R("Docker — documentación", "https://docs.docker.com/"),
        R("Kubernetes (siguiente paso)", "https://kubernetes.io/docs/home/"),
      ],
    },
  ],
  [
    /kubernetes/,
    {
      when: "Cuando tienes muchos servicios que escalar, auto-recuperar y desplegar sin downtime real: Kubernetes orquesta eso a cambio de complejidad operativa seria.",
      steps: [
        "Empieza con Deployments + Services y probes de readiness/liveness bien puestas.",
        "Recursos (requests/limits) siempre: sin ellos el scheduler hace magia negra.",
        "ConfigMaps/Secrets separados del código; secretos cifrados en destino, no en git.",
        "Ingress + TLS (cert-manager) para entrar, HPA solo cuando el tráfico lo exija.",
      ],
      pitfalls: [
        "Un solo pod para todo «para empezar»: sin réplicas no hay despliegue sin downtime.",
        "Probes mal configuradas que reinician pods sanos en bucle.",
        "Exponer el dashboard de K8s a internet sin autenticación extra.",
      ],
      resources: [
        R("Kubernetes — documentación", "https://kubernetes.io/docs/home/"),
        R("Docker (base de contenedores)", "https://docs.docker.com/"),
      ],
    },
  ],
  [
    /terraform/,
    {
      when: "Cuando la infraestructura se describe como código versionable y revisable: redes, servicios y permisos reproducibles con un plan antes de aplicar.",
      steps: [
        "Estado remoto con lock (S3+lock o backend equivalente), nunca state local en git.",
        "Módulos pequeños y reutilizables por componente (red, datos, app).",
        "plan SIEMPRE revisado antes de apply; nada de apply directo a producción.",
        "Versiona providers y usa = dentro de lo sensato (pining responsable).",
      ],
      pitfalls: [
        "State con secretos en texto plano commiteado al repo.",
        "Todo en un único fichero gigante imposible de revisar.",
        "apply sin plan: el clásico «¿quién tocó producción?» a las 3am.",
      ],
      resources: [
        R(
          "Terraform — documentación",
          "https://developer.hashicorp.com/terraform/docs",
        ),
        R("Kubernetes — documentación", "https://kubernetes.io/docs/home/"),
      ],
    },
  ],
  [
    /ci-cd/,
    {
      when: "Cuando quieres que cada push se verifique y despliegue solo: CI (tests/lint/build) + CD (entrega continua) con gates que impiden romper producción.",
      steps: [
        "Pipeline: checkout → deps cacheadas → lint → tests → build → (deploy si es main).",
        "Cachea dependencias por lockfile: sin caché, CI lento = equipo que lo ignora.",
        "Secretos solo en el almacén del CI, nunca en el repo ni en logs.",
        "Falla rápido: lo barato primero (lint/test unitario antes que E2E).",
      ],
      pitfalls: [
        "Pipelines que nadie mira porque fallan siempre: ruido = cero señal.",
        "Deploy sin rollback probado: ensaya la vuelta atrás antes de necesitarla.",
        "Credenciales con permisos de más en el workflow (least privilege).",
      ],
      resources: [
        R(
          "GitHub Actions — documentación",
          "https://docs.github.com/en/actions",
        ),
        R("Docker (artefactos)", "https://docs.docker.com/"),
      ],
    },
  ],
  [
    /monitoring/,
    {
      when: "Cuando «funciona» deja de ser suficiente: necesitas métricas, logs y trazas para saber qué pasa en producción antes de que avise un usuario.",
      steps: [
        "Las tres patas: métricas (Prometheus), logs estructurados y trazas.",
        "Alertas que despiertan por impacto (errores/latencia), no por vanidad de CPU.",
        "Dashboards por servicio: latencia p95, tasa de errores, saturación.",
        "Reten datos y coste bajo control: muestreo en trazas, niveles en logs.",
      ],
      pitfalls: [
        "Logs en texto libre imposibles de filtrar: JSON estructurado con request-id.",
        "Alertar sobre todo: fatiga de alertas y nadie mira cuando importa.",
        "Métricas de vanidad sin correlación con experiencia de usuario.",
      ],
      resources: [
        R("Prometheus — documentación", "https://prometheus.io/docs/"),
        R("Docker (instrumentar contenedores)", "https://docs.docker.com/"),
      ],
    },
  ],
  [
    /testing/,
    {
      when: "Cuando quieres refactorizar sin miedo: tests rápidos y fiables que convierten «creo que funciona» en evidencia repetible en cada commit.",
      steps: [
        "Pirámide: muchos unitarios, algunos de integración, pocos E2E críticos.",
        "Testea comportamiento público, no implementación (sobrevive al refactor).",
        "Playwright para E2E reales en navegador con selectores por rol/texto.",
        "CI ejecuta la suite en cada PR: si no está en CI, no existe.",
      ],
      pitfalls: [
        "Tests E2E frágiles por selectores CSS: usa roles y textos visibles.",
        "Mocks de todo (tests que solo prueban mocks).",
        "Flaky tests ignorados en vez de arreglados: entrenan a ignorar CI.",
      ],
      resources: [
        R("Vitest — documentación", "https://vitest.dev/guide/"),
        R("Playwright — documentación", "https://playwright.dev/docs/intro"),
      ],
    },
  ],
  [
    /rendimiento/,
    {
      when: "Cuando la web se siente lenta: Core Web Vitals (LCP, INP, CLS) son la brújula; optimizar sin medir es superstición.",
      steps: [
        "Mide primero (Lighthouse + field data) y ataca el mayor culpable (suele ser JS/imágenes).",
        "next/image y fuentes con next/font (sin layout shift de fuentes).",
        "Code-splitting y lazy-load de lo que no está above the fold.",
        "Evita waterfalls: preload/preconnect de recursos críticos y caché agresiva de estáticos.",
      ],
      pitfalls: [
        "Micro-optimizar lo que no duele mientras el bundle pesa 1MB.",
        "Animaciones con layout thrashing (propiedades que disparan reflow).",
        "Confundir laboratorio con campo: la nota Lighthouse no es la experiencia real.",
      ],
      resources: [
        R("web.dev — Aprende rendimiento", "https://web.dev/learn/"),
        R(
          "Next.js — optimización",
          "https://nextjs.org/docs/app/building-your-application/optimizing",
        ),
      ],
    },
  ],
  [
    /accesibilidad/,
    {
      when: "Siempre que haya interfaz con humanos: WCAG 2.2 es requisito legal en muchos contextos y, bien hecho, mejora la UX de todo el mundo.",
      steps: [
        "HTML semántico y orden de lectura lógico antes que cualquier ARIA.",
        "Todo interactivo alcanzable y visible con teclado, con foco claro.",
        "Contraste 4.5:1 texto normal (3:1 grande) verificado con herramienta.",
        "Errores de formulario anunciados con aria-describedby y foco al resumen.",
      ],
      pitfalls: [
        "ARIA donde bastaba un <button>: el nativo ya trae teclado y roles.",
        "Solo color para comunicar estado (rojo = error sin texto).",
        "Animaciones sin respetar prefers-reduced-motion.",
      ],
      resources: [
        R(
          "WCAG 2.2 — W3C",
          "https://www.w3.org/WAI/standards-guidelines/wcag/",
        ),
        R(
          "MDN — Accesibilidad",
          "https://developer.mozilla.org/en-US/docs/Web/Accessibility",
        ),
      ],
    },
  ],
  [
    /frontend-hosting/,
    {
      when: "Cuando tu web es estática/SSR y quieres despliegue en cada push con previews por PR: Vercel, Netlify o Cloudflare Pages resuelven eso en minutos.",
      steps: [
        "Conecta el repo y deja que cada PR tenga URL de preview para revisar antes del merge.",
        "Variables de entorno por entorno (preview ≠ producción), nunca en el código.",
        "Caché de build entre despliegues y dominios con HTTPS automático.",
        "Revisa el coste real: límites de funciones/banda de cada plan.",
      ],
      pitfalls: [
        "La misma env var secreta en preview y producción.",
        "Builds que tardan porque no hay caché de dependencias.",
        "Dominio sin redirect www↔raíz coherente (SEO duplicado).",
      ],
      resources: [
        R("Vercel — documentación", "https://vercel.com/docs"),
        R("Cloudflare Pages", "https://developers.cloudflare.com/pages/"),
        R("Netlify — documentación", "https://docs.netlify.com/"),
      ],
    },
  ],
  [
    /backend-hosting/,
    {
      when: "Cuando tu API necesita correr 24/7 con WebSockets, procesos long-running o acceso a tu propia BD: Render, Fly.io o Railway según la fricción que aceptes.",
      steps: [
        "Elige por necesidades reales: WebSockets persistentes, memoria, región, cron jobs.",
        "Health checks y despliegues con rollback rápido desde el panel.",
        "Variables de entorno fuera del repo y rotación cuando cambien manos.",
        "En free tiers cuenta el cold start: la primera petición puede tardar (útil saberlo).",
      ],
      pitfalls: [
        "Estado en memoria del proceso como única fuente de verdad (se pierde al reiniciar).",
        "Sin logs agregados: imposible depurar producción.",
        "Puerto hardcodeado en vez del que inyecta la plataforma ($PORT).",
      ],
      resources: [
        R("Render — documentación", "https://render.com/docs"),
        R("Docker (portabilidad entre hosts)", "https://docs.docker.com/"),
      ],
    },
  ],
  [
    /vscode/,
    {
      when: "Tu editor es tu cockpit: VS Code bien configurado (extensiones, settings versionados, atajos) ahorra minutos en cada tarea y unifica al equipo.",
      steps: [
        "Versiona .vscode/settings.json y extensions.json en el repo: mismo entorno para todos.",
        "Extensiones esenciales: ESLint/Prettier, GitLens, error lens, Docker, SQLTools según stack.",
        "Formato al guardar y lint como fixOnSave para no discutir estilo nunca.",
        "Perfiles de VS Code por contexto (web, datos, sistemas) si alternas stacks.",
      ],
      pitfalls: [
        "40 extensiones que se pelean entre sí (dos formateadores, dos linters).",
        "Settings locales no versionados: «en mi editor sí funciona» eterno.",
        "Atajos que pisan los del sistema operativo.",
      ],
      resources: [
        R("VS Code — documentación", "https://code.visualstudio.com/docs"),
        R("GitHub (extensiones y CLI)", "https://github.com/"),
        R("Git — libro Pro Git", "https://git-scm.com/book/en/v2"),
      ],
    },
  ],
  [
    /skills|ai-project|opencode|agentes|mcp|ollama|rag|frameworks-agentes|plugins-ia/,
    {
      when: "Cuando trabajas con agentes de IA (OpenCode, Claude, Copilot…) y quieres comportamiento consistente: contexto versionado (AGENTS.md/skills), herramientas vía MCP y modelos locales cuando toca por privacidad o coste.",
      steps: [
        "Escribe las reglas del repo en AGENTS.md/CLAUDE.md: stack, comandos, convenciones y límites.",
        "Skills pequeños y con trigger claro: un skill, una responsabilidad, ejemplos incluidos.",
        "MCP solo con los permisos mínimos: revisa qué hace cada servidor antes de conectarlo.",
        "Modelos locales (Ollama) para tareas privadas/repetitivas; la nube para razonamiento duro.",
      ],
      pitfalls: [
        "Pegarle el repo entero al prompt: contexto caro y respuestas peores (archivos curados, no volcado).",
        "MCPs de terceros sin auditar: ejecutan código con tus credenciales.",
        "Aprobar cambios del agente sin leer el diff: el agente propone, tú dispones.",
      ],
      resources: [
        R("OpenCode — documentación", "https://opencode.ai/docs"),
        R(
          "Model Context Protocol",
          "https://modelcontextprotocol.io/docs/getting-started/intro",
        ),
        R("Ollama", "https://github.com/ollama/ollama"),
        R("Anthropic — documentación", "https://docs.anthropic.com/"),
      ],
    },
  ],
];

const CATEGORY_PITFALLS: Record<string, string[]> = {
  frontend: [
    "Todo cliente por defecto: SSR/hidratación innecesaria que paga el usuario en JS.",
    "Ir de micro-optimización sin medir (LCP/INP reales primero).",
  ],
  backend: [
    "Confiar en el cliente: valida siempre en servidor.",
    "Sin índices ni paginación en listados que crecen.",
  ],
  datos: [
    "Sin índices en las columnas de filtro: seq scans garantizados.",
    "Dinero y fechas con tipos incorrectos (float, varchar).",
  ],
  devops: [
    "Secretos en el repo o en la imagen: rotar y sacar a variables de entorno.",
    "Sin rollback ensayado ni health checks.",
  ],
  ai: [
    "Contexto a lo bruto: caro, lento y peor razonado (curar archivos).",
    "Aprobar diffs del agente sin leerlos.",
  ],
  resources: [
    "Quedarse con la primera opción sin comparar límites y coste real.",
  ],
};

const CATEGORY_RESOURCES: Record<string, DeepDive["resources"]> = {
  frontend: [
    R("web.dev — rendimiento", "https://web.dev/learn/"),
    R("MDN — Web", "https://developer.mozilla.org/en-US/docs/Web"),
  ],
  backend: [
    R("Node.js — documentación", "https://nodejs.org/docs/latest/api/"),
    R("PostgreSQL", "https://www.postgresql.org/docs/"),
  ],
  datos: [
    R("PostgreSQL", "https://www.postgresql.org/docs/"),
    R("MongoDB", "https://www.mongodb.com/docs/"),
  ],
  devops: [
    R("Docker", "https://docs.docker.com/"),
    R("GitHub Docs", "https://docs.github.com/en"),
  ],
  ai: [
    R("OpenCode", "https://opencode.ai/docs"),
    R("Anthropic", "https://docs.anthropic.com/"),
  ],
  resources: [
    R("Vercel", "https://vercel.com/docs"),
    R("Cloudflare", "https://developers.cloudflare.com/"),
  ],
};

/** Información en profundidad del recurso: entrada curada o fallback desde metadatos. */
export function getDeepDive(meta: DeepMeta): DeepDive {
  const haystack =
    `${meta.slug} ${meta.title} ${(meta.tags ?? []).join(" ")}`.toLowerCase();

  for (const [pattern, entry] of ENTRIES) {
    if (pattern.test(haystack)) return entry;
  }

  const topic = meta.title.replace(/[:.].*$/, "").trim();
  const steps =
    meta.objectives && meta.objectives.length > 0
      ? meta.objectives
      : [
          `Sitúa ${topic}: qué problema resuelve y para quién.`,
          "Monta el ejemplo mínimo viable y ejecútalo.",
          "Aplica lo aprendido a un caso real propio, con test o medición.",
          "Revisa la documentación oficial y deja notas de lo que no encaja.",
        ];

  return {
    when: `Úsalo cuando necesites cubrir el objetivo de «${topic}» de forma fiable y mantenible, dentro de un flujo de trabajo que puedas repetir y medir. Si encaja en tu stack y lo puedes probar con un ejemplo pequeño, es buen candidato.`,
    steps,
    pitfalls: CATEGORY_PITFALLS[meta.categoryId ?? ""] ?? [
      "Saltarse la verificación: sin prueba pequeña reproducible todo es opinión.",
      'Ignorar los errores del principio y "arreglarlos" con parches.',
    ],
    resources: CATEGORY_RESOURCES[meta.categoryId ?? ""] ?? [
      R("MDN — Web", "https://developer.mozilla.org/en-US/docs/Web"),
    ],
  };
}
