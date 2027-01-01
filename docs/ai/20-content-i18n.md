# 20 · Contenido e i18n

## Principio

- **Datos no traducibles** (URLs, handles, fechas ISO, gradientes, IDs) →
  `src/app/core/church.config.ts`.
- **Textos visibles** → `src/assets/i18n/es.json` y `ro.json`.
- Los textos propios de un servicio concreto (título de la predica, nombre del
  predicador) viven en `church.config.ts` porque no se traducen: son nombres
  propios en rumano.

## `church.config.ts` — estructura

```ts
ChurchConfig {
  logo, publicUrl,
  youtubeChannelUrl, youtubeStreamsUrl, youtubeChannelId, youtubeApiKey,
  socials: SocialLink[],          // id, i18nKey, handle, url, icon, gradient
  mediaGalleryUrl,
  mediaEvents: MediaEvent[],      // id, i18nKey, image, thumb, gradient, driveUrl
  weeklyProgram: WeeklyProgram[], // id, day (0=Dom…6=Sáb), dayLabel (rumano, sólo proyección; en la web, schedule.dayName(day)), time, title, description
  upcomingEvents: UpcomingEvent[],// id, date 'YYYY-MM-DD', time, title, description, verse?, preacher?, worshipLead?
  announcements: Announcement[],  // id, title, date?, time?, place?, lead, sections[], footnote?, publishedOn?, expiresOn — ver 35-announcements.md
  location: ChurchLocation,       // address, city, mapsShareUrl, mapsQuery
  contact: ChurchContact,         // email, phone, phoneDisplay, whatsapp, officeHoursKey
  donations: DonationInfo,        // holder, bank, bic, bizum, accounts: DonationAccount[]
}
```

> `contact` es **real** desde el 29/09/2026 (correo y teléfono del pastor);
> el mismo número atiende **WhatsApp** (confirmado). Con `whatsapp: null`, ni la
> página de contacto ni el pie pintan el botón. Los enlaces `tel:` y `wa.me`
> se componen con `core/util/contact-links.ts`; el chat se abre con el saludo
> `contact.quick.whatsapp_text` ya escrito (editable antes de enviar).
> **Formulario de contacto** (30/09/2026): se envía por detrás, sin abrir el
> gestor de correo (`ContactFormService` → Web3Forms, `contact.form` en
> `church.config.ts`). La clave es pública por diseño (sólo envía al buzón
> con el que se creó) y el correo llega con «Responder a» = el visitante.
> Antispam sin captcha (campo trampa + 3 s mínimos; al bot se le simula el
> éxito) y casilla RGPD obligatoria. **Mientras `accessKey` sea `null` el
> formulario no se pinta** (23/12/2026): quedan las acciones directas y, a dos
> columnas, los datos con el mapa y la semana; `/legal` cambia su texto. Al
> poner la clave vuelve solo. `donations` ya es
> **real** (29/09/2026): una cuenta en euros en BBVA a nombre de «IGLESIA
> APOSTOLICA ELIM», IBAN comprobado, sin Bizum. `bank`, `bic` y `bizum`
> admiten `null`: lo que no exista no se pinta.

**Página «Donează»** (29/09/2026, de 1.870 a ~680 px en escritorio): una
pantalla en dos columnas — el porqué (lema, versículo, destinos 2 × 2) y la
**tarjeta de donación** (Bizum primero y agrupado «600 000 000»; IBAN por
divisa, nunca cortado con «…»; titular/banco/BIC en pequeño; el aviso de
datos de ejemplo es una píldora dentro de la tarjeta). En móvil la tarjeta
va justo tras el versículo, antes de los destinos. Una cuenta que no exista
se borra de `accounts` y la tarjeta se adapta; sin Bizum (`null`), no sale.

> `youtubeApiKey` está restringida por HTTP referrer, por eso puede vivir en el
> repositorio. **No añadas secretos reales** aquí; los del cron viven en
> GitHub Secrets (ver `docs/ai/50-build-deploy.md`).

## `leadership.config.ts` — el organigrama

Vive **aparte** de `church.config.ts` porque no es una lista más: es un grafo
personas ↔ departamentos, y se actualiza cuando cambia la iglesia, no cuando
cambia la web.

```ts
PEOPLE              // registro único de nombres → deriva el tipo `PersonId`
LEADERSHIP_OFFICES  // 7 cargos de gobierno, del pastor a los cenzori (Department[])
CHURCH_COMMITTEE    // comitetul bisericii: sólo PersonId, en el orden del acta
SERVICE_AREAS       // 7 áreas, cada una con sus departamentos
PEOPLE_INDEX        // derivado: PersonId → todos sus cargos
```

Regla de oro: **el nombre se escribe una sola vez**, en `PEOPLE`. Los
departamentos sólo guardan `PersonId`, así que una referencia a alguien que no
existe **no compila**, y el «¿qué más hace esta persona?» de la ficha se
calcula solo recorriendo la estructura.

