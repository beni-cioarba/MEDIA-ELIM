# 90 · Pendientes — tablero único

> **Lo que falta, en un solo sitio.** Léelo al retomar trabajo o antes de
> proponer nada en un área (cuesta poco: es sólo la lista). El detalle de cada
> asunto vive en el shard que se enlaza; aquí sólo qué falta, a qué se espera y
> en qué estado está. Si la sesión se corta, otra (u otra IA) sigue desde aquí.
>
> Última revisión completa: 28/12/2026 (`85-plan-maestro-2027.md`; antes, `84-auditoria-2026-12.md`).

## Reglas del tablero

1. **Un asunto = una fila**, con id estable (`P-NN`, nunca se reutiliza). Para
   citarlo en un commit o en otro shard, basta el id.
2. **El detalle no se copia aquí**: va en su shard, en la sección del área, y
   la fila lo enlaza (`39-departments.md` § Zâmbetul 2026). Si el shard no
   tiene sección para ello, se crea allí primero.
3. **Al empezar** una tarea que toca un área, mira si tiene filas abiertas.
   **Al terminar un paso**, cambia su estado y la nota (no al final de la
   sesión). **Al cerrarla**, se borra la fila y se añade una línea a
   «Cerrados» (fecha · id · qué se hizo · dónde quedó). Lo cerrado se
   recorta cuando pase de ~20 líneas: el porqué ya queda en el shard y en git.
4. **Algo nuevo que quede a medias o a la espera** (de la iglesia, de un
   tercero, de una decisión del usuario) entra aquí en el mismo cambio, no
   sólo en el shard. Las ideas sin pedir no entran: van a «Ideas» de
   `70-roadmap.md`.
5. **No se resuelve a ciegas** lo que espera a una persona: se le pregunta al
   usuario (⛔ = bloqueado hasta su respuesta).
6. Fechas en `dd/mm/aaaa`; responsables por su papel o nombre, nunca datos de
   contacto.

Estados: `·` pendiente · `…` en curso · `⛔` bloqueado (espera a alguien) · `?` a revisar si sigue vigente.

## A la espera de alguien (no depende del código)

