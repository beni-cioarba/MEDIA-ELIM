# 45 · Design system (tokens, tema y Angular Material)

> Lee este shard antes de tocar un color, un espaciado, una sombra o de
> añadir un componente de Angular Material. Para el CSS del **escenario
> proyectable** ve a `40-styling.md`.

## Las tres capas (no las mezcles)

```
1. PRIMITIVAS   src/styles/_tokens.scss      Sass. Paletas y escalas crudas.
                                             navy(700), gold(500), space(4)…
        ↓ sólo las consume _semantic.scss y _theme.scss
2. SEMÁNTICA    src/styles/_semantic.scss     Emite variables CSS en :root.
                                             --c-primary, --sp-4, --fs-h2…
        ↓ es lo ÚNICO que consumen los componentes
3. COMPONENTE   *.component.scss              @use 'ds' as *;
                                             color: var(--c-text);
```

Regla dura: **un componente nunca escribe `#1a365d`, `16px` ni `navy(700)`**.
Si te falta una variable, créala en `_semantic.scss` (y su primitiva en
`_tokens.scss` si hace falta), no la inventes en el componente.

## Ficheros

| Fichero                     | Qué hace                                                       |
| --------------------------- | -------------------------------------------------------------- |
| `_tokens.scss`              | Mapas Sass + funciones tipadas (`navy()`, `space()`, `z()`…).   |
| `_semantic.scss`            | Emite `--c-*`, `--sp-*`, `--r-*`, `--e-*`, `--fs-*`, `--z-*`, `--mo-*`, `--ea-*`. Incluye variantes para `is-fullscreen` y `prefers-contrast: more`. |
| `_mixins.scss`              | `from()`, `until()`, `focus-ring()`, `surface()`, `glass()`, `container()`, `auto-grid()`, `line-clamp()`, `motion-reduce`… |
| `_theme.scss`               | Tema M3 de Angular Material (`mat.theme` + overrides de marca). |
| `_theme-colors.scss`        | Paletas M3 generadas desde navy/oro (no editar a mano).          |
| `_base.scss`                | Reset y estilos de elemento (`html`, encabezados, `:focus`…).   |
| `_utilities.scss`           | Conjunto **cerrado** de utilidades `u-*`.                       |
| `_material-overrides.scss`  | Ajustes de marca globales (los overlays viven en `<body>`).     |
| `_ds.scss`                  | Barril público. Emite 0 bytes: seguro de importar siempre.      |

En cualquier `*.component.scss`:

```scss
@use 'ds' as *;   // funciona gracias a stylePreprocessorOptions.includePaths
```

## Angular Material

- Versión **22**, **tema M3** con `mat.theme()` en `_theme.scss`: emite una sola
  vez los tokens de sistema (`--mat-sys-primary`, `--mat-sys-on-surface`,
  `--mat-sys-body-large`…) y cada componente los lee. El CSS del tema pesa lo
  mismo con 3 componentes que con 30 (21 kB de hoja global, antes 38).
- Paletas en `_theme-colors.scss`, **generadas** con
  `ng generate @angular/material:theme-color --primary-color=#1a365d
  --tertiary-color=#d4af37 --neutral-color=#faf9f6 --directory=src/styles`:
  no se editan a mano.