| Quiero…                        | Hago                                                                       |
| ------------------------------ | -------------------------------------------------------------------------- |
| Añadir una persona             | Entrada en `PEOPLE` + referencia desde su departamento                     |
| Cambiar quién lleva algo       | Editar `members` de ese `Department`                                       |
| Cambiar el comité              | Editar `CHURCH_COMMITTEE`: lista de `PersonId`, sin función propia         |
| Añadir un departamento         | Meterlo en su `ServiceArea` + clave `leadership.departments.<id>` en es/ro |
| Añadir un cargo permanente     | Valor en `PersonTitle` + clave `leadership.titles.*`                       |
| Añadir una función interna     | Valor en `ServiceRole` + clave `leadership.roles.*`                        |
| Añadir grupos de un departamento | Patrón de Copii y Laudă: el departamento madre lleva al responsable (`lead`) y cada grupo es un `Department` hermano justo debajo (`worship_<grupo>`, rótulo «Laudă · Eben-Ezer»), con quien lo conduce sin rol. Así la fila de la tabla ya dice «grupo → persona», y el perfil y el buscador lo recogen solos |
| Poner la foto de alguien       | `node scripts/import-leadership-photos.mjs "<carpeta>"` (fichero «Nombre Apellido.jpg»; ver abajo). No se toca `PEOPLE` |

**Página «Conducere»** (rediseño del 29/09/2026, de 4.200 a ~1.850 px en
escritorio): tres bloques — conducerea **por personas** (cada una una vez,
avatar + todos sus `titles`; el pastor destacado), comité en tira de
avatares y **directorio** de las siete áreas en paneles en columnas con
buscador (persona o departamento, sin distinguir diacríticos). El avatar
(`features/leadership/public/person-avatar.component.ts`) pinta la foto si la hay (`cover`,
circular) y, si no, las iniciales sobre un tono de marca estable por nombre:
las fotos pueden llegar de una en una.

Segunda revisión (29/09/2026): **enlace por persona** (`/conducere#<id>` abre
su ficha; abrir/cerrar la ficha pone/quita el ancla con `replaceState`; la
ficha trae «copiar enlace»); la ficha lista **sólo dónde sirve** (los cargos
de gobierno ya van en sus etiquetas, antes se repetían en plural); cada
tarjeta de conducerea dice cuántas slujiri tiene; la búsqueda resalta a las
personas que coinciden, anuncia el resultado (`aria-live`) y se recalcula al
cambiar de idioma; contador de departamentos por área.

**Revisión del 05/10/2026 — índice + perfiles propios** (estado vigente).
Quien lo quiere tiene **su página** `/conducere/<id>` (`features/leadership/person-profile/`,
chunk propio). Ver «Perfiles opcionales» más abajo.

*Diseño* (decisión firme del usuario: «simple y profesional, digno de una app
escalable»; **sin dorados, brillos, tramas ni degradados**; compacto y
aprovechando el espacio para imágenes y textos):

- Superficies blancas con filete gris; **navy como único acento**. Fotos **a
  sangre** (la imagen llena su hueco de la tarjeta; `lead-photo-fill`).
- Jerarquía por tamaño y posición: **pastor** en la tarjeta principal, navy
  liso y foto mayor; **pastor asistente** al lado en claro; el resto de la
  conducerea en tarjetas con la foto 4:5 (también en móvil, como el comité:
  3 + 3 + 1 centrado). Comité con las mismas tarjetas en pequeño
  (`tiles--compact`). Columnas por consulta de contenedor (`--cols`; 7 → 3/4/7,
  9 → 3/5/9) y la última fila incompleta centrada. Directorio con dos
  vistas (departamentos / personas). Por departamentos = **directorio en tabla**
  (petición del usuario: «más serio y mejor estructurado»): cada área es una
  cabecera gris + una fila por departamento (`dl`: nombre en columna fija de
  11rem | personas en línea, enlaces de texto con miniatura y rol en gris,
  nunca cortados). Dos columnas continuas en orden de lectura, partidas por
  el punto que las deja más parejas (`splitInTwo`); una sola por debajo de
  `lg`; en móvil el departamento va encima de las personas. Se descartaron el
  mosaico de píldoras (informal) y la rejilla de tarjetas alineadas (tarjetas
  estiradas con huecos).
- **Fotos SIEMPRE enteras** (05/10/2026, petición firme del usuario): el avatar
  pinta con `contain` y cada hueco de foto tiene la proporción 4:5 del retrato
  (`aspect-ratio: 4 / 5`), así llena sin recortar. Nada de huecos cuadrados,
  16:10 ni círculos (las miniaturas del directorio son retratos 1,2 × 1,5rem).
- Perfil: cabecera con la foto 4:5 a sangre (móvil: foto de 7,5rem a la
  izquierda con el nombre al lado; resumen y cifras debajo);
  el del pastor en navy liso. Relato (biografía, versículo en Playfair,
  explicaciones) + columna con dónde sirve y con quién; anterior / siguiente.
- Avatar sin foto = silueta gris sobre gris claro (`person-avatar`, sin
  tamaño propio: lo pone el contenedor con `--avatar-size` o al 100 %).
