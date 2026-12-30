# 85 · Auditoría del 28/12/2026 y plan maestro 2027

> Revisión crítica de **toda** la aplicación sobre `cdf9bcf`: proyección y
> panel, datos y automatismos, navegación y PWA, y páginas públicas. Continúa
> `84-auditoria-2026-12.md`. Aquí están la evidencia, la solución y el orden;
> el estado vive en `90-pendientes.md` (P-47 a P-60).
>
> **Estado: propuesta.** Sólo está aplicado lo de «Hecho en esta revisión». El
> resto espera a que el usuario lo repase y dé el visto bueno.

## Cómo se ha medido

- `npm run check`, `ng build` y la prueba de humo: en verde antes de empezar.
- 37 páginas × 7 anchos (320 a 1920) con axe y medidas propias: desbordes,
  textos cortados, tamaños táctiles, imágenes estiradas o borrosas.
- Lectura del código por áreas. Cada hallazgo lleva su grado de certeza:
  **comprobado** (visto en el código o en el navegador) o **por comprobar**
  (razonado; se reproduce antes de tocar nada).

## Lo que está bien (no tocar)

Sin scroll horizontal en ningún ancho, sin fallos de contraste, sin errores de
consola propios. La proyección recorre sus diapositivas sin ninguna en blanco.
Cada página pública responde 200 con su título. La base técnica (señales, sin
servidor, prerender, datos en ficheros) es la adecuada para el tamaño de la
web: **no hace falta reescribir nada**. Lo que sigue son refuerzos.

## Hecho en esta revisión (28/12/2026)

| Área | Qué fallaba | Cómo queda |
| --- | --- | --- |
| Publicación | Desde el 01/01/2027 **ninguna publicación habría salido adelante**: el generador buscaba el plan de Împreună del año en curso, que no existe, y la comprobación final pide `/impreuna/ziua/1/` | Usa el de la edición que sirve la app (`readEditionPlan`), con prueba. `--today AAAA-MM-DD` permite ensayar una fecha |
| Avisos | El botón de actualizar quitaba también el service worker de OneSignal: ese móvil dejaba de recibir avisos | Sólo quita el de la app |
| Pantalla completa | Un vídeo o una foto a pantalla completa contaban como presentación y desmontaban cabecera y pie | Sólo cuenta la página entera |
| Menú de escritorio | Con teclado había que recorrer todos los grupos para llegar al panel abierto; con ratón, el primer clic lo cerraba; «saltar al contenido» llevaba a la portada | `15-navigation.md` § Accesibilidad |
| Lector de pantalla | El cambio de página no se anunciaba; la portada interrumpía cada seis segundos; el dock oculto seguía recibiendo el foco | Se anuncia el título; la foto sólo habla si la cambia la persona; dock `inert` |
| Próximo culto | Tres cálculos distintos: con el de hoy ya terminado, el menú seguía anunciándolo | Uno solo, `nextService`, correcto también los domingos de cambio de hora |
| Predici | Los filtros se perdían al volver; el vídeo en pausa seguía fijo en el móvil; los enlaces no llevaban idioma; en papel sobraban botones | Filtros en la dirección (`82-predici.md` § Diseño) |
| Calendario | «\n» escrito en la descripción del `.ics`; el panel no recogía el foco | Saltos reales; diálogo con foco |
| Enlaces | Las tarjetas de familia no decían de qué semana era la ficha; todos los chips de departamentos llevaban a la misma página | La ficha de su semana; cada chip, a la página de su departamento si la tiene |
| Títulos | Un anuncio o un bautismo compartidos se llamaban como la lista | Título propio |
| Visual | Renglones que empezaban por «·», cifras de Botezuri fuera de la pantalla a 320 px, tarjetas repetidas al girar la tableta, filtros en dos filas a 1024 px, número del bautismo tapado por un botón | `dot-row` (`40-styling.md`) y ajustes por componente |

## Fase 1 · Con fecha (hasta marzo)

