import type { ProjectDetail } from "./projectDetails";

export const PARTIMOS_DETAIL: ProjectDetail = {
  taglineEn: "Shared expenses with groups, insights and markets",
  roleEn: "Author",
  descriptionEn: [
    "Partimos is an app to split expenses with your people without arguments: groups for flatshares, trips or big plans, expenses split equally, by percentage or by exact amounts, and automatic balances that say who owes whom and how much. Built for real use — logging an expense in two taps, seeing who owes in the group and settling up without spreadsheets — with global state in Zustand and data in Supabase with its own backend.",
    "Beyond groups, Partimos is a personal finance hub: multi-currency accounts with a converted consolidation, net worth, investments with total return, budgets with daily pace, scheduled recurring expenses, savings goals, payment calendar, drill-down statistics and an expense heatmap. Tools (calculators, converter, APR) live one tap away from home.",
    "Socially it adds friends by QR or phone, manual debts between contacts, monthly cooperative challenges, reactions and “I’ll pay you back” on expenses, group chat and a local-first assistant chat that only runs actions after your approval. Global search finds movements, goals and notes ranked by relevance.",
    "Inside: Expo 57 with React Native and Expo Router, a Node backend with its own API (auth with JWT, refresh and 2FA with no tokens in the URL), per-user AES-GCM encryption, an installable PWA with offline fallback, skeletons and an ErrorBoundary in every section, full es/en i18n and careful accessibility (44px, visible focus, Dynamic Type). It is distributed as installable Android and iOS builds and as a PWA web app served from the same code.",
    "Evolution documented with repo evidence (Partimos-App branches v1, v2, v3 and revisalo-v4, June-December 2026): from 465 commits and 67 screens in V1 to 857 commits and 95 screens in the V4 snapshot captured on December 3 — and 887 commits at the close of branch v4 on December 16 — with tests growing from 26 to 159 files. Each tab includes the real commit period, internal version (app.json), branch metrics, the changelog grouped by area and known limitations; the screenshots are real, running each version in Expo Go inside the iOS simulator with the same test account.",
  ],
  problem: [
    "Dividir gastos en grupo siempre acaba en la misma discusión: quién pagó qué, cómo se reparte y quién debe a quién. Hacerlo en hojas de cálculo o a ojo no escala a pisos, viajes y planes recurrentes, y las cuentas personales viven además en otras apps separadas de los gastos compartidos.",
    "Partimos resuelve ambas cosas en un solo producto: saldos automáticos y liquidaciones claras para los grupos, y un hub financiero personal (cuentas, patrimonio, inversiones, presupuestos y metas) sobre los mismos datos.",
  ],
  problemEn: [
    "Splitting group expenses always ends in the same argument: who paid what, how it is split and who owes whom. Doing it in spreadsheets or by eye does not scale to flatshares, trips and recurring plans, and personal finances also live in other apps, separate from shared expenses.",
    "Partimos solves both in a single product: automatic balances and clear settlements for groups, and a personal finance hub (accounts, net worth, investments, budgets and goals) on the same data.",
  ],
  features: [
    "Grupos para pisos, viajes y planes: gastos con reparto igual, por porcentaje o por cantidades exactas, y saldos automáticos (quién debe a quién y cuánto) con liquidación parcial y resto visible",
    "Detalle de grupo con actividad, miembros, agrupación de gastos por día/semana, barras de reparto por miembro, presets («míos sin liquidar»), termómetro del grupo y reto cooperativo mensual",
    "Vida social del gasto: reacciones, «te lo devuelvo» en un toque, tarjeta «Lo que pasó» con deep-link a actividad y chat por grupo",
    "Amigos por QR o teléfono, deudas manuales entre contactos con emparejamiento por teléfono e invitaciones por enlace",
    "Finanzas personales: cuentas multimoneda con consolidado convertido, patrimonio neto (vista Cuaderno), inversiones con retorno total y operaciones, presupuestos con ritmo diario y proyección, gastos recurrentes programados, transferencias programadas, metas de ahorro, calendario de pagos, conciliación y evolución a 30 días",
    "Estadísticas con drill-down, mapa de calor del gasto, puntuación de salud financiera, cierre de mes guiado y resumen mensual (monthDigest) para compartir",
    "Herramientas en un toque desde el inicio: calculadoras, conversor de moneda, TAE con disclaimer, categorías, informes y exportación/importación CSV con auto-mapeo",
    "Asistente con chat local-first que solo ejecuta acciones tras aprobación explícita, y búsqueda global con ranking por relevancia (movimientos, metas y notas)",
    "Seguridad y plataforma: 2FA, PIN y biometría, cifrado AES-GCM por usuario, PWA instalable con fallback offline, widgets de Android con datos reales y push en vivo",
  ],
  featuresEn: [
    "Groups for flatshares, trips and plans: expenses split equally, by percentage or exact amounts, and automatic balances (who owes whom and how much) with partial settlement and visible remainder",
    "Group detail with activity, members, expenses grouped by day/week, per-member split bars, presets (“mine unsettled”), group thermometer and monthly cooperative challenge",
    "Social expense life: reactions, one-tap “I’ll pay you back”, a “What happened” card deep-linking to activity and group chat",
    "Friends by QR or phone, manual debts between contacts with phone matching, and invite links",
    "Personal finance: multi-currency accounts with converted consolidation, net worth (Ledger view), investments with total return and operations, budgets with daily pace and projection, scheduled recurring expenses, scheduled transfers, savings goals, payment calendar, reconciliation and 30-day evolution",
    "Drill-down statistics, expense heatmap, financial health score, guided month-end close and monthly digest (monthDigest) to share",
    "Tools one tap from home: calculators, currency converter, APR with disclaimer, categories, reports and CSV import/export with auto-mapping",
    "Local-first assistant chat that only runs actions after explicit approval, and global search ranked by relevance (movements, goals and notes)",
    "Security and platform: 2FA, PIN and biometrics, per-user AES-GCM encryption, installable PWA with offline fallback, Android widgets with real data and live push",
  ],
  architecture: [
    "App Expo 57 con React Native 0.86, React 19 y Expo Router (rutas tipadas) en TypeScript; estado global en Zustand y datos en Supabase con backend Node propio (API con JWT, refresh proactivo y 2FA sin tokens en la URL, fail-closed).",
    "El mismo código sirve móvil (builds instalables Android/iOS) y PWA web instalable con service worker y fallback offline; widgets de Android funcionales con datos reales.",
    "Organización por features (`src/features`: finance, groups, home, friends, investments, notifications… sobre `src/app` con 95 rutas en V3/V4), evolución documentada por ramas del repo (v1, v2, v3, revisalo-v4/v4) con métricas por rama.",
    "Sistema de diseño propio migrado a tokens monocromos con acento único en V4, fijado por test de contrato; i18n completo ES/EN y accesibilidad cuidada (44px, foco visible, Dynamic Type, tintes AA verificados).",
  ],
  architectureEn: [
    "Expo 57 app with React Native 0.86, React 19 and Expo Router (typed routes) in TypeScript; global state in Zustand and data in Supabase with its own Node backend (API with JWT, proactive refresh and 2FA with no tokens in the URL, fail-closed).",
    "The same code serves mobile (installable Android/iOS builds) and an installable web PWA with a service worker and offline fallback; functional Android widgets with real data.",
    "Feature-based organization (`src/features`: finance, groups, home, friends, investments, notifications… over `src/app` with 95 routes in V3/V4), with evolution documented by repo branches (v1, v2, v3, revisalo-v4/v4) including per-branch metrics.",
    "A custom design system migrated to monochrome tokens with a single accent in V4, pinned by a contract test; full ES/EN i18n and careful accessibility (44px, visible focus, Dynamic Type, verified AA tints).",
  ],
  decisions: [
    "Estado global sencillo (Zustand) frente a arquitecturas heroicas: con tres pantallas calientes, un store directo gana a capas de abstracción.",
    "Datos reales antes que maqueta: la home de V2 obligó a quitar cada texto hardcodeado y el producto ganó claridad.",
    "Rediseño por tokens + test de contrato (V4): cambiar toda la identidad sin tocar pantalla a pantalla y fijar los defaults para que no se desvíen.",
    "Asistente con aprobación explícita: el chat local-first propone y solo ejecuta tras el OK del usuario.",
    "Offline-first con frescura visible: caché por sección con reintento, skeletons que conservan la forma y ErrorBoundary con pantalla de diagnóstico en vez de pantallas en blanco.",
  ],
  decisionsEn: [
    "Simple global state (Zustand) over heroic architectures: with three hot screens, a direct store beats abstraction layers.",
    "Real data before mockups: the V2 home forced removing every hard-coded text and the product gained clarity.",
    "Token-based redesign + contract test (V4): change the whole identity without touching screen by screen, and pin the defaults so they cannot drift.",
    "Assistant with explicit approval: the local-first chat proposes and only runs actions after the user's OK.",
    "Offline-first with visible freshness: per-section cache with retry, shape-preserving skeletons and an ErrorBoundary with a diagnostics screen instead of blank screens.",
  ],
  challenges: [
    {
      title: "Bucle de navegación welcome/login en V3",
      problem:
        "Al ejecutar V3 en Expo Go (dev), el guard oscilaba entre bienvenida y login («Maximum update depth exceeded») y bloqueaba el acceso a la pantalla de login.",
      resolution:
        "En la rama v4 la bienvenida pasó a ser una ruta real sin desmontar el Stack, cerrando el bucle; la primera captura de V3 es la bienvenida por este bug documentado.",
    },
    {
      title: "Cumplimiento para publicar en tiendas (V2)",
      problem:
        "Publicar exigía consentimiento en el registro, borrado público de cuenta, disclaimer financiero, reporte de contenido (UGC) y disclaimer en la calculadora TAE.",
      resolution:
        "Capa `play` completa en V2 (consentimiento, borrado de cuenta, disclaimers y reporte UGC) integrada sin romper el flujo de registro ni las herramientas financieras.",
    },
    {
      title: "Deriva visual en 95 pantallas",
      problem:
        "Con decenas de pantallas, los defaults de diseño (fuentes, radios, movimiento) divergen pantalla a pantalla si no se fijan.",
      resolution:
        "Rediseño por tokens en V4 (monocromo + acento rojo #D71921 + geometría pill, presets de movimiento 150/200/300 ms) más un test de contrato que fija los defaults.",
    },
  ],
  challengesEn: [
    {
      title: "Welcome/login navigation loop in V3",
      problem:
        "Running V3 in Expo Go (dev), the guard oscillated between welcome and login (“Maximum update depth exceeded”) and blocked access to the login screen.",
      resolution:
        "On branch v4 the welcome screen became a real route without unmounting the Stack, closing the loop; V3's first screenshot is the welcome screen because of this documented bug.",
    },
    {
      title: "Store publication compliance (V2)",
      problem:
        "Publishing required registration consent, public account deletion, a financial disclaimer, content reporting (UGC) and a disclaimer on the APR calculator.",
      resolution:
        "A complete `play` layer in V2 (consent, account deletion, disclaimers and UGC reporting) integrated without breaking the sign-up flow or financial tools.",
    },
    {
      title: "Visual drift across 95 screens",
      problem:
        "With dozens of screens, design defaults (fonts, radii, motion) diverge screen by screen if they are not pinned.",
      resolution:
        "A token-based V4 redesign (monochrome + red accent #D71921 + pill geometry, 150/200/300 ms motion presets) plus a contract test pinning the defaults.",
    },
  ],
  lessonsEn: [
    "Shipping real builds early (even in v1) teaches more than debating design in the abstract.",
    "Simple global state (Zustand) beats heroic architecture when the app has three hot screens.",
    "Real data before mockups: the V2 home forced removing every hard-coded text and the product gained clarity.",
    "A token redesign + contract test (V4) changes the whole app without touching screen by screen.",
    "The navigation guard must be idempotent: a redirect oscillating between welcome and login blocks the access screen.",
    "Offline-first with visible freshness: per-section cache with retry and shape-preserving skeletons avoid blank screens.",
    "Measuring each jump (commits, routes, tests) turns “a lot was done” into reviewable evidence: V3's 368 commits were not volume, but opening chat, contacts, admin and finance at once while the suite grew from 44 to 154 files.",
    "A design contract test costs one file and saves years of visual drift: V4's defaults (mono figures, pill, single accent) were pinned by machine, not by memory.",
  ],
  versionsEn: {
    V1: {
      title: "The complete base (app 0.3.7)",
      motivation:
        "First complete version of Partimos: the shared-expenses core working end to end, still with the original violet visual language. Started on June 24, 2026 from an Expo/HeroUI template with the main sprint in September (453 of its 465 commits), closing on September 25 as app 0.3.7 with the whole product already navigable: groups, finance, investments, tools and web/PWA publishing from the same code.",
      sections: [
        {
          heading: "Technical base and start",
          items: [
            "Project created on 2026-06-24 (initial commit from create-heroui-native-app): Expo ~57.0.23, React Native 0.86.3, React 19.2.3, Expo Router ^57 with typedRoutes enabled and 15 Expo plugins (notifications, secure-store, biometric and Apple authentication, violet splash #F5F3FF)",
            "Own Theme Engine and Design System from day one (“Theme Engine + Design System foundation” and a full screen rebuild), Zustand ^5 global state and Supabase ^2.108 data with its own Node backend",
            "Still-monolithic architecture in src/app (67 route files, no feature extraction except groups, investments and notifications)",
          ],
        },
        {
          heading: "Auth, security and session",
          items: [
            "Auth with Supabase + own backend: persistent session, proactive refresh with multi-tab lock and crash-safe store, registration/forgot steppers and two-step verification (2FA) on its own screen",
            "Protected quick access: PIN lock (pin-lock) and biometrics with expo-secure-store/expo-local-authentication; complete-profile after sign-up",
            "Localized login es/en with visible password toggle and a full access-flow redesign in this phase",
          ],
        },
        {
          heading: "Groups and shared expenses (the core)",
          items: [
            "Groups, shared expenses and automatic balances end to end: create a group, add an expense, split it (equal, by percentage or exact amounts) and settle who owes whom without spreadsheets",
            "Group detail with members, activity and expenses; QR (scan-qr) and receipt (scan-receipt) scanning, split and tip-split as expense-flow tools",
            "Friends with QR codes, integrated notifications and group activity reminders",
          ],
        },
        {
          heading: "Personal finance and investments",
          items: [
            "Full finance: own accounts with sparklines, a 30-colour palette and universal CSV import with auto-mapping, cards and categories",
            "Payment calendar, expense heatmap and financial health score with monthly trend; budgets, goals, recurring expenses and subscriptions already present as routes",
            "Investments inside the backend: total-return hero, contributed cost and operations in detail and list; unified preferences with deduplication, anti-zero guard and 8-decimal quantity parsing",
            "Net worth summing accounts and investments with their breakdown, with the same total visible in the accounts widget",
          ],
        },
        {
          heading: "Tools, platform and quality",
          items: [
            "Tools v2: hub of 19 screens with pinnable highlights, recents, favourites and drafts; currency converter, monthly reports and CSV export",
            "PWA present since V1 (pwa scope in 10 commits) from the same codebase as mobile; functional Android widgets with real data, live push and tap-to-open",
            "Safety net: global ErrorBoundary with retry, a Connection Status screen to diagnose missing data, 17 lazy fonts (loaded on selection, zero startup cost) and a visual canon with critical accessibility",
            "Measured quality: 26 test files, transversal es/en i18n (10 commits with i18n scope) and installable Android and iOS builds",
          ],
        },
      ],
      notes: [
        "Closing snapshot: branch v1, last commit on 2026-09-25 (“Subida”); the internal app is 0.3.7 from app.json.",
        "Original visual identity: violet #7C3AED in notifications and splash #F5F3FF — the direct contrast with V4's monochrome/red is visible comparing the screenshots.",
        "This tab's screenshots were taken running branch v1 in Expo Go (iOS simulator, SDK 57) with a test account, not from the distribution binary.",
      ],
      imagesCaption:
        "Real screenshots in Expo Go · iOS simulator (same test account across all versions): access, home, groups and group detail",
    },
    V2: {
      title: "Premium home and personal finance",
      motivation:
        "Home becomes a hub: the month's balance in a three-page carousel and tools one tap away, with the compliance layer publishing requires. A short, surgical jump over V1 (21 commits, 16 of them home-scoped) between September 25 and October 16, 2026: the home screen is rebuilt twice (clean Home 5.0 → premium Home 6.0) and the app goes from 0.3.7 to 0.4.0 adding consent, account deletion and store-required disclaimers.",
      sections: [
        {
          heading: "Premium home (the focus of the jump)",
          items: [
            "Two full iterations: first “Home 5.0 clean minimal + Notifs 2.0”, then “Home 6.0 premium complete with real data”, culminating in the home screen's full visual pass",
            "Monthly spend carousel in 3 pages (pace, split and projection) with a compact monthly-net chip and a period dropdown selector",
            "Two-tone income/expense chart in the balance, more compact figures and a simple greeting with the name, no duplicated titles or the “Your style” section",
            "Tool grid, visible savings goals on home and real data across the whole screen: every hard-coded text or symbol removed, verified commit by commit",
          ],
        },
        {
          heading: "Publishing compliance (Play)",
          items: [
            "Registration consent, public account deletion, financial disclaimer and content reporting (UGC): the legal layer stores require, in two `play`-scoped commits",
            "APR calculator with a visible informative disclaimer, so no savings figure reads as financial advice",
          ],
        },
        {
          heading: "16 new screens and modularization",
          items: [
            "New routes: “More” tab, quick expense add (quick-add and add-expense), expense detail, group members, loans, annual report, card import, onboarding, welcome, global search, settings, shortcuts, statistics, privacy dashboard and savings goals",
            "First big domain refactor: from 3 folders in src/features to 14 (admin, finance, friends, groups, help, home, investments, legal, notifications, notifs, profile, social, tools, widgets), extracting home to features/home",
            "The repo grows from 742 to 988 files and the star screen now organizes 83 routes, although the groups core is barely touched: V2 is a presentation-and-compliance jump, not an engine one",
          ],
        },
        {
          heading: "Quality and dependencies",
          items: [
            "Tests: from 26 to 44 files (+18 in the jump), covering the new home and added flows",
            "Dependencies: 87 → 89 (expo-linear-gradient and @babel/preset-react added) with minor aligned bumps of expo-notifications, expo-widgets, expo-camera and expo-image-picker within SDK 57",
            "Internal version: 0.3.7 → 0.4.0 in app.json, keeping the 15 Expo plugins and V1's violet splash",
          ],
        },
      ],
      notes: [
        "Branch close: 2026-10-16 with the APR calculator disclaimer; includes a “current work from main” snapshot integrating feat/home-premium-6.0.",
        "The V1→V2 diff is large in files (543) due to the features reorganization, but the functional jump concentrates on home and compliance: only 21 own commits.",
        "Real screenshots in Expo Go (iOS simulator, SDK 57) running branch v2 with the same test account as V1.",
      ],
      imagesCaption:
        "Real screenshots in Expo Go · iOS simulator (same test account across all versions): access, home, groups and group detail",
    },
    V3: {
      title: "Assistant, contacts and finance in two views",
      motivation:
        "The big jump (368 commits): Partimos stops being only groups and becomes the personal finance hub, assistant included. Almost all the work happens in November 2026 (361 commits; closing on the 26th): groups deep-dive with chat and partial settlement, two-view finance with net worth, contacts with manual debts, a full admin panel, hardened security (OAuth with no tokens in the URL, Sentry) and a quadrupled test suite. It is the version defining today's product.",
      sections: [
        {
          heading: "Groups deep-dive (32 commits scoped to groups)",
          items: [
            "Grouping expenses by day or week, per-member split bars, partial settlement with visible remainder and “mine unsettled” presets on the group detail",
            "Group thermometer rewarding contributing and settling; monthly cooperative challenge with live bar and karma league (new karma-league route)",
            "Social expense life: meaningful reactions, one-tap “I’ll pay you back” and a “What happened” card deep-linking to activity",
            "Group chat as its own route (grupos/[id]/chat, 6 chat commits) and token invite links (invite/[token])",
          ],
        },
        {
          heading: "Finance: personal hub in two views",
          items: [
            "Finance reorganized into 2 views with the hub extracted to features/finance; multi-currency accounts with consolidation converted to the base currency",
            "Net worth as its own screen (patrimonio) with a Ledger view (LedgerRow with entry number, rules and signatures) and an editorial NumericHero",
            "Budgets with daily pace and close projection; category patterns with suggestions when adding an expense and one-tap frequent templates",
            "Scheduled transfers with destination, movement reconciliation and 30-day account evolution; guided month-end close, monthly executive summary (monthDigest) and a shareable notebook-style month card",
            "Total balance redesigned from scratch with its own identity and unified between home and finance (BalanceHero), after several solid/metallic hero iterations recorded in history",
          ],
        },
        {
          heading: "Contacts, search and assistant",
          items: [
            "Contacts: manual debts between people with phone matching (new contacts and debts routes) and public user profile (user/[id])",
            "Global search ranked by relevance over goals, notes and movements, with memory and context in tools",
            "Assistant with local-first chat: it proposes actions and only runs them after your explicit approval, with a floating header and quick actions in the input (assistant route)",
          ],
        },
        {
          heading: "Admin and platform security",
          items: [
            "Full admin panel (20 admin-scoped commits): from 5 to 11 screens — apikeys, audit, contact, friendships, service health and notifications — on top of the previous users, groups and analytics",
            "Security interception: OAuth with no tokens in the URL and fail-closed HTTP; exports blocked while revalidating the session and loading veils after content",
            "Dependencies: 89 → 93 with Sentry (@sentry/react-native), expo-calendar, expo-image and expo-video; Expo plugins 15 → 19 and splash background #F4F3EF (violet startup gone)",
            "Reinforced PWA with service worker, offline fallback with a visible sync banner and push; live password rules with ticks on sign-up and reset, a single 48px AppInput and per-field error feedback",
          ],
        },
        {
          heading: "Design and quality",
          items: [
            "Refined visual system: verified AA tints (20×4 matrix), a custom SVG set in finance and bubble/reveal transitions between balance and report with no flashing refreshes",
            "Tests: from 44 to 154 files (+111 in the jump), the project's biggest suite expansion, covering finance, groups, assistant and forms",
            "The repo reaches 95 routes and 1,098 files keeping Expo 57/React Native 0.86: the jump is product and coverage, not framework",
          ],
        },
      ],
      notes: [
        "Branch close: 2026-11-26 (“usability improvements in forms and error feedback”). Note: app.json stays at 0.4.0 throughout the jump — the internal version did not rise even though the product did.",
        "First screenshot of this tab: the welcome screen, not login. Running V3 in Expo Go (dev), the navigation guard oscillated between welcome and login (“Maximum update depth exceeded”, expo-router) and blocked access; the rest of the screenshots are real with the same test account. A real branch bug, fixed later on branch v4 (welcome as a real route without unmounting the Stack).",
        "Global search was born as a route in V2; in V3 it gains relevance ranking and context in tools.",
      ],
      imagesCaption:
        "Real screenshots in Expo Go · iOS simulator (same test account across all versions): welcome, home, groups and group detail",
    },
    V4: {
      title: "Redesign: monochrome tokens, red accent and pill",
      motivation:
        "The identity sharpens: out with violet and blue, in with monochrome with a single red accent (#D71921) and pill geometry on buttons and cards. The captured snapshot (branch revisalo-v4, December 3, 2026) is just 3 commits over V3 — precisely because the change is token-level, not screen by screen — and branch v4 kept polishing until December 16 (887 commits) with an accessibility audit, the expo-image migration and render tests, changes documented below that do not appear in the screenshots.",
      changes: [
        "Monochrome tokens with red accent #D71921 across the whole app",
        "Pill geometry on controls and surfaces",
        "Technical defaults: mono figures, real bold and motion presets",
        "Contract test pinning the design defaults so they cannot drift",
        "Monochrome palette with a single accent (red #D71921) consistently applied on buttons, tabs, badges and charts",
        "Technical typography: figures in mono font, real bold and editorial scale on headings and balances",
        "Shared motion presets (150/200/300 ms) so the whole app feels the same",
      ],
      sections: [
        {
          heading: "Token redesign (December 3 snapshot)",
          items: [
            "Monochrome tokens with a single red accent #D71921 consistently applied on buttons, tabs, badges and charts: out with V1's violet and V3's blues (the splash goes from #F4F3EF to white #FFFFFF)",
            "Pill geometry on controls and surfaces (buttons and cards with full radius) as the single shape language across the app",
            "Just 23 files in the captured V3→V4 diff (547 insertions): the whole change lives in the token layer, without touching screens one by one",
          ],
        },
        {
          heading: "Technical defaults",
          items: [
            "Technical typography: figures in mono font, real bold and an editorial scale on headings and balances (“Technical-style defaults: mono figures, real bold and motion presets”)",
            "Shared 150/200/300 ms motion presets so the whole app feels the same to the touch",
            "Contract test pinning the design defaults (“Contract test: pins the v3 design defaults”) so the visual system cannot drift over time; the suite goes from 154 to 155 files in the snapshot",
          ],
        },
        {
          heading: "Later polish on branch v4 (Dec 4-16, not in screenshots)",
          items: [
            "Global accessibility audit: roles/labels with 44pt targets, live regions, focus on sheets, Dynamic Type at 130%, respect for the system reduce-motion setting and verified paper contrast",
            "Full migration to expo-image (out with the last React Native Images, resizeMode → contentFit) and RNTL render tests with jest-expo and native mocks, with the CI workflow pending the repo's workflows permission (debt documented in the history itself)",
            "Group widget in Finance with its own service registration and catalogue; annual PDF with an editorial cover and visual summary, normalizing the backend camelCase contract that rendered NaN",
            "Real-usage fixes: welcome as a real route without unmounting the Stack (closing the V3 navigation loop), the original bottom bar with notch-centred shadow, compact header with scroll shading, duplicated group-expense counter, decorative circles to squircle and soft token shadows with no red glow",
          ],
        },
      ],
      notes: [
        "This tab's screenshots are from the revisalo-v4 snapshot (2026-12-03, 857 commits) running in Expo Go (iOS simulator, SDK 57). The 30 later commits on branch v4 (closing 2026-12-16, 887 commits, 159 tests) are documented in the last section but do not appear in the images.",
        "Screenshots taken in Expo Go dev mode: the Expo 57 web production bundle showed a lazy-chunks error (“Unable to determine the production URL… 'location' variable is not defined”) when trying to capture the build; on native, V4 login did run and was captured with the same test account.",
        "The internal version stays at 0.4.0 (app.json): V4 is an identity-and-polish change over V3's product, with no version bump and no new routes (95 in both).",
      ],
      imagesCaption:
        "Real screenshots in Expo Go · iOS simulator (same test account across all versions): access, home, groups and group detail",
    },
  },
};