- **Fotos de perfil** (05/10/2026): `scripts/import-leadership-photos.mjs`
  recorta a retrato 4:5 (lados con `attention`, nunca la cabeza), genera
  160 · 320 · 640 · 960 · 1600 px en WebP q90 sin metadatos y regenera
  `core/leadership-photos.generated.ts`; `personPhoto(id)` (`person-photo.ts`)
  y `photoSource(photo, slot)` monta `src`/`srcset`. Cada uso del avatar pasa
  `slot` (`tiny` ≤160 · `small` ≤320 · `card` 320–640 · `hero` 320–960; el visor,
  todas) y `sizes` (ancho pintado, o 0,8 × alto si el hueco es más alto que
  ancho); la cabecera del perfil va `eager`. Los rangos existen porque Chrome
  reutiliza una variante mayor ya en memoria: tras abrir el visor, una tarjeta
  pintaba la de 1600 px reducida ×8 → muaré en trajes y listones. Una foto de < 640 px de ancho sale con aviso: pedir otra.
  - **Si el recorte automático descentra** (cabeza a un lado del cuerpo, foto
    apaisada): recortar antes a 4:5 a mano y pasarle el PNG al script (si ya
    es 4:5 no recorta). Manda **la cara en el eje** (Pavel Negrușier,
    23/10/2026: centrar los hombros dejaba la cara al 45 % y se veía
    torcido); sólo si la cara ya cae cerca del centro se igualan los hombros
    (Ionel Sidor).
- **Tarjetas destacadas** (pastor y asistente), 23/10/2026: la foto marca el
  alto (`align-self: stretch` + `width: 100%` + 4:5); en móvil foto de 9 / 7,5
  rem y resumen a 2 líneas, y si la tarjeta mide < 21 rem (contenedor
  `feature`) se ocultan resumen y nº de slujiri. El botón de ampliar del
  visor va abajo a la derecha en los retratos (`lead-portrait-badge`, vars
  `--viewable-badge-*` de `viewable.directive.ts`).
- **Foto de grupo del comité** (23/10/2026): `assets/groups/comitetul_bisericii_2026-{960,1600,2560}.webp`,
  debajo de las tarjetas del comité, a todo el ancho y ampliable en el visor.
  Va fuera de `assets/leadership/` porque el script tomaría cualquier
  `<nombre>-<ancho>.webp` de esa carpeta por una persona.
- Estilos comunes en `features/leadership/_leadership-shared.scss`.

*Arquitectura*:

- `leadership.view.ts`: **modelos de vista constantes** (tarjetas de persona,
  directorio resuelto, cifras, `normalize`, `highlight`). Las plantillas sólo
  leen campos; nada de llamadas a funciones por tarjeta.
- **Estado del directorio en la URL** (`?vista=persoane&q=…`), escrito con
  `Location.replaceState` (sin navegar ni mover el scroll): se comparte una
  búsqueda y «atrás» desde un perfil la conserva. Índice de búsqueda por
  idioma (`computed`). Atajo `/` para buscar; coincidencias resaltadas
  conservando diacríticos (`HighlightPipe`, puro).
- **Guardas perezosas** (`leadership.guards.ts`, cargadas con `import()` desde
  `app.routes.ts` para no inflar el bundle inicial): id inexistente → índice;
  `/conducere#<id>` antiguo → perfil. Ambas con `replaceUrl`.
- **Migas de pan con el nombre**: `BreadcrumbTailService` (core/navigation);
  una página de detalle pone su nombre y la migaja lo añade como último eslabón.
  Si lo que cambia es una clave de traducción (ubicación, páginas legales),
  `follow(señal)`: la suelta sola al salir.
  Pestaña y metadatos: `SeoService.setOverride`.
- En el perfil, cada departamento enlaza al directorio filtrado (`?q=`).
**Perfiles opcionales (07/10/2026).** El perfil propio ya no es de todos:
sólo lo tiene quien lo quiere. Único control: `PERSON_PROFILES` en
`core/leadership-profiles.config.ts` (hoy: Pavel Negrușier, Grigore Tomoiagă,
Gabriel Daniel Cifor), los tres **sin biografía** (`null`) hasta que la
entreguen. **Nunca texto de relleno**: la maqueta de lorem ipsum que llevó el
de Pavel Negrușier (07/10/2026) se retiró el 10/11/2026 a petición del usuario
—se veía en público, también en la tarjeta destacada de `/conducere`—.

- **Clave presente** = tiene perfil. Valor `null` = **sin biografía** (aún no la
  ha entregado); valor `PersonStory` = **con biografía** (`summary`, `bio[]`,
  `sections[]`, `verse`, `since`; todo opcional, se pinta lo que haya).
- `PersonCard.link` es `string[] | null`. Las plantillas pasan `null` tal cual a
  `[routerLink]`: el `<a>` queda **sin `href`** (ni foco, ni clic, ni hover;
  `lead-card` sólo reacciona con `[href]`). Una plantilla para los dos casos.
- **Tarjetas con dos acciones, sin anidar controles** (07/10/2026): la tarjeta
  es un `<article>`; la **foto** abre el visor (`[appViewable]`, para todos los
  que tienen foto real) y el **nombre** es el enlace al perfil, estirado
  (`lead-stretch`: su `::after` cubre la tarjeta; la foto va por encima con
  `lead-above-stretch`). Hover y anillo de foco los pinta la tarjeta con
  `:has()`. Aplica a destacadas, conducerea, comité y filas por personas.
