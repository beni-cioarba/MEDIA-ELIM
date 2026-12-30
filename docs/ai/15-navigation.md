# 15 · Navegación, rutas y layout

> Lee este shard si vas a **añadir una página, una entrada de menú o un
> enlace profundo**. Para el contenido de la página en sí, ve a
> `10-architecture.md`.

## Piezas

| Fichero                                | Responsabilidad                                          |
| -------------------------------------- | -------------------------------------------------------- |
| `core/navigation/app-paths.ts`          | **Única** fuente de segmentos de URL. Nada de strings sueltos. |
| `core/navigation/nav.model.ts`          | `NavItem` + `isNavGroup()` / `isExternalNavItem()`.      |
| `core/navigation/navigation.config.ts`  | `MAIN_NAV`: el árbol del menú. Nada más define el menú.  |
| `app.routes.ts`                         | Rutas reales. Un solo padre con `MainLayoutComponent`.   |
| `layout/main-layout/`                   | Shell: nav + `<router-outlet>` + pie + dock flotante.    |
| `layout/top-nav/`                       | Barra superior (escritorio, `mat-menu`).                 |
| `layout/mobile-nav/`                    | Drawer móvil, diferido con `@defer (when …)`.            |
| `layout/tab-bar/`                       | Barra de pestañas inferior (`< lg`), una pestaña por bloque. |
| `features/nav-hub/`                     | Portada de sección de cada grupo (`/biserica`, `/program`, `/multimedia`). |
| `core/navigation/nav-summary.service.ts`| Resumen vivo de cada entrada (portada y marcas del cajón). |

## Modelo mental

```
app.routes.ts
└── '' → MainLayoutComponent          (eager: hace falta en el primer pintado)
    ├── ''            → HomeComponent        (lazy)
    ├── 'biserica' · 'program' · 'multimedia' → NavHubComponent (lazy, `data.navGroup`)
    ├── 'departamente' → DepartmentsHomeComponent (portada propia; `39-departments.md`)
    ├── 'departamente/<slug>' → DepartmentPageComponent (una ruta por departamento)
    ├── 'despre-noi'  → AboutComponent       (lazy)
    ├── 'marturisirea-de-credinta' → CredoComponent (lazy + resolve i18n)
    ├── 'conducere'   → LeadershipComponent  (lazy)
    ├── 'conducere/:id' → PersonProfileComponent (lazy; guarda perezosa `personHasProfile`: sin perfil → directorio filtrado; migas con el nombre vía BreadcrumbTailService)
    ├── 'media'       → StageComponent       (lazy)  ← todos los bloques
    ├── 'media/:blockId' → StageComponent    (lazy)  ← un bloque suelto
    ├── 'contact'     → ContactComponent     (lazy)
    ├── 'doneaza'     → DonateComponent      (lazy)
    └── '**'          → redirect a ''
```

El escenario (`/media`) tiene **doble vida**:

- Sin parámetro → muestra todos los bloques, uno debajo de otro.
- Con `:blockId` → muestra sólo ese bloque, con su propia URL compartible.
- En modo presentación → ignora la URL y obedece al carrusel.

Los slugs viven en `STAGE_BLOCK_SLUGS` y se traducen con `blockPath(id)` /
`blockIdFromSlug(slug)`. **Nunca** escribas `/media/galerie` a mano.

## Receta: añadir una página nueva

1. `app-paths.ts` → añade la clave (`APP_PATHS.donations = 'donatii'`).
2. Crea `features/donations/donations.component.ts` (standalone, OnPush).
3. `app.routes.ts` → hijo nuevo con `loadComponent` y `data.seo`:

   ```ts
   {
     path: APP_PATHS.donations,
     loadComponent: () => import('./features/donations/donations.component')
       .then((m) => m.DonationsComponent),
     data: { seo: { title: 'seo.donations.title', description: 'seo.donations.description' } },
   }
   ```

4. `navigation.config.ts` → entrada en `MAIN_NAV` (o dentro de un grupo).
5. `es.json` **y** `ro.json` → `nav.donations`, `seo.donations.*` y los textos.
6. `scripts/generate-route-pages.mjs` → entrada en `ROUTE_PAGES` (mismas claves
   SEO). Sin ella la página responde 404 en GitHub Pages y **Google no la
   indexa** (`50-build-deploy.md`).

`SeoService` pone título, descripción, Open Graph, `robots` y la **canónica**
(`publicUrl` + ruta + `/`; ninguna si la ruta es `noindex`). Las claves de
`data.seo` admiten parámetros de la ruta (`seo.block.:blockId.title` en
`/media/:blockId`) con `fallback` si el slug no tiene textos propios. Las
herramientas (`/media/control`, `/media/ecran`, `/stil`) llevan `noindex`.

