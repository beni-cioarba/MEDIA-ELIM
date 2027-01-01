# 82 · Predici — predicaciones con apuntes

> Módulo `/predici` (menú **Media → Predici**). Cada predicación de un culto
> grabado en YouTube, con el vídeo recortado a su inicio y su final, la idea
> central, un resumen, el esquema con el minuto de cada apartado, los pasajes,
> citas, aplicación y preguntas. En rumano y en español.
> Creado el 01/12/2026. Piloto: «Stăpânește-ți limba» (29/11/2026).

**Regla de oro: sólo se procesan los programas que el usuario indique.** No se
recorre el canal por iniciativa propia.

**Panel de seguimiento: `82-predici-seguimiento.md`.** Léelo antes de empezar
(qué está pedido, en qué paso va cada vídeo, qué queda) y actualízalo al
terminar cada paso, para que otra sesión pueda seguir.

## Receta: «añade la predicación de este programa»

1. **Extraer la transcripción** (necesita `yt-dlp`, ya instalado con winget;
   si no está en el PATH: `YTDLP=<ruta>`):

   ```bash
   npm run predici:extract -- https://www.youtube.com/watch?v=<id>
   ```

   Deja en `.cache/predici/<id>/` (fuera de git) `blocks.txt` (bloques de
   30 s con su minuto: **lo que se lee**), `transcript.txt` (frase a frase,
   para afinar segundos con `grep`) y `meta.json` (título, fecha, duración).
   YouTube genera los subtítulos automáticos unas horas después del directo:
   si aún no existen, el script lo dice.

2. **Localizar los mensajes.** Un culto tiene una predicación y a menudo
   îndemnuri. Las pistas son fiables:
   - **Quién**: el que preside lo anuncia («…fratele Pavel Negrușier,
     păstorul bisericii, va aduce cuvântul Domnului»). Confirmarlo con la
     miniatura del directo (`https://i.ytimg.com/vi/<id>/hq720.jpg`), que
     lleva título, pasaje y predicador. El nombre se escribe como en
     `core/leadership.config.ts` (los subtítulos lo deforman: «Negrușel»).
   - **Inicio** (`startS`): la frase con la que abre, normalmente la lectura
     («vă rog să deschideți… Iacov capitolul 3»). Es el segundo del primer
     apartado del esquema.
   - **Final** (`endS`): el «amin» de su oración de cierre, antes de la
     música (`>> [muzică]`).
   - Los cantos son `[muzică]`/`[cântat]` (`♪` en `blocks.txt`); el cambio
     de persona, `>>`.

3. **Escribir el fichero** `src/app/core/sermons/data/<fecha>-<slujba>.json`
   (`slujba`: `dimineata`, `seara`, `saptamana`, `conferinta`, `special`).
   Un fichero por programa, con todos sus mensajes. Modelo completo y
   comentado: `core/sermons/sermon.model.ts`. Ejemplo real:
   `data/2026-11-29-seara.json`.

4. **Validar y regenerar el índice**: `npm run predici:index` (y `npm run
   check`, que incluye `predici:check`). El validador comprueba tiempos
   dentro del vídeo y del mensaje, apartados en orden, referencias USFM con
   libro existente, los dos idiomas con el mismo número de puntos, slugs
   únicos y `personId` existente.

5. **Bitácora**: añadir la fila en «Programas procesados» (abajo).

### Cómo se redacta (protocolo editorial)

- **Fiel a lo que se predicó.** Resumir lo que *dice el predicador*, con su
  estructura y sus ejemplos. Nada de opinión, comentario ni doctrina añadidos
  por la IA. Si algo no se entiende en la transcripción, se omite: no se rellena.
- **Referencias**: sólo las que cita el predicador, en USFM (`PSA.39.1-2`,
  `1KI.2.36-46`). Numeración de Cornilescu (es la que lee la iglesia; la RVR
  coincide casi siempre; si no, la de Cornilescu).
- **Citas bíblicas en los puntos**: texto de Cornilescu en rumano y RVR 1960
  en español, entre comillas „…” (ro) y «…» (es).