- Cómo se distingue quién se abre: tarjetas con la marca «Vezi profilul →» al
  pie (alineada en la fila); filas del directorio con chevron; en la tabla por
  departamentos, nombre navy con subrayado tenue (con perfil) o en color de
  texto (sin él). La nota bajo «Conducerea» sólo sale si alguien del bloque
  tiene perfil. Tarjetas destacadas: «Vezi profilul» sólo si lo hay.
- Perfil con biografía: relato + columna lateral pegajosa. **Sin biografía**
  (`layout--facts`): sin hueco; «Unde slujește» y «Slujește împreună cu» a todo
  el ancho, parejos y en rejilla (`auto-fill`), crecen con los datos.
- «Slujește împreună cu» enlaza sólo a compañeros con perfil. Anterior /
  siguiente recorre sólo los perfiles (`PROFILE_CARDS`); con 2, sólo
  «siguiente»; con 1, sin paginador.
- Guarda `personHasProfile`: `/conducere/<id>` de alguien sin perfil (o
  `/conducere#<id>` antiguo) → `/conducere?vista=persoane&q=<nombre>`, con
  `replaceUrl`. Id inexistente → índice. La ruta ya no es `noindex`.

| Quiero…                        | Hago                                                                       |
| ------------------------------ | -------------------------------------------------------------------------- |
| Dar perfil a alguien           | `'<id>': null` en `PERSON_PROFILES` (`leadership-profiles.config.ts`)      |
| Ponerle la biografía           | Cambiar su `null` por un `PersonStory`                                      |
| Retirar un perfil              | Borrar su clave: los enlaces viejos llevan al directorio filtrado          |
| Migas con el nombre en otra página de detalle | `BreadcrumbTailService.set(nombre)` y `set(null)` al destruirse |

`Assignment.roles` es una lista: alguien puede ser responsable **y** director
del mismo departamento sin aparecer dos veces en la tarjeta. Y un cargo de
gobierno puede declarar `impliedTitle` para no repetir «Cenzor» debajo de un
nombre en la tarjeta que ya se titula «Cenzori».

> `church.config.ts → ministries` es **otra cosa**: los 8 bloques de «dónde
> puedes servir» de la portada, en clave de invitación. No los borres pensando
> que duplican el organigrama. Con `department`, el chip enlaza a la página de
> ese departamento; sin él, al organigrama.

## Recetas

### Añadir un evento futuro (Evenimente viitoare)

```ts
// core/content/events.content.ts → UPCOMING_EVENTS
{
  id: 'botez_2026_09_13',
  date: '2026-09-13',        // ISO, se parsea en hora local
  time: '10:00',
  title: 'Botez',
  description: '…',
  verse: '…',                // opcional
  preacher: '…',             // opcional
  worshipLead: '…',          // opcional
}
```

**Un culto especial que cambia el horario del día** (Nochebuena a las 19:00 en
vez del jueves a las 20:30; 23/12/2026): `replacesProgram: true` en el evento.
Ese día los cultos de siempre desaparecen de la portada, el programa, la
proyección, la cuenta atrás, el calendario de suscripción y la reunión de
tineret, y en su lugar va el evento. A la **misma** hora que un culto no hace
falta: el evento ya manda. El pasaje va en `description` (se lee en todas las
tarjetas; `verse` sólo en la destacada y es para la cita entera). Si aún no se
sabe el tema, un título neutro («Slujbă de Crăciun») y se cambia al llegar.

No hace falta borrar los pasados: `ScheduleService` los filtra solos (y
salen en el desplegable «Evenimente trecute»).

El **calendario de suscripción** («Abonează-te», `assets/calendars/elim-events.ics`)
sale solo de esta lista y de `weeklyProgram` al publicar: nada que tocar.
Sin `time` → de día completo; a la hora de un culto → lo sustituye ese día.
Detalle en `50-build-deploy.md` → «Calendario de suscripción».

**Eventos automáticos de las reglas mensuales** (08/11/2026): Cina Domnului
y Seară de tineret (primer domingo, `weeklyProgram → duminica → monthly`) no
se cargan a mano: `ScheduleService.monthlyEvents` genera **la próxima vez
que toca** de cada sesión mensual (id estable `auto_<culto>_<hhmm>`,
`departments` de la sesión). Si se carga un evento manual ese día a esa hora
(con predicador, cartel…), manda el manual. Los generados no se cuelgan de
la semana (el programa ya lo dice en su día) ni se acumulan en el histórico. Cuando la
lista queda vacía, el bloque desaparece de la proyección automáticamente
(ver `docs/ai/30-presentation.md`).

### Actualizar el plan de lectura bíblica (Citirea Bibliei)

El plan vive en `src/app/core/bible-reading.config.ts` y **se genera** desde el
Excel de la iglesia (`PROGRAMARE_CITIREA_BIBLIEI.xlsx`, una hoja por mes):

```bash
python scripts/import-bible-plan.py "ruta/PROGRAMARE_CITIREA_BIBLIEI.xlsx"
```

- No edites el `.ts` a mano: la próxima importación lo sobrescribe entero.
- El script espera la estructura del Excel actual (A1 año, A2 mes, fila 3 de
  cabeceras y, por semana, 7 filas con el número en la primera y el resumen del
  tramo en la tercera). Si falta el resumen, lo deriva de las lecturas diarias.