Las **rutas del operador** (`/media/control`, `/media/ecran`) no cuelgan del
`MainLayoutComponent`: se declaran antes que él en `APP_ROUTES`, sin cabecera
ni pie, y no aparecen en `MAIN_NAV`. Cualquier herramienta interna nueva sigue
ese patrón; una página pública, el de abajo.

**Páginas públicas fuera del menú** (09/11/2026, `/invitati`): cuelgan del
shell como cualquier página pero **no** entran en `MAIN_NAV`. Sin rastro en el
menú no hay migaja, ninguna pestaña se enciende y el arrastre entre pestañas
no actúa (`activeIndex < 0`). Se enlazan desde donde tenga sentido (aquí, una
fila discreta del pie) y llevan `noindex`. Si van a circular en QR, se les
genera página estática en el despliegue (`scripts/generate-route-pages.mjs`)
para que respondan 200. Detalle en `33-guests.md`.

Si la página admite un elemento con URL propia (como `/anunturi/:id`), se
declara una segunda ruta con el **mismo** `loadComponent` y el componente lee
el parámetro con `ActivatedRoute.paramMap` (patrón de `/media/:blockId`). El
menú sólo enlaza la ruta base; `NavActiveService` marca la entrada también en
la ruta hija por coincidencia de prefijo.

## Reglas del menú (para que escale)

- **1 módulo = 1 entrada.** Si un módulo necesita varias páginas, agrúpalas.
- **Máximo 2 niveles.** Nada de submenús dentro de submenús.
- **Máximo ~7 entradas de primer nivel**: por encima, la barra deja de leerse.
- Los grupos llevan `descriptionKey`: se ve en el desplegable y en el drawer.
- `cta` saca la entrada de la lista de enlaces y la lleva a la zona de acciones
  de la derecha. Hay exactamente dos, y no deben crecer:
  - `cta: 'live'` → «En directo», píldora dorada rellena (`.nav__live`). Es
    la **única** píldora de la barra: una cabecera tiene una forma de botón.
  - `cta: 'support'` → «Donativos», plano y sin borde (`.nav__donate`), sólo
    en escritorio. El rótulo está siempre visible; lo que se aprieta para
    hacerle sitio por debajo de `xl` es el relleno de los enlaces.
  En móvil ambas siguen dentro del cajón, que recorre `MAIN_NAV` entero.
- Separar navegación de acciones es lo que mantiene la lista en cinco enlaces:
  las entradas con `cta` **no** cuentan para el límite de ~7.
- **Orden de las acciones** (24/11/2026), el mismo en todos los anchos y al
  tabular: Instalar (móvil y tableta, mientras no la tenga: `79-install.md`) · Donează · En directo · idioma · buscador · menú (móvil). Primero lo
  que se hace, después las utilidades; lupa y menú juntos en la esquina.
  Mirado en Canada.ca, admin.ch, Vatican News, Life.Church, Elevation y
  Hillsong: en el teléfono la lupa va junto al menú y nadie usa banderas.
- **«En directo» lleva siempre rótulo**: entero desde 430 px; debajo, una
  palabra (`nav.live_short`). Nunca un punto solo.
- **Idioma** (`app-lang-switcher`): texto, un toque, sin bandera ni desplegable.
  Con dos idiomas se ofrece **el otro**: código («ES», 40 px) o nombre entero
  (720–1023 y ≥ 1440). Por debajo de 360 px sale de la barra y queda en el pie
  fijo del cajón, que en todos los anchos lleva los dos (`variant="segmented"`).
  Antes: bandera + código + galón, 80 px y dos toques.
- **Icono del menú** (24/11/2026): tres líneas iguales, 18 × 14 px, trazo 2, caja
  de 44. Medido en otras webs: GitHub 14 × 12, Life.Church 15 × 10, Notion
  19 × 16, Shopify 18 × 14; dos líneas sólo en marcas tecnológicas (Vercel,
  Linear) y Hillsong; la escalonada, sólo en Vatican News y con rótulo (sin él
  se lee «ordenar» o «alinear»). Antes: 15,4 × 9,6 con trazo 1,7, más pequeño y
  fino que la lupa. Lupa y menú pesan lo mismo y el menú acaba en el margen.
- **Buscador**: formas y holguras en `78-search.md`.
- **Entre `lg` y `xl`** (09/10/2026, seis enlaces con Departamente): «Acasă»
  sale de la barra (la marca ya lleva a la portada) y los grupos pierden el
  chevron. Medido en castellano: a 1024 sobran 41 px antes de las acciones;
  a 1280, con todo visible, 51. Un enlace más de primer nivel no cabe sin
  replantear la barra.
- Las etiquetas viven bajo `nav.*` y deben existir en los dos idiomas.

## Grupos sin migaja: `noBreadcrumb`

Un grupo de `MAIN_NAV` con `noBreadcrumb: true` no pinta migaja en ninguna
de sus páginas (tampoco en la vista previa del arrastre). Hoy sólo
Departamente: su portada (carrusel con el nombre + fila de acceso rápido) ya
dice dónde se está. El resto de la web la conserva.