| Id | Área | Qué falta | Espera a | Est. | Detalle |
| --- | --- | --- | --- | --- | --- |
| P-01 | Departamente · Ajutorare | Vídeo del reparto de Zâmbetul 2026 (`Descargas/elim arganda.mp4`, reportaje de MGM). Decidido: tarjeta de YouTube (`links`), como 2022/2024 | Que se publique en YouTube (canal de la iglesia o de MGM) + permiso de MGM (niños con nombre) | ⛔ | `39-departments.md` § Zâmbetul 2026 → «PENDIENTE: vídeo del reparto» |
| P-02 | Departamente · Tabăra | Fecha de Tabăra 2026: la config dice 25–26/07, las cámaras 26–27/06 | Usuario | ⛔ | `39-departments.md` § Tabăra 2026 |
| P-03 | Departamente · Tineret | Viernes 18/12: el calendario dice sólo «TEMA CRACIUN» (publicado como «Seară de Crăciun») | Tineret | ⛔ | `39-departments.md` § Programa de temas |
| P-04 | Departamente | Textos de todos los departamentos y crónicas, provisionales: que cada uno revise los suyos | Cada departamento | ⛔ | `39-departments.md` (TODO(iglesia)) |
| P-05 | Legal | NIF y nº de registro de la iglesia | Iglesia | ⛔ | `76-plan-maestro.md` § Página legal · `core/legal.config.ts` |
| P-06 | Contenido | Confirmar la fecha de fundación (`foundedYear: 2001`, deducido del 25.º aniversario del 18/10/2026) | Iglesia | ⛔ | `church.config.ts` · P-36 |
| P-07 | Contenido | ¿Programa semanal en rumano también en la interfaz en español («Vineri · Seară de tineret»)? Decisión de contenido, no fallo | Usuario | ⛔ | `70-roadmap.md` § «Pendiente detectado» |
| P-08 | Invitați | Mensaje de bienvenida del pastor (no se escribe en su nombre); Wi-Fi y punto de bienvenida | Iglesia | ⛔ | `33-guests.md` § Pendiente de la iglesia |
| P-09 | FAQ | Bodas y funerales, presentación de niños, membresía, Wi-Fi, consejería, transporte, edades del programa de niños | Iglesia | ⛔ | `80-faq.md` § Pendiente de la iglesia |
| P-10 | Misiune externă (módulo nuevo) | Diseñar el módulo cuando devuelvan el cuestionario (`C:\workspace\Documente-Biserica\Misiunea externa - material de completat.docx`, enviado 02/10/2026). Respetar «Ce NU trebuie publicat» | Misioneros | ⛔ | Mientras, cadena de oración y materiales de APME (29/12/2026): `39-departments.md` § Misiune externă. Módulo propio aún sin shard: crearlo al empezar |
| P-11 | Cine suntem · historia | Línea del tiempo por etapas cuando devuelvan el cuestionario (`…\Istoria bisericii - material de completat.docx`, 05/10/2026); verificar de paso `about.story` («servicios en español», sin confirmar) | Iglesia | ⛔ | `20-content-i18n.md` § «Povestea noastră» |
| P-12 | Conducere | Foto de Vali Roman: sólo 346 px, pedir otra | Usuario | ⛔ | Sólo aquí; receta de importación en `20-content-i18n.md` § Fotos de perfil |
| P-13 | Google | Search Console: enviar `sitemap.xml` y solicitar indexación de la portada. Perfil de Empresa: reclamarlo con la cuenta de la iglesia y cambiar el teléfono al +34 678 66 89 77 | Responsable de la web | ⛔ | `81-google.md` § Lo que falta fuera del código |
| P-14 | Errores y analítica | Secreto `SENTRY_AUTH_TOKEN` en GitHub (sin él, errores minificados); activar *Prevent Storing of IP Addresses*; decidir quién recibe los avisos; verificar el correo de GoatCounter | Usuario | ⛔ | `77-analitica-errores.md` § 5 |
| P-15 | Proiectul Împreună | Amintire zilnică 08:00: desplegar y probar en un móvil | Usuario (con el móvil) | ⛔ | `32-impreuna.md` § 7.4 |
| P-16 | Proyección | Comprobar en el templo, un domingo, el primer arranque de la proyección (los bloques ya no van en el mismo chunk) | Usuario (en el templo) | ⛔ | `76-plan-maestro.md` § Fase 4 |
| P-33 | Citirea Bibliei | **Terminó el 26/12/2026**: Excel del plan nuevo. La web ya avisa sola. Aplazado por el usuario (29/12/2026): no insistir hasta que lo diga | Usuario (avisará cuando lo tenga) | ⛔ | `20-content-i18n.md` § Actualizar el plan de lectura bíblica |
| P-34 | Proiectul Împreună | **Identificar el plan de 2027** hacia el 09/01/2027: la edición ya funciona día a día (la lectura llega sola cada noche), pero el plan entero no está publicado. Con 5–9 días de lecturas se compara con los planes conocidos y, si uno cuadra, se carga | IA, cuando haya lecturas (o el Cult, si lo publica) | · | `32-impreuna.md` § Identificar el plan de 2027 |
| P-38 | Contact | Clave de Web3Forms (`contact.form.accessKey`). Sin ella el formulario no se enseña; al ponerla, vuelve solo | Usuario (avisará cuando la tenga) | ⛔ | `20-content-i18n.md` § `church.config.ts` |
| P-47 | Datos personales | Qué se enseña de las familias en páginas que lee Google, cuándo avisar de que Cauze lleva tiempo sin actualizar, y completar la página legal en consecuencia | Usuario | ⛔ | `85-plan-maestro-2027.md` § Decisiones |
| P-54 | Panel | ¿Los ajustes de un domingo vuelven solos a los de siempre al día siguiente? | Usuario | ⛔ | `85-plan-maestro-2027.md` § Fase 2 |

## Listo para hacer (depende sólo del código)

Las filas P-48 a P-60 son la propuesta del plan maestro: **no se empiezan sin
el visto bueno del usuario**.