- Qué semana se proyecta lo decide `BibleReadingService` (la que contiene
  *mañana*); cuando el plan termina el bloque se autoexcluye. Detalle en
  `docs/ai/30-presentation.md`. En la web, desde el día siguiente al último
  (`planEnded`) sale «Planul de citire s-a încheiat» encima de las semanas,
  que se pueden seguir abriendo. `check:content` avisa 30 días antes.
- Cuando llegue el Excel del año siguiente, basta con importarlo: los meses
  se ordenan por fecha y las semanas siguen la numeración del Excel.

### Añadir un anuncio (anunț)

Objeto `Announcement` en `core/content/announcements.content.ts`, con `expiresOn`
obligatorio. Es contenido estructurado (secciones en columnas) y se proyecta
como diapositiva propia mientras esté vigente. **Protocolo de redacción,
límites y ficheros: `docs/ai/35-announcements.md`** (léelo antes).

### Añadir una red social

1. Nuevo `SocialLink` en `socials` con `i18nKey` único.
2. `socials.items.<i18nKey>.name` y `.subtitle` en **es.json y ro.json**.
3. Si el icono no existe, añádelo a `shared/social-icon/social-icon.component.ts`
   (SVG inline, sin peticiones externas) y al tipo `SocialIcon`.

### Añadir un evento a la galería

1. Deja los originales en `src/assets/drive-media/`.
2. `node scripts/optimize-images.js` → genera `<nombre>.webp` (1600px) y
   `<nombre>-thumb.webp` (480px).
3. Nuevo `MediaEvent` en `mediaEvents` apuntando a esos ficheros.
4. `gallery.events.<i18nKey>.name` y `.date` en ambos idiomas.
5. **Enlace a sus fotos (`driveFolderId`)**:
   - Las subcarpetas viven en la carpeta pública «ELIM - ACCES PUBLIC»
     (`mediaGalleryUrl`). La subcarpeta debe estar compartida como
     «cualquiera con el enlace»; si cuelga de esa carpeta, ya lo está.
   - Se guarda **sólo el ID** (lo que va tras `/drive/folders/` y antes de
     `?`), con un comentario `// Drive: «<nombre de la carpeta>»` encima.
     Nunca la URL entera: `driveFolderUrl()` (`core/util/drive-folder.ts`)
     construye siempre `https://drive.google.com/drive/folders/<id>`, así que
     no puede colarse otro dominio ni un enlace mal pegado.
   - **Respaldo**: sin `driveFolderId`, o con uno que no tenga forma de ID
     (`[A-Za-z0-9_-]{10,}`), el botón abre la carpeta principal. Nunca queda
     roto. Un evento nuevo cuya carpeta aún no existe puede ir sin ID.
   - Comprobar: `npm run check:drive` (con red) pide cada carpeta sin sesión
     y falla si da 404 o pide iniciar sesión (privada). El build y la CI
     ejecutan la versión sin red (`--offline`: forma del ID y que dos eventos
     no compartan carpeta), que no depende de Drive.
   - Para sacar los ID de todas las subcarpetas de golpe: abre la carpeta
     principal en el navegador y lee los `data-id` de las filas (cada fila de
     carpeta lleva su ID).
   - **El `id:` debe ser la primera línea de la entrada**: `check:drive` lee
     el fichero con una expresión regular que corta por `{ id:`; un
     comentario antes del `id` funde la entrada con la anterior.
   - Hay una segunda carpeta pública, «ELIM - MEDIA POZE»
     (`1M7tbr2lZuzhJDGLw63KlcqGSHTctaYox`), con las fotos originales por
     evento (ANCORAT, Aniversar, Botez 31/05/2026, Fanfara Tarancón…).
   - Correspondencia actual (nov. 2026): botez → «BOTEZ 22-11-2026» (ediciones
     anteriores: «BOTEZ 31/05/2026» y «BOTEZ 2025-11-30»),
     colinde copii → «Concert Colinde Copi», colinde Elim → «Concert De
     Colinde Elim», revelion (31-12-2025) → «Revelion - 2026», zâmbetul →
     «Zambetul din cutie - 2025», ancorat_2026 → «MEDIA POZE › ANCORAT ›
     POZE CONFERINTA - NAOMI». En Drive hay además, sin evento en la web
     todavía: Evanghelizare (13/15-03-2026), Fanfara Tarancón (20-09-2026),
     Tabăra 2026 (25-26 iulie, Ávila) y Talantul în negoț 2026.


### Nueva edición de un álbum que ya existe (otro bautizo…)

No se añade otra entrada: el álbum (`id: 'botez'`) es siempre la edición
**más reciente** y `pastEditions` el registro de las anteriores.

1. Fotos optimizadas como en la receta anterior.
2. Copia los campos de imagen, `date` y `driveFolderId` actuales del álbum a
   un `MediaEdition` nuevo **al principio** de `pastEditions` (con su `id:`
   en la primera línea, para `check:drive`).
3. Pon en el álbum la foto, `date` (`YYYY-MM-DD`) y `driveFolderId` de la
   nueva edición, y actualiza `gallery.events.<i18nKey>.date` en ambos
   idiomas (es el rótulo de la más reciente; las anteriores se rotulan solas
   desde `date`).