## Atrás / adelante en la app de escritorio (25/11/2026)

La ventana de la app instalada (`display: standalone`) no tiene barra de
navegador. La cabecera pone las dos flechas: `WindowHistoryService`
(`core/navigation`) decide **cuándo**, `app-history-nav` las pinta.

| Situación | Flechas | Por qué |
| --- | --- | --- |
| App de escritorio (Chrome, Edge, Safari ≥ 26.2 en Mac), tras la primera navegación | **Sí** | Nadie más las pone |
| App recién abierta, sin historial | No | No hay adónde ir |
| De vuelta en la primera página | Sí, «atrás» atenuada | «Adelante» sí lleva a algún sitio |
| Tras recargar (`F5`, versión nueva) | Sí | El historial sigue |
| Una página abierta en ventana nueva | No | Empieza sin historial; se cierra |
| Pestaña de cualquier navegador | No | Ya las tiene |
| Ventana `minimal-ui`; Firefox de Windows (no declara `standalone`) | No | La barra la pone el navegador: dos juegos es peor que ninguno |
| Teléfono y tableta, también instalada | No | Gesto o botón del sistema |
| Presentación | No | No hay cabecera |
| Panel de control, hoja de Împreună | No | Van sin maqueta y tienen su salida (marca → `/media`; «Înapoi») |
| Visor, buscador, hojas modales | Tapadas | Se cierra primero lo de encima |

- **El historial lo dice la Navigation API** (`canGoBack` / `canGoForward`), no
  una cuenta propia: sobrevive a recargar, cuenta bien los `replaceUrl` y sólo
  ve páginas de este sitio («atrás» nunca saca de la app). Sin ella no se
  ofrecen.
- **Dónde**: cabecera, no migas (faltan en la portada, en Departamente y fuera
  del menú), y **siempre pegadas al borde izquierdo de la ventana** (8 px), como
  en un navegador (petición del usuario, 25/11/2026). La marca se aparta sólo lo
  que le falte de margen: nada desde 1600 px, 64 px como mucho (una vez, con
  transición). < 430 px, sólo «atrás»; < 390, el idioma queda en el cajón. El
  alto de la barra no cambia.
- Holgura mínima medida (marca o último enlace → primera acción): 33 px (1024
  ES), 45 (1280 ES), 74 (1440 ES), 29 (430 ES), 15 (320 ES). **Si el menú gana
  una entrada**, repetir el barrido también con `.nav--history`.
- `aria-disabled`, no `disabled`: el botón pulsado no pierde el foco.
- **Descartado**: `minimal-ui` en el manifiesto (da «atrás» y «recargar» sin
  «adelante», y en Android añade una barra con la dirección) y
  `window-controls-overlay` (hay que activarlo a mano en cada ventana).

**Que «atrás» funcione bien** (reglas para todo módulo, con o sin flechas):

1. Un cambio que no es una página —filtro, pestaña, ancla— va con `replaceUrl`
   o `replaceState`, y `replaceState` **conserva el estado**
   (`history.state`, `location.getState()`): ahí guarda el router qué navegación
   es. Con `null` se perdía la altura de la página al volver.
2. Una capa colgada de `<body>` o que sobrevive a la página se cierra con
   `popstate` (`LazyOverlay`, compartir, hoja de instalar, calendario de
   Împreună). Antes el visor se quedaba encima de la página anterior.
3. El Credo no vuelve al píxel sino al artículo del enlace: lo reabre, porque
   los demás salen plegados.

## Estado activo: `NavActiveService`

Quién está activo **no** se decide con `routerLinkActive`, sino con
`core/navigation/nav-active.service.ts`, porque:

- los disparadores de grupo son `<button>` y `routerLinkActive` no los alcanza;
- las rutas se solapan (`/media`, `/media/galerie`, `/media/locatie`) y hace
  falta resolver por **coincidencia más larga**, no por prefijo ni por exacto.

El servicio expone `url`, `trail` (`[grupo, hoja]`) y `activeIds`. En plantilla:

```html
<a [class.is-active]="activeIds().has(item.id)"
   [attr.aria-current]="activeIds().has(item.id) ? 'page' : null">
```

Lo consumen la barra, el drawer y los enlaces del panel de grupo. `trail` es
además la base de una futura migaja de pan: no dupliques esta lógica.

## El panel de grupo (mega-menú)

Un grupo de `MAIN_NAV` abre un panel de ancho completo **dentro de la
cabecera**. No es un `mat-menu` ni un overlay del CDK: al ocupar toda la
pantalla no puede salirse de ella, así que no hace falta posicionarlo.

El panel tiene **dos zonas**, no dos filas:

```
[ enlaces del grupo · 22rem ] │ [ bloque destacado · el resto ]
```