- **Citas bíblicas: comprobadas, nunca de memoria** (07/12/2026: una auditoría encontró
  ~70 diferencias de redacción y dos de fondo —RVR Jer 18:12 dice «ídolos», no «ideas»; «da al vostru
  să fie da» es Iacov 5:12, no Matei 5:37—). Cada texto entre „…” o «…» se contrasta con bible.com
  (Cornilescu `191/VDC`, RVR `149/RVR1960`): en una pestaña de bible.com, `fetch` del capítulo y
  `[data-usfm="LIB.C.V"]`. Las referencias que el predicador dice mal («Luca 13:35» por 12:35) se
  corrigen a la buena; los errores de contenido suyos no se reescriben: se atribuyen («spune
  predicatorul») o se ajustan al texto bíblico, y se anotan en el panel.
- **`quotes`**: frases literales del predicador, limpias de muletillas
  («ăăă», repeticiones). Con el segundo exacto (`grep` en `transcript.txt`).
- **Esquema**: un apartado por movimiento de la predicación (lectura,
  contexto, cada punto, cada ejemplo largo, aplicación, cierre). 8–14 en una
  predicación de 25–40 min; 4–7 en un îndemn. Títulos cortos (≤ 6 palabras);
  los puntos numerados del predicador llevan su número («1 · Veghează…»). El apartado de la lectura se titula «Lectura» a secas: el pasaje va en `refs` (enlace a la Biblia) y repetirlo en el título lo duplica.
- **`bigIdea`**: 1–3 frases; es lo que se ve en la lista y en Google.
- **`takeaways` y `questions`** (opcionales, recomendados en la predicación):
  4–5 cada uno, accionables y sacados del propio mensaje.
- **Privacidad**: ni nombres de hermanos ni situaciones personales que se
  mencionen al pasar (enfermos, desgracias, peticiones). Se generaliza («una
  familia de la iglesia»). Los nombres de quien predica sí.
- **Vídeos que cita el predicador** (un reel, una noticia): campo `media` del
  apartado, `{ url, point, label: {ro, es}, format: 'vertical' | 'horizontal' }`.
  `point` es el índice (desde 0) del punto que ilustra. Se pinta **discreto**
  («▶ Clip · Facebook», texto pequeño al final del punto) y se abre en el visor
  con el reproductor oficial (`category: 'embed'`, `49-viewer.md`). **No se
  descarga ni se sube**: sólo Facebook y YouTube públicos (lo comprueba el
  validador). Primer uso: el reel de la casa de Nepal (Pavel Șanta, 29/11/2026).
- **Si hay duda de quién predica**, se pregunta al usuario antes de publicar.

### Directo partido en varias partes (decidido el 01/12/2026)

Si el directo se cortó y el canal tiene **varios vídeos del mismo culto**
(mismo título; en la web salen unidos, `core/youtube-parts.ts`):

1. `npm run predici:extract` **de cada parte** y leer todas: un mensaje puede
   estar en cualquiera (en el culto de la mañana del 29/11 la parte 1 sólo
   tenía la apertura y los dos mensajes estaban en la parte 2).
2. Un **solo fichero** de programa con `videos` en orden de emisión
   (`[{ youtubeId, durationS }, …]`; `durationS` sale de `meta.json`).
3. Cada mensaje dice en qué parte está con `video` (índice; 0 por defecto) y
   **sus tiempos son de ese vídeo**. El validador comprueba que caben en él.
4. Si un mensaje empezara en una parte y siguiera en otra (el corte cae en
   mitad de la predicación), se pone en la parte donde está casi entero y se
   anota en la bitácora; no se parte la ficha en dos.

En la web: «Partea 2 din 2» junto a la fecha, «Părți: Partea 1 · Partea 2»
bajo el vídeo (la actual marcada) y «Partea 2» en la tarjeta de la lista.
Todas las partes llevan a los apuntes desde las tarjetas de transmisiones.

### Predicadores invitados

Sin `personId`; con `speaker.role` en los dos idiomas («Păstor, Biserica
Ebenezer din Castellón»). Se pinta junto al nombre y en una ficha «Invitat»
al final, sin enlace. Si el invitado vuelve a predicar, se escribe igual.

