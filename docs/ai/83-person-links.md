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

## Bitácora

| Fecha | Qué | Personas |
| --- | --- | --- |
| 01/12/2026 | Se crean los vínculos: predici, temas de tineret; perfil para quien tenía contenido sin perfil. La cabecera del perfil ya no muestra «0 slujiri · 0 arii» | `pavel-santa`, `sebastian-birle` (predici), `samuel-bogdan` (temas de tineret) |