- **Enlaces**: una columna apilada, uno por hijo del grupo.
- **Destacado** (`asideKind()` en el componente): contenido real de ese grupo.
  - `media` → tira de miniaturas de los álbumes de la galería.
  - `program` → «lo próximo» (culto, evento, lectura) + la semana entera +
    **las familias de la semana** en carrusel (`app-card-carousel`, tarjetas
    de 9,5 rem con la foto entera en 4:3 y «Apellido / nombres»; enlaza a
    `#<id>-<domingo>`, su ficha). Con cinco caben y no se mueve; si la semana trae
    más, avanza solo cada 4 s (pausa al apuntar, con foco, con
    `prefers-reduced-motion` o en cuanto se toca). Equilibra el panel: la
    columna de seis enlaces medía ~390 px y el destacado ~270.
  - `about` → tarjeta de invitación (culto, dirección, cómo llegar).
  - `departments` → miniaturas de los seis departamentos (3 × 2). Es
    `app-departments-aside` con `@defer (on immediate)` (el bloque sólo existe con el panel abierto): dentro de la
    cabecera (eager) costaba ~4 kB del arranque y pasaba el presupuesto.

Por qué en dos zonas y no apilado: medido a 1512 px, con los enlaces arriba y
el contenido abajo sobraban **568 px a la derecha de la fila de enlaces** y el
panel medía 390 px —el 43 % de la pantalla— para tres enlaces. En dos zonas el
hueco es el destacado y el panel baja a 235. El detalle está en la decisión 29
de `47-design-language.md`.

**Si añades un grupo**: dale destacado o no se lo des, pero sé consciente de
que sin él el panel se queda con la columna de enlaces y el resto en blanco.
`has-aside` es lo único que decide el reparto; sin esa clase el panel cae solo
a una rejilla de enlaces a todo el ancho.

Por debajo de `xl` (1280) el panel vuelve a apilarse: ahí al destacado le
quedaban 617 px y las miniaturas caían a 106×60. El panel nunca pasa del alto
de la ventana (`max-height` + scroll propio): apilado, el de Programa con
familias no cabía en un portátil bajo.

**Iconos del grupo Programa**: cada entrada el suyo (antes «Evenimente» y
«Program săptămânal» compartían `calendar`): `sparkles` para eventos,
`family` para las familias y `pray` («folded_hands» de Material Symbols,
copiado como `FilledIcon` en `icon-registry.ts`) para las causas. Un icono
figurativo se toma de un set profesional, no se dibuja a mano.

## Accesibilidad (ya resuelta, no la rompas)

- `.u-skip-link` → `#main-content` (el `<main>` tiene `tabindex="-1"`). Lleva
  delante la ruta actual y mueve el foco por código: con `<base href="/">`, un
  `#ancla` a secas abre la portada.
- **Cambio de página**: `MainLayoutComponent` escribe el título nuevo en una
  región `role="status"` (en la carga inicial no: ya lo dice el navegador).
- Escritorio: el panel de grupo es un **disclosure**, no un menú ARIA. El
  disparador es un `<button>` con `aria-expanded` + `aria-controls`; el panel
  es un `role="group"` con el nombre del grupo. Cierra con `Escape`, al pulsar
  fuera, al navegar y al retirar el ratón (con 220 ms de gracia). Va en el DOM
  **justo detrás de su botón** (dentro de su `<li>`): el siguiente tabulador
  entra en él. El foco no lo abre —se abre pulsando—, `Escape` devuelve el foco
  al botón y salir con el tabulador lo cierra. Con ratón ya está abierto al
  apuntar: el primer clic lo mantiene y el segundo lo cierra. **No le
  pongas `role="menu"`**: obliga a que todo lo de dentro sea un `menuitem` y
  prohíbe justo el contenido que el panel enseña.
- Dentro del panel, los rótulos de sección son `<span>` con `id`, no
  encabezados: un `h2` que sólo existe mientras el menú está abierto ensucia
  el esquema del documento. Las listas se nombran con `aria-labelledby`.
- Móvil: `role="dialog"` + `aria-modal` + `cdkTrapFocus` + `Escape` +
  bloqueo de scroll del documento (`body.has-drawer-open`).
- Última fila del cajón: «Instalează aplicația», sólo mientras no esté instalada (`79-install.md`).
- La entrada activa marca `aria-current="page"` (ver `NavActiveService`).
- **El nombre accesible contiene lo que se lee** (quien maneja la web con la
  voz dice lo que ve): marca «Biserica Elim Arganda del Rey», idioma «Español
  (ES)», pestañas con su rótulo corto. Un `aria-label` que diga otra cosa
  distinta del texto visible es un fallo.

## Rendimiento

- El layout es de los pocos componentes **eager**: mantenlo ligero.
- `mobile-nav` se descarga la primera vez que se abre el menú; en la pantalla
  del templo eso no pasa nunca.
