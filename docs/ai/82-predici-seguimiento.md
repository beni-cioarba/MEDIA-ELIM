# 82b · Predici — panel de seguimiento

> Tablero de trabajo de la sección Predici: qué vídeos ha pedido el usuario,
> en qué paso está cada uno y qué queda. **Léelo antes de tocar predicaciones**
> y actualízalo al terminar cada paso (no al final de la sesión): si la sesión
> se corta, otra (u otra IA) sigue desde aquí sin repetir trabajo.
> Cómo se hace cada paso: `82-predici.md` (receta, protocolo editorial,
> revisión final). Aquí sólo el estado.

## Reglas del panel

- Sólo entran los vídeos que **indica el usuario** (nunca recorrer el canal).
- Un programa = una fila, aunque el directo esté partido (todas las partes en la fila).
- Al terminar un paso, cambia su casilla y anota lo que haga falta para seguir
  (tiempos localizados, dudas). Lo que se decida se pasa a «Programas
  procesados» de `82-predici.md` cuando el programa está **publicado**.
- Si hay una duda que sólo puede resolver el usuario (quién predica, un
  nombre), el programa queda en ⛔ y se le pregunta; no se publica a ciegas.

Estados por paso: `·` pendiente · `…` en curso · `✓` hecho · `⛔` bloqueado (ver notas).

Pasos: **E** extraída la transcripción (`predici:extract`) · **L** localizados
los mensajes (quién, inicio, final, parte) · **J** JSON redactado ·
**V** validado (`predici:index` + `check`) · **R** revisión final en el
navegador (ro + es, controles, responsive) · **P** listo para publicar
(el usuario hace commit y push).

## Tablero