- Fidelidad de marca: M3 pone en `primary` el tono 40 (#455f88); `_theme.scss`
  lo fija con `mat.theme-overrides` a `navy(700)` y a `gold(500)` en `tertiary`,
  para que un botón Material y un `.btn` propio sean el mismo azul y el mismo
  oro. `color-scheme: light` fijo: no hay modo oscuro.
- Tipografía de los controles (`plain-family` Inter, `brand-family` Playfair) y
  `density: -1` en el mismo `mat.theme()`.
- **Se carga donde se usa**: la portada sólo necesita botón e icono; el menú
  (`MatMenu` + overlay) y lo que traigan los módulos nuevos van en sus chunks
  lazy o tras `@defer`. Material y CDK son la librería de componentes oficial de
  la app (decisión del usuario): se usan a fondo, pero no en el bundle inicial
  sin necesidad.

### Añadir un componente de Material

1. Impórtalo en el componente standalone: `imports: [MatXModule]`. Con M3
   **no hay que tocar `_theme.scss`**: el componente ya lee los tokens.
2. Si necesita retoque de marca y su DOM vive en el overlay del CDK
   (menús, diálogos, tooltips), el ajuste va en `_material-overrides.scss`
   con los tokens `--mat-<componente>-*`, nunca clases internas; si vive dentro
   del componente, en su propio `.scss`.
3. Si el componente es de un módulo, que entre con el módulo (lazy), no en
   `MainLayout`.

Módulos en uso hoy: `MatButtonModule`, `MatMenuModule`, `MatListModule`,
`MatDividerModule`, `MatIconModule` (+ `A11yModule` y `DragDropModule` del CDK;
este último en el panel de control para reordenar bloques, sin tema propio).

### Por qué Material y no otra librería

- Es oficial: mismo ciclo de vida que Angular, sin riesgo de abandono.
- El CDK ya estaba en el proyecto (overlay del selector de calendario).
- `MatMenu` resuelve gratis lo caro de un menú: `role`, teclado, foco,
  reposicionamiento y `Escape`.
- Es tematizable de verdad: no arrastramos un segundo sistema visual.
- Se importa por componente: pagamos sólo lo que usamos.

No añadimos PrimeNG/NG-ZORRO (segundo design system, incoherencia visual)
ni Tailwind (duplicaría esta capa de tokens).

## Iconos

Una sola vía: `<app-icon name="menu" />` — SVG inline. **No hay fuente de
iconos** (la de Material Symbols se declaraba «por si acaso», no se usó nunca
y se retiró el 16/11/2026): un icono que falte se añade al catálogo.

`app-icon` pinta su propio `<svg>` con los trazados del catálogo
(`core/ui/icon-registry.ts`, `iconShape(name)`): **sin Angular Material** desde
el 17/11/2026 (antes envolvía `<mat-icon>` y el `MatIconRegistry`, que entraban
en el arranque de todas las páginas sólo por esto). Cero peticiones de red,
cero CLS y tipado estricto vía `IconName`. Mide `1em` (el `svg` también, no
`100 %`: hay anfitriones que agrandan la caja) y el trazo se ajusta con
`[strokeWidth]` (≈2.2 en proyección). Para añadir uno: amplía `IconName` y
añade su trazado en `ICON_PATHS`. El compilador te avisará de los usos
inválidos.

## Tipografía

- **Display `Plus Jakarta Sans`** (`--font-display`) para encabezados e
  interfaz destacada.
- Sans `Inter` (`--font-sans`) para cuerpo, datos y controles.
- Serif `Playfair Display` (`--font-serif`) **sólo** para la marca (wordmark) y
  las citas/versículos. El porqué, en `docs/ai/47-design-language.md` →
  «Tipografía».
- Tamaños fluidos con `clamp()` en `--fs-*`. El más pequeño de la web es
  `--fs-2xs`; las versalitas llevan siempre `--ls-caps`.
- `html { font-size: clamp(16px, 0.35vw + 14px, 17px); }`: en la web el texto
  casi no cambia de tamaño con el ancho; la pantalla del templo tiene su propia
  escala (`30-presentation.md`).
- **Fuentes propias** (17/11/2026): las tres son variables y salen de
  `@fontsource-variable/*` (devDependencies), declaradas en
  `src/styles/_fonts.scss` con los subconjuntos `latin` y `latin-ext` (el
  rumano necesita ă, ș, ț). El build las copia a `/media/*.woff2` y el service
  worker las precachea. Sin Google Fonts: ni petición a terceros (privacidad,
  ver la página legal) ni dependencia de su CDN para que el templo arranque
  sin red. Fuente nueva: paquete `@fontsource-variable/<x>` + su `@font-face`
  en `_fonts.scss`.

Ojo: la tipografía **de Material** usa tamaños fijos en `rem` a propósito;
`clamp()` rompería sus cálculos de densidad.

## Marca — qué logo va en cada sitio

Hay **tres piezas de marca** y ninguna es una imagen suelta en `assets/`
(los PNG/WebP `logo-elim.*` y `logo-ineb.png` se retiraron: sólo servían sobre
fondo oscuro, se veían borrosos y estaban desfasados). Las tres son las mismas
que usa la app administrativa (`INEB_ELIM_Administrativ/elim-admin`), así que
las dos apps se reconocen como hermanas.

| Pieza | Qué es | Dónde vive | Dónde se usa |
| --- | --- | --- | --- |
| **Wordmark ELIM** | `ELIM` sobre `ARGANDA DEL REY`, tipográfico | `shared/brand-logo/` (`app-brand-logo`) | **Toda** representación de la iglesia dentro de la interfaz: cabecera, pie, escenario proyectable, panel de control |
| **Símbolo** | Paloma con la cruz recortada y cinta dorada, plano, en vectorial | `scripts/lib/brand-symbol.mjs` → `assets/pwa/v2/*` + `favicon.ico` | **Sólo como icono de la app**: pestaña, PWA, Apple touch, aviso y hoja de instalar, imagen de compartir. Nunca como adorno de una página |
| **Marca INEB** | Placa TECH + «IN» + «EB», SVG autocontenido | `shared/ineb-logo/` (`app-ineb-logo` + `README.md` = hoja de marca) | Entidad asociada: franja legal del pie, enlace a ineb.es |

Regla para la IA (y para cualquiera): **¿la iglesia dentro de la UI? →
`app-brand-logo`. ¿Icono de la app? → `npm run pwa:icons` (símbolo). ¿INEB? →
`app-ineb-logo`.** Nada de PNG a mano, nada de copiar marcado, nada de
«actualizar» colores. Si aparece la necesidad de un cuarto uso, se añade aquí
antes de tocar código.

### Wordmark: `app-brand-logo`

`src/app/shared/brand-logo/` es **la única** representación de la iglesia en
toda la interfaz, y su `README.md` es la **hoja de marca** (retícula, colores y
contrastes medidos, mínimos, fondos, prohibiciones, reproducción fuera de
Angular). La consumen la cabecera (`size="md" tone="light"`), el pie
(`size="lg" tone="dark"`), el escenario proyectable (`size="xl" [link]="null"`) y
el panel de control (`size="sm"` sobre pastilla clara). Si hace falta la marca en
un sitio nuevo, se importa el componente; **no** se copia el marcado ni se
inserta una imagen.

Como `app-ineb-logo`, es una carpeta **autocontenida** que se copia tal cual a
otra app: paleta y tipografías declaradas dentro con los valores de marca
(`--brand-navy`, `--brand-gold`…, iguales a `navy(700)` / `gold(500)` / `gold(700)`
de los tokens), CSS plano sin mixins de `ds`, y ngx-translate **opcional** (el
nombre accesible sale de `brand.name` si hay traductor; si no, de `label`). Es la
excepción consciente a la regla de «sólo variables semánticas»: la marca no es
tema, es identidad, y debe verse igual en cualquier app de la iglesia.

| Entrada        | Valores                                   | Para qué                                        |
| -------------- | ----------------------------------------- | ----------------------------------------------- |
| `size`         | `sm` \| `md` \| `lg` \| `xl` \| `context` | Fija `--brand-size`; todo lo demás deriva. `context` deja el tamaño al `--brand-size` del consumidor (otras apps). |
| `tone`         | `light` \| `dark`                         | Claro: navy + oro profundo. Oscuro: papel + oro. Cada tono lleva su oro: no son intercambiables (2,0 y 3,0 de contraste cruzados). |
| `link`         | ruta, `https://…` o `null`                | Externa → pestaña nueva; `null` → `role="img"` no navegable. |
| `showLocation` | `boolean`                                 | Forma compacta (sólo el nombre), mínimo 16 px.  |
| `mono`         | `boolean`                                 | Una tinta: la localidad toma la del nombre (sello, grabado). |
| `label`        | texto                                     | Nombre accesible explícito; vacío = traducción o «Biserica Elim». |
| `seal`         | `{ value, label }` \| `null`              | Sello temporal a la izquierda («25» dorado al alto de la marca; `label` sólo para el nombre accesible). Lo activa `core/anniversary.config.ts` por fechas en cabecera y pie; ver README → «Sello». |
| `name` · `location` | texto                                | Constantes de marca (`Elim` · `Arganda del Rey`); no son traducciones y por eso **ya no están en `i18n/*.json`**. |

La escala es responsabilidad del componente, no del consumidor: `md` es fluida
(`clamp(24px, 5vw, 1.8rem)`: 24 px en móvil, ~36 en escritorio) y `xl` se recorta
en proyectores apaisados de poca altura. **Mínimo de la forma completa: 24 px**
(la localidad queda en 6,9 px, el mismo listón que INEB da a «TECH» en su
mínimo); por debajo, `showLocation="false"`. Con los presets no se sobrescribe
`--brand-size` desde fuera (`:host(.is-*)` gana); para eso está `context`.

La marca es puramente tipográfica y sólo dice el nombre y el sitio: `ELIM`
sobre `ARGANDA DEL REY`. `brand.name` («Biserica / Iglesia Elim») sigue en i18n
pero sólo como `aria-label` (reactivo al idioma) y en el `<title>`.

Construcción del lockup (`.brand__name` / `.brand__city`):

- `ELIM` en serif, versalitas y `letter-spacing: 0.22em`: una palabra de cuatro
  letras necesita tracking para leerse como marca y no como una palabra suelta.
- **La localidad se justifica sola al ancho de `ELIM`.** No hay tracking
  calibrado a mano ni números mágicos por breakpoint:

  1. `.brand` es una rejilla de una sola columna. Sólo el nombre aporta
     ancho, y su `margin-inline-end: -0.22em` descuenta el `letter-spacing`
     que cuelga tras la «M», de modo que la columna mide **tinta** y no la
     caja con el hueco fantasma.
  2. La localidad usa `width: 0` + `min-width: 100%`: no aporta nada al
     tamaño de la columna pero la ocupa entera.
  3. `text-align-last: justify` reparte el sobrante entre las palabras y
     «REY» cae en la vertical exacta de la «M».

  Verificado de 375 a 1800 px: una sola línea y ≤ 0,61 px de diferencia entre
  los bordes derechos.
- El cuerpo de la localidad **deriva** del nombre
  (`calc(var(--brand-size) * 0.289)`) y también el hueco entre líneas
  (`row-gap: calc(var(--brand-size) * 0.14)`; antes usaba `em` del contexto y
  variaba con el cuerpo de la página): cambiar el tamaño nunca descuadra la
  proporción. Alto total 1,43 S, ancho ≈ 3,16 S.

Motivos para no volver a una imagen (no lo revirtáis sin uno mejor):

- 0 kB extra y nitidez perfecta a cualquier densidad de pantalla.
- La barra es translúcida (`glass()`); un PNG/WebP con fondo propio peleaba con
  el contraste al hacer scroll sobre el hero.
- No provoca CLS: no hay imagen que cargar.

`CHURCH_CONFIG` ya **no tiene** campo `logo`: no hay imagen de marca que
configurar. Los metadatos (manifest, `apple-touch-icon`, favicon) apuntan a los
iconos generados, no a un logotipo.

### Símbolo: sólo en los iconos de la app

Rediseño del 30/12/2026. El icono anterior era el disco interior del sello
institucional reducido: relieve, sombra, anillo y baldosa, cuatro capas para un
dibujo alto y estrecho que ocupaba un tercio del ancho. A 16 px era una mancha.

Ahora es un **símbolo vectorial** con las tres piezas del sello (paloma, cruz y
cinta), redibujadas con pocos nodos. Los criterios son los de las guías de Apple
y Android y los de los sistemas de marca que funcionan a cualquier tamaño:

- **Una idea, dos colores, sin relieve**: blanco y oro sobre navy. Ni sombras ni
  degradados ni texto: el nombre lo pone el sistema debajo.
- **La cruz es un hueco** en el cuerpo de la paloma, no un color encima: vale
  sobre cualquier fondo y en una sola tinta.
- **Dos dibujos, no uno encogido**: `full` (≥ 64 px, cuatro plumas y cruz) y
  `small` (16–48 px: tres plumas, huecos y cinta más anchos, sin cruz, que a
  16 px medía un píxel y medio).
- **Centrado por la caja del dibujo**, no por su círculo: por el círculo se veía
  caído hacia la izquierda.

`npm run pwa:icons` (`scripts/generate-pwa-icons.mjs`, con `sharp`) genera una
pieza por uso en `src/assets/pwa/v2/`:

| Salida | Dibujo y alto | Para |
| --- | --- | --- |
| `app.svg` | `full` 68 %, esquinas 22,5 % | aviso y hoja de instalar, láminas |
| `icon-any-{48,96,192,512}.png` | el mismo | manifest `any`: escritorio, barra de tareas y diálogo de instalar |
| `icon-maskable-{192,512}.png` | `full` 58 %, a sangre (dentro del círculo de seguridad del 80 %) | manifest `maskable`: Android recorta con su máscara |
| `icon-monochrome-512.png` | silueta blanca, 56 % | manifest `monochrome`: iconos temáticos de Android 13+ |
| `apple-touch-180.png` | `full` 66 %, a sangre | iPhone y iPad (iOS redondea solo) |
| `tab.svg` | `small` 82 %, esquinas 20 % | pestaña; con el sistema en oscuro la baldosa se aclara |
| `tab-96.png`, `src/favicon.ico` (16/32/48) | el mismo | navegadores sin SVG y resultado de Google |
| `shortcut-*-192.png`, `badge-impreuna-96.png` | baldosa navy + icono de trazo | atajos del manifiesto y avisos de Împreună |
| `assets/pwa/icon-any-512.png` | copia con **dirección fija** | OneSignal, ficha de Google y JSON-LD |
| `og-image.jpg`, `og-square.jpg` | símbolo + nombre | enlace compartido |

**La carpeta lleva versión** (`ICON_DIR` en `brand-symbol.mjs`). Chrome no vuelve
a pedir un icono que conserva la dirección, así que las apps instaladas se
quedarían con el viejo. Al cambiar el dibujo: subir el número, regenerar
(`pwa:icons` y `pwa:install`), borrar la carpeta anterior y cambiar las rutas de
`index.html`, el aviso y la hoja. `install-media.test.mjs` falla si algo se queda
atrás. En **iPhone** el icono ya colocado no cambia: hay que quitarlo y volver a
añadirlo.

El sello institucional sigue en `scripts/assets-src/emblema-elim.png` como
referencia del dibujo; no se publica ni se usa para generar nada.

Manifiesto: `id`, nombre «Biserica Elim Arganda», descripción al día,
`theme_color` = fondo de la cabecera (`#faf9f6`; en `index.html` también la
variante oscura por `media`), `background_color` navy (splash), 5 atajos y 8
láminas de promoción por idioma (`assets/pwa/install/`, para la hoja «Instalar» de
Chrome; `79-install.md`). Los manifiestos (ro / es) se **generan**: `npm run pwa:install`. Chrome lo valida sin errores ni avisos de
instalabilidad. iOS: `apple-mobile-web-app-status-bar-style: default` (la
cabecera es clara; con `black-translucent` la barra salía blanco sobre blanco).

Nunca se edita un PNG a mano: se cambia el trazado en `brand-symbol.mjs` y se
regenera. Las capturas se rehacen a mano cuando cambie la portada (Playwright a
390×844 y 1280×800, a WebP).

### Marca INEB: `app-ineb-logo`

`src/app/shared/ineb-logo/` es una **carpeta autocontenida** (no depende de
tokens, i18n ni servicios) copiada tal cual desde la app administrativa; su
`README.md` es la **hoja de marca completa** (anatomía, retícula y medidas,
paleta, mínimos, fondos, prohibiciones, cómo reproducirla fuera de Angular).
Cualquier cambio en la marca se hace en una app y se copia la carpeta entera a
la otra.

Lo imprescindible para usarla bien:

- Entradas: `tone` (`dark` sobre fondo oscuro → nombre en blanco; `light` →
  navy), `variant` (`lockup` completa · `compact` una línea · `mark` isotipo ·
  `auto`), `mono`, `tile` (sólo `mark`), `label` (vacío = decorativo).
- El **alto lo fija el contexto** con `--ineb-size`, **en px**: la forma completa
  no baja de **32 px** (por debajo «TECH» no se lee); `compact` y `mark` admiten
  16 px. No uses `rem`: la raíz baja a 15 px en móvil.
- Colores fijos (`--ineb-yellow/red/navy`): tocarlos deja de ser la marca. El
  rojo es el mismo en todos los fondos.
- En esta web sólo aparece en el pie: `<app-ineb-logo tone="dark" />` dentro del
  enlace `.footer__partner` (que lleva el `aria-label`), a
  `clamp(32px, 2.4vw, 36px)`, atenuado al 75 % hasta el hover para no competir
  con la marca de la iglesia.

### Ojo con `StageComponent`

Usa `ViewEncapsulation.None`, así que sus selectores son globales. Por eso su
cabecera se llama `.stage-brand` y no `.brand`: un `.brand` global pisaría el
interior de `app-brand-logo`. Prefija siempre las clases del escenario.

## Pie de página

`src/app/shared/footer/` es la superficie oscura que cierra todas las páginas
públicas: franja de marca (logo, redes, instalar, donar y directo), las
columnas del mapa del sitio (desde 1024 px) con los datos de visita como una
más, los enlaces
útiles y una franja legal de una línea (©, versión, herramientas y la marca
de la entidad asociada, `app-ineb-logo`). Medidas y decisiones por ancho:
`15-navigation.md` → «El pie».

«Volver arriba» **no** vive en el pie, sino en el dock flotante
(`shared/floating-actions`): aparece tras pantalla y media de scroll y está
disponible en toda la página, no sólo al final. El dock deja de esconderse
sobre el pie mientras ese botón está activo, que es justo cuando más se
necesita.

Tres decisiones que conviene no deshacer:

- **Las columnas se derivan de `MAIN_NAV`** (`MAIN_NAV.filter(isNavGroup)`):
  añadir un grupo al menú lo añade al pie automáticamente. No hay lista
  duplicada que se pueda desincronizar.
- **Los datos salen de `CHURCH_CONFIG`** (dirección, correo, teléfono, redes):
  cambiar un dato es tocar un fichero.
- **Se monta con `@defer (on viewport)`** desde `MainLayoutComponent`, con un
  hueco que reserva su altura (`.shell__footer-ph`). Por eso puede ser rico
  sin coste en el primer pintado. Si crece mucho, ajusta esa altura.

### Holgura de la barra

Entre 1024 y ~1400 px la lista se comía la zona de acciones. Se resuelve en tres
pasos, sin tocar el orden de los elementos:

1. `padding-inline: clamp(0.4rem, 0.85vw, 0.8rem)` en `.nav__link` (y un
   `clamp` equivalente en `.nav__desktop`): comprime sin saltos al redimensionar.
   El techo es corto a propósito: a partir de `xl` reaparece el rótulo del
   donativo y hace falta ese margen.
2. Compartir **no está en la cabecera**. Va discreto al final de las migas
   (`app-breadcrumb`, `share--quiet`), en el dock flotante
   (`FloatingActionsComponent`) y en el menú móvil: es una acción secundaria y
   arriba sólo robaba espacio a la navegación. Con el de las migas, ninguna
   página pinta otro propio (perfiles, galería).
3. `.nav__donate` se repliega al icono por debajo de `xl`. Es el único ajuste
   que **no** depende del idioma: «Donativos» ocupa ~60 px más que «Doneață» y
   con el rótulo visible la lista invadía las acciones en castellano.

Si añades otro control a `.nav__actions`, vuelve a medir la separación entre el
último enlace y `.nav__donate` a 1024, 1280 y 1440 px **en los dos idiomas**.
El mínimo medido hoy es 9 px (1025 px, castellano).

### Diálogos sobre elementos transformados

El modal de compartir es un `<dialog>` abierto con `showModal()`, **no** un
`div` con `position: fixed`. Motivo: `ShareButtonComponent` se instancia dentro
del dock flotante y del cajón móvil, y ambos usan `transform` y
`backdrop-filter`; cualquiera de las dos propiedades convierte al ancestro en
bloque contenedor de sus descendientes fijos, así que el «modal a pantalla
completa» acababa midiendo 54×54 px dentro del propio botón. `showModal()`
promociona el elemento a la *top layer*, que ignora transformaciones, opacidad y
recortes de los ancestros, y añade atrapado de foco, cierre con Escape, fondo
inerte y `::backdrop`.

> Regla: cualquier capa flotante que nazca dentro de un componente con
> `transform`, `filter`, `backdrop-filter`, `perspective`, `contain` o
> `will-change` tiene que ser `<dialog>` + `showModal()` o un overlay del CDK.
> Hay que anular los estilos de agente de usuario del `<dialog>` (`margin`,
> `width: fit-content`, `max-width`, borde) y fijar `pointer-events: auto`,
> porque esa propiedad **sí** se hereda del ancestro aunque el elemento esté en
> la top layer.

## Ancho de lectura (`--w-prose`)

En `_base.scss` sólo **`p`** lleva `max-width: var(--w-prose)`. Los `li` **no**:
en esta app la mayoría de listas son rejillas de tarjetas, y limitarlas dejaba
las tarjetas estrechas dentro de contenedores anchos.

- Si necesitas prosa dentro de una lista, envuélvela en `.u-prose`
  (`.u-prose li` sí recibe el límite).
- Cualquier caja con `max-width` que deba quedar centrada necesita
  `margin-inline: auto` explícito: el `text-align: center` del contenedor no
  centra la caja. Ya está aplicado en `page-section` (`.section__head > p`) y en
  `_page-hero.scss` (`.page-hero__inner > p`).
- No parchees esto con `max-width: none` en el componente; corrige el origen.

## Accesibilidad y movimiento

- Foco visible siempre: `@include focus-ring` ya aplicado en `_base.scss` a
  botones, enlaces y controles. El contorno sigue la forma del propio
  elemento; el mixin ya **no** pone `border-radius: inherit` (12/11/2026: al
  enfocar, las píldoras y los círculos tomaban el radio del padre y se volvían
  cuadrados).
- **Foco: un color por tipo de superficie** (12/11/2026, WCAG 1.4.11: el
  anillo ≥ 3:1 contra lo que tiene al lado). Medido sobre los fondos reales:
  ningún oro pasa en claro y en oscuro a la vez (el mejor término medio,
  #ab8824, se queda en 2,86); el de antes, oro 600, daba 2,4–2,7 sobre blanco,
  lienzo y gris frío. Tokens:

  | Token | Valor | Dónde | Contraste mínimo |
  | --- | --- | --- | --- |
  | `--c-focus` | = `--c-focus-on-light` (por defecto) | todo lo claro | — |
  | `--c-focus-on-light` | oro 750 `#856618` | blanco, lienzo, avisos, tinte oro, gris frío | 4,6:1 (5,4 en blanco) |
  | `--c-focus-on-dark` | oro 300 `#e3c766` | navy 600–900, tonos de tarjeta, fotos con velo | 5,8:1 |

  **Regla**: toda superficie oscura con interactivos dentro declara en su
  contenedor `--c-focus: var(--c-focus-on-dark);` y todo lo que lleva dentro
  (incluido el anillo global) cambia solo. Una superficie clara metida en una
  oscura vuelve con `--c-focus: var(--c-focus-on-light);` (la tarjeta blanca
  de lectura en la franja de Împreună). Ya declarado en: `.ui-dark`,
  `.ui-band`, hero (`app-hero-carousel`), pie, barra de pestañas, franja
  «En directo» (`.onair`), Împreună (`.imp-head`, `.vid`),
  tarjeta navy de Contact (`.card`), monedero de Donează (`.wallet`), pastor
  en Conducere (`.feature--pastor`, `.hero--pastor`), Botezuri (`.bz-hero`,
  `.bz-feature`), Talantul en su página (`.tn-hero`, `.tn-enroll`), Departamente (cierre de
  la predicación `.close`), Invitați (`.gst-hero`, `.gst-close`), panel del
  cartel (`.promo__panel`) y ediciones de la galería.
- **Nunca un color de foco a mano** (`#d4af37`, `var(--c-gold)`,
  `$color-gold`): sobre claro daban 1,8–2,0:1. Siempre `var(--c-focus)`, que
  sigue a la superficie. Si el anillo va en sombra (fotos de mosaico):
  `box-shadow: 0 0 0 3px var(--c-focus)`. El antiguo `--focus-ring` (halo oro
  al 45 %) se retiró: como único indicador daba 1,3:1, y una variable con
  `var()` dentro se resuelve en `:root` y no seguiría a la superficie.
- **Trampa**: `@include focus-ring` dentro de un `&:has(… :focus-visible)`
  genera `…:has(…):focus-visible`, que nunca casa (la tarjeta del concurso se
  quedaba sin anillo). Dentro de `:has()` se escribe el `outline` a mano.
  Otra: un `:focus-visible` metido sólo en la consulta del móvil deja el
  anillo del navegador en escritorio (`.steps` de la predicación).
- Campos de formulario: borde + anillo del token encima del borde
  (`outline-offset: -1px`); el borde oro de 1 px solo no bastaba.
- **Cómo se audita**: en el navegador, una pulsación real de Tab (modalidad
  teclado) y después `focus()` elemento a elemento leyendo el `outline`
  calculado (y el del `::after` o el antepasado, para enlaces estirados)
  contra el fondo efectivo (capas compuestas; en degradados, cada parada).
  12/11/2026: 0 fallos en 30 páginas (portada, Împreună, Citirea Bibliei,
  Program, Biserica, Media y sus bloques, Contact, Donează, Despre noi,
  Conducere y un perfil, Botezuri y un candidato, Talantul, Departamente y
  Tineret, Invitați, anuncios, familias, cauzas, credo, `/stil`), menús
  desplegables, cajón del móvil y barra de pestañas.
- Objetivos táctiles ≥ 44 px (`@include tap-target`).
- Todo lo que anime debe tener su bloque `@include motion-reduce`.
- Contraste: hay un bloque `@media (prefers-contrast: more)` en `_semantic.scss`.
- **`--c-muted` (texto secundario) = `rgba(#2d3748, .72)`**: ≈ 5,1:1 sobre
  blanco y ≈ 4,8:1 sobre el fondo de página (AA). Hasta el 12/11/2026 era
  `.66` = #747b86 = **4,26:1** y suspendía en la miga de pan y los
  metadatos; varios módulos lo oscurecían por su cuenta. **`--c-faint`**
  (`.46`, ≈ 2,6:1) es sólo para lo decorativo o deshabilitado: nunca para
  texto que informe (se corrigieron la nota y «opcional» del formulario de
  contacto y el final de Rugăciune pentru familii). Barrido con axe
  (contraste) sin fallos en `/`, `/impreuna`, `/program`, `/contact`,
  `/media/citirea-bibliei` y `/rugaciune-pentru-familii`; en `/despre-noi`
  sólo los numerales oro de las épocas, decorativos (`aria-hidden`).