- El pie usa `@defer (on viewport(footerAnchor))` con un `@placeholder` que
  **reserva altura** para no provocar CLS: 22 / 30 / 27 / 36 / 42 / 52 rem
  según el ancho (≥ 1280, 1024, 720, 480, 360 y menos). Si cambia el alto del
  pie, se vuelve a medir (en los dos idiomas) y se ajusta.

## Sello de aniversario en la marca (18/10/2026)

> **Retirado el 01/11/2026** a petición del usuario: `until` pasa a
> `2026-10-31` y la marca vuelve a ser la de siempre. El componente y su
> documentación se conservan para otra celebración (basta con cambiar las
> fechas de `anniversary.config.ts`).

Del 01/10 al 31/12/2026 la cabecera y el pie pasan `[seal]` a `app-brand-logo`
(un «25» dorado al alto de la marca + filete; fechas en
`core/anniversary.config.ts`, diseño en `brand-logo/README.md` → «Sello»). Sin
la palabra «ANIVERSARE»: a tamaño web era ilegible. El sello suma ~74 px de
ancho, así que la cabecera lo regula en `top-nav.component.scss`:

| Ancho | Cabecera |
|---|---|
| < 480 px | Sin sello (desde el buscador, 24/11/2026, no cabe) |
| 480–767 px | Sello con el aire del filete estrecho (`--brand-seal-gap: 0.18`) |
| 768–1023 px | Sello completo |
| 1024–1111 px y 1280–1359 px | Sin sello: arranques de tramo sin holgura (en ES «Contacto» pisaba «Donativos») |
| Resto de escritorio | Sello completo (≥ 36 px libres en ES) |

El pie lo muestra siempre. **Si el menú gana entradas**, repetir el barrido de
anchos (holgura = `.nav__desktop.right − .nav__list.right` en ES y RO) y
reajustar los tramos.

## El pie (compacto, 23/11/2026)

Tres pisos: **franja de marca** (logo · redes en línea ··· Instalează · Donează
· În direct), **rejilla** (una columna por grupo de `MAIN_NAV`, derivada, y
«Vizitează-ne» como una más) y dos líneas finales (**Linkuri utile** y
**franja legal**: © + aviso legal · versión y sello «100 %» ··· herramientas ·
INEB). Sin lema ni rótulo visible «Síguenos» (`h2` `u-sr-only`).

| Ancho | Disposición | Alto (antes) |
|---|---|---|
| ≥ 1280 | grupos + contacto en una fila | 373–375 (549–551); 391 a 1280 ES (dirección en dos líneas) |
| 1024–1279 | grupos en una fila; contacto debajo, en línea | 505 RO / 527 ES (601 / 623) |
| < 1024 | **sin mapa del sitio** (30/12/2026): marca, redes, visita y enlaces útiles | 459 a 720 · 675 a 390 · 848 a 320 (antes 774–995) |

- **Por qué sin mapa del sitio en teléfono y tableta**: repetía el menú (barra
  de pestañas y cajón, siempre a mano) y ocupaba más de una pantalla al final de
  cada página.
- **«Instalează» va en la franja de marca** y, mientras se ofrece
  (`PwaInstallService.available()`), «Donează» pasa a filete
  (`.footer__cta--outline`): un solo botón macizo. El degradado de «Donează»
  no llega a `--c-gold-deep` (el texto navy quedaba en 2,8:1).
- **Los rótulos enlazan**: cada grupo a su portada (`path`) y «Vizitează-ne» a
  `/contact`, con un cheurón tenue.
- El botón de llamar repite el número: `tabindex="-1"` + `aria-hidden`.
- `.footer__copy` anula el `max-width` de prosa de `p` (partía el ©).
- **Si el menú gana un grupo**: a 1280 en español la fila va justa (~1.197 de
  1.203 px). El contacto puede ceder (`minmax(14rem, max-content)`: la
  dirección se parte); si aun así no cabe, subir su corte por encima de `xl`.

El logo de INEB enlaza al LinkedIn del desarrollador hasta que exista la web
de la consultora (`FooterComponent.links.partner`).

**El dock flotante se retira mientras el pie está a la vista** (≥ 30 %):
el pie repite sus acciones. Lo coordina `DockOverlapService`
(`shared/floating-actions/`): el bloque que duplica acciones informa de su
visibilidad (`report('footer', …)`) y el dock lee `duplicateVisible`. El
pie informa él mismo porque entra con `@defer`: buscarlo desde el dock con un
temporizador fallaba. Se usa la proporción (`intersectionRatio`), no
`isIntersecting`, o al subir el dock no volvía. Mismo patrón que
Administrativ.

Email y teléfono del pie: los reales de `church.config.ts → contact`.