| Id | Qué | Certeza | Solución | Esfuerzo |
| --- | --- | --- | --- | --- |
| P-33 · P-34 · P-35 | Plan de Citirea Bibliei (terminó el 26/12), edición 2027 de Împreună (la actual acaba el 31/12) y horario del 31/12 y el 01/01 | Comprobado | Datos de la iglesia. Antes de importar el plan bíblico, P-48 | Datos |
| P-48 | El importador del plan bíblico no avisa si falta un día en el Excel: las lecturas siguientes se corren de fecha (`import-bible-plan.py:98-112`) | Comprobado | Exigir días consecutivos y siete por semana; decir la fila que falla | S |
| P-49 ✅ 29/12/2026 | **El 28/03/2027 (cambio de hora) la cuenta atrás de la proyección va una hora mal**; igual el 31/10. Suma minutos desde medianoche y ese día no tiene 24 h (`service-countdown.service.ts:78,82,94`) | Comprobado | Fijar la hora con `setHours`, como ya hace la web, y pruebas con esos dos domingos | S |

## Fase 2 · Proyección: que un domingo no dependa de la suerte

Se usa en directo, así que cada punto va por separado, con prueba y ensayo en
el templo antes del domingo. Orden propuesto: de arriba abajo.

| Id | Qué | Certeza | Solución | Esfuerzo |
| --- | --- | --- | --- | --- |
| P-50 | Tras pulsar cualquier botón del panel, flechas y Av/Re Pág **dejan de pasar diapositiva** hasta pulsar fuera (`presenter.component.ts:803`) | Comprobado | Ignorar sólo Espacio e Intro en un botón; las flechas, sólo en campos de texto | S |
| P-50 | «Pausa» sigue puesta al usar «Terminare» o «Rugăciune», y no saltan a la primera del bloque | Por comprobar | El atajo reanuda y va a su primera diapositiva | S |
| P-51 | «Nueva ventana» después de recargar el panel reutiliza el nombre `v1` y recarga la que ya se está proyectando (`projection-window.service.ts:337`) | Comprobado | Recuperar las ventanas vivas por el canal de sincronía antes de elegir nombre | M |
| P-51 | Si el operador oculta a mano todos los elementos de un bloque, la lista puede quedarse sin diapositivas | Por comprobar | Última defensa: siempre queda la marca o la cuenta atrás | S |
| P-52 | El tiempo propio de un candidato a bautismo no se conserva: la lectura acepta `a:`, `e:` y `f:`, no `b:` (`presentation-display.service.ts:459`) | Comprobado | Añadir el prefijo | S |
| P-52 | Dos temporizadores pueden saltarse una diapositiva; la posición se guarda por número y no por contenido; el número de «Identificar» reaparece | Por comprobar | Una sola fuente del avance e identidad por clave | M |
| P-53 | Nada impide que el portátil apague la pantalla durante el culto | Comprobado (no se usa Wake Lock) | Pedir `screen.wakeLock` mientras se proyecta; probar en el portátil del templo | S |
| P-53 | Cerrar la pantalla o restablecer no pide confirmación; perder la pantalla completa no avisa | Por comprobar | Deshacer en vez de confirmar; aviso en el panel | M |
| P-54 | Los ajustes de un domingo se quedan para el siguiente (sin cuenta atrás ni avance) | Decisión | Un «culto de hoy» que caduca por la noche y vuelve a los valores de siempre | L |

## Fase 3 · Publicación y datos que no fallan en silencio

| Id | Qué | Certeza | Solución | Esfuerzo |
| --- | --- | --- | --- | --- |
| P-55 | Los avisos de caducidad (P-37) sólo se ven en el registro de una tarea: no llegan a nadie | Comprobado | Que la tarea nocturna abra una incidencia en GitHub, que envía correo | S |
| P-55 | Las pruebas corren siempre con la fecha de hoy; el fallo del 01/01 no se podía ver antes | Comprobado | Tarea semanal con la fecha a +7, +30 y +90 días (`--today`, `--date`) | S |
| P-56 | «En directo» puede quedarse encendido si la consulta falla después de terminar; un fallo borra la lista de emisiones | Por comprobar | Caducidad del estado y conservar lo último bueno | M |
| P-57 | La fecha de compilación va dentro del código: cada noche cambia la huella de muchos ficheros (la mitad, según el recuento) y los móviles los vuelven a descargar | Por comprobar el alcance | Leerla de `version.json`, no compilarla | M |
| P-57 | Los apuntes de todas las predicaciones se descargan con la app instalada, y crecen cada semana | Comprobado (`ngsw-config.json`) | Grupo aparte, sólo los que se abren | M |
| P-58 | Los importadores de fotos vacían la carpeta antes de generar: si fallan, no queda nada | Por comprobar | Generar aparte y sustituir al final | S |
| P-58 | El sitemap dice que todo cambió hoy; un evento con dos horas o sin hora sale mal en el `.ics` | Por comprobar | Fecha real de cada página; un solo módulo de calendario | M |