| Id | Área | Qué falta | Est. | Detalle |
| --- | --- | --- | --- | --- |
| P-21 | SEO / prerender | Las páginas con datos (anuncios, perfiles, días de Împreună, predicaciones) ya responden 200 (529), pero su HTML llega sin contenido: prerender al menos de predicaciones y perfiles | · | `84-auditoria-2026-12.md` § Fase 4 · `50-build-deploy.md` § Enlaces profundos |
| P-22 | SEO | JSON-LD `Event` de eventos y programa semanal; URL propia para el español (`/es/…` + `hreflang`) | · | `70-roadmap.md` § 6 · `81-google.md` |
| P-23 | Calidad | Tests de `PresentationSyncService`, `CalendarService`, `BibleReadingService`, `youtube-title` y `UiStore` (`Schedule`, `PresentationBlocks` y `Carousel` ya tienen) | · | `84-auditoria-2026-12.md` § Fase 5 |
| P-24 | Estilos | Partir `stage.component.scss` (1.121 líneas el 17/12/2026; ya dentro del presupuesto tras la fase 4) en parciales por bloque, con la proyección delante | ? | `70-roadmap.md` § prioridad alta 3 · `76-plan-maestro.md` § Fase 4 |
| P-26 | Rendimiento | `angularx-qrcode` arrastra `qrcode` (CommonJS): evaluar alternativa ESM | · | `70-roadmap.md` § 4 |
| P-27 | Imágenes | Galería y hero con una sola resolución: revisar qué queda tras los `srcset` de la portada | ? | `70-roadmap.md` § 7 |
| P-28 | Departamente | Mosaico de ANCORAT y Tabăra (con vídeo lateral): apaisadas en tira de 339 × 111. Sólo si el usuario lo quiere | ? | `39-departments.md` § Proporciones del mosaico |
| P-29 | Diseño | Migración de pantallas a primitivas `ui-*`: sólo cuando el usuario pida seguir la guía (`AGENTS.md`) | ? | `47-design-language.md` § Pendiente |
| P-30 | Baja | Rotación manual de la clave de YouTube | · | `70-roadmap.md` § prioridad baja |
| P-31 | Otro repo (ADM-TINERET) | El pie enlaza `/admin` contra su regla 7; `og:url`/`og:image` a la URL antigua de GitHub Pages | · | `39-departments.md` § Auditoría de ADM-TINERET |
| P-45 | Mantenimiento | Vídeos propios a YouTube (126 MB en la web, repositorio en 485 MB) y dependencias (9 avisos de `npm audit`) | · | `84-auditoria-2026-12.md` § Fase 5 |
| P-48 | Citirea Bibliei | El importador no avisa si falta un día en el Excel. Hacerlo **antes** de cargar el plan nuevo (P-33) | · | `85-plan-maestro-2027.md` § Fase 1 |
| P-50 | Panel | Flechas muertas tras pulsar un botón; la pausa sobrevive a los atajos | · | `85-plan-maestro-2027.md` § Fase 2 |
| P-51 | Proyección | «Nueva ventana» tras recargar pisa la que se proyecta; lista sin diapositivas | · | `85-plan-maestro-2027.md` § Fase 2 |
| P-52 | Proyección | Tiempo propio de los bautismos perdido; doble temporizador; posición por clave | · | `85-plan-maestro-2027.md` § Fase 2 |
| P-53 | Proyección | Que no se apague la pantalla del portátil; deshacer un cierre; avisar si se pierde la pantalla completa | · | `85-plan-maestro-2027.md` § Fase 2 |
| P-55 | Publicación | Avisos de caducidad que lleguen a alguien; pruebas con fechas futuras | · | `85-plan-maestro-2027.md` § Fase 3 |
| P-56 | YouTube | «En directo» pegado y lista vacía cuando falla la consulta | · | `85-plan-maestro-2027.md` § Fase 3 |
| P-57 | Rendimiento | Descarga nocturna innecesaria en los móviles; apuntes de Predici fuera de la instalación | · | `85-plan-maestro-2027.md` § Fase 3 |
| P-58 | Scripts | Importadores que vacían la carpeta antes de generar; fechas del sitemap; `.ics` de eventos con dos horas | · | `85-plan-maestro-2027.md` § Fase 3 |
| P-59 | Predici | Mensajes relacionados; no recargar mientras se escucha (la lista por tandas ya está) | · | `85-plan-maestro-2027.md` § Fase 4 |
| P-60 | Experiencia | «Atrás» con el cajón o el visor abierto; claves un instante al cambiar de idioma; responsables que promete la FAQ | · | `85-plan-maestro-2027.md` § Fase 4 |

Tableros propios de un área (no se duplican aquí): **Predici** →
`82-predici-seguimiento.md` (programas pedidos y su paso; los que tienen `·` en
**P** esperan a que el usuario haga commit y push).

## Cerrados