4. `pastEditions` va **al final** de la entrada. `npm run check:drive`.

Un álbum que hoy tiene una sola edición se convierte igual: se le añade
`date` y `pastEditions`. Diseño: `40-styling.md` § Galería.

### Cambiar el programa semanal

Edita `weeklyProgram`. `day` usa la convención de `Date.getDay()`
(0 = domingo). `ScheduleService` rota la lista para que hoy salga primero.

**Quitar o añadir un culto** es borrar o escribir su entrada. Salen solos la
semana (el día sin culto queda como «Fără serviciu»), el próximo culto, el menú,
la proyección, el calendario de suscripción, la cifra «Servicii pe săptămână»
(`church.config.ts → stats`) y los días de la respuesta «Când vă adunați?». A mano:

1. `npm run pwa:install`: la lámina de instalación pinta el horario (un test lo
   exige). Subir sólo las `program*`: las demás cambian por ruido de imagen.
2. Lo que se dice con palabras: `faq.items.schedule`, la descripción de
   `/media/program` en `{ro,es}.json` y `81-google.md` (ficha de Google).
3. La glosa de `guests.config.ts` y las `repetiții`, si dependían de ese culto.

**Excepciones mensuales** (`monthly`, 01/11/2026): el primer domingo de cada
mes, a las 10:00 es **Cina Domnului** y a las 18:00 **Seară de tineret**:

```ts
monthly: [
  { rule: { weekday: 0, nth: 1 }, time: '10:00', title: 'Cina Domnului' },
  { rule: { weekday: 0, nth: 1 }, time: '18:00', title: 'Seară de tineret' },
],
```

`rule` es la `MonthlyRule` de `util/recurrence.ts` (`nth` 1–4 o −1 = último);
`time` tiene que ser una de las horas del culto (renombra sesiones, no añade
cultos). `ScheduleService` lo resuelve **por fecha**: `weeklyProgram` y
`todayProgram` llevan el título de su próxima fecha («Cina Domnului · Seară de
tineret»), `nextService` el de la sesión concreta y `week` las sesiones de cada
día (`sessions`, `special`, `specialRule`) y la regla cuando no toca
(`monthlyNote`). Así lo dicen a la vez la tira «Când ne întâlnim», la tarjeta
AZI y el rótulo del hero, la proyección y el menú.

En la tira (`shared/week-schedule`): el día que toca, la celda lleva el rótulo
«PRIMA DUMINICĂ DIN LUNĂ» y cada hora con su culto en una línea (hora en oro
macizo); las demás semanas, una línea a todo el ancho bajo la semana con la
próxima fecha («PRIMA DUMINICĂ DIN LUNĂ · 6 DEC. — 10:00 Cina Domnului · 18:00
Seară de tineret»). Ahí y no dentro de la celda: dentro estiraba las siete
celdas de 146 a 216 px. Textos: `weekly.monthly.nth_{1,2,3,4,-1}`.

### Editar o añadir un artículo de la confesión de fe

La confesión (`features/credo/`) separa **estructura** de **texto**:

1. `credo.data.ts` sólo declara las 4 partes y los ids/números de artículo.
   Para añadir uno, súmalo a la parte que corresponda y renumera si hace falta.
2. El titular, el cuerpo y las referencias bíblicas viven en
   `src/assets/i18n/credo-articles.{ro,es}.json`, bajo `credo.articles.<id>`.
   Ese fichero **no está en el bundle inicial**: se descarga como chunk propio.
3. Los rótulos de las partes, el índice y el cierre sí están en `ro.json`/
   `es.json` bajo `credo.*`, porque la página «Quiénes somos» los reutiliza en
   su avance.
4. `npm run i18n:check` valida que ro y es siguen teniendo las mismas claves.

### «Povestea noastră» (`/despre-noi`): historia de la iglesia

Fuente única: el discurso de los 25 años, transcrito y corregido en
`docs/fuentes/discurs-25-ani.md`. Nada de la sección se inventa: capítulos,
cifras y obras salen de ese texto (lo dudoso va marcado `[?]` y no se publica).

- Datos (ids, orden, cifras): `features/about/about-story.data.ts`
  (`STORY_CHAPTERS`, `STORY_FACTS` + `STORY_FACTS_AS_OF`, `STORY_WORKS`).
  Textos: `about.story.*` en `ro.json` / `es.json`.
- **Cifras con fecha**: al cambiar miembros / aparținători se actualiza
  `STORY_FACTS_AS_OF` (se pinta «Cifre din octombrie 2026» en el idioma
  activo) y la frase de `about.story.chapters.today.body`, que las repite.
- **Cronología** (`STORY_ERAS`): las cinco épocas del vídeo de los 25 años,
  cada hito con fecha (`AAAA`, `AAAA-MM` o `AAAA-MM-DD`, formateada en el
  idioma activo) y, si existe, el id de YouTube de la grabación que lo
  prueba («Vezi»). Fuentes y huecos: `docs/fuentes/cronologie-elim.md`.
  Hito nuevo = una línea + su texto en `about.story.eras.<época>.milestones`.
  Desktop: 3 columnas (época · resumen · hitos); < lg 2; < sm 1 y la fecha
  sube encima del hito.