| Programa (fichero) | Vídeo(s) | E | L | J | V | R | P | Notas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-27-seara | `U7Icxo5gKvA` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 2 mensajes. ⛔ Îndemn de Iacov 1:2-3: quien habla se presenta sólo con el nombre de pila y como parte de misiune și ajutorare; falta el apellido |
| 2026-12-27-dimineata | `K1u1fYB8PQA` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 2 mensajes. ⛔ Îndemn de Luca 1:32-33: invitado; falta la grafía del apellido |
| 2026-12-25-seara (Crăciun) | `QerEzj3T3uc` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 2 mensajes. ⛔ Îndemn de Psalmul 73: sólo se oye el nombre de pila; falta el apellido |
| 2026-12-24-seara (Ajunul) | `L-Edv-DsdGw` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 3 mensajes |
| 2026-12-20-seara (concert de colinde) | `VIvI5iyCK00` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 2 mensajes |
| 2026-12-20-dimineata | `Zi80-Il4JLI` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 3 mensajes |
| 2026-12-19-special | `t43pFJ3h5GE` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 1 mensaje |
| 2026-12-13-seara | `WU8Lbpu2mR0` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 3 mensajes; la predicación, sin nombre (`anonymous`) |
| 2026-12-13-dimineata | `TgeUNwXfhgM` | ✓ | ✓ | ✓ | ✓ | ✓ | · | 3 mensajes. Fuera de la ficha, por privacidad: enfermos nombrados en el îndemn de Sorin Sav |
| 2026-11-29-dimineata | `_yYfJLJifGU` + `LrXOuMtzRX8` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Publicado (commit `744ffd8`) |
| 2026-11-29-seara | `tlwCPbza3gs` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Piloto, publicado |
| 2026-11-22-conferinta | `tPfhGtGMVwk` (p1, 40:34) + `7_H6nV93s1w` (p2, 1:22:42) | ✓ | ✓ | ✓ | ✓ | ✓ | · | «Conferința de familii · Sesiunea III». Directo partido unido en un programa: p1 = `videos[0]` (empezó antes por `release_timestamp`). Predică «Ce poate face Dumnezeu cu familia ta?» (Marian Condrat, invitado) en p2 20:08–1:20:00. Îndemn «Pace în casele noastre» (Dorin Anucuța, prezbiter Muntele Sionului Ávila) en p1 31:30–40:34: **acaba en el corte** (p2 empieza ya en la oración de Ionuț Mitoșeriu). Apertura de quien preside (2 Împărați 20) sin ficha, como el 29/11. Apellido confirmado por el usuario (07/12/2026) y en la web de su iglesia: «Dorin Anucuța». Omitidos por privacidad: una enferma de cáncer (p1), un hermano operado y el nombre del sobrino del predicador (p2) |
| 2026-11-22-dimineata (Botez) | `fjkcbDouGoQ` (2:52:22) | ✓ | ✓ | ✓ | ✓ | ✓ | · | Botez nou-testamental (culto de la mañana → `dimineata`). Predică «De ce să fii sigur de mântuirea ta?» (Marian Condrat, Efeseni 2:8-10, 1:26:43–2:13:40; la oración final no está en los subtítulos, se corta antes de la música). Îndemn «Domnul te vede și te cheamă» (Ionel Sidor, Matei 9:9, 42:28–48:52) → se le añadió perfil (`'ionel-sidor': null`). Sin ficha: apertura (Matei 9:9), presentación de los 5 candidatos y los bautismos. Omitidos: familias por las que se ora y un fallecimiento. Rol de Marian Condrat «Păstor, Revive City Church (SUA)» igual en los dos programas (él dice Bellevue; quien preside, Tacoma: por eso sin ciudad) |
| 2026-12-06-dimineata (Cina Domnului) | `Cgn8nMoICtw` (2:16:23) | ✓ | ✓ | ✓ | ✓ | ✓ | · | Predică «Gata de plecare» (Grigore Tomoiagă, Exodul 12:11, 1:37:39–2:10:10). Îndemn «Cercetați-vă înainte de Cină» (Ionel Sidor —anunciado «Nelu Sidor»—, 1 Corinteni 11:23-26, 24:00–35:08). Îndemn «Atingerea lui Dumnezeu» (Petrică Halas, 1 Împărați 19:4-8, 54:42–1:08:08) → perfil añadido (`'petrica-halas': null`). Sin ficha: apertura (Psalmul 103) y poema de Călin Mic. Omitidos: nombres de las 3 familias con bebés, una operada, el pastor enfermo; referencias corregidas a lo que de verdad citan (dice «Luca 13:35» → LUK.12.35; «Evrei… 14» → EPH.6.14) |
| 2026-12-06-seara (Seară de tineret) | `pImgCR2jkUI` (1:57:52) | ✓ | ✓ | ✓ | ✓ | ✓ | · | Predică «Fără filtru: cum se vede Evanghelia prin tine?» (Gabriel Daniel Cifor, Romani 1:16-17, 1:26:51–1:56:38). **No predicó David Pintilei** (el anuncio de la web lo decía; quien preside presenta a «fratele Gabi Cifor»). Îndemn «Comoara cea mai de preț» (Daniel Motrescu —«Dani»—, Matei 13:44-46, 20:31–27:52). Îndemn «Dumnezeu aude și vede» (Iosif Negru, Ieremia 1:11-12, 44:54–50:04). Perfiles añadidos: `daniel-motrescu`, `iosif-negru`. Sin ficha: apertura (Psalmul 108) y oración de David Tomoiagă. Omitido el nombre del responsable de la misión Columbia (sale «responsabilul misiunii») |
| 2026-11-15-dimineata | `P5R4OdK8J4A` (2:18:56) | ✓ | ✓ | ✓ | ✓ | ✓ | · | Predică «Legat de Satan și dezlegat de Hristos» (Pavel Negrușier, Marcu 5:1-20, 1:42:35–2:14:35). Îndemn «Sare și lumină» (Andrei Creța, Matei 5:13-16, 24:53–32:14). Îndemn «Vase de cinste» (Daniel Riza, 2 Timotei 2:20-21, 57:52–1:06:19). **Andrei Creța y Daniel Riza no estaban en `PEOPLE`**: añadidos (sin cargo) + perfil. Grafía «Daniel Riza» confirmada por el usuario (07/12/2026). Omitidos: las 5 familias por las que se ora, viajeros y una familia en duelo |
| 2026-11-15-seara | `rDMSjqNxZl0` (2:02:38) | ✓ | ✓ | ✓ | ✓ | ✓ | · | Predică «Lupta spirituală» (Samuel Bogdan, Efeseni 6:10-17, 1:29:48–2:01:38). Îndemn «Eu sunt Domnul» (David Pintilei, Isaia 43:11-13, 20:06–25:43): **no se le nombra al empezar**; confirmado por el usuario (07/12/2026); se deduce del anuncio de quien preside (10:57, «familia Pintilei… fratele David va sluji din cuvântul Domnului»; Valentin y Simona hacen las oraciones). Îndemn «Argint și aur n-am» (Iosif Negru, Fapte 3:1-8, 50:37–56:07; anunciado a 36:28). Perfil añadido: `david-pintilei`. Omitidos: un hermano enfermo y las familias nombradas |