## Fase 4 · Experiencia

| Id | Qué | Certeza | Solución | Esfuerzo |
| --- | --- | --- | --- | --- |
| P-59 | Predici: 45 mensajes de seis semanas en una sola lista | **Hecho el 30/12/2026**, por tandas de seis cultos | Quedan los mensajes relacionados y la búsqueda por pasaje citado | M |
| P-59 | Una versión nueva puede recargar la página mientras se oye una predicación | Por comprobar | No recargar mientras suene algo o se escriba | S |
| P-60 | «Atrás» con el cajón o el visor abierto sale de la página en vez de cerrarlo | Por comprobar | `CloseWatcher` o entrada de historial, como en Distribuir | M |
| P-60 | Cambiar de español a rumano enseña un instante claves sin traducir en páginas con paquete propio | Por comprobar | Cargar los paquetes antes de activar el idioma | S |
| P-60 | Preguntas frecuentes promete responsables en todos los departamentos (tres no los tienen); la portada habla de 8 departamentos y hay 6 con página | Comprobado | Texto o datos: lo decide la iglesia | S |
| P-21 · P-22 · P-42 a P-45 | Lo que ya estaba: contenido en el HTML de predicaciones y perfiles, datos `Event`, salto visual en `/media/*`, fotos de la portada, vídeos propios, dependencias | — | `84-auditoria-2026-12.md` | — |

Corrección a P-44: `/cauze-de-rugaciune` **sí** tiene su `h2` (sólo para
lectores de pantalla), así que no hay salto de encabezados.

## Fase 5 · Deuda técnica (sin prisa, al tocar cada zona)

- `presentation-blocks.service.ts` (1.546 líneas): separar catálogo, selección
  y expansión en diapositivas. Conviene antes de P-54.
- La duración de un culto está en tres constantes; una sola en `core/util`.
- Registro de ediciones (Împreună, plan bíblico, concurso): cada una con inicio
  y fin, para que el cambio de año no toque código.
- `30-presentation.md` describe tiempos que ya no son (lectura 20 s, son 10).

## Decisiones que tiene que tomar el usuario

1. **Datos personales** (P-47): qué se enseña de las familias en las páginas
   que Google puede leer, y completar la página legal para que diga lo mismo.
2. **Cauze de rugăciune**: a partir de cuántos días sin actualizar se avisa o
   se retira la lista. Propuesta: aviso a los 21 días.
3. **Panel** (P-54): si los ajustes deben volver solos a los de siempre.
4. **Términos en español**: «Culto Pentecostal» para el Cultul Penticostal.
   Propuesta: «Iglesia Pentecostal de Rumanía».

## Ideas para valorar

No están pedidas. Si alguna gusta, pasa a `90-pendientes.md`.

| Idea | Para quién | Esfuerzo |
| --- | --- | --- |
| «Ultima predică» en la portada | Quien faltó el domingo | S |
| Botón directo a la emisión durante el culto | Quien lo sigue desde casa | S |
| Página de cada evento, para compartirlo | Quien invita | M |
| Página de Copii / Școala duminicală | Familias nuevas | M (textos de la iglesia) |

## Orden propuesto

1. Esta semana: datos de fin de año (P-33, P-34, P-35), P-48 y P-55.
2. Enero: P-50, P-52, P-53 y P-51, uno por domingo.
3. Febrero: P-56, P-57 y P-58.
4. Después: fase 4 y, con el visto bueno, P-54.