### Quien ha pedido no aparecer

Si quien predica está en la lista de `83-person-links.md` § Personas que no se
publican, el mensaje se publica igual pero sin nombre: `speaker: { "name": "",
"anonymous": true }`, sin `personId` ni `role`. Tampoco se le nombra en el
resumen («El mensaje parte de…»), en estos shards ni en la bitácora. Mirar
también que la miniatura y el título del vídeo no lo digan.

### Portada de cada mensaje (decidido el 01/12/2026)

La miniatura de un vídeo la diseña la iglesia **para el mensaje principal**
del programa (título, pasaje y foto de quien predica). Por eso:

- **Mensaje principal** (la predicación; si no la hay, el primero; es el que
  apunta `SERMON_VIDEOS[youtubeId]`): la miniatura de YouTube.
- **Los demás** (îndemnuri y cualquier otro): **portada propia** generada por
  la web, sin imagen: navy de marca, tipo, título, pasaje, foto y nombre de
  quien lo trae (`[playerCover]` en `sermon-player`). En la lista no llevan
  miniatura (tarjeta compacta).
- No se descargan fotogramas del vídeo ni se crean imágenes a mano: escala a
  cualquier número de programas sin trabajo. Si algún día la iglesia diseña
  una miniatura propia para un îndemn, se añadiría un campo `poster` al
  mensaje y mandaría sobre la portada generada.

### Quien predica

Si es de la casa, `speaker.personId` y **perfil obligatorio** (`'id': null`
en `PERSON_PROFILES`; lo exige `check:content`): su nombre lleva al perfil y
el perfil lista sus mensajes. Detalle en `83-person-links.md`.

### Transmisiones

Las tarjetas de transmisiones (portada, Media, página de transmisiones)
enlazan «Notițe» a la predicación cuando el vídeo está procesado
(`core/sermons/sermon-videos.ts`, generado por `predici:index`). Nada que
hacer a mano.

### Revisión final (obligatoria en cada entrega)

Nada se da por terminado sin esta vuelta, aunque `npm run check` pase:

1. `npm run predici:check` y `npm run check` (incluye las reglas de
   tipografía: ni caracteres de control ni «» en rumano).
2. **Leer en el navegador** cada mensaje tocado, entero, en rumano y en
   español: resumen, esquema, citas, aplicación, preguntas. Buscar en el
   texto pintado caracteres raros (`/[\u0000-\u001f]/` en `innerText`).
3. Probar cada control: reproducir y saltar a un apartado, «Mărește», copiar
   notițe / schița / enlace (lo copiado, no sólo el «Copiat»), `?t=`.
