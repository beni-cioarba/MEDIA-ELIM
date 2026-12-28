# 83 · Vínculos de personas — un perfil que reúne todo lo suyo

> Creado el 01/12/2026. Regla: **cada persona de la iglesia que aparece en
> algún contenido de la web tiene perfil** (`/conducere/<id>`), su nombre
> lleva a él desde cualquier sitio y el perfil reúne todo lo suyo.

## La regla, en tres partes

1. **Se nombra por id, nunca por texto.** Toda fuente que hable de alguien
   del organigrama guarda su `PersonId` (`core/leadership.config.ts`), no el
   nombre escrito: el nombre se pinta desde `PEOPLE`. Los invitados de fuera
   van como texto (`name`, `guest`, `ministers`) y no enlazan a nada.
2. **Con contenido → perfil.** Si una persona tiene algo suyo publicado, su
   clave está en `PERSON_PROFILES` (`'id': null` basta: la página se arma con
   lo que hay). Lo exige `npm run check:content` (error «tiene contenido pero
   no perfil»), así que no se puede olvidar.
3. **El perfil lo reúne.** `core/people/person-activity.ts` junta, por id,
   todo lo de cada fuente; el perfil lo pinta en el apartado «Pe site»
   (una tarjeta por fuente, cada fila a su página) y suma la cifra a la
   cabecera («3 mesaje»).

## Fuentes vinculadas hoy

| Fuente | Campo | Dónde enlaza el nombre | En el perfil |
| --- | --- | --- | --- |
| Predici (`core/sermons/data/*.json`) | `speaker.personId` | Cabecera de la predicación (foto + nombre) y ficha «Predicatorul» al final | «Predici și îndemnuri» → cada mensaje; «Vezi-le în Predici» → `/predici?predicator=<id>` |
| Temas de tineret (`core/meeting-programs.config.ts`) | `speaker` | «Cu …» del próximo tema y la agenda (`meeting-block`) | «Teme la tineret» → `/departamente/tineret#agenda-friday`; los futuros con «Urmează» |
| Departamentos (`core/leadership.config.ts`) | `members` | Tarjetas de cada departamento | «Unde slujește» y «Slujește împreună cu» (ya existían) |

Revisado y **sin vínculos** (todo invitados de fuera): `ministers` de los
botezuri y `preacher` de los eventos. Si un evento lo predica alguien de la
casa, se añade un `preacherId?: PersonId` al evento y se suma aquí (paso 3
de la receta).

## Receta: una fuente nueva que nombra personas

1. En su modelo, `personId?: PersonId` (o `speaker`, `by`…) para los de la
   casa y un campo de texto para los invitados.
2. Donde se pinte el nombre: `hasProfile(id) ? personLink(id) : null` como
   `routerLink` (de `features/leadership/public/leadership.view.ts`); foto con
   `app-person-avatar` (`features/leadership/public/`).
3. `person-activity.ts`: una lista más en `PersonActivity` y su filtro por id.
4. Perfil (`person-profile.component.html`, «Pe site»): una tarjeta más con
   sus filas (fecha · tipo · título → su página). Textos en
   `assets/i18n/leadership.{ro,es}.json` → `leadership.profile.*`.
5. `scripts/check-content.mjs` → «Vínculos de personas»: añadir la fuente a
   `linked` para que exija el perfil.
6. Esta tabla, y la bitácora de abajo.

## Personas que no se publican (23/12/2026)

Hay quien ha pedido no aparecer en la web: ni nombre, ni foto, ni perfil.
**La lista no está aquí** porque este repositorio es público: vive en
`.private/no-publicar.txt` (fuera de git; sólo en el equipo del usuario), una
persona por línea. Con ese fichero presente, `npm run check:content` falla si
algo publicable —código, textos, docs o nombres de fichero— la nombra.

Antes de nombrar a alguien nuevo, mirar esa lista; si no existe en este equipo,
preguntar al usuario. Un mensaje de Predici suyo va sin nombre
(`82-predici.md` § Quien ha pedido no aparecer).

## Bitácora

| Fecha | Qué | Personas |
| --- | --- | --- |
| 01/12/2026 | Se crean los vínculos: predici, temas de tineret; perfil para quien tenía contenido sin perfil. La cabecera del perfil ya no muestra «0 slujiri · 0 arii» | `pavel-santa`, `sebastian-birle` (predici), `samuel-bogdan` (temas de tineret) |
| 23/12/2026 | Perfil para quien habla por primera vez en Predici (programas del 13 al 20/12) | `otniel-birle` |
| 23/12/2026 | Miembro confirmado por el usuario (îndemn del 13/12). «Unde slujește» ya sólo sale con departamento, cargo o comité: a un miembro sin ellos le decía que sirve en la dirección | `calin-mic` |
| 23/12/2026 | Îndemn del 20/12; bautizado en la iglesia en 2022 | `david-copran` |
| 28/12/2026 | Predicación o îndemn del 24 al 27/12 | `ioan-lauran`, `vali-roman`, `ilie-petrescu`, `ionut-mitoseriu` |
| 28/12/2026 | Îndemn del 25/12 (nombre confirmado por el usuario); bautizado en la iglesia en 2021 | `luca-marc` |
