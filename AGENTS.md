# AGENTS.md

Punto de entrada para agentes de IA que trabajan en este repositorio.
Es intencionadamente corto: **la documentación real está fragmentada en
`docs/ai/` para que sólo cargues lo que necesites**.

## Qué es este proyecto

Angular 22 (standalone + signals, Material M3) · web pública de la Iglesia Elim Arganda que
también actúa como diapositiva proyectable en el templo (pantalla completa,
carrusel de bloques, QR, ES/RO). Sin backend: todo es estático + GitHub Pages.

## Regla que manda sobre todas las demás: el diseño no está cerrado

**La guía de estilos (`/stil`, `47-design-language.md`, catálogo `ui-*`) NO es
vinculante por defecto.** La app está en construcción y lo que hay en ella no
es el diseño final: describe *lo que hay hoy*, no *lo que debe haber*.

**Se sigue la guía sólo cuando el usuario lo pide expresamente** en esa tarea
(«sigue la guía», «usa las primitivas», «como el resto de la app»). Mientras no
lo diga, se actúa como **diseñador experto** y se decide caso por caso.

### Cómo se decide entonces (esto sí es obligatorio siempre)

1. **Medir antes de opinar.** Si hay una referencia sobre la mesa —una URL, una
   captura, un producto— se abre, se mide con `getComputedStyle` y se
   reproduce. Si no la hay, se miden los valores actuales de la app antes de
   proponer un cambio. Nada de «se ve pequeño»: cuánto mide, y cuánto debería.
2. **Buscar la solución más práctica y profesional, y sólo entonces aplicarla.**
   Primero el análisis y las alternativas, después el código. Un cambio a medias
   es peor que ninguno.
3. **La mejor arquitectura para el caso**, no la más cercana a lo que ya hay:
   si el patrón correcto pide cambiar el mecanismo (de `mat-menu` a un panel,
   de una lista a una rejilla, de píxeles fijos a una medida derivada), se
   cambia el mecanismo.
4. **Los estilos que pida el caso**, no los que estén a mano. El objetivo es
   que *esa* pieza se vea lo más profesional posible, aunque sus valores no
   salgan del catálogo. Lo nuevo se documenta en su propio shard (como
   `48-carousel-cards.md`), no se mete a la fuerza en el catálogo existente.
5. **Comprimido siempre que se pueda.** Densidad por columnas alineadas y
   jerarquía, no por letra pequeña. El aire que no separa ideas, sobra.
6. **Pensado para crecer.** Van a entrar muchos módulos: una solución que
   funcione con los datos de hoy pero se rompa con el doble, no vale. Medidas
   derivadas antes que fijas, rejillas antes que anchos a mano, datos antes que
   marcado repetido.

### Lo que no se negocia aunque no se siga la guía

La **marca** (navy y oro), la **accesibilidad** (contraste, foco,
`prefers-reduced-motion`, WCAG) y el **responsive al 100 %**.

**El alto de la portada (hero de `/`) no se toca.** En escritorio ocupa la
pantalla inicial entera (`calc(100svh - var(--nav-height))`, en
`hero-carousel.component.ts`) y en móvil sus medidas actuales. Ninguna
auditoría ni mejora lo cambia —ni para que asome el contenido de debajo—
salvo que el usuario lo pida expresamente en esa tarea.

## Cómo trabajar aquí (protocolo de contexto)

1. Lee `docs/ai/00-index.md` — es el mapa y cuesta muy poco.
2. Abre **sólo** el shard que cubra tu tarea. Si retomas trabajo, o el
   usuario pregunta «qué falta» / «cómo seguimos», mira antes
   `docs/ai/90-pendientes.md`: el tablero único de lo que está a medias o a
   la espera, con el shard donde está el detalle.
3. Actúa. No explores el árbol completo ni releas ficheros grandes
   (`home.component.scss` tiene ~2.100 líneas: consulta `docs/ai/40-styling.md`
   antes de abrirlo).
4. Si tu cambio altera arquitectura, contenido o presentación, actualiza el
   shard correspondiente en el mismo commit.
5. **Al cerrar cada bloque de trabajo**, deja el estado para quien venga
   detrás (otra sesión u otra IA): lo que quede a medias o a la espera de
   alguien entra como fila en `docs/ai/90-pendientes.md`; lo que se termine,
   se quita de allí y pasa a «Cerrados». Reglas del tablero en su cabecera.