4. Lista: orden, filtros, tarjeta; transmisiones: «Notițe» y partes.
5. Responsive a 320 · 375 · 768 · 1280 (sin desbordes ni solapes).
6. **Tras cualquier script que reescriba datos** (reemplazos masivos), mirar
   el resultado con un diff o una búsqueda: el «ok» del script no basta.
   Causa del incidente del 01/12/2026: código Python con barras invertidas
   (`'\\1'`, `\u0000`) pasado por un heredoc de bash perdió la barra y
   escribió caracteres de control. Para texto o regex con `\`, usar las
   herramientas de edición de ficheros, no scripts dentro de bash.
7. Búsqueda final de caracteres de control en todo lo tocado (`src/app`,
   `src/assets/i18n`, `scripts`, `docs`): debe dar cero.

## Arquitectura

| Pieza | Qué es |
| --- | --- |
| `core/sermons/data/<programa>.json` | **La fuente**: un programa con sus mensajes. Lo escribe la IA |
| `core/sermons/sermon.model.ts` | Tipos y utilidades puras (`formatClock`, `youtubeAt`, `youtubeEmbed`) |
| `core/sermons/sermons.index.ts` | **Generado** (`npm run predici:index`): lo que pinta la lista + un `import()` por programa |
| `scripts/sermons.mjs` | `extract` · `index` · `check` (validador). Pruebas: `sermons.test.mjs` |
| `features/sermons/` | Lista (`sermons.component`), página (`sermon-detail/`), reproductor (`sermon-player/`), resolver (`sermons.data.ts`), buscador (`sermons.search.ts`) |
| `assets/i18n/sermons.{ro,es}.json` | Textos de la interfaz (paquete de ruta) |

Por qué así:

- **Datos, no editor.** Sin backend no hay dónde guardar lo que escriba un
  editor, y quien redacta es la IA a partir de la transcripción: el JSON es su
  formato natural, se revisa en el diff antes de publicar y el validador lo
  comprueba. Un editor enriquecido sólo tendría sentido con el backend
  (`C:\workspace\elim-backend`) y podría escribir este mismo modelo.
- **Escala.** La lista sólo carga el índice (≈ 1 kB por mensaje: título,
  idea, pasajes, tiempos). Cada programa es un trozo aparte que se baja al
  abrir su página. Con cientos de predicaciones, el bundle inicial no cambia
  (nada de esto está en el layout ni en `app.routes.ts`).
- **Una URL por mensaje** (`/predici/<fecha>-<slug>`), con página estática
  propia en el despliegue (`dataPages` en `generate-route-pages.mjs`: título
  e idea central en la tarjeta al compartir). Indexable: es contenido público.
- **El vídeo no se carga hasta que se pulsa** (fachada con la miniatura;
  `youtube-nocookie`). El iframe va recortado a `start`–`end` y escucha la
  API de mensajes de YouTube sin cargar su script: los minutos del esquema
  saltan sin recargar y el apartado que suena se marca solo.
- **Búsqueda**: cada mensaje por título (ro y es), predicador, pasaje y libro
  en los dos idiomas; la idea central como cuerpo.

## Diseño (decidido el 01/12/2026, sin seguir la guía `/stil`)

Medido en 320 · 375 · 768 · 1024 · 1280 · 1440 sin desbordes ni solapes.

**Lista `/predici`**: cabecera compacta (sin franja de portada); barra con
buscador (sin diacríticos: «stapaneste» encuentra «Stăpânește»), tipo
(Toate / Predici / Îndemnuri) y selectores de predicador y libro, que **sólo
aparecen si hay más de una opción**. Un culto por fila: fecha de calendario
fija a la izquierda (72 px, `sticky`) y, a la derecha, la predicación a lo
ancho con su miniatura 16:9 (2 : 3 con el texto) y los îndemnuri compactos
sin miniatura, en filas que se reparten el ancho entero (`flex-wrap`: con la
rejilla, un único îndemn dejaba media fila vacía). Toda la tarjeta es el enlace.
La tarjeta dice quién, qué pasaje y cuánto dura; el minuto en que empieza y el
número de puntos se quitaron (30/12/2026): sólo sirven dentro del mensaje. Junto
a la fecha de calendario va el día de la semana, no la fecha otra vez.

**Quien predica, sin foto** (decidido el 07/12/2026, el usuario rechazó el icono
de micrófono dorado: «poco serio»): monograma con las iniciales (nombre y último
apellido, `personInitials`) en una pastilla del mismo lenguaje que la marca
del îndemn (mixin `speaker-monogram` de `_sermon-kind.scss`): en la tarjeta de
la lista y en la cabecera del mensaje cuando no hay perfil con foto.

**Filtros en la dirección** (28/12/2026): `?q=`, `?tip=predica|indemn`,
`?predicator=` (id de persona, o el nombre si no tiene perfil) y `?carte=`
(libro en USFM). Se escriben con `replaceState`, sin navegar: al volver de un
mensaje, al recargar o al pasar el enlace se ve la misma lista.

**Por tandas** (30/12/2026): seis cultos de entrada (`PROGRAMS_PER_PAGE`) y
«Arată mai multe», que dice cuántos quedan. La tanda va en la dirección
(`?pagina=N`), así «atrás» desde un mensaje vuelve al mismo sitio; al cambiar un
filtro se empieza por la primera. El foco pasa al primer mensaje nuevo.

**Página del mensaje**: ≥ 1024 px, dos columnas: medios a la izquierda
(`clamp(340px, 40 %, 600px)`, fija) con el vídeo y el **índice de minutos**
(con desplazamiento propio; el apartado que suena se resalta con «Acum» y se
mantiene a la vista) y las notas a la derecha. Notas: cabecera (tipo, culto,
fecha, título, predicador → perfil si lo tiene, pasaje → bible.com, duración;
YouTube, imprimir, compartir), idea central (oro, serif), resumen (prosa a
68 ch), esquema en línea de tiempo (minuto a la izquierda en columna de 84 px,
título y pasajes en la misma línea, puntos), citas en rejilla, aplicación y
preguntas en pareja, y «Tot în acest program». < 1024 px: una columna;
cabecera, vídeo y notas; el vídeo **se queda fijo arriba sólo mientras suena** (salida `playing` del
reproductor: en pausa o al terminar, se suelta).
**Imprimir** deja sólo las notas (apuntes en papel o PDF), con la dirección de
la página escrita bajo la cabecera.
**Copiar y compartir**: «Copiază notițele» (cabecera) copia los apuntes
enteros como texto con formato de WhatsApp (`*negrita*`, viñetas, minutos y
enlace; `sermon-text.ts`, con pruebas); «Copiază schița» (junto al título del
esquema) copia sólo el esquema; el icono de enlace de cada apartado copia la
URL con `?t=<segundo>`, que al abrirse lleva a ese apartado y deja el vídeo
listo para arrancar ahí («Redă de la 1:50:02»). Cada copia confirma con
«Copiat» (visible y anunciado a lectores de pantalla); «Distribuie» comparte
el enlace de la página. Bajo el vídeo,
**«Mărește»** lo abre en la galería (negro, a toda la ventana) **desde el
segundo en que iba** y con el mismo final; el de la página se pausa. Existe
porque la pantalla completa del sistema no está en todos los navegadores. Los
clips citados (`media`) también se abren en la galería.

## Pendiente / ideas

- Prerender del contenido de cada mensaje (hoy la página estática lleva
  título y descripción; el cuerpo lo pinta el navegador). Requiere pasar los
  ids al `data.prerender` de la ruta sin meter el índice en el bundle inicial.
- Franja «Ultima predică» en la portada o en `/multimedia`.
- Series (varias predicaciones de un mismo libro): campo `series` cuando haga falta.

## Programas procesados (bitácora)

Una fila por programa. Si un mensaje queda pendiente de confirmar, se anota aquí.

| Fecha | Programa | Vídeo | Mensajes | Notas |
| --- | --- | --- | --- | --- |
| 27/12/2026 | Slujbă de seară | `U7Icxo5gKvA` | Predică «Când Îl pierdem pe Isus» (Ilie Petrescu, Luca 2:41-52, 1:35:40–2:03:27) · îndemn «De la prunc la om matur» (Daniel Riza, Luca 2:39-40, 23:00–29:05) | Îndemn «O mare bucurie în încercări» (Ionuț Mitoșeriu, Iacov 1:2-3, 47:58–56:24) |
| 27/12/2026 | Slujbă de dimineață | `K1u1fYB8PQA` | Predică «Adevăruri mari de la oameni mici» (Pavel Negrușier, Luca 2:21-38, 1:34:29–2:12:06) · îndemn «Ce vrei să-ți fac?» (Daniel Danci, Marcu 9:14-25, 52:27–59:10) | Îndemn «Unul mai mare decât Solomon» (Claudiu Iștoc, invitado, Luca 1:32-33, 22:51–31:06) |
| 25/12/2026 | Slujbă de Crăciun | `QerEzj3T3uc` | Predică «Prioritățile adevăratei închinări» (Ionel Sidor, Matei 2:1-12, 1:25:56–1:52:31) · îndemn «Este Emanuel în inima ta?» (Vali Roman, Isaia 7:14, 45:00–59:10) | Îndemn «Cine ne-a luat fericirea mântuirii?» (Luca Marc, Psalmul 73, 21:03–27:09) |
| 24/12/2026 | Ajunul de Crăciun | `L-Edv-DsdGw` | Predică «Nașterea lui Isus Hristos» (Samuel Bogdan, Luca 2:8-20, 1:31:03–2:00:42) · îndemn «Ne-a schimbat nașterea Domnului viața?» (Ioan Lauran, Luca 1:26-38, 23:08–33:37) · îndemn «O inimă întreagă a Lui» (Grigore Tomoiagă, Psalmul 95:1-7, 53:24–1:03:46) | — |
| 20/12/2026 | Slujbă de seară (concert de colinde) | `VIvI5iyCK00` | Predică «Iubirea venită din cer» (Iacob Miron, invitado, Galateni 4:4-5, 1:26:29–2:02:30) | Îndemn «O veste bună pentru toți» (Samuel Bogdan, Luca 2:10-14, 40:41–44:28) |
| 20/12/2026 | Slujbă de dimineață | `Zi80-Il4JLI` | Predică «Oamenii de care Se folosește Dumnezeu» (Petrică Halas, Luca 1:26-38, 1:18:05–1:50:03) · îndemn «Cu mulțumiri înaintea lui Dumnezeu» (Otniel Bîrle, Filipeni 4:6-8, 43:32–49:34) | Îndemn «O inimă mai mulțumitoare» (David Copran, Psalmul 103:1-11, 16:38–22:16) |
| 19/12/2026 | Concert de colinde pentru copii | `t43pFJ3h5GE` | Predică «Cel mai frumos dar» (David Pintilei, Isaia 9:6-7, 1:14:42–1:28:17) | Mensaje en español |
| 13/12/2026 | Slujbă de seară | `WU8Lbpu2mR0` | Predică «Cuvântul S-a făcut trup» (sin nombre: `anonymous`, Ioan 1:1-14, 1:27:57–1:44:05) · îndemn «Cât împlinim din ce cunoaștem?» (Sebastian Bîrle, Exodul 39, 20:36–29:22) · îndemn «Doamne, rostește un cuvânt» (Călin Mic, Matei 8:16, 52:56–57:36) | Quien predica pidió no aparecer: el mensaje va sin nombre |
| 13/12/2026 | Slujbă de dimineață (binecuvântare de copii) | `TgeUNwXfhgM` | Predică «Ce cerem pentru copiii noștri» (Romulus Ganea, invitado, Numeri 6:22-27 y Matei 6:9-13, 1:39:23–2:21:10) · îndemn «Preoți treji și veghetori» (Andrei Creța, 2 Timotei 3:16-17, 29:38–35:55) | Îndemn «Dacă vrei, poți să mă curățești» (Sorin Sav, invitado, Biserica Muntele Sionului din Arganda del Rey, Marcu 1:40-41, 1:00:32–1:08:40) |
| 29/11/2026 | Slujbă de dimineață (fanfara Eben Ezer Castellón) | `_yYfJLJifGU` (parte 1, 17:41) + `LrXOuMtzRX8` (parte 2, 2:10:50) | Predică «Iertarea care aduce putere» (Nicu Micle, invitado, Matei 18:15-22, parte 2 1:17:31–2:06:30) · îndemn «Nu vă temeți» (Robert Maxim, invitado, Luca 2:8-11, parte 2 13:44–19:56) | Primer directo partido: la parte 1 sólo tiene la apertura (lectura de 1 Ioan 1:7-9 y oración), sin ficha. Nombres de familias, enfermos y difuntos citados de pasada, omitidos. **Incidente (01/12/2026):** al cambiar «» por „…” en rumano, el script dejó U+0001 en lugar de las citas en dos párrafos del resumen; se vio en la página. Restaurado a mano; el validador rechaza ahora caracteres de control y «» en rumano (con prueba), y la revisión final es obligatoria |
| 29/11/2026 | Slujbă de seară | `tlwCPbza3gs` | Predică «Stăpânește-ți limba» (Pavel Negrușier, Iacov 3:1-10, 1:22:34–1:49:50) · îndemn «Înrădăcinați și zidiți în Hristos» (Pavel Șanta, Coloseni 2:6-7, 6:26–16:45) · îndemn «Lui Isus I s-a făcut milă» (Sebastian Bîrle, Matei 9:35-38, 31:59–42:30) | Piloto. El segundo îndemn lo anuncian como «fratele Sebi»: es Sebastian Bîrle (confirmado por el usuario el 01/12/2026). La causa de una familia mencionada en él se omitió (privacidad) |
