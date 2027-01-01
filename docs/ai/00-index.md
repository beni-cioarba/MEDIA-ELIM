# 00 · Índice y mapa del repositorio

> Shard de arranque. Si algo no está aquí, está en el shard que se indica.
> Coste aproximado de lectura: ~1,5 KB.

## Mapa de carpetas

```
src/styles/                 ⭐ Design system global (nivel app)
  _tokens.scss              Primitivas: paletas, escalas, breakpoints (Sass)
  _semantic.scss            Emite las variables CSS `--c-*`, `--sp-*`, `--fs-*`…
  _mixins.scss              from()/until(), focus-ring, surface, container…
  _theme.scss               Tema de Angular Material (M3: `mat.theme` + overrides navy/oro)
  _base.scss                Reset y estilos de elemento
  _utilities.scss           Utilidades `u-*` (conjunto cerrado)
  _material-overrides.scss  Ajustes de marca para overlays de Material
  _ds.scss                  Barril público: `@use 'ds' as *;`
src/app/
  app.component.ts          Raíz: sólo <router-outlet>
  app.config.ts             Providers globales (zoneless, router, i18n, SW, errores)
  app.config.server.ts      Prerender del build: rutas del servidor, sin red
  app.routes.server.ts      Qué se prerenderiza (derivado de `data.prerender`)
  app.routes.ts             `MODULES`: una línea por módulo (sin maqueta → maqueta → 404)
  layout/                   ⭐ Envoltorio reutilizable de la web pública
    main-layout/            Shell: nav + <router-outlet> + pie + dock
    top-nav/                Barra superior + `nav-panel` (mega-menú de escritorio, diferido)
    search/                 Buscador: botón (eager), lanzador y diálogo (diferido) — `78-search.md`
    mobile-nav/             Drawer móvil (diferido, cdkTrapFocus, marcas vivas)
    install-invite/         Aviso e icono de cabecera para instalar (teléfono y tableta, diferidos) — `79-install.md`
    tab-bar/                Barra de pestañas inferior (< lg): una pestaña por bloque de MAIN_NAV
  core/
    church.config.ts        ⭐ Tipos + identidad (canales, contacto, ubicación, donativos); reúne `content/` en `CHURCH_CONFIG`
    content/                ⭐ Contenido por dominio: `announcements` · `events` · `weekly` · `gallery` · `photos` (`*.content.ts`)
    site.ts                 URL pública canónica (`PUBLIC_URL`): la usa el arranque (SEO)
    legal.config.ts         Datos de `/legal` y servicios de terceros declarados
    leadership.config.ts    ⭐ Organigrama: personas, cargos y departamentos
    leadership-profiles.config.ts ⭐ Quién tiene perfil `/conducere/<id>` (`PERSON_PROFILES`) y su biografía (opcional)
    bible-reading.config.ts GENERADO por scripts/import-bible-plan.py desde el Excel del plan de lectura
    family-prayer.config.ts ⭐ Familias por las que se ora cada semana (una entrada por domingo)
    prayer-causes.config.ts ⭐ Cauzele Bisericii Elim: lista vigente de causas de oración
    people/                 Vínculos de personas: `person-activity.ts` reúne lo de cada una para su perfil — `83-person-links.md`
    sermons/                ⭐ Predici: un JSON por programa (`data/`), modelo y el índice generado — `82-predici.md`
    impreuna/               ⭐ Proiectul Împreună: plan generado (`data/`), lógica pura, servicio — `32-impreuna.md`
    bible/                  Motor bíblico de toda la web: libros, pasajes (+ textos en rumano), bible.com/audio, app Biblia, versículos — `32-impreuna.md` «Citirea zilei»
    push/                   Web push por temas (OneSignal bajo demanda; hoy la amintire de Împreună) — `32-impreuna.md` § 7
    faq.config.ts           ⭐ Întrebări frecvente: temas, preguntas y enlaces de toda la web — `80-faq.md`
    guests.config.ts        ⭐ Invitați: anfitriones, departamentos, qué preguntas y anclas de `/invitati`
    talent-contest.config.ts ⭐ Talantul în Negoț: la edición del concurso (fases, examen, recursos, web oficial)
    talent-contest.categories.ts   Talantul în Negoț: libros y versículos por categoría (sólo lo carga la página)
    departments.config.ts   ⭐ Departamente: estructura de cada uno + URL de ADM-TINERET (sólo en el pie)
    meeting-programs.config.ts ⭐ Tema de cada noche de las reuniones fijas (calendario de tineret, copiado a mano)
    social-link.model.ts    Modelo de red social
    presentation.service.ts Fullscreen real + fallback CSS simulado
    youtube.service.ts      Directo y últimas emisiones (JSON estático + API)
    i18n/                   Loader de traducciones embebidas (0 HTTP)
    presentation/blocks.ts  ⭐ Registro de bloques proyectables: orden, título, duración, regla automática
    install/                Instalar la app: detector, censo anónimo, calendario de avisos, pasos por navegador, manifiesto por idioma — `79-install.md`
    search/                 Motor y contrato del buscador; cada módulo aporta su `<x>.search.ts` — `78-search.md`
    modules/                Modelo de módulo (`definePages`) y `pageRoute`
    navigation/             ⭐ Rutas con nombre y árbol de menú
      app-paths.ts          APP_PATHS, slugs de bloque, blockPath()
      nav.model.ts          NavItem + type guards
      navigation.config.ts  MAIN_NAV (única fuente del menú; los grupos llevan `path` = su portada)
      nav-summary.service.ts Resumen vivo de cada entrada (portadas de sección y cajón)
    state/
      ui.store.ts           SignalStore de UI (drawer, menús, scroll)
    ui/
      icon-name.ts          Unión de nombres de icono permitidos
      icon-registry.ts      catálogo de iconos: iconShape() → SVG de app-icon
    errors/                 `AppErrorHandler` (destino de todo error no recogido), `isChunkLoadError`, `StaleBuildRecovery`
    util/
      iso-date.ts                    parseIsoDate / startOfDay para fechas `YYYY-MM-DD`
      auto-reload.ts                 Tope común de recargas automáticas (PWA y chunks caducados)
      poster-thumb.ts                Miniatura de un cartel (`-thumb.webp`, la genera `npm run posters`)
    services/
      clock.service.ts               Reloj reactivo + visibilidad de pestaña
      schedule.service.ts            Programa semanal + eventos futuros derivados
      announcements.service.ts       ⭐ Anuncios vigentes (por fecha de caducidad)
      bible-reading.service.ts       Semana del plan de lectura que toca anunciar (la que contiene mañana)
      family-prayer.service.ts       Semana de familias que toca (misma regla), archivo y vistas
      prayer-causes.service.ts       Causas por nombre / por intención
      talent-contest.service.ts      Talantul în Negoț: fases con estado y cuenta atrás
      presentation-blocks.service.ts ⭐ Qué bloques se proyectan (auto/manual) y sus diapositivas
      presentation-display.service.ts QR visible / tamaño del QR / duración por bloque
      presentation-sync.service.ts   ⭐ Canal entre ventanas: elección de líder, estado, órdenes
      projection-window.service.ts   Detecta pantallas y abre/controla una ventana de proyección por pantalla
      carousel.service.ts            Motor del carrusel: plazos (un setTimeout), pausa; nada por fotograma
      calendar.service.ts            Generación de .ics / webcal / Google Calendar
      language.service.ts            ES/RO + persistencia
      logger.service.ts              Log con ámbito (`.prefix('youtube')`)
      pwa-update.service.ts          Auto-actualización del Service Worker
      seo.service.ts / AppTitleStrategy  Título y meta por ruta
  features/                 Un módulo por carpeta: `<x>.pages.ts` (páginas, datos puros) + `<x>.routes.ts`; `public/` = su API para otras features (`10-architecture.md`)
    not-found/              Página «no encontrada» (ruta comodín `**`; secciones derivadas de `MAIN_NAV`)
    home/                   Portada pública (hero, avisos, «Când ne întâlnim» + semana de lectura `bible-week/`, eventos, Împreună `impreuna-teaser/`, bienvenida…)
    nav-hub/                Portada de sección de cada grupo (`/biserica`, `/program`, `/multimedia`)
    about/                  Quiénes somos (historia, pilares, credo, 1ª visita)
    sermons/                ⭐ Predici: lista `/predici` y página por mensaje con vídeo e índice de minutos — `82-predici.md`
    impreuna/               ⭐ Proiectul Împreună: hoy/día, plan por meses, hoja A4 (`/impreuna/tipar`) — `32-impreuna.md`
    guests/                 ⭐ Invitați: bienvenida fuera del menú (`/invitati`) + hoja del QR (`/invitati/qr`) — `33-guests.md`
    faq/                    ⭐ Întrebări frecvente: página + `public/` (lista desplegable y franja de la portada) — `80-faq.md`
    credo/                  Mărturisirea de credință (30 artículos + pack i18n)
    leadership/             Índice del organigrama + `person-profile/` (perfil `/conducere/<id>`)
    announcements/          ⭐ Anunțuri: página `/anunturi[/:id]` + tarjeta única (web y proyección)
    family-prayer/          ⭐ Rugăciune pentru familii: página, resumen, ficha, foto entera, acceso desde anuncios
    prayer-causes/          ⭐ Cauzele Bisericii Elim: página + tablero (web y proyección)
    talent-contest/         ⭐ Talantul în Negoț: página para participantes + selector de categoría
    baptisms/               ⭐ Botezuri: registro de bautismos, carrusel de candidatos y perfil (`34-baptisms.md`)
    departments/            ⭐ Departamente: portada `/departamente` + página por departamento + invitación a la masa de tineret
    presenter/              ⭐ Panel de control (`/media/control`, sin shell). Consola: `ui-dense ui-dark`
    styleguide/             ⭐ Guía de estilos viva (`/stil`): tokens, primitivas `ui-*` y patrones
    stage/                  ⭐ Escenario proyectable (.stage) + `projection/` (ventana `/media/ecran[?rol=preview]`, sin shell)
      stage.component.*     Marca, carrusel, QR, controles
      blocks/               Un componente por bloque proyectable
        announcement-block/ bible-block/    socials-block/  streams-block/
        gallery-block/      weekly-block/   upcoming-block/ location-block/
      styles/               Tokens, responsive (web) y proyección (`_projection.scss`)
  shared/                   Componentes reutilizables y "tontos"
    brand-logo/             ⭐ Wordmark ELIM: la única marca de la iglesia en la UI; carpeta autocontenida + README (hoja de marca)
    ineb-logo/              ⭐ Marca INEB en SVG, carpeta autocontenida + README (hoja de marca)
    icon/ social-icon/ lang-switcher/ qr-panel/ footer/ share-button/
    floating-actions/ calendar-sync-button/ presentation-settings/
    page-section/ hero-carousel/ card-carousel/
    doc-toc/                ⭐ Índice lateral con seguimiento del apartado activo (documentos largos)
    viewer/                 ⭐ Visor documental (imagen/PDF/vídeo/texto) + galería + `[appViewable]` — `49-viewer.md`
    styles/                 Parciales SCSS compartidos (botones, page-hero, hero-content: contenido del carrusel de portada)
src/assets/i18n/{es,ro}.json  ⭐ Todos los textos visibles
src/assets/pwa/               Icono de la app generado (no editar a mano: `npm run pwa:icons`); `install/` = láminas de instalación (`npm run pwa:install`)
scripts/                      Utilidades Node (imágenes, icono de la app, YouTube, `sync-impreuna.mjs`, `impreuna-push.mjs`, `generate-bible-verses.mjs`)
  lib/brand-symbol.mjs        ⭐ Símbolo vectorial del icono de la app y carpeta con versión
  assets-src/emblema-elim.png Sello institucional, referencia del dibujo (no se publica)
.github/workflows/            Deploy a Pages + cron de datos de YouTube + aviso diario de Împreună (`impreuna-push.yml`)
src/push/onesignal/           Service worker de OneSignal (ámbito propio `/push/onesignal/`, asset de angular.json)
```