**Linkuri utile** (14/11/2026): fila tenue entre el mapa del sitio y la franja
legal (rótulo en versalitas + enlaces externos en `flex-wrap`, 13 px al 66 %).
Datos en `core/resource-links.config.ts` (`RESOURCE_LINKS`: Resurse Creștine
cântări y poezii, Cultul Penticostal; rótulos `footer.resources.*`). La
Biblia va aparte con un selector **RO / ES** (segmentos de 28 × 24 px,
`aria-pressed`): `linkedSignal` del idioma de la web —arranca y se reinicia
en él— y abre la versión en bible.com con la interfaz en ese idioma
(`/ro/bible/191` Cornilescu, `/es/bible/149` RVR 1960, ids de
`BIBLE_VERSIONS`). Un recurso nuevo = una línea en el config + su rótulo.

**Teléfono con acciones** (29/09/2026): tras el número, dos botones redondos
pegados a él —llamar (`tel:`) y WhatsApp (`wa.me` con el saludo ya escrito
en el idioma activo)—. El icono va a color en reposo (oro / verde WhatsApp,
7,9:1 sobre el navy) porque son la acción del dato; al apuntar se rellenan.
32 px con ratón (margen negativo: la fila no crece) y ~41 px en táctil
(`pointer: coarse`). Sin `whatsapp` en la configuración, sólo sale llamar.

- El dock flotante usa `@defer (on idle)`.

## Barra de pestañas y portadas de sección (03/10/2026)

**Cuándo**: exactamente cuando la cabecera pasa a la hamburguesa (`< lg`,
1024 px, el mismo corte que `.u-mobile-only`). La cabecera sigue igual; la
barra la complementa. Fuera en presentación (`fullscreen`).

**Qué pestañas** (09/10/2026): el primer nivel de `MAIN_NAV` **sin las
`cta`** (hoy seis: Acasă, Biserica, Program, Slujiri, Media, Contact),
resueltas en `TabNavService`. Sin lista propia. «Donează» e «În direct»
salieron para dejar sitio a Departamente sin pasar de seis: «În direct» sigue
en la cabecera del móvil y las dos en el cajón y el pie. Seis es el techo
(regla 6 de `navigation.config.ts`): a 320 px cada pestaña mide ~51 px, así
que por debajo de 380 sólo la activa lleva rótulo (patrón de Material 3).
Rótulo corto con `tabLabelKey` cuando el normal no cabe en ~60 px
(«Departamente» → «Slujiri» / «Ministerios»).
**Activa al estilo WhatsApp**: píldora ancha (≈ 64 × 30 px) detrás del icono,
verde translúcido con contorno fino del mismo verde, icono en verde claro y
rótulo blanco en negrita. Es el verde «hoy / ahora» de la portada
(`color-mix(--c-success 62 %, #fff)`, ~7:1 sobre la cápsula); el halo dorado
anterior competía con el filete de marca. La píldora sigue siendo una sola
pieza que se desliza (`--i`, `--tab-drag`).
Cápsula de 3,4 rem (`--tab-bar-height`) con 0,4 rem de margen.

**Arrastrar entre pestañas** (`SwipeTabsDirective` como `hostDirectives` del
shell, así que el gesto empieza igual en el contenido, la migaja o el pie; como
WhatsApp, auditado): el contenido **sigue al dedo** y por el otro lado asoma
la sección vecina; el indicador de la barra avanza en proporción
(`--tab-drag`); al soltar cambia si se pasó el 40 % del ancho o hubo «flick»
(> 0,45 px/ms), si no vuelve; sin vecina (primera/última) cede un 28 % y
vuelve. Lo que asoma es **la página vecina real** (`SwipePeekComponent` +
`PagePreviewService`): su componente, montado con un
`ActivatedRoute` que hereda del raíz real (los `routerLink` necesitan el
árbol) y lleva los datos/parámetros de su ruta, precedido de su migaja
(`app-breadcrumb [trail]`), colocado bajo la cabecera, donde quedará. Un
esqueleto genérico no coincidía con ninguna página (rechazado por el
usuario). Las seis páginas de pestaña se descargan en el primer reposo (`warm`), **y con
ellas se ejecutan los `resolve` de su ruta** (09/10/2026): la vista previa
monta la página fuera del router y, sin eso, una pestaña con paquete de
textos (`/departamente`) asomaba con las claves en crudo.

**Fluidez al encadenar gestos** (26/11/2026, auditoría a petición del usuario:
«se bloquea un segundo y no deja pasar a la siguiente»). Medido: navegar tarda
7 ms, pero después el hilo quedaba 150 ms (portátil; 0,6–1 s en un teléfono)
construyendo desde cero la página nueva y, en reposo, las vecinas. En ese hueco
el dedo no respondía y un deslizamiento rápido se perdía. Cinco piezas:

1. **Caché de páginas de pestaña** (`core/navigation/tab-reuse.strategy.ts`,
   `RouteReuseStrategy`). Con barra de pestañas (`< lg`), las seis páginas
   raíz de pestaña no se destruyen al salir: se guardan y el router las vuelve
   a colgar (misma instancia, mismo DOM; conservan su estado, no el scroll).
   Sólo **hojas**: el shell también es «/» y llegó a guardarse entero. Al
   destruirse el shell (rutas del operador, fuera de él) `MainLayoutComponent`
   llama a `vaciar()`, que destruye lo guardado: sin fugas ni páginas colgadas
   de un shell muerto. En escritorio no guarda nada. Peor bloqueo medido tras
   la caché: 63 ms (volver a la portada, la página más pesada) frente a 150.
2. **Una vista previa por pestaña, para siempre** (`SwipePeekComponent`): un
   hueco por pestaña (`.peek__slot`, en el orden de la barra); cada vista
   previa se construye **una vez**, en reposo, cuando su pestaña queda a dos o
   menos de la activa (las contiguas primero, una por reposo), y no se
   destruye ni se mueve. Los huecos están maquetados y sin pintar
   (`visibility: hidden`, fuera de pantalla); el gesto descubre el de la vecina
   con `data-shown="next|prev"`, por índice y en el mismo evento táctil (sin
   esperar a Angular, que sin zone.js repinta en otra tarea). Dar la vuelta a
   mitad sólo cambia el atributo. Si un gesto llega antes que el reposo, se
   construye al momento; `pageFor()` es reactivo a las descargas.
3. **Cola de gestos** (`SwipeTabsDirective`): un gesto que llega con un cambio
   en curso se guarda (toque, movimientos y final, con sus tiempos) y se
   **reproduce** en cuanto la pestaña nueva está puesta. Cada uno cuenta:
   cinco deslizamientos rápidos son cinco pestañas. Si el dedo sigue abajo, la
   página se pone bajo él. Una página que **vuelve** a su sitio se atrapa a
   mitad; durante el fundido, un toque lo termina y empieza su gesto.
4. **Escudo** (`.swipe-shield`, hijo del shell creado por la directiva): todo
   un toque va al elemento donde empezó; si era la página que salía y el
   router la retiraba, el resto del toque no llegaba y el gesto quedaba
   «arrastrando» para siempre. Mientras la página se mueve, los toques caen en
   el escudo, que nunca sale del documento (cabecera y barra quedan por
   encima; deja scroll vertical y zoom). Red de seguridad: un dedo nuevo con un
   arrastre vivo cierra aquel en vez de bloquearse.
5. **Selección de texto**: antes cualquier texto seleccionado en la página
   (un toque largo sin querer) anulaba todos los deslizamientos; ahora sólo si
   el dedo empieza sobre la selección (ajustando sus asas).

Además: el fin del asentamiento lo marca `transitionend` (respaldo 260 + 80 ms);
el fundido **conserva** la transición del `transform`; el indicador recibe
`--i` y `--tab-drag: 0` a la vez; el desplazamiento nunca pasa de una pantalla.
La portada **no tiene entrada animada** (retirada la entrada escalonada
`hero-rise` de `_hero-content.scss`: el bloque de texto aparecía desvaído y
desplazado cada vez que se volvía a ella), y los carruseles no avanzan dentro
de una vista previa (`PAGE_PREVIEW`).

Verificado (toques simulados, reloj sin estrangular): ráfagas de 3 y 5
deslizamientos en ambos sentidos, 18 de 18 ejecutados; vista previa y página
real idénticas al píxel en las 10 transiciones; atrapar, dedo apoyado durante
el cambio, final perdido, movimiento reducido, ida y vuelta al operador,
«atrás» del navegador (scroll restaurado) y escritorio sin caché. Pruebas:
`swipe-tabs.directive.spec.ts`, `swipe-peek.component.spec.ts`,
`tab-reuse.strategy.spec.ts`.

Se desplazan juntos `<main>`, migaja y pie; la cabecera y la barra se
quedan. Al completar: subida **instantánea** a 0 (el `html` tiene scroll
suave), navegar, dos fotogramas y fundido de 160 ms sobre la página real.
**Las páginas de pestaña no llevan animación de entrada** (05/10/2026): la
página real se monta bajo la vista previa durante el fundido, y una entrada
animada (opacidad 0 + desplazamiento) se veía doble y desvaída bajo ella.
Como en una app nativa, el destino de una pestaña está ahí sin más; lo
animado es el gesto. Una página que arranque algo caro debe consultar `PAGE_PREVIEW`
(`core/navigation/page-preview.ts`): el escenario (sondeo del directo) y
los dos carruseles (sin avance automático). Manejadores pasivos
fuera de Angular, un `transform` + variables CSS por fotograma. Las
variables se escriben **en la vista previa (`--swipe-dx`, `--swipe-top`) y
en la barra (`--tab-drag`), nunca en el `<html>`**: heredadas desde la raíz
obligaban a recalcular el estilo de todo el documento en cada fotograma. El
indicador se asienta con la misma curva y duración (260 ms) que el
contenido, y con `prefers-reduced-motion` el asentamiento es inmediato.
Superficies (las únicas donde empieza y lo que se mueve): `<main>`,
`app-breadcrumb` y `app-footer`, con `touch-action: pan-y pinch-zoom`; la
cabecera, la barra, el dock y el cajón quedan fuera. Se decide tras 10 px: si
empieza vertical, no hay arrastre en ese gesto; la búsqueda de cajas con
scroll horizontal (lee el layout) sólo se hace entonces, no en cada
`touchstart`. No actúa en los 24 px del
borde («atrás» del sistema), en `app-card-carousel` ni en la portada
(`app-hero-carousel`: tiene su propio deslizar y, sin excluirla, un mismo gesto
cambiaba de foto **y** de pestaña; en el teléfono ocupa 536 de 812 px, así que
en la portada el gesto empieza debajo de ella), campos, vídeo, diálogos,
cajas con scroll horizontal o `[data-no-swipe]` (márcalo en cualquier pieza
nueva que se arrastre en horizontal), con texto seleccionado ni con dos
dedos.