- Añadir una obra o un grupo: una línea en `STORY_WORKS` + su texto. La
  rejilla va 4 → 2 (< `lg`) → 1 (< `xs`) para que cuatro grupos nunca
  queden 3 + 1.
- Versículo de cierre (1 Samuel 7:12) en Playfair: es versículo.

### Textos largos de una sola página

Si un bloque de texto supera ~5 kB y sólo lo usa una ruta, no se mete en
`es.json`/`ro.json`: se crea un paquete `src/assets/i18n/<pack>.{es,ro}.json`
y se carga desde un `ResolveFn` con `TranslationPackService.load()`, que hace
el `import()` dinámico y lo fusiona en el diccionario del idioma activo (y lo
vuelve a fusionar al cambiar de idioma). Referencia:
`features/credo/credo-translations.resolver.ts`.

## Reglas de i18n

- **Números y plurales** (23/12/2026): el rumano dice «19 zile» pero «20 **de**
  zile». Toda frase con un número que pueda llegar a 20 lleva tres claves,
  `x_one` · `x_few` · `x_other` (en español `_few` repite `_other`), y se pinta
  con el pipe: `{{ 'x' | plural: n | translate: { n } }}`
  (`shared/plural.pipe.ts`; en TypeScript, `withPlural`). Nada de
  `n === 1 ? 'x_one' : 'x'` a mano. Un adjetivo suelto («21 citite») no lleva
  «de» y no lo necesita.
- **Comillas según el idioma del texto** (01/12/2026): rumano `„…”`, español
  `«…»`. Un texto rumano con «» es un error (se corrigieron 48 en los
  paquetes `*.ro.json`). Las comillas que pone una **plantilla** alrededor de
  un texto traducido salen de `common.quote_open` / `common.quote_close`
  (versículo de la portada y de la barra de proyección), nunca escritas a
  mano. Contenido que está siempre en rumano (anuncios) lleva `„…”` fijas.
  En Predici lo exige el validador (`predici:check`). Los comentarios del
  código están en español y usan «».
- Idioma por defecto: **`ro`**. Soportados: `ro`, `es`. **No se detecta el
  idioma del navegador** (decisión del usuario, 18/10/2026: en España casi
  todos los navegadores están en español y la web salía en español). Sólo se
  guarda la elección explícita del selector (`LanguageService.use`, clave
  `iglesia-redes.lang.elegido` en localStorage); sin elección, rumano. La clave
  antigua `iglesia-redes.lang` guardaba también el idioma detectado y se
  abandonó por eso.
- **El idioma viaja con el enlace compartido** (11/11/2026): todo lo que se
  comparte (botón flotante `app-share-button`, perfiles del organigrama y de
  botezuri) pasa por `withShareLang` (`core/util/share-lang.ts`), que añade
  `?lang=<idioma de quien comparte>` (en invitados, la ruta `/invitati/es/`).
  Al abrirlo, `LanguageService.init` lee `?lang` **antes** que lo guardado y
  lo aplica **sin guardarlo**: quien lo abre ve lo mismo que vio quien lo
  envió, y en su próxima visita sin `?lang` vuelve a su idioma.
- Toda clave debe existir en **ambos** ficheros, con la misma estructura.
- En plantillas, siempre `{{ 'clave' | translate }}` o
  `[attr.aria-label]="'clave' | translate"`. Nunca texto literal.
- Interpolación: `{{ 'socials.open_aria' | translate: { name: x } }}`.
- Claves raíz actuales: `app`, `brand`, `verse`, `socials`, `qr`, `streams`,
  `presentation`, `carousel`, `blocks`, `credo`, `gallery`, `calendar`, `weekly`,
  `upcoming`, `announcements`, `bible`, `location`, `lang`, `share`, `footer`,
  `common`, `contact`, `donate`, `nav`, `seo`, `home`, `about`, `leadership`.
- `verse.text/reference` es el versículo de la **portada**;
  `verse.stage_text/stage_reference`, el del **panel proyectado**.
- Las traducciones van **empaquetadas, un chunk por idioma**
  (`core/i18n/inline-translate-loader.ts`: `import()` dinámico del JSON): al
  arrancar sólo se descarga el idioma activo, el otro sólo si se cambia, y una
  vez cargado no se vuelve a pedir. Si añades un idioma hay que registrarlo ahí
  (`LOADERS`) y en `LanguageService.supported`.
- **No hay i18n por módulo** para el núcleo (500 claves ≈ 8 kB comprimidos por
  idioma: partirlo costaría una petición por módulo y no ahorraría nada
  apreciable). Lo que sí se separa son los **textos largos de una página**
  (`TranslationPackService`, p. ej. los 30 artículos del credo): se cargan al
  entrar en la ruta, se fusionan una sola vez por idioma y no se recargan.
- Rótulos de bloque para la proyección: si el título web es largo, clave
  `*.title_pj` corta (una línea a 6,2u); el bloque elige con `fullscreen()`.
- «Elim» y «Arganda del Rey» no son claves i18n: son constantes de marca del
  componente `app-brand-logo` (`brand.name` sigue siendo traducible).