- 01/01/2027 · Proiectul Împreună 2027 en marcha, día a día: lectura, vídeo,
  calendario, aviso de las 08:00, hoja para imprimir, portada y proyección →
  `32-impreuna.md` § Edición 2027.
- 01/01/2027 · Conducere · Transmisie live: equipo completo según su
  programación, y foto de David Dulcă en alta resolución.
- 30/12/2026 · Auditoría detalle a detalle de toda la web: carga de las páginas,
  crónicas de los departamentos, ubicación, lista de predicaciones, textos en
  español y estilos sin uso → `47-design-language.md` § Auditoría del 30/12/2026.
- 30/12/2026 · P-43 · Fotos de la portada en el teléfono: 1.165 → 589 kB, con
  las variantes que ya había (bastaba declarar bien el tamaño) →
  `40-styling.md` § Peso de la portada.
- 30/12/2026 · P-44 · Contraste: atajo del buscador de la confesión de fe, textos
  secundarios del panel, contador de Talantul în Negoț y pasos de Tineret. El
  salto de título y el botón que tapaba «Vezi tot» ya no se daban.
- 30/12/2026 · Icono de la app rediseñado en vectorial (pestaña, instalación,
  iPhone, compartir) y aviso de instalar en tarjeta clara →
  `45-design-system.md` § Símbolo · `79-install.md` § Avisos.
- 30/12/2026 · Repaso de la interfaz de toda la web, también en teléfono →
  `47-design-language.md` § Repaso del 30/12/2026.
- 30/12/2026 · P-42 · `/media/*` ya no salta ni empieza en blanco: el hueco de
  carga lleva el título → `50-build-deploy.md` § Prerender.
- 30/12/2026 · P-20 · «Sonrisa en una caja» en Cine suntem.
- 29/12/2026 · P-49 · Cuenta atrás de la proyección: hora de reloj (`setHours`)
  en vez de minutos desde medianoche; con pruebas para el 28/03 y el 31/10/2027.
- 29/12/2026 · P-35 · Fin de año: 31/12 a las 19:00 y 1/01 a las 18:00, con
  `replacesProgram` (el viernes 1 no hay seară de tineret).
- 29/12/2026 · Retirado del programa el culto de los miércoles (decisión de la
  iglesia). Qué se actualiza solo y qué a mano: `20-content-i18n.md` § Cambiar el
  programa semanal.
- 28/12/2026 · Auditoría y repaso de la interfaz: lo aplicado está en
  `85-plan-maestro-2027.md` § Hecho en esta revisión (incluye el fallo que
  habría parado las publicaciones desde el 01/01/2027).
- 23/12/2026 · P-46 · Predici: publicados los tres îndemnuri del 13 y 20/12 cuyo
  orador faltaba por identificar.
- 23/12/2026 · P-36 · Años de la iglesia: años cumplidos desde el 18 de octubre
  (`yearsSince`, `church.config.ts` → `anniversary`).
- 23/12/2026 · P-37 · `check:content` avisa cuando a un plan le quedan 30 días o
  menos, y si las familias se quedan sin semana siguiente (3 días o menos).
- 23/12/2026 · P-39 · Cuenta atrás: `splitCountdown` (`core/util/countdown.ts`).
- 23/12/2026 · P-40 · Plurales: pipe `plural` → `20-content-i18n.md` § Reglas.
- 23/12/2026 · P-41 · Títulos de YouTube: `youtube-title.ts`, con spec.
- 23/12/2026 · P-25 · Arquitectura modular: ya estaba hecha (fase 3, 17/11/2026)
  → `76-plan-maestro.md`. También el e2e de humo que citaba P-30.
- 18/12/2026 · P-32 · Enlace por familia: icono discreto en la esquina de
  cada ficha (copia / comparte) en lugar de «Distribuie», también en semanas
  previstas, cuyo enlace ya abre «Săptămânile următoare». Perfil por familia
  descartado por ahora → `36-family-prayer.md` § Enlace discreto por familia.
- 17/12/2026 · Inventario inicial: ya estaban hechos y los shards antiguos aún
  los daban por pendientes → *zoneless* y prerender de rutas públicas (fase 5,
  `76-plan-maestro.md`), tests en CI (`npm run check` en `deploy.yml`) y
  analítica sin cookies (`77-analitica-errores.md`). Marcados en
  `70-roadmap.md` y `75-plan-evolucion.md`.
