# 84 · Auditoría del 23/12/2026 y plan

> Auditado sobre `fd8d7ef` (v2.3, build 164): compilación local servida como
> GitHub Pages y producción (`https://elimarganda.com`). **Sólo diagnóstico:
> nada de esto está aplicado.** El estado de cada punto vive en
> `90-pendientes.md` (ids P-33 a P-45); aquí, la evidencia y la solución.

> **Estado (23/12/2026):** hechas P-36, P-37, P-39, P-40 y P-41, y la parte de
> código de P-33, P-34 (avisos de plan terminado) y P-38 (Contact sin
> formulario hasta tener la clave). El usuario avisará cuando tenga los datos de
> P-33, P-38 y lo que falta de P-35 (los cultos del 24, 25 y 27/12 ya están;
> quedan el 31/12 y el 01/01). Las tablas de abajo describen lo que había **antes**.

## Cómo se ha medido

- `npm run check` (434 tests unitarios y los de scripts), `ng build` y la prueba
  de humo (69 páginas × 2 anchos, 208 enlaces, 16 diapositivas): en verde.
- 61 páginas (todas las estáticas y dos de cada colección con datos) en rumano
  a 320 y 1280 px y en español a 375 y 1024 px.
- Reloj simulado del 23/12/2026 al 11/01/2027 en 9 páginas.
- Carga en producción con 4G (150 ms, 1,6 Mbps) y CPU ×4. No es el perfil de
  `76-plan-maestro.md`: las cifras no se comparan con aquéllas.
- 245 enlaces externos recogidos, 60 comprobados (hasta 7 por dominio), y las
  66 URL del sitemap.

## Lo que está bien (no tocar)

Sin scroll horizontal, sin textos recortados sin puntos suspensivos, sin
imágenes rotas o sin `alt`, sin controles sin nombre, sin `id` duplicados y sin
claves a la vista. Sitemap: 66 de 66 responden 200. Enlaces externos: ninguno
roto (LinkedIn responde 999 a los robots). Inicial: 514 kB (presupuesto 620).
Diccionarios en paridad, también en sus parámetros.

## Fase 1 · Antes del 27/12 y del 01/01 (caducidades)

| Id | Qué pasa | Evidencia | Solución |
| --- | --- | --- | --- |
| P-33 | **El plan de Citirea Bibliei termina el 26/12.** Después, la página sigue enseñando la semana 104 sin decir que ha terminado, y el hub Program deja la ficha sin lectura | Reloj a 31/12 y 01/01 en `/media/citirea-bibliei`; última semana en `bible-reading.config.ts` | Con el Excel nuevo: `scripts/import-bible-plan.py`. En código: estado «plan terminado» |
| P-34 | **Proiectul Împreună 2026 termina el 31/12.** El 01/01 dice «Ediția 2026 s-a încheiat», pero abre el 31 de diciembre; el aviso de las 08:00 se queda sin lectura que enviar | Reloj a 01/01; `editionToday()`; `impreuna-push.mjs:349-355` | Edición 2027 (`32-impreuna.md` → «Edición nueva») cuando esté publicado el plan. Mientras, una pantalla de cierre |
| P-35 | **Navidad y Año Nuevo salen como semanas normales**: el 25/12 y el 01/01 anuncian «Seară de tineret · 20:30», y el 24 y el 31, el culto de siempre. El calendario de tineret salta del 18/12 al 15/01 | Portada, Contact, `/media/program` y `/departamente/tineret` («VIN 25 DEC · Peste 2 zile») | Horario real de la iglesia. En código: excepciones por fecha (cancelado / cambiado / especial) que lean programa, cuenta atrás, `.ics` y proyección |
| P-36 | **«26 de ani» desde el 01/01**: los años se calculan restando años naturales, y la iglesia cumplió 25 el 18/10/2026 | Reloj a 02/01: portada y `/despre-noi` («Ce a lucrat Dumnezeu în 26 de ani»). El mismo cálculo en `home.component.ts:427`, `about.component.ts:196`, `guests.component.ts:218` y `nav-summary.service.ts:112` | Fecha de fundación completa y una sola función compartida, con test |

**Para que no se repita:** `check-content` valida las fechas, pero no avisa de lo
que está a punto de acabarse. Añadir un aviso (no bloquea) cuando a la lectura
bíblica, a Împreună o a las familias les queden menos de 14 días (P-37).

## Fase 2 · Fallos visibles