**Adónde lleva cada pestaña**: una hoja, a su página; un grupo, a su
**portada de sección**. Por eso todo grupo lleva `path` (la portada) y
`descriptionKey` (su entradilla y su meta descripción). Pulsar la pestaña de
la página actual sube arriba. Activa = `NavActiveService.trail()[0]`; en
páginas fuera de las pestañas (Donează) el indicador se apaga.

**Portada de sección** (`NavHubComponent`, una para todos los grupos;
rediseñada sobria el 05/10/2026: navy liso, sin píldora de «N páginas»,
tramas, halos ni dorados): cabecera + una entrada por hijo con icono en
fondo tintado, rótulo, línea de estado «rótulo · **dato**» (texto corrido,
verde con punto si es de hoy) y detalle, más chevron; y el
**dato vivo** de `NavSummaryService` (próximo culto, avisos en vigor, lectura
de hoy, familias de la semana, fase del concurso, miniaturas de la
galería…). Debajo, el **destacado** del grupo (`nav-hub/spotlights/`,
cabecera común `hub-section`): el equivalente a escala de página del bloque
derecho del panel de escritorio —Program: la semana entera desde hoy + el
carrusel de familias; Media: los álbumes con foto + las últimas emisiones
(JSON estático, `youtube.start('ligero')`); Biserica: la invitación (culto,
dirección, cómo llegar)—. Las tarjetas no repiten lo del destacado (por eso
«Cine suntem» da los años en Arganda y no la dirección). Ojo: el destacado
es rejilla de `minmax(0, 1fr)`; sin él el carrusel ensanchaba la página a
~800 px en el teléfono. Grupo nuevo = `path` + `descriptionKey` en `MAIN_NAV` +
`navHubRoute()` en `app.routes.ts`. Página nueva dentro de un grupo = sale
sola; darle dato vivo = un `case` en `NavSummaryService.build()`.
`/multimedia` y no `/media`: `/media` es el panel completo y circula en QR.
En el teléfono (< `sm`) las entradas son filas de **una sola superficie**
(`.hub__body` da el margen, `.hub__list` es la superficie) con filetes que
empiezan en la columna del texto; con dato vivo no se repite la descripción.
Sin `filter: drop-shadow` en la lista (obligaba a repintarla entera durante
el arrastre): sombra normal en la superficie. Desde `sm`, tarjetas en
rejilla con la misma anatomía y la descripción en hasta dos líneas. Las portadas de álbum (destacado de Media y panel
de escritorio de la cabecera) se ven **enteras**: `contain` + la misma foto
difuminada de relleno, y el nombre debajo, no encima de la foto.

**Contrato de altura** (`_base.scss`): `MainLayoutComponent` pone
`body.has-tab-bar`; ahí se declaran `--tab-bar-height`, `--tab-bar-gap`,
`--app-tab-bar-h` (lo que ocupa desde el borde, con margen y barra de
gestos; 0 sin barra) y `--app-bottom-safe` (0 con barra: la zona segura la
absorbe ella). Lo consumen:

- el **pie**: lo suma a su relleno inferior → al llegar abajo se ve entero
  y la cápsula flota sobre su propio navy;
- el **dock flotante**: se aparta (`bottom: tab-bar + dock-offset + …`);
- las **barras de documento** (Credo, hoja de `doc-toc`): se apoyan encima.

Cualquier pieza nueva fija abajo debe sumar `var(--app-tab-bar-h, 0px)`.

Con un campo de texto enfocado en táctil la barra se hunde (el teclado
virtual la subiría encima del campo).

**Cajón** (misma fecha): accesos arriba (próximo culto + «În direct» +
«Donează»), filas con icono · rótulo · descripción como el panel de
escritorio, marca viva a la derecha (`NavSummary.badge`: avisos, fecha del
próximo evento, culto de hoy) y el rótulo de cada grupo enlaza a su portada.
Sin Material. La marca se reserva para lo que cambia; un recuento estático
no lleva marca.
