# 90 · Pendientes — tablero único

> **Lo que falta, en un solo sitio.** Léelo al retomar trabajo o antes de
> proponer nada en un área (cuesta poco: es sólo la lista). El detalle de cada
> asunto vive en el shard que se enlaza; aquí sólo qué falta, a qué se espera y
> en qué estado está. Si la sesión se corta, otra (u otra IA) sigue desde aquí.
>
> Última revisión completa: 17/12/2026 (inventario de los 24 shards).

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
| P-06 | Contenido | `foundedYear: 2000` sin confirmar (`church.config.ts`) | Iglesia | ⛔ | `70-roadmap.md` § prioridad alta |
| P-07 | Contenido | ¿Programa semanal en rumano también en la interfaz en español («Vineri · Seară de tineret»)? Decisión de contenido, no fallo | Usuario | ⛔ | `70-roadmap.md` § «Pendiente detectado» |
| P-08 | Invitați | Mensaje de bienvenida del pastor (no se escribe en su nombre); Wi-Fi y punto de bienvenida | Iglesia | ⛔ | `33-guests.md` § Pendiente de la iglesia |
| P-09 | FAQ | Bodas y funerales, presentación de niños, membresía, Wi-Fi, consejería, transporte, edades del programa de niños | Iglesia | ⛔ | `80-faq.md` § Pendiente de la iglesia |
| P-10 | Misiune externă (módulo nuevo) | Diseñar el módulo cuando devuelvan el cuestionario (`C:\workspace\Documente-Biserica\Misiunea externa - material de completat.docx`, enviado 02/10/2026). Respetar «Ce NU trebuie publicat» | Misioneros | ⛔ | Aún sin shard: crearlo al empezar |
| P-11 | Cine suntem · historia | Línea del tiempo por etapas cuando devuelvan el cuestionario (`…\Istoria bisericii - material de completat.docx`, 05/10/2026); verificar de paso `about.story` («servicios en español», sin confirmar) | Iglesia | ⛔ | `20-content-i18n.md` § «Povestea noastră» |
| P-12 | Conducere | Foto de Vali Roman: sólo 346 px, pedir otra | Usuario | ⛔ | Sólo aquí; receta de importación en `20-content-i18n.md` § Fotos de perfil |
| P-13 | Google | Search Console: enviar `sitemap.xml` y solicitar indexación de la portada. Perfil de Empresa: reclamarlo con la cuenta de la iglesia y cambiar el teléfono al +34 678 66 89 77 | Responsable de la web | ⛔ | `81-google.md` § Lo que falta fuera del código |
| P-14 | Errores y analítica | Secreto `SENTRY_AUTH_TOKEN` en GitHub (sin él, errores minificados); activar *Prevent Storing of IP Addresses*; decidir quién recibe los avisos; verificar el correo de GoatCounter | Usuario | ⛔ | `77-analitica-errores.md` § 5 |
| P-15 | Proiectul Împreună | Amintire zilnică 08:00: desplegar y probar en un móvil | Usuario (con el móvil) | ⛔ | `32-impreuna.md` § 7.4 |
| P-16 | Proyección | Comprobar en el templo, un domingo, el primer arranque de la proyección (los bloques ya no van en el mismo chunk) | Usuario (en el templo) | ⛔ | `76-plan-maestro.md` § Fase 4 |

## Listo para hacer (depende sólo del código)

| Id | Área | Qué falta | Est. | Detalle |
| --- | --- | --- | --- | --- |
| P-20 | Cine suntem | `about.es.json` dice «Una sonrisa en una caja»; el nombre en español es «Sonrisa en una caja» (como el cartel y Ajutorare) | · | `39-departments.md` § Auditoría de Ajutorare |
| P-21 | SEO / prerender | Páginas estáticas de las URL con datos (`/anunturi/<id>`, `/conducere/<persona>`, `/impreuna/ziua/<n>`, cada predicación): hoy 404 (los enlaces profundos abren, pero con estado 404) | · | `76-plan-maestro.md` § Fase 5 · `70-roadmap.md` § 6 · `50-build-deploy.md` § Enlaces profundos · `82-predici.md` § Pendiente |
| P-22 | SEO | JSON-LD `Event` de eventos y programa semanal; URL propia para el español (`/es/…` + `hreflang`) | · | `70-roadmap.md` § 6 · `81-google.md` |
| P-23 | Calidad | Tests de los servicios de proyección (`ScheduleService`, `PresentationBlocksService`, `CarouselService`, `UiStore`) | · | `70-roadmap.md` § prioridad alta 1 |
| P-24 | Estilos | Partir `stage.component.scss` (1.121 líneas el 17/12/2026; ya dentro del presupuesto tras la fase 4) en parciales por bloque, con la proyección delante | ? | `70-roadmap.md` § prioridad alta 3 · `76-plan-maestro.md` § Fase 4 |
| P-25 | Arquitectura | Fase 4 · arquitectura modular: sin empezar; en una rama propia con el árbol limpio | · | `76-plan-maestro.md` § 2.9 y § 4 |
| P-26 | Rendimiento | `angularx-qrcode` arrastra `qrcode` (CommonJS): evaluar alternativa ESM | · | `70-roadmap.md` § 4 |
| P-27 | Imágenes | Galería y hero con una sola resolución: revisar qué queda tras los `srcset` de la portada | ? | `70-roadmap.md` § 7 |
| P-28 | Departamente | Mosaico de ANCORAT y Tabăra (con vídeo lateral): apaisadas en tira de 339 × 111. Sólo si el usuario lo quiere | ? | `39-departments.md` § Proporciones del mosaico |
| P-29 | Diseño | Migración de pantallas a primitivas `ui-*`: sólo cuando el usuario pida seguir la guía (`AGENTS.md`) | ? | `47-design-language.md` § Pendiente |
| P-30 | Baja | Rotación manual de la clave de YouTube; e2e de humo con Playwright | · | `70-roadmap.md` § prioridad baja |
| P-31 | Otro repo (ADM-TINERET) | El pie enlaza `/admin` contra su regla 7; `og:url`/`og:image` a la URL antigua de GitHub Pages | · | `39-departments.md` § Auditoría de ADM-TINERET |

Tableros propios de un área (no se duplican aquí): **Predici** →
`82-predici-seguimiento.md` (programas pedidos y su paso; los que tienen `·` en
**P** esperan a que el usuario haga commit y push).

## Cerrados

- 18/12/2026 · P-32 · Enlace por familia: icono discreto en la esquina de
  cada ficha (copia / comparte) en lugar de «Distribuie», también en semanas
  previstas, cuyo enlace ya abre «Săptămânile următoare». Perfil por familia
  descartado por ahora → `36-family-prayer.md` § Enlace discreto por familia.
- 17/12/2026 · Inventario inicial: ya estaban hechos y los shards antiguos aún
  los daban por pendientes → *zoneless* y prerender de rutas públicas (fase 5,
  `76-plan-maestro.md`), tests en CI (`npm run check` en `deploy.yml`) y
  analítica sin cookies (`77-analitica-errores.md`). Marcados en
  `70-roadmap.md` y `75-plan-evolucion.md`.