## Dónde tocar según la petición

| Petición típica                                     | Fichero(s)                                              |
| --------------------------------------------------- | ------------------------------------------------------- |
| «¿Qué falta?» · «¿Cómo seguimos?» · retomar algo de otra sesión | `docs/ai/90-pendientes.md` (tablero único; cada fila enlaza su shard) |
| «Añade / retira un anuncio (anunț)»                 | `docs/ai/35-announcements.md` → `core/content/announcements.content.ts` |
| «Proiectul Împreună» · «lectura / vídeo del día del Cult» · «plan 2027» · «proyectar la semana del proyecto» | `docs/ai/32-impreuna.md` → `npm run impreuna:sync` (vídeos y lecturas; lo hace cada deploy) · 2027 va día a día: «Identificar el plan de 2027» y «Edición nueva» en § 4 · diapositiva `impreuna` (apagada por defecto desde el 15/11/2026; se enciende en el panel) · tema del ayuno del primer jueves → `IMPREUNA_FASTING_THEMES` · **aviso de las 08:00** (activar OneSignal, probar, `dry-run`) → § 7 |
| «Página para los que vienen por primera vez» · «QR de bienvenida» · «imprimir el QR» | `docs/ai/33-guests.md` → `/invitati`, `/invitati/qr`, `core/guests.config.ts` |
| «Añade la predicación de este programa» · «predica / îndemn de tal culto» | `docs/ai/82-predici.md` → `npm run predici:extract -- <url>` + `core/sermons/data/<fecha>-<slujba>.json` + `npm run predici:index` |
| «Vincula a esta persona» · «que su perfil muestre lo suyo» · «el nombre no enlaza» | `docs/ai/83-person-links.md` → `PersonId` en la fuente + `PERSON_PROFILES` + `core/people/person-activity.ts` |
| «Un directo salió partido en dos» | Nada que hacer: se unen solos por título (`core/youtube-parts.ts`) — `docs/ai/50-build-deploy.md` → «Datos de YouTube» |
| «Añade / cambia una pregunta frecuente»             | `docs/ai/80-faq.md` → `core/faq.config.ts` + `assets/i18n/faq.{ro,es}.json` |
| «Añade un evento / bautizo / conferencia»           | `core/content/events.content.ts` (+ `npm run posters` si lleva cartel) |
| «Nuevo botez» · «candidatos al bautismo» · «fotos / directo de un botez» | `docs/ai/34-baptisms.md` → `core/baptisms.config.ts` + `scripts/import-baptism-photos.mjs` |
| «Cambia la lista de enfermos / causas» | `docs/ai/37-prayer-causes.md` → `core/prayer-causes.config.ts` (+ `updatedOn`) |
| «PDF de las familias» · «que se pueda descargar la semana» | Se genera solo al publicar; en local `npm run pdf:familii -- --url http://localhost:4310/`. Botón «Descarcă PDF» en cada semana (sólo descarga; compartir = enlace con «Distribuie») — `docs/ai/36-family-prayer.md` → «PDF de la semana» |
| «Familias de esta semana» · «nuevas fotos de familias» | `docs/ai/36-family-prayer.md` → `scripts/import-family-photos.mjs` + `core/family-prayer.config.ts` |
| «Nuevo Excel del plan de lectura bíblica»           | `python scripts/import-bible-plan.py <xlsx>` → regenera `core/bible-reading.config.ts` (`20-content-i18n.md`) |
| «Cambia el horario del culto»                       | `core/content/weekly.content.ts`                  |
| «Cambia las fotos del carrusel de portada»          | `core/content/photos.content.ts` (y la precarga de `src/index.html`) |
| «Texto largo que sólo usa una página»               | Paquete en `core/i18n/route-packs.ts` + `resolve` en su ruta (`20-content-i18n.md`) |
| «Una foto pesa demasiado»                           | `npm run images:budget` (presupuestos en `scripts/lib/image-budget.mjs`) |
| «Añade una red social»                              | `core/church.config.ts` → `socials` + i18n              |
| «Cambia quién lleva un departamento»                | `core/leadership.config.ts` (+ i18n si es nuevo)        |
| «Nuevo departamento» · «más contenido en Tineret / Cor…» · «la app de la masa» | `docs/ai/39-departments.md` → `core/departments.config.ts` + `departments.*` |
| «Temas nuevos del calendario de tineret» | `docs/ai/39-departments.md` › «Programa de temas» → `core/meeting-programs.config.ts` |
| «Biografía / foto de alguien de la conducere»       | `core/leadership-profiles.config.ts` / `photo` en `PEOPLE` — `docs/ai/20-content-i18n.md` |
| «Cambia un texto»                                   | `assets/i18n/es.json` **y** `ro.json`                   |
| «Añade fotos de un evento a la galería»             | `scripts/optimize-images.js` + `mediaEvents`            |
| «Proyectar en la pantalla del templo» · «en dos pantallas a la vez» | `/media/control` → Pantallas → «Detectar pantallas» → «Proyectar» en cada una (nada de código; `docs/ai/30-presentation.md`) |
| «Ver cómo queda un anuncio antes del día» | `/media/control` → «Anuncios programados» → Ver / Probar en ventana (`publishedOn` futuro) |
| «La proyección va lenta / se cuelga» | `docs/ai/30-presentation.md` → «Rendimiento» (nada por fotograma, 3 diapositivas montadas) |
| «Que tal bloque no salga al presentar»              | Panel de control (o popover de la ventana), nada de código |
| «Quitar / poner el QR al proyectar»                 | Es la diapositiva «Site-ul bisericii» (bloque `website`): se enciende o apaga como cualquier bloque, sin código — `30-presentation.md` → «Lienzo» |
| «Avisar de que hoy también hay directo» · «que compartan la transmisión» | Panel de control → «Anunță transmisiunea live de azi» (caduca a medianoche; nada de código): «ÎN DIRECT» en la esquina + QR del directo en la diapositiva del QR. `docs/ai/30-presentation.md` → «Aviso de directo» |
| «Que tal bloque dure más / menos» · «hoy no leáis este anuncio» | Panel de ajustes (−/+ segundos por bloque; casilla por anuncio). Defectos: `durationS` en `core/presentation/blocks.ts` |
| «Se cortan los eventos / anuncios al proyectar»     | Se paginan solos (`PresentationBlocksService.expand`, `UPCOMING_PER_SLIDE`) y los anuncios se autoajustan — `docs/ai/30-presentation.md` |
| «Nuevo bloque proyectable»                          | `docs/ai/30-presentation.md` (receta completa)          |
| «Nueva página / sección»                            | `node scripts/new-module.mjs <id>` — `docs/ai/10-architecture.md` |
| «Instalar la app» · «láminas / capturas de instalación» · «manifest» · «la invitación sale / no sale» | `docs/ai/79-install.md` → textos en `scripts/lib/install-media.mjs` + `npm run pwa:install`; reglas en `core/install/invite-policy.ts` |
| «Que se encuentre en el buscador» · «sinónimos» · «sale / no sale al buscar» | `docs/ai/78-search.md` → su `<x>.search.ts` o `search.keywords` en `assets/i18n/search.{ro,es}.json` |
| «Añade una entrada al menú»                         | `docs/ai/15-navigation.md`                              |
| «Barra de abajo del móvil» · «portada de una sección» · «algo fijo abajo se solapa» | `docs/ai/15-navigation.md` → «Barra de pestañas y portadas de sección» (`--app-tab-bar-h`) |
| «Estado compartido entre componentes»               | `docs/ai/16-state.md`                                   |
| «Color, espaciado, tipografía, componente Material» | `docs/ai/45-design-system.md`                           |
| «¿Qué clase uso?» · «Necesito una tarjeta / fila / barra» | Abre **`/stil`** y usa la primitiva `ui-*`; catálogo y reglas en `docs/ai/47-design-language.md` |
| «Ver una foto / un PDF a pantalla completa» · «visor de documentos» | `[appViewable]` o `DocumentViewerService.open` — `docs/ai/49-viewer.md` |
| «Monto un carrusel o un bloque de escaparate» | `docs/ai/48-carousel-cards.md` — **línea nueva**, calcada de la referencia medida; manda sobre el catálogo dentro de un carrusel o una tarjeta de promoción |
| «La semana en curso (lunes → domingo) en una página» | `<app-week-schedule>` (`shared/week-schedule/`): calendario de 7 columnas con ancho, filas en estrecho. Lo usan Contact (con la franja del próximo culto) y la portada bajo los avisos (`[showNext]="false"`) |
| «Una página larga que hay que poder recorrer» · «Índice / cuprins» | `<app-doc-toc>` (`shared/doc-toc/`): le pasas las entradas ya traducidas y él pone la columna fija, el seguimiento del apartado activo y el plegable de móvil. El anfitrión escucha `(select)` para preparar el destino. Decisiones 34-38 de `docs/ai/47-design-language.md` |
| «Módulo de gestión nuevo (consola)»                 | `host: { class: 'ui-dense ui-dark' }` + `ui-toolbar` + `ui-panel` — `docs/ai/47-design-language.md` |
| «¿Qué logo pongo aquí?» · «Cambia el icono de la app» · «Logo de INEB» | `docs/ai/45-design-system.md` → «Marca» (wordmark `app-brand-logo` / símbolo → `npm run pwa:icons` / `app-ineb-logo`; hoja de marca INEB en `shared/ineb-logo/README.md`) |
| «Pantalla completa de la proyección desde el panel» | Botón «Pantalla completa» del panel (`ProjectionWindowService.toggleFullscreen`, gesto delegado) — `docs/ai/30-presentation.md` |
| «¿Se ve bien en móvil?» · «Hazlo responsive»        | `scripts/responsive-audit.snippet.js` en 320 · 375 · 768 · 1024 · 1280 — regla en `docs/ai/40-styling.md` → Responsive |
| «Mejorar rendimiento / carga» · «Nuevo módulo grande» | `docs/ai/76-plan-maestro.md` (auditoría y fases 0-5, con su estado; `75-plan-evolucion.md` es el plan anterior, sólo histórico) |
| «Prerender» · «Página sin contenido en el HTML» · «`window is not defined` en el build» | `docs/ai/50-build-deploy.md` → «Prerender»; reglas en `docs/ai/10-architecture.md` → «Código que corre también en Node» |
| «Analítica» · «Registro de errores» · «Sentry»       | `docs/ai/77-analitica-errores.md` (`core/telemetry`: GoatCounter y Sentry activos; añadir un evento) |
| «Textos pequeños al proyectar» · «No cabe en la diapositiva» | `docs/ai/30-presentation.md` → «Legibilidad» (escala de cartel: un anuncio = una diapositiva, jerarquía, autoajuste 1–0,7, `webOnly`); `npm run check:projection` |
| «Subir Angular / dependencias»                      | `docs/ai/50-build-deploy.md` → Node (24 portable en `.tools`) y `ng update` por versiones |
| «Ajusta el diseño / tamaños en proyección»          | `docs/ai/30-presentation.md` (sistema `--pj-u`) + `styles/_projection.scss` |
| «Nuevo panel de anuncios / avisos proyectable»      | `docs/ai/30-presentation.md` (receta del bloque nuevo) |