## Cola (pedidos y aún sin empezar)

Vacía. Cuando el usuario pase más vídeos, se añaden al tablero con E en `·`.

## Registro de sesiones

Una línea por sesión de trabajo: fecha, qué se hizo, dónde se quedó.

- **07/12/2026** — Pedidos 6 programas (6/12 ×2, 22/11 ×2, 15/11 ×2). Creado este panel. Los 6 redactados (16 mensajes nuevos; 21 en total), `npm run check` en verde y revisión en navegador con Playwright: 16 mensajes × ro/es × 320/375/768/1280 = 128 páginas sin desbordes, sin caracteres de control, título y nº de apartados correctos; la lista muestra los 21. Perfiles añadidos (`ionel-sidor`, `petrica-halas`, `daniel-motrescu`, `iosif-negru`, `david-pintilei`, `andrei-creta`, `daniel-riza`; los dos últimos también en `PEOPLE`). A petición del usuario, el icono de micrófono junto al nombre se cambió por un monograma con iniciales (ver «Diseño» en `82-predici.md`). Dudas resueltas por el usuario el mismo día (Dorin Anucuța, Daniel Riza, David Pintilei). **Queda:** que el usuario publique (P).
- **07/12/2026 (auditoría)** — A petición del usuario, auditoría completa de los 16 mensajes: 158 referencias con capítulo y versículos existentes; 117 versículos contrastados con Cornilescu y RVR en bible.com (≈70 citas ajustadas a la letra; Jer 18:12 «ídolos»; Iacov 5:12 añadido; «armătura», no «armura», en Ef 6:11); relectura frase a frase contra la transcripción (citas literales que unían frases separadas, rehechas palabra por palabra). Errores bíblicos del propio predicador corregidos o atribuidos sin cambiar su mensaje: Ghedeon «el menor de la familia más pequeña» (es Saúl, 1 Sam 9:21; Ghedeon: Jue 6:15), «Știm cine ești» (Mc 1:24, no Mc 5), el gadareno «siguió» a Jesús (Jesús lo envió a casa, Mc 5:19), Ana «80 años» (84, Lc 2:37), «Ioan 6: calea, adevărul și viața» (es Jn 14:6; no se publicó), «los 12 apóstoles mártires» (según la tradición, casi todos), coraza romana solo delante (ilustración atribuida al predicador). Ninguna contradicción doctrinal grave. `check` en verde y QA de 128 páginas sin incidencias.
- **23/12/2026** — Pedido «los últimos programas»: los 5 publicados tras el 6/12 (9 mensajes nuevos; 30 en total). Las 19 citas, contrastadas con la transcripción en su segundo; los versículos, con Cornilescu y RVR en bible.com. Revisión en navegador: 9 mensajes en ro a 1280 y en es a 320 y 768, sin desbordes; controles (copiar, minuto del esquema, búsqueda) y perfil de Otniel Bîrle. El mismo día el usuario confirma a Călin Mic como miembro (perfil) y pide dejar sin nombre la predicación del 13/12 seara (`anonymous`). El usuario identifica después a los tres oradores que faltaban (David Copran, Samuel Bogdan, Sorin Sav): publicados, 33 mensajes en total. Vídeo `Tufp6E4kzOw` («Înainte Să Spui Da», viernes 20/11) visto en el canal y no procesado: no se ha pedido.
- **28/12/2026** — Pedido «las últimas predicaciones»: los cuatro cultos del 24 al 27/12 (9 mensajes nuevos; 42 en total). Versículos contrastados con Cornilescu y RVR en bible.com; citas literales, con su segundo. Deslices del predicador corregidos u omitidos (referencias mal dichas, el maná «en Egipto», Avraam por Moise). Perfiles añadidos: `ioan-lauran`, `vali-roman`, `ilie-petrescu`. Los títulos del 24, 25 y 27/12 seara en `events.content.ts` salen ahora del vídeo. **Queda:** tres îndemnuri redactados en los dos idiomas a la espera del nombre de quien habla (`.cache/predici/<vídeo>/borrador-indemn.json`, fuera de git): al confirmarlo, se pasa `message` al fichero de su programa, se corrige `speaker` y se ejecuta `npm run predici:index`.