| Id | Qué pasa | Evidencia | Solución |
| --- | --- | --- | --- |
| P-38 | **El formulario de contacto no puede enviar**: falta la clave de Web3Forms. La página promete «Mesajul tău ajunge direct în e-mailul bisericii» y sólo tras escribirlo todo dice que no está disponible | `contact.form.accessKey: null` (`church.config.ts`); envío probado en local: ninguna petición | Clave creada con el correo de la iglesia. Hasta entonces, quitar el formulario y dejar WhatsApp, teléfono y correo (`ContactFormService.configured` ya existe y la página no lo usa) |
| P-39 | **Cuenta atrás con una hora de menos** durante el primer minuto de cada hora: «10 zile 21 ore 00 min» cuando faltan 22 h | `upcoming-block.component.ts:269-276`: redondea los minutos hacia arriba y descarta el 60 | Redondear el total a minutos y repartir después. Test |
| P-40 | **Plurales**: «1 zile», «87 zile» (en rumano, desde 20: «87 de zile») | `upcoming.unit_days`, `days_left`, `in_days`, `in_days_pj`, `baptisms.in_days`, `departments.ticket.in_days`, `impreuna.*` y el contador de Talantul | `pluralKey()` (`core/util/plural.ts`), que ya usan los versículos |
| P-41 | **Títulos de emisiones mal partidos** en la portada: «-Duminică 20 Decembrie 2026»; «Concert de Colinde- Duminică…» sin separar | `youtube-title.ts`: exige espacio a ambos lados del guion. Sin spec | Admitir el guion pegado y limpiar el inicial. Spec con los títulos reales del canal |

## Fase 3 · Carga y estabilidad

| Página (4G + CPU ×4) | FCP | LCP | CLS |
| --- | --- | --- | --- |
| `/` | 1,1 s | 3,2 s | 0,006 |
| `/impreuna/` | 1,0 s | 1,7 s | 0,001 |
| `/conducere/` | 1,5 s | 2,1 s | 0 |
| `/media/program/` | 0,7 s | **5,4 s** | **0,338** |
| `/predici/` | 1,0 s | **6,0 s** | 0,001 |
| `/anunturi/` | 1,0 s | **7,1 s** | 0 |
| `/rugaciune-pentru-familii/` | 1,1 s | 1,1 s | **0,115** |

Umbrales de Google: LCP ≤ 2,5 s, CLS ≤ 0,1. Una sola pasada por página.

| Id | Qué pasa | Solución |
| --- | --- | --- |
| P-42 | **Salto en `/media/*`**: al arrancar la app, el bloque prerenderizado desaparece y vuelve (el pie de la página pasa de y = 626 a 0). 0,338 en móvil en `/media/program` y 0,103 en escritorio en `/media/galerie` | Reservar en el `@placeholder` de cada bloque de `stage.component.html` la altura que ya ocupaba |
| P-43 | **La foto de la portada se precarga en casi todas las páginas estáticas** (565 de 571), la usen o no, con prioridad alta (unos 100 kB en móvil) | Quitar el `preload` en `generate-route-pages.mjs` salvo en `/` |
| P-43 | **La portada baja 1 MB de fotos de familias sin hacer scroll** en móvil: 786 kB de las fotos a 960 px y 272 kB de sus fondos a 480 | Montar esa franja al acercarse, o un ancho intermedio de ~640 px |

El LCP de `/anunturi` es un párrafo que ya venía en el HTML: la app lo vuelve a
pintar al arrancar. Causa probable, la falta de hidratación (decisión de la fase
5). Se vuelve a medir después de P-42 y P-43 y sólo entonces se decide.

## Fase 4 · Accesibilidad y SEO

- **P-44 · Accesibilidad**: salto `h1 → h3` en `/cauze-de-rugaciune`
  (`causes-board.component.html:28`); contraste del atajo `/` del buscador de la
  confesión de fe (2,5:1) y de los textos secundarios del panel de control
  (3,8-4,2:1; mínimo 4,5); a 1366 px, el botón flotante de compartir tapa «Vezi
  tot» en `/program`.
- **P-21 · Páginas con datos**: ya responden 200 (529), pero su HTML llega sin
  contenido. Prerender al menos de predicaciones y perfiles.
- **P-22**: sigue igual (`Event` en JSON-LD y URL propia en español).

## Fase 5 · Mantenimiento

- **P-45 · Peso**: el repositorio ha pasado de 174 a 485 MB en cinco semanas, y
  126 MB de la web son vídeos. Subirlos a YouTube (ocultos) y enlazarlos, como
  ya se hace con las emisiones. **No** reescribir el historial sin decidirlo.
- **P-45 · Dependencias**: `npm audit` da 9 avisos (2 críticos, 4 altos), todos
  en herramientas de desarrollo. Angular 22.2 → 22.3 y `npm audit fix`; `sharp`
  0.35 aparte (cambio mayor). De paso, `if()` de Sass obsoleto en
  `_sermon-kind.scss:61`.
- **P-23 · Tests que faltan**: `PresentationSyncService`, `CalendarService`,
  `BibleReadingService` y `youtube-title`.

## No comprobado

- Sentry: el conector disponible es de otra organización; los errores reales de
  la web no se han podido leer.
- Safari / iPhone real, lector de pantalla, impresión y la pantalla del templo.
- Calidad del texto rumano y español frase a frase.