## Invariantes que nunca deben romperse

1. La app funciona **sin backend**: no añadas llamadas a servidores propios.
2. `es.json` y `ro.json` tienen exactamente las **mismas claves**.
3. Todo componente es `standalone` + `OnPush`.
4. El bundle inicial se mantiene bajo presupuesto (600 kB aviso / **620 kB error**:
   el build falla). El layout es eager: **ningún servicio de contenido** en
   `layout/` (lo que pinte datos se difiere, como `NavPanelComponent`).
5. La proyección nunca debe quedarse en blanco: siempre hay ≥ 1 bloque activo.
   Y nunca proyecta contenido caducado: anuncios y eventos se filtran por fecha
   con el reloj compartido (`ClockService`), sin recargar.
6. Los componentes consumen **variables semánticas** (`--c-*`, `--sp-*`, `--ui-*`),
   nunca valores en crudo ni primitivas de `_tokens.scss`. Antes de escribir CSS
   nuevo se mira el catálogo `ui-*` en **`/stil`** (`docs/ai/47-design-language.md`).
7. El menú se define **sólo** en `core/navigation/navigation.config.ts`.
8. **Todo es responsive al 100 %**, de 320 px a 4K, en web, panel y proyección:
   sin scroll horizontal, sin solapes, sin textos recortados. Se verifica con
   `scripts/responsive-audit.snippet.js` en 320 · 375 · 768 · 1024 · 1280 antes
   de dar por hecho cualquier cambio de UI (`docs/ai/40-styling.md`).