| Shard                        | Cuándo                                                    |
| ---------------------------- | --------------------------------------------------------- |
| `docs/ai/00-index.md`        | Mapa del repo y dónde vive cada cosa                       |
| `docs/ai/10-architecture.md` | Rutas, servicios core, flujo de datos, añadir features     |
| `docs/ai/15-navigation.md`   | Menú, rutas con nombre, layout, enlaces profundos, atrás / adelante de la app          |
| `docs/ai/16-state.md`        | Signals, servicios con estado y SignalStore                |
| `docs/ai/20-content-i18n.md` | Eventos, redes, programa semanal, traducciones             |
| `docs/ai/30-presentation.md` | Fullscreen, carrusel, bloques a proyectar, atajos, QR, escala `--pj-u` |
| `docs/ai/32-impreuna.md`     | **Proiectul Împreună**: lectura bíblica diaria del Cultul Penticostal (`/impreuna`): auditoría de fuentes, edición 2027 día a día (la lectura sale de la descripción del vídeo), vídeos, calendario, progreso, hoja A4, edición nueva, **citirea zilei** (app Biblia o Google Play, audio, versículos y minutos; mismas piezas en la portada y en Citirea Bibliei: `core/bible`, `shared/bible`), **amintire zilnică 08:00** (web push OneSignal + Action: activación) |
| `docs/ai/33-guests.md`       | **Invitați**: página de bienvenida fuera del menú (`/invitati`, QR y enlace discreto en el pie), QR imprimible, página estática 200 |
| `docs/ai/34-baptisms.md`     | **Botezuri**: registro de bautismos, candidatos y perfiles, retratos (original / estudio), YouTube |
| `docs/ai/35-announcements.md`| **Anunțuri**: modelo, vigencia, límites de proyección, protocolo de redacción |
| `docs/ai/37-prayer-causes.md`| **Cauzele Bisericii Elim**: lista vigente de causas (por nombre / por intención), web + una diapositiva |
| `docs/ai/38-talent-contest.md`| **Talantul în Negoț**: concurso bíblico para participantes (fases, categorías, examen); receta de nueva edición |
| `docs/ai/39-departments.md`  | **Departamente**: portada, página por departamento (datos + módulos), app de la masa de tineret (ADM-TINERET) |
| `docs/ai/36-family-prayer.md`| **Rugăciune pentru familii**: semana por fecha, añadir una semana (script de fotos), diseño de resumen y fichas |
| `docs/ai/82-predici.md`      | **Predici**: «añade la predicación de este programa» (sólo los que indique el usuario): transcripción con `npm run predici:extract`, localizar inicio y final, redactar el JSON del programa (protocolo editorial), validar con `predici:index`; bitácora de programas procesados. Estado del trabajo (pedidos, pasos, pendiente): `docs/ai/82-predici-seguimiento.md` |
| `docs/ai/83-person-links.md` | **Vínculos de personas**: toda persona con contenido en la web tiene perfil que lo reúne (predici, temas de tineret…); nombrar por `PersonId`; receta para una fuente nueva; bitácora |
| `docs/ai/84-auditoria-2026-12.md` | **Auditoría del 23/12/2026**: caducidades de fin de año, fallos, carga, accesibilidad y mantenimiento, con evidencia y solución por fases (P-33 a P-45) |
| `docs/ai/85-plan-maestro-2027.md` | **Auditoría del 28/12/2026 y plan maestro 2027**: lo corregido, lo que falta por fases (P-47 a P-60) y las decisiones que esperan al usuario. Propuesta: no se empieza sin su visto bueno |
| `docs/ai/40-styling.md`      | SCSS del escenario, responsive, encapsulación              |
| `docs/ai/45-design-system.md`| Tokens, tema, Angular Material, iconos, tipografía         |
| `docs/ai/47-design-language.md` | **Lenguaje visual**: superficies (web / consola / proyección), decisiones y catálogo `ui-*`. Referencia viva: `/stil` |
| `docs/ai/48-carousel-cards.md` | **Escaparate (línea nueva)**: carruseles y tarjetas de promoción, calcados de la referencia medida. Manda sobre el catálogo dentro de un carrusel |
| `docs/ai/49-viewer.md`       | **Visores**: documental (imagen, PDF, vídeo, texto) y galería; `[appViewable]` |
| `docs/ai/50-build-deploy.md` | Build, PWA, GitHub Actions, scripts de datos e imágenes    |
| `docs/ai/60-conventions.md`  | Convenciones y recetas paso a paso                         |
| `docs/ai/70-roadmap.md`      | Deuda técnica y mejoras pendientes                         |
| `docs/ai/90-pendientes.md`   | **Pendientes**: tablero único de lo que falta (a la espera de alguien / listo para hacer), con id `P-NN` y enlace al shard. Leer al retomar trabajo; actualizar al cerrar cada bloque |
| `docs/ai/76-plan-maestro.md` | **Plan maestro** (auditoría 16/11/2026): fases 0-5, estado de cada una, decisiones |
| `docs/ai/77-analitica-errores.md` | **Analítica sin cookies y registro de errores**: `core/telemetry`, eventos, qué se envía y qué no |
| `docs/ai/78-search.md`      | **Buscador de la cabecera**: contrato por módulo (`<x>.search.ts`), receta, privacidad (qué personas NO se indexan), motor, medidas de la cabecera |
| `docs/ai/79-install.md`     | **Instalar la app**: detector de quién la tiene, censo anónimo, calendario de avisos, icono de cabecera, qué ve cada dispositivo, láminas y manifiesto por idioma (`npm run pwa:install`), hoja de pasos |
| `docs/ai/80-faq.md`         | **Întrebări frecvente**: `/intrebari-frecvente`, franja de la portada, preguntas de Invitați; receta de una pregunta nueva, datos vivos, pendientes de la iglesia |
| `docs/ai/81-google.md`      | **Google**: cómo aparece la iglesia (resultado, ficha de Maps), imagen de compartir, datos estructurados, qué falta por hacer fuera del código; título de la ventana de la app instalada |
| `docs/ai/75-plan-evolucion.md` | **Histórico** (sep. 2026): plan por fases sustituido por `76-plan-maestro.md`. Sólo para arqueología; su estado no es el actual |

Instrucciones automáticas por tipo de fichero (se aplican solas al editar):
`.github/instructions/*.instructions.md`.

Reglas globales y comandos: `.github/copilot-instructions.md`.