## El texto público sale de la confesión

La iglesia tiene un documento adoptado —la *Mărturisirea de credință* del Culto
Cristiano Pentecostal, 30 artículos— y el sitio lo publica entero. Por tanto
**ninguna descripción de lo que creemos o hacemos se redacta de cero**: se
resume un artículo y, cuando es un bloque, se cita con enlace
(`citarArticulo()` en `credo.data.ts` da el número y el ancla).

Lo que está anclado hoy, por si hay que revisarlo cuando cambie el documento:

| Texto | Artículo |
| --- | --- |
| `about.pillars.*` (las cinco obras) | 16 · la Iglesia, + 9, 11, 29, 19 en cada cuerpo |
| `about.visit.note` | 19 (Cena) y 25 (el domingo) |
| `home.welcome.body` | 16 · las cinco obras, en lenguaje llano |
| `home.ministries.subtitle` | 13 · dones «para el bien común… no para provecho propio» |
| `donate.lead` | 25 · la generosidad, el diezmo y las ofrendas voluntarias |
| `leadership.priesthood.body` | 17 · sacerdocio universal; pastor, anciano y diácono |
| `leadership.structure.subtitle` | 17 · oficios reconocidos, se accede por ordenación |

Al traducir, el **vocabulario del documento manda**: si la confesión dice
`prezbiter`, el texto de la web no dice `bătrân`.

## Claves huérfanas: cómo se barren

`npm run i18n:check` comprueba **paridad** entre idiomas, no uso: una clave que
ya no pinta nadie pasa el control y se sigue traduciendo y descargando. Cuando
se rediseña una pantalla hay que barrer a mano.

El barrido no es un `grep` por clave: la mitad se construyen en marcha
(`'credo.articles.' + id + '.title'`, `` `home.hero.slides.${id}` ``). Una
clave está **usada** si su ruta completa aparece en el código **o si algún
literal es un prefijo suyo terminado en punto**. Con ese criterio, de 658 hojas
salieron 153 candidatas y sólo 23 eran huérfanas de verdad; el resto eran
claves dinámicas.

Borradas en el barrido del rediseño (portada, galería, conducere): el bloque
`home.today.*` completo, `leadership.ministries_section.*`,
`leadership.eyebrow`, `leadership.lead`, `gallery.featured_event`,
`gallery.open_drive` y los `*.subtitle` de `gallery`, `streams`, `upcoming`,
`weekly`, `home.quick` y `home.visit`. El 06/10/2026 se borraron enteros
`home.quick.*` y `home.visit.*` (sus secciones salieron de la portada).

### Lectura bíblica en el paquete principal (12/11/2026)

`bible_app.*` (filas de lectura compartidas: «Citește …», plurales
`verses_one|few|other` y `chapters_*` —el rumano dice «de» desde 20, se elige
con `Intl.PluralRules`—, audio, versión, aviso de app ausente y tiendas),
`bible.read.*` (Citirea Bibliei en la web: día elegido, enlace a Împreună),
`home.impreuna.*` (franja de Împreună en la portada) y `home.bible_week.*`
(semana de lectura bajo «Când ne întâlnim»: `all`, `from_tomorrow`, `next`).
Retiradas con las tarjetas de datos del carrusel (12/11/2026):
`home.board.{rest_week, rest_readings, whole_week, today_events, day_of}`. Van en `ro.json` / `es.json` y no en
el paquete del módulo porque se pintan fuera de `/impreuna`. Ver
`32-impreuna.md` → «Citirea zilei».


## Paquetes de traducción por página

El diccionario principal (`ro.json` / `es.json`) **bloquea el primer
pintado**: el arranque lo espera. Lo que sólo usa una página no va ahí.

- Paquetes de ruta (`core/i18n/route-packs.ts`, `routePacks('id')` en el
  `resolve` de la ruta): `about` (Quiénes somos + Invitați), `talent-contest`,
  `presenter` (panel de control), `leadership` (directorio y perfil),
  `donate`, `baptisms`. Con su propio resolver: `credo-articles`,
  `departments`, `guests`, `impreuna`, `legal`.
- Cada paquete conserva **las mismas raíces** que tenía (`about.story.…`) y se
  fusiona en el diccionario: las plantillas no cambian.
- **Se fusiona cuando el principal YA está cargado** (`LanguageService.ready`,
  19/11/2026). ngx-translate fija el idioma activo nada más pedirlo, antes de
  tener el JSON: fusionar al ver «hay idioma» hacía que la carga del principal
  borrase el paquete (claves a la vista en ~1 de cada 3 cargas en frío de
  `/botezuri` y del panel).
- Lo que también pinta otra página **se queda en el principal**: `about.stats`
  (portada), `talent_contest.{eyebrow,title,countdown,phases,categories,teaser,slide}`
  (portada y proyección), `leadership.{titles,roles,departments,ministries}`
  (portada, departamentos, Invitați), `presenter.{window_title,clock_show,countdown_leads}`
  (proyección).
- Mover una clave a un paquete y olvidarse de una página que la usaba se
  detecta: la prueba de humo (`npm run e2e`) falla con «clave a la vista».
- Tamaño (16/11/2026): principal 38 kB por idioma (era 64).
