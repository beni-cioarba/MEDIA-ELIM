/**
 * «Rugăciune pentru familii» — las familias por las que ora la iglesia cada
 * semana, con su foto y su motivo de oración.
 *
 * Cómo añadir una semana (receta completa en `docs/ai/36-family-prayer.md`):
 *   1. `node scripts/import-family-photos.mjs "<carpeta de fotos>" <domingo>`
 *      → optimiza las fotos en `assets/family-prayer/<domingo>/` (3 tamaños)
 *        y regenera el manifiesto `family-photos.generated.ts`.
 *   2. Añade aquí un `PrayerWeek` con esas familias, **en el orden del
 *      resumen** (es el orden de las diapositivas).
 *
 * Nada más: la web, el panel de control y la proyección toman la semana que
 * toca por la fecha (`FamilyPrayerService`). El texto va en rumano, tal como
 * lo escribe cada familia (sólo se corrigen erratas y diacríticos), y no se
 * traduce.
 */

/** Versículo que la familia acompaña a su petición. */
export interface PrayerVerse {
  readonly text: string;
  /** «Psalmul 68:19». */
  readonly reference: string;
}

/**
 * Una familia (o una persona) por la que se ora esa semana.
 *
 * La foto no se declara aquí: si el script la ha importado, está en el
 * manifiesto generado (`family-photos.generated.ts`, clave `<domingo>/<id>`)
 * con sus medidas y tamaños reales. Sin foto se pinta un monograma.
 */
export interface PrayerFamily {
  /**
   * Estable, en minúsculas y sin diacríticos: es el nombre de la foto y el
   * ancla del enlace compartido (`…/rugaciune-pentru-familii/<domingo>#<id>`).
   */
  readonly id: string;
  /** «Bîrle». */
  readonly surname: string;
  /** «Sebastian și Maria» · «Andreas» (persona sola). */
  readonly names: string;
  /** Persona sola: se titula «Bena Andreas», no «Familia Bena». */
  readonly single?: boolean;
  readonly children?: readonly string[];
  /** Motivo de oración o mensaje, un párrafo por elemento. */
  readonly message?: readonly string[];
  /**
   * Deseos o motivos que la familia manda **como lista** («Dorința noastră
   * este ca: – … – …»). Van detrás del mensaje, cuyo último párrafo los
   * introduce. Un punto por elemento, tal como lo escriben.
   */
  readonly wishes?: readonly string[];
  /**
   * Cierre detrás de la lista de `wishes`, un párrafo por elemento: lo que la
   * familia escribe después del último punto («Îți mulțumim pentru tot!»).
   * Sin lista no hace falta: todo va en `message`.
   */
  readonly closing?: readonly string[];
  /** Uno o varios versículos (si mandan dos, cada uno con su referencia). */
  readonly verse?: PrayerVerse | readonly PrayerVerse[];
  /**
   * La familia ha pedido que **no** se publique su foto: se ignora aunque
   * alguien la importe por error, y la ficha y el resumen se maquetan sin
   * ella (como si no la hubieran mandado, pero para siempre).
   */
  readonly withoutPhoto?: boolean;
  /**
   * Ajustes manuales de la foto. **Sólo para una foto que se sale de lo
   * normal**; lo demás lo resuelve la ficha sola con la proporción real.
   */
  readonly photo?: PrayerPhotoOverride;
}

/** Tamaño de la foto en la ficha web: `compact` si el texto es largo, `large` si la foto manda. */
export type PrayerPhotoSize = 'compact' | 'normal' | 'large';

/** Ajustes manuales de la foto de una familia (ver `PrayerFamily.photo`). */
export interface PrayerPhotoOverride {
  /**
   * Proporción del marco (ancho / alto), p. ej. `0.8` para 4:5. Para una
   * foto con dimensiones imposibles (una tira panorámica, una captura de
   * móvil muy alargada): la foto se ve entera dentro del marco y el hueco lo
   * rellena ella misma difuminada.
   */
  readonly frame?: number;
  /** Tamaño de la foto en la ficha web. */
  readonly size?: PrayerPhotoSize;
}

/** Las familias de una semana, tal como se presentan el domingo. */
export interface PrayerWeek {
  /** Número de la semana en la serie («Săptămâna 04»). */
  readonly number: number;
  /**
   * Domingo en que se presenta (`YYYY-MM-DD`): el de la carpeta y del
   * PowerPoint. Se ora por ellas **la semana siguiente** (lunes → domingo).
   */
  readonly presentedOn: string;
  readonly families: readonly PrayerFamily[];
}

export const FAMILY_PRAYER_WEEKS: readonly PrayerWeek[] = [
  {
    number: 1,
    presentedOn: '2026-09-06',
    families: [
      {
        id: 'andor-ioan-iuliana',
        surname: 'Andor',
        names: 'Ioan și Iuliana',
        verse: {
          text: 'Pace și dragoste împreună cu credința din partea lui Dumnezeu Tatăl și din partea Domnului Isus Hristos, și harul să fie cu toți cei ce iubesc pe Domnul nostru Isus Hristos în curăție.',
          reference: 'Efeseni 6:23-24',
        },
      },
      {
        id: 'andor-nelutu-dana',
        surname: 'Andor',
        names: 'Neluțu și Dana',
        children: ['Isac', 'Sofia'],
        message: [
          'Dorim ca Domnul Dumnezeu să ne țină treji și veghetori pe calea Lui și mâna Lui să fie peste casa noastră cu vindecare, înțelepciune și putere!',
        ],
      },
      {
        id: 'albu-vasile-voichita',
        surname: 'Albu',
        names: 'Vasile și Voichița',
        children: ['Gabriel', 'Raul', 'Isac'],
        message: [
          'Îl rugăm pe Domnul ca să se lucreze în toate compartimentele de familie, să ne dea înțelepciune, pricepere și Duhul Său să ne lumineze inima, mintea și viața.',
        ],
      },
      {
        id: 'albu-radu-ionela',
        surname: 'Albu',
        names: 'Radu și Ionela',
        children: ['Daniel'],
        message: [
          'Avem nevoie de implicarea lui Dumnezeu în casa noastră, însă ne dorim să fie în milă, îndurare și bunătate. Domnul să restaureze toată familia.',
          'Vă mulțumim!',
        ],
      },
      {
        id: 'albu-radu-araceli',
        surname: 'Albu',
        names: 'Radu și Araceli',
        message: [
          'Dorința noastră este ca Domnul să ne călăuzească spre ce este bine și bun în viață, să ne dea putere în slujire și să rămânem toată viața aproape de Domnul.',
        ],
      },
    ],
  },
  {
    number: 2,
    presentedOn: '2026-09-13',
    families: [
      {
        id: 'andrei-daniela-florin',
        surname: 'Andrei',
        names: 'Daniela și Florin',
        children: ['Natalia-Florina', 'Robert-Daniel', 'Sofia-Cristina', 'Martina-Paula'],
        message: [
          'Vă rog să mă sprijiniți în rugăciune ca Domnul să fie cu mine și cu casa mea. Voi fi programată pentru două operații și-mi doresc ca Domnul să lase vindecarea Lui în trupul meu.',
          'De asemenea, vă rog să vă rugați și pentru Florin, soțul meu, și copiii noștri, ca Domnul să lase multă călăuzire de sus și mântuire deplină în toată casa noastră.',
        ],
      },
      {
        id: 'apalaghiei-iulian-lenuta',
        surname: 'Apalaghiei',
        names: 'Iulian și Lenuța',
        children: ['Samuel', 'Sara', 'David', 'Rebeca', 'Naomi', 'Daniel'],
        verse: {
          text: 'Voi lăuda pe Domnul din toată inima mea, voi istorisi toate minunile Lui. Voi face din Tine bucuria și veselia mea, voi cânta Numele Tău, Dumnezeule Preaînalt.',
          reference: 'Psalmul 9:1-2',
        },
      },
      {
        id: 'aparaschivei-cristina',
        surname: 'Aparaschivei',
        names: 'Cristina',
        single: true,
        message: [
          'Dorința mea este ca Domnul să mântuiască toată familia părinților mei, ca într-o zi să fim toată familia în Cerul lui Dumnezeu.',
          'De asemenea, mă rog și pentru mine, ca Domnul să-mi dea curăție de inimă, putere prin Duhul Sfânt, iar lumina lui Dumnezeu să strălucească prin viața mea.',
        ],
      },
      {
        id: 'bagosi-richard-marta',
        surname: 'Bagoși',
        names: 'Richard și Marta',
        message: [
          'Ca familie, ne dorim călăuzirea lui Dumnezeu în toate deciziile și planurile noastre pentru viitor și, de asemenea, ne dorim ca voia Lui să se împlinească în viețile noastre.',
        ],
      },
      {
        id: 'baceanu-emanuela',
        surname: 'Băceanu',
        names: 'Emanuela',
        single: true,
        message: [
          'Să mă ajute Dumnezeu să trăiesc în sfințenie, ca El să-Și poată împlini promisiunile în viața mea. Inima mea să fie întotdeauna aliniată cu voia Lui.',
        ],
      },
    ],
  },
  {
    number: 3,
    presentedOn: '2026-09-20',
    families: [
      {
        id: 'bahmata-daniel-mihaela',
        surname: 'Bahmătă',
        names: 'Daniel și Mihaela',
        children: ['Rebeca'],
        message: [
          'Dorința noastră ca familie este ca prezența lui Dumnezeu să vină în casa noastră și implicarea Lui în familia noastră să aducă pace, liniște și vindecare.',
        ],
      },
      {
        id: 'barba-bogdan-magdalena',
        surname: 'Barbă',
        names: 'Bogdan și Magdalena',
        children: ['Levi', 'Rebeca', 'Daniel'],
        message: [
          'Avem nevoie de implicarea lui Dumnezeu în toate aspectele.',
          'Ne rugăm ca Domnul să lase Duhul Său cel Sfânt peste noi și copiii noștri, ca în ziua veșniciei să fim toți în bucuria veșnică, împreună cu Dumnezeu.',
        ],
      },
      {
        id: 'baleanu-antonel-rodica',
        surname: 'Băleanu',
        names: 'Antonel și Rodica',
        children: ['Samuel', 'Elias'],
        message: [
          'Mulțumim Domnului pentru absolut toate binecuvântările revărsate peste familia noastră, pentru harul de a face parte din familia (biserica Domnului) Elim.',
          'Dorința noastră este să rămânem statornici, veghetori și să luptăm lupta cea bună a credinței.',
        ],
      },
      {
        id: 'bena-andreas',
        surname: 'Bena',
        names: 'Andreas',
        single: true,
        message: [
          'Aș vrea să vă rugați pentru mine și pentru familia mea, ca Domnul să ne țină în continuare și să ne țină aproape de El.',
        ],
      },
      {
        id: 'bena-iosua',
        surname: 'Bena',
        names: 'Iosua',
        single: true,
        message: [
          'Dorința mea este ca Dumnezeu să mă întărească și să-mi pregătească inima, să lucreze la viața mea, în așa fel încât să fiu plăcut în fața Lui.',
        ],
        verse: {
          text: 'Am fost răstignit împreună cu Hristos și trăiesc… dar nu mai trăiesc eu, ci Hristos trăiește în mine. Și viața pe care o trăiesc acum în trup o trăiesc în credința în Fiul lui Dumnezeu, care m-a iubit și S-a dat pe Sine Însuși pentru mine.',
          reference: 'Galateni 2:20',
        },
      },
    ],
  },
  {
    number: 4,
    presentedOn: '2026-09-27',
    families: [
      {
        id: 'bena-maria-mircea',
        surname: 'Bena',
        names: 'Maria și Mircea',
        children: ['Roxana', 'Emanuel', 'Damaris', 'Angel', 'Mircea', 'Ioan', 'Andreas', 'Iosua'],
        message: [
          'Dorința mea este ca Domnul să lase mântuire în toată familia și toți împreună să slujim Domnului din toată inima și toată viața.',
        ],
      },
      {
        id: 'biris-florin-anca',
        surname: 'Biriș',
        names: 'Florin și Anca',
        children: ['Sara', 'David'],
        message: [
          'Dorința noastră este ca Dumnezeu să lucreze în dreptul familiei noastre și să reverse peste noi înțelepciune, lumină, pricepere, mântuire și vindecare.',
        ],
        verse: {
          text: 'Mulțumiri fie aduse lui Dumnezeu, care ne dă biruința prin Domnul nostru Isus Hristos!',
          reference: '1 Corinteni 15:57',
        },
      },
      {
        id: 'birle-sebastian-maria',
        surname: 'Bîrle',
        names: 'Sebastian și Maria',
        children: ['Filip', 'Tania', 'Artur'],
        verse: {
          text: 'Binecuvântat să fie Domnul, care zilnic ne poartă povara, Dumnezeu, mântuirea noastră!',
          reference: 'Psalmul 68:19',
        },
      },
      {
        id: 'birle-otniel-cristina',
        surname: 'Bîrle',
        names: 'Otniel și Cristina',
        children: ['Elías', 'David'],
        message: [
          'Mulțumim Domnului pentru binecuvântările revărsate peste casa noastră!',
          'Bunul Dumnezeu să ne ajute să rămânem aproape de El, în ascultare și în împlinirea voii Lui în trăirea de zi cu zi.',
        ],
      },
    ],
  },
  {
    number: 5,
    presentedOn: '2026-10-04',
    families: [
      {
        id: 'biroveti-claudiu-claudia',
        surname: 'Biroveti',
        names: 'Claudiu și Claudia',
        children: ['Lucas', 'Marcos'],
        message: [
          'Mulțumim lui Dumnezeu pentru harul Său și pentru toate binecuvântările revărsate peste noi.',
          'Dorim ca El să ne poarte în carul Lui de biruință și să-I rămânem credincioși în orice vreme.',
          'Vă mulțumim pentru toată dăruirea, pentru susținerea în rugăciune, și Domnul să lase mare îndurare de sus peste familia noastră. Domnul să ne asculte!',
        ],
      },
      {
        id: 'biru-ioan-felicia',
        surname: 'Biru',
        names: 'Ioan și Felicia',
        message: [
          'Mulțumim Domnului pentru toate binecuvântările primite din mâna Lui.',
          'Rugămintea noastră este ca Domnul să lase îndurare peste cei 3 copii ai noștri, însă în mod special peste unul dintre ei, cu numele de Radu, ca Domnul să lase mântuire în viața lui.',
          'Mulțumim Bisericii Elim pentru toată susținerea în rugăciune, și Domnul să ne asculte!',
        ],
        verse: {
          text: 'Pot totul în Hristos, care mă întărește.',
          reference: 'Filipeni 4:13',
        },
      },
      {
        id: 'blaj-lucia',
        surname: 'Blaj',
        names: 'Lucia',
        single: true,
        message: [
          'Dorința mea e ca Dumnezeu să mă ajute să fiu lumină oriunde, oricând și în orice loc.',
          'Așa să mă ajute Dumnezeu!',
        ],
      },
      {
        id: 'bloch-elena-liliana',
        surname: 'Bloch',
        names: 'Elena Liliana',
        single: true,
        message: [
          'Dumnezeu să lase mare îndurare peste casa mea și peste toți copiii noștri.',
          'Domnul poate! El poate ridica povara și să fie cu cel împovărat. El poate da odihnă sufletească.',
          'Dumnezeu să binecuvânteze întreaga Biserică Elim și să se îndure de toți copiii noștri!',
        ],
      },
      {
        id: 'bodnariu-petrica-luminita',
        surname: 'Bodnariu',
        names: 'Petrică și Luminița',
        children: ['Bianca', 'Debora', 'Lucas', 'Mateo'],
        message: [
          'Dorința familiei noastre este ca să slujim Domnului cu scumpătate și într-o zi toată familia să fim în Împărăția cerurilor!',
        ],
        verse: {
          text: 'Cât despre mine, eu și casa mea vom sluji Domnului.',
          reference: 'Iosua 24:15',
        },
      },
    ],
  },
  {
    number: 6,
    presentedOn: '2026-10-11',
    families: [
      {
        id: 'bogdan-samuel-naomi',
        surname: 'Bogdan',
        names: 'Samuel și Naomi',
        message: [
          'Dorința noastră este ca Dumnezeu să ne dea înțelepciune, lumină, călăuzire în toate aspectele vieții și mult har în slujire.',
          'El să binecuvânteze familia noastră în toate lucrurile și mâna Lui să ne ocrotească totdeauna.',
        ],
      },
      {
        id: 'bolbos-alex-monica',
        surname: 'Bolbos',
        names: 'Alex și Mónica',
        children: ['Nathanael'],
        message: [
          'Mulțumim lui Dumnezeu pentru fiecare binecuvântare, pentru dragostea Sa și pentru că ne ocrotește în fiecare zi.',
          'Suntem recunoscători Domnului pentru tot și toate!',
          'Toată slava și cinstea să fie a Domnului nostru!',
        ],
        verse: {
          text: 'Mulțumiți lui Dumnezeu pentru toate lucrurile; căci aceasta este voia lui Dumnezeu, în Hristos Isus, cu privire la voi.',
          reference: '1 Tesaloniceni 5:18',
        },
      },
      {
        id: 'bolfa-silviu-valeria',
        surname: 'Bolfă',
        names: 'Silviu și Valeria',
        children: ['Sara', 'Daniel', 'Marta', 'David', 'Maria'],
        message: [
          'Dorința noastră de familie este de a ne apropia tot mai mult de Domnul, de a fi credincioși față de marea Sa îndurare și toată familia să aducem roadă pentru gloria Domnului!',
        ],
      },
      {
        id: 'bontas-dorut-saveta',
        surname: 'Bontaș',
        names: 'Doruț și Saveta',
        message: [
          'Mulțumim lui Dumnezeu pentru toată familia pe care am primit-o de la Domnul, atât copii, cât și nepoți.',
          'Dorința noastră este ca Dumnezeu să ne umple de dragoste, pace, bucurie și putere să-L slujim pe El în fiecare zi și să fim călăuziți de Duhul Domnului!',
        ],
      },
      {
        id: 'bosancu-beniamin',
        surname: 'Bosancu',
        names: 'Beniamin',
        single: true,
        children: ['David'],
        message: [
          'Dorința mea este ca Domnul să-mi dea o inimă bună, El să lucreze la inima lui David ca să-L cunoască personal pe Dumnezeu și Domnul să strălucească prin viața noastră.',
        ],
      },
    ],
  },
  {
    number: 7,
    presentedOn: '2026-10-18',
    families: [
      {
        id: 'bosancu-sandu-floarea',
        surname: 'Bosancu',
        names: 'Sandu și Floarea',
        message: ['Dorința noastră este ca Dumnezeu să ne ajute ca toată familia să ajungem în Cerul lui Dumnezeu!'],
      },
      {
        id: 'bosancu-ioan-daniela',
        surname: 'Bosancu',
        names: 'Ioan și Daniela',
        children: ['Amalia', 'Sofia'],
        verse: {
          text: 'Nu vă îngrijorați de nimic; ci, în orice lucru, aduceți cererile voastre la cunoștința lui Dumnezeu, prin rugăciuni și cereri, cu mulțumiri. Și pacea lui Dumnezeu, care întrece orice pricepere, vă va păzi inimile și gândurile în Hristos Isus.',
          reference: 'Filipeni 4:6-7',
        },
      },
      {
        id: 'bosancu-cornel-bianca',
        surname: 'Bosancu',
        names: 'Cornel și Bianca',
        message: ['Dorința noastră este ca Domnul să ne dea lumină și să ne călăuzească prin Duhul Său cel Sfânt.'],
      },
      {
        id: 'bradean-calin-denisa',
        surname: 'Brădean',
        names: 'Călin și Denisa',
        children: ['Anais'],
        message: [
          'Mulțumim Domnului căci până aici a fost cu noi!',
          'Dorim ca în continuare dragostea și îndurarea Lui să fie peste familia noastră și să ne ajute să rămânem plini de încredere pe cale, pentru a putea ajunge în Împărăția Sa.',
        ],
      },
      {
        id: 'blejusca-nicu-mirela',
        surname: 'Blejușcă',
        names: 'Nicu și Mirela',
        children: ['David', 'Eva'],
        message: [
          'Avem nevoie ca Dumnezeu să ne întărească credința în vremuri de încercare, să ne dea pace în mijlocul problemelor și putere să rămânem statornici în umblarea noastră cu El. Să ne ajute să nu ne pierdem nădejdea, ci să ne încredem în promisiunile Sale, știind că El nu ne părăsește niciodată.',
        ],
        verse: {
          text: 'Nu te teme, căci Eu sunt cu tine; nu te uita cu îngrijorare, căci Eu sunt Dumnezeul tău; Eu te întăresc, tot Eu îți vin în ajutor. Eu te sprijin cu dreapta Mea biruitoare.',
          reference: 'Isaia 41:10',
        },
      },
    ],
  },
  {
    number: 8,
    presentedOn: '2026-10-25',
    families: [
      {
        id: 'breban-daniel-anamaria',
        surname: 'Breban',
        names: 'Daniel și Anamaria',
        children: ['Maya', 'Daniel'],
        message: [
          'Mulțumesc lui Dumnezeu pentru dragostea Lui nespus de mare față de mine și familia mea!',
          'Îmi doresc ca Domnul să lucreze cu mântuire în casa noastră, să ne păzească și să ne ajute să-I slujim cu pasiune, sfârșind alergarea cu bucurie!',
        ],
        verse: {
          text: 'Lăudați pe Domnul, căci este bun, căci în veac ține îndurarea Lui!',
          reference: 'Psalmul 136:1',
        },
      },
      {
        id: 'brinzoi-madalin-erasmina',
        surname: 'Brînzoi',
        names: 'Mădălin și Erasmina',
        children: ['Abigail', 'Samuel', 'Levi'],
        message: [
          'Mulțumim Domnului pentru tot Harul și Bunătatea Sa.',
          'Dorința familiei noastre este ca prezența lui Dumnezeu să fie reală în viața noastră și să ne ajute Domnul să nu uităm niciodată promisiunea Lui:',
        ],
        verse: {
          text: 'Eu sunt cu voi în toate zilele, până la sfârșitul veacului.',
          reference: 'Matei 28:20',
        },
      },
      {
        id: 'bucur-ionel-mirela',
        surname: 'Bucur',
        names: 'Ionel și Mirela',
        message: [
          'Mulțumim Bunului Dumnezeu pentru cei 34 de ani împreună, cu bune și cu mai puțin bune, și nu uităm niciodată de izbânda pe care ne-a dat-o Dumnezeu.',
          'Mulțumim Bisericii „Elim” pentru sprijin și ajutor în necaz, și Dumnezeu să fie glorificat și binecuvântat!',
          'Mulțumim Domnului pentru cei 2 copii ai noștri, Marina și Florin, și cei 6 nepoței!',
          'Mâna Domnului să fie peste toată familia noastră!',
        ],
      },
      {
        id: 'bucurici-samuel-cristina',
        surname: 'Bucurici',
        names: 'Samuel și Cristina',
        children: ['Caleb', 'Ezra', 'Asael'],
        message: [
          'Mulțumim lui Dumnezeu pentru toate lucrurile și dorim să rămânem lângă El toată viața, slujindu-I cu dragoste și dăruire, împlinind voia Sa în viața noastră!',
        ],
      },
      {
        id: 'burdet-aurel-marga',
        surname: 'Burdeț',
        names: 'Aurel și Marga',
        children: ['Abigail', 'Rahela', 'Efraim'],
        message: [
          'Mulțumim Domnului pentru implicarea Lui în familia noastră, pentru rugăciunile ascultate și bunătatea Lui arătată față de noi.',
          'Dorința noastră este ca Domnul să ne ajute să rămânem statornici în credință, să fim plini de pasiune pentru lucrarea pe care ne-a chemat El să o facem și să lucrăm cu mai multă dăruire în Biserica Elim!',
        ],
        verse: {
          text: 'De aceea, preaiubiții mei frați, fiți tari, neclintiți, lucrând totdeauna cu prisosință în lucrul Domnului, căci știți că osteneala voastră în Domnul nu este zadarnică.',
          reference: '1 Corinteni 15:58',
        },
      },
    ],
  },
  {
    number: 9,
    presentedOn: '2026-11-01',
    families: [
      // Cambio del 01/11/2026: Chis sustituye a Călini Alina en el primer
      // puesto (Călini sale de esta semana) y Cetănaș entra el quinto.
      {
        id: 'chis-calin-angela-simona',
        surname: 'Chis',
        names: 'Calin și Ángela Simona',
        children: ['Amellia Catalina', 'Antonia Elena'],
        message: [
          'Mulțumesc lui Dumnezeu pentru binecuvântările nenumărate pe care le revarsă din belșug peste casa noastră.',
          'Dorim ca Duhul Domnului să ne călăuzească în tot adevărul, pacea Lui să fie în inima noastră și protecția Domnului să fie peste toată familia noastră.',
        ],
      },
      {
        id: 'carsai-cristian-domnita',
        surname: 'Carsai',
        names: 'Cristian și Domnița',
        children: ['Noemi', 'Iosua'],
        message: [
          'Dorința noastră este ca familia noastră să rămână mereu în ascultare de Dumnezeu, trăind în dragoste și credință, iar toată gloria să fie a Domnului.',
        ],
        verse: {
          text: 'Mulțumiți lui Dumnezeu pentru toate lucrurile.',
          reference: '1 Tesaloniceni 5:18',
        },
      },
      {
        id: 'ceposu-jose-mirabela',
        surname: 'Ceposu',
        names: 'Jose și Mirabela',
        children: ['Alexia', 'Nereea'],
        message: [
          'Mulțumim Domnului pentru dragostea și grija pe care ne-o poartă în fiecare moment al vieții.',
          'Dorința mea este ca Domnul să-Și facă desăvârșită lucrarea pe care a început-o în mine și să lase mântuire în casa noastră.',
        ],
        // El original decía «Isaia 51:10»; el texto es Isaia 61:10.
        verse: {
          text: 'Mă bucur în Domnul și sufletul meu este plin de veselie în Dumnezeul meu, căci m-a îmbrăcat cu hainele mântuirii, m-a acoperit cu mantaua izbăvirii, ca pe un mire împodobit cu o cunună împărătească și ca o mireasă împodobită cu sculele ei.',
          reference: 'Isaia 61:10',
        },
      },
      {
        id: 'chereji-sorin-roxana',
        surname: 'Chereji',
        names: 'Sorin și Roxana',
        children: ['Aron', 'Lucas'],
        message: [
          'Cu inimile pline de recunoștință, Îi mulțumim Domnului pentru dragostea, sănătatea și purtarea Lui de grijă față de familia noastră. Fiecare binecuvântare din viața noastră este un dar de la El, iar dorința noastră cea mai mare este să rămânem mereu aproape de El!',
        ],
        verse: {
          text: 'Cât despre mine și casa mea, noi vom sluji Domnului.',
          reference: 'Iosua 24:15',
        },
      },
      {
        id: 'cetanas-gabriel',
        surname: 'Cetănaș',
        names: 'Gabriel',
        single: true,
        children: ['Gabriela', 'Jesica'],
        message: [
          'Domnul Isus Hristos să pună voința și îndurarea Sa spre mântuirea sufletelor fiicelor mele, Gabriela și Jesica.',
          'Domnul să întărească vindecarea picioarelor mele, după voia Sa.',
        ],
      },
    ],
  },
  {
    number: 10,
    presentedOn: '2026-11-08',
    // Orden tal como lo pasó la iglesia (Călini, que salió de la semana 9,
    // va la última).
    families: [
      {
        id: 'cifor-gabi-rebeca',
        surname: 'Cifor',
        names: 'Gabi și Rebeca',
        children: ['Caleb', 'Grace', 'Elisa'],
        message: [
          'Îi mulțumim Domnului că până aici ne-a ajutat și ne-a călăuzit, atât în familie, cât și în toate domeniile din viața noastră. Împreună ne-am apropiat mai mult de El și vrem să-I slujim toată viața.',
        ],
        verse: {
          text: 'Dumnezeu este adăpostul și sprijinul nostru, un ajutor care nu lipsește niciodată în nevoi. De aceea nu ne temem, chiar dacă s-ar zgudui pământul și s-ar clătina munții în inima mărilor. Chiar dacă ar urla și ar spumega valurile mării și s-ar ridica până acolo de să se cutremure munții.',
          reference: 'Psalmul 46:1-3',
        },
      },
      {
        id: 'cioarba-daniel-maria-magdalena',
        surname: 'Cioarba',
        names: 'Daniel și Maria Magdalena',
        children: ['Beniamin Natanael', 'Abel Daniel'],
        // Su deseo parafrasea el salmo; el versículo va completo (Cornilescu).
        message: [
          'Familia să stea sub ocrotirea Celui Preaînalt și să se odihnească la umbra Celui Atotputernic.',
        ],
        verse: {
          text: 'Cel ce stă sub ocrotirea Celui Preaînalt și se odihnește la umbra Celui Atotputernic zice despre Domnul: „El este locul meu de scăpare și cetățuia mea, Dumnezeul meu în care mă încred!”',
          reference: 'Psalmul 91:1-2',
        },
      },
      {
        id: 'ciobanu-oleg-maria',
        surname: 'Ciobanu',
        names: 'Oleg și Maria',
        children: ['Beatrisa', 'Emanuela', 'Eleonor'],
        message: [
          'Mulțumim Domnului că a intrat cu mântuire în casa noastră și avem harul minunat de a ne numi copii ai lui Dumnezeu.',
          'Ne dorim ca toată familia noastră și cei din rudeniile noastre să ajungă într-o zi la mântuirea dată de Domnul.',
        ],
        verse: {
          text: 'Eu am încredere în bunătatea Ta, sunt cu inima veselă din pricina mântuirii Tale: cânt Domnului, căci mi-a făcut mult bine.',
          reference: 'Psalmul 13:5-6',
        },
      },
      {
        id: 'circu-onita',
        surname: 'Cîrcu',
        names: 'Onița',
        single: true,
        children: ['Cristina'],
        message: [
          'Dorința noastră este ca Dumnezeu să ne îndrume pașii în continuare, să ne dea înțelepciune în fiecare alegere și să-Și împlinească planul Său în viețile noastre, la timpul potrivit și în felul Său desăvârșit.',
        ],
      },
      {
        id: 'calini-alina',
        surname: 'Călini',
        names: 'Alina',
        single: true,
        children: ['Alin', 'Andrei', 'Samuel'],
        message: [
          'Mulțumim Domnului pentru bunătatea și îndurarea Lui, care au fost revărsate din belșug peste noi și familia noastră.',
          'Dorința mea este ca Duhul Sfânt să lucreze cu mântuire în casa noastră, să cerceteze inima noastră a tuturor și harul Său să ne fie ajutor în orice vreme.',
        ],
      },
    ],
  },
  {
    number: 11,
    presentedOn: '2026-11-15',
    // Orden tal como lo pasó la iglesia.
    families: [
      {
        id: 'codre-ioan-cristina',
        surname: 'Codre',
        names: 'Ioan și Cristina',
        children: ['Carolina'],
        // El original venía en mayúsculas y sin diacríticos; se pasa a caja
        // normal sin cambiar el texto.
        message: [
          'Mulțumesc lui Dumnezeu pentru dragostea, bunătatea și credincioșia Lui față de noi și casa noastră.',
          'El a făcut lucruri mari pentru noi și a fost cu mine în cele mai grele momente.',
          'Mulțumesc Bisericii Elim pentru susținerea în rugăciune.',
          'Domnul să lucreze în continuare în casa mea cu mântuire.',
        ],
      },
      {
        id: 'copran-dan-maria',
        surname: 'Copran',
        names: 'Dan și Maria',
        children: ['Beniamin', 'David', 'Denis', 'Matias', 'Miriam'],
        message: [
          'Mulțumim Domnului pentru toate binecuvântările revărsate peste casa noastră.',
          'Dorința noastră e ca toți copiii să-L cunoască pe Dumnezeu personal.',
        ],
        verse: {
          text: 'Pacea lui Hristos, la care ați fost chemați ca să alcătuiți un singur trup, să stăpânească în inimile voastre, și fiți recunoscători.',
          reference: 'Coloseni 3:15',
        },
      },
      {
        id: 'corjuc-ioan-camelia',
        surname: 'Corjuc',
        names: 'Ioan și Camelia',
        children: ['Sofia', 'Mateo'],
        message: [
          'Familia este unul dintre cele mai prețioase daruri primite de la Dumnezeu. De aceea, vreau să o încredințez în mâinile Lui, pentru că știu că atunci când Dumnezeu este temelia casei noastre, avem speranță și putere să mergem înainte.',
          'Domnul să fie și să rămână temelia familiei noastre astăzi și în toate zilele vieții noastre!',
        ],
      },
      {
        id: 'crainiciuc-andrei-anca',
        surname: 'Crainiciuc',
        names: 'Andrei și Anca',
        children: ['Andres', 'Elisa', 'Levi', 'Lois'],
        // Su primera frase parafrasea el salmo que citan; el versículo va
        // completo (Cornilescu), como en Cioarba (semana 10).
        message: [
          'Dumnezeu a fost și este adăpostul și sprijinul nostru, un ajutor care nu a lipsit și nu lipsește niciodată în nevoi.',
          'Mulțumim Domnului pentru purtarea Lui de grijă.',
          'Dorim ca Domnul să lase protecția Lui peste familia noastră și să ne ajute să împlinim voia Lui în toate.',
        ],
        verse: {
          text: 'Dumnezeu este adăpostul și sprijinul nostru, un ajutor care nu lipsește niciodată în nevoi.',
          reference: 'Psalmul 46:1',
        },
      },
      {
        // «Naomii» tal como lo escribe la familia (texto y nombre de la foto).
        id: 'creta-andrei-naomii',
        surname: 'Creța',
        names: 'Andrei și Naomii',
        children: ['Miriam', 'Erik'],
        // Su deseo adapta el pasaje a la primera persona; el versículo va
        // completo (Cornilescu).
        message: [
          'Dorința noastră este ca Domnul să ne ajute să ne purtăm într-un chip vrednic de chemarea pe care am primit-o de la Domnul, cu toată smerenia și blândețea, cu îndelungă răbdare, îngăduindu-ne unii pe alții în dragoste.',
        ],
        verse: {
          text: 'Vă sfătuiesc dar eu, cel întemnițat pentru Domnul, să vă purtați într-un chip vrednic de chemarea pe care ați primit-o, cu toată smerenia și blândețea, cu îndelungă răbdare; îngăduiți-vă unii pe alții în dragoste.',
          reference: 'Efeseni 4:1-2',
        },
      },
    ],
  },
  {
    number: 12,
    presentedOn: '2026-11-22',
    // Orden alfabético (en rumano, «ș» va detrás de «s»: Cristea antes que
    // Crișan); entre los Cristea, por el nombre.
    families: [
      {
        id: 'cristea-beni-cristina',
        surname: 'Cristea',
        names: 'Beni și Cristina',
        children: ['Ruben', 'Rebeca'],
        // Sólo dieron la referencia («Filipeni 4-6»); el versículo va
        // completo (Cornilescu).
        verse: {
          text: 'Nu vă îngrijorați de nimic; ci, în orice lucru, aduceți cererile voastre la cunoștința lui Dumnezeu, prin rugăciuni și cereri, cu mulțumiri.',
          reference: 'Filipeni 4:6',
        },
      },
      {
        id: 'cristea-daniel-laura',
        surname: 'Cristea',
        names: 'Daniel și Laura',
        children: ['Melisa', 'Sofia'],
        message: [
          'Dorim ca Domnul să lase garda Sa de îngeri în preajma familiei noastre și harul Lui să ne însoțească la fiecare pas.',
        ],
        verse: {
          text: 'Pot totul în Hristos, care mă întărește.',
          reference: 'Filipeni 4:13',
        },
      },
      {
        id: 'cristea-vasile-dina',
        surname: 'Cristea',
        names: 'Vasile și Dina',
        message: ['Dorința noastră este ca toată familia să facem voia lui Dumnezeu și să fim mântuiți.'],
        // Sólo la referencia; el pasaje va completo (Cornilescu).
        verse: {
          text: 'Fiindcă Mă iubește – zice Domnul –, de aceea îl voi izbăvi; îl voi ocroti, căci cunoaște Numele Meu. Când Mă va chema, îi voi răspunde; voi fi cu el în strâmtorare, îl voi izbăvi și-l voi proslăvi. Îl voi sătura cu viață lungă și-i voi arăta mântuirea Mea.',
          reference: 'Psalmul 91:14-16',
        },
      },
      {
        id: 'crisan-ionut-ioana',
        surname: 'Crișan',
        names: 'Ionuț și Ioana',
        children: ['Thomas'],
        message: [
          'Mulțumim Domnului pentru mila și îndurarea pe care și-a arătat-o față de noi, pentru bunătatea și dragostea Lui. Dorința noastră este ca Thomas să aibă o întâlnire personală cu Domnul.',
          'Domnul să ne ajute să stăm lângă El și să-I fim credincioși până la venirea Sa.',
        ],
      },
      {
        id: 'cucu-dumitru-ana',
        surname: 'Cucu',
        names: 'Dumitru și Ana',
        // Hijos ya mayores: los nombra su propio mensaje.
        children: ['Adela', 'Lavinia', 'Ionuț'],
        message: [
          'Mulțumim Domnului că ne-a scos din groapa pieirii, din fundul mocirlei, și ne-a pus în gură o cântare nouă, spre slava și gloria lui Dumnezeu.',
          'Mulțumim pentru încercări și mulțumim pentru dragostea, bunătatea și credincioșia Lui față de noi și copiii noștri.',
          'Dorința noastră este ca cei trei copii ai noștri, Adela, Lavinia și Ionuț, cu toți copiii lor, să fie mântuiți, însă și pentru noi, ca să ne putem duce mântuirea până la capăt.',
        ],
      },
    ],
  },
  {
    number: 13,
    presentedOn: '2026-11-29',
    // Orden alfabético: Curtușan antes que Cuth («r» < «t»).
    families: [
      {
        id: 'curtusan-alexandru-maria',
        surname: 'Curtușan',
        names: 'Alexandru și Maria',
        children: ['Alex', 'Ruben'],
        message: [
          'Mulțumim Domnului pentru mila, îndurarea și pentru bunătatea Sa nespus de mare față de noi și casa noastră.',
          'Dorința noastră este ca Domnul să umple casa noastră cu prezența Lui și Duhul Său să ne umple inimile de bucuria mântuirii.',
        ],
        // Sólo la referencia («Psalmul 20;7-8»); el pasaje va completo (Cornilescu).
        verse: {
          text: 'Unii se bizuie pe carele lor, alții pe caii lor, dar noi ne bizuim pe Numele Domnului, Dumnezeului nostru. Ei se îndoaie și cad, dar noi ne ridicăm și rămânem în picioare.',
          reference: 'Psalmul 20:7-8',
        },
      },
      {
        id: 'cuth-adrian-anca',
        surname: 'Cuth',
        names: 'Adrian și Anca',
        children: ['Mathias', 'Eunice'],
        // Sólo la referencia; el pasaje va completo (Cornilescu).
        verse: {
          text: 'Îmi pusesem nădejdea în Domnul, și El S-a plecat spre mine, mi-a ascultat strigătele. M-a scos din groapa pieirii, din fundul mocirlei; mi-a pus picioarele pe stâncă și mi-a întărit pașii.',
          reference: 'Psalmul 40:1-2',
        },
      },
      {
        id: 'daniluc-oliviu-anca',
        surname: 'Daniluc',
        names: 'Oliviu și Anca',
        children: ['Emanuel', 'Ionatan', 'Iosua', 'Rut', 'Sefora', 'Abigail Salome', 'Sophia'],
        // Lo mandaron como lista de deseos: la entrada y un punto por deseo.
        message: ['Dorința noastră este ca:'],
        wishes: [
          'Domnul să facă să lumineze fața Lui peste noi!',
          'Domnul să ne călăuzească în tot adevărul!',
          'Domnul să fie necurmat înaintea ochilor noștri!',
          'Domnul să ne facă niște buni ispravnici ai harului lui Dumnezeu!',
        ],
      },
      {
        id: 'deac-david-amelia',
        surname: 'Deac',
        names: 'David și Amelia',
        message: [
          'Îi mulțumim lui Dumnezeu că este cu noi și ne poartă de grijă. Îi suntem recunoscători pentru tot ce ne dă, știind că toate vin din mâna Lui. Dorința noastră este să rămânem lângă El și să continuăm împreună pe calea aceasta care duce în cer.',
        ],
        verse: {
          text: 'Mulțumiți lui Dumnezeu pentru toate lucrurile, căci aceasta este voia lui Dumnezeu, în Hristos Isus, cu privire la voi.',
          reference: '1 Tesaloniceni 5:18',
        },
      },
      {
        id: 'dobre-silviu-marilena',
        surname: 'Dobre',
        names: 'Silviu și Marilena',
        children: ['Luis David', 'Irene Daniela', 'Amelia Maria'],
        message: [
          'Mulțumim Domnului că a lucrat în familia noastră și că ne-a trecut biruitori peste încercările vieții.',
          'Dorim în continuare ca mâna Lui să păzească familia noastră, să ne ajute să-L slujim cu toată inima și să rămânem strâns uniți în dragostea Sa.',
        ],
        // Sólo la referencia («Isaia 12:2»); el versículo va completo (Cornilescu).
        verse: {
          text: 'Iată, Dumnezeu este izbăvirea mea, voi fi plin de încredere și nu mă voi teme de nimic; căci Domnul Dumnezeu este tăria mea și pricina laudelor mele, și El m-a mântuit.',
          reference: 'Isaia 12:2',
        },
      },
    ],
  },
  {
    number: 14,
    presentedOn: '2026-12-06',
    // Sólo tres familias esta semana. Orden alfabético: Drăgan, Dulcă, Dumea.
    families: [
      {
        id: 'dragan-simion-simona',
        surname: 'Drăgan',
        names: 'Simion și Simona',
        children: ['Abel', 'Avraam'],
        message: [
          'Mulțumim lui Dumnezeu pentru tot ceea ce a făcut în viața noastră și cu familia noastră.',
          'Ne dorim ca Domnul să-și pună amprenta peste casa noastră, să pună în fiecare dintre noi mai multă pasiune pentru El și înțelepciunea Lui să lucreze în inimile noastre și să ne apropie mai mult de El.',
        ],
      },
      {
        id: 'dulca-beniamin-adina',
        surname: 'Dulcă',
        names: 'Beniamin și Adina',
        children: ['Daniel', 'David', 'Gabriel'],
        message: [
          'Îi mulțumim lui Dumnezeu pentru bunătatea, credincioșia și dragostea Sa față de familia noastră. Domnul să ne dea putere să-L căutăm din toată inima și să împlinim voia Lui.',
        ],
        verse: {
          text: 'Dar bunătatea Domnului ține în veci pentru cei ce se tem de El, și îndurarea Lui, pentru copiii copiilor lor, pentru cei ce păzesc legământul Lui și își aduc aminte de poruncile Lui, ca să le împlinească.',
          reference: 'Psalmul 103:17-18',
        },
      },
      {
        id: 'dumea-emil-andrea',
        surname: 'Dumea',
        names: 'Emil și Andrea',
        message: [
          'Încredințăm familia noastră în mâinile lui Dumnezeu și Îi mulțumim pentru purtarea Sa de grijă, atât în binecuvântări, cât și în încercări.',
        ],
        verse: {
          text: 'Nu te teme, căci Eu sunt cu tine; nu te uita cu îngrijorare, căci Eu sunt Dumnezeul tău; Eu te întăresc, tot Eu îți vin în ajutor, Eu te sprijin cu dreapta Mea biruitoare.',
          reference: 'Isaia 41:10',
        },
      },
    ],
  },
  {
    number: 15,
    presentedOn: '2026-12-13',
    families: [
      {
        id: 'dumitrean-vasile-pamela',
        surname: 'Dumitrean',
        names: 'Vasile și Pamela',
        children: ['Lavinia Damaris', 'Darius'],
        message: [
          'Aducem mulțumiri lui Dumnezeu pentru binecuvântările Sale revărsate peste noi, peste casa noastră și în familia noastră.',
          'Dorința noastră este ca Domnul să ne ajute să creștem și să ne maturizăm din punct de vedere spiritual și să slujim Domnului toată familia!',
        ],
        // Sólo la referencia («Filipeni 4:6»); el versículo va completo (Cornilescu).
        verse: {
          text: 'Nu vă îngrijorați de nimic; ci, în orice lucru, aduceți cererile voastre la cunoștința lui Dumnezeu, prin rugăciuni și cereri, cu mulțumiri.',
          reference: 'Filipeni 4:6',
        },
      },
      {
        id: 'dumitrean-roberto-ioana',
        surname: 'Dumitrean',
        names: 'Roberto și Ioana',
        children: ['Izan', 'Iker'],
        message: [
          'Mulțumesc Domnului pentru chemarea la mântuire și binecuvântările primite din mâna Lui.',
          'Doresc ca Domnul să lucreze cu mântuire în toată familia noastră, harul Său însoțit de prezența Sa să învioreze sufletele din casa noastră și în încercările vieții să nu ne lase singuri, El să fie cu noi.',
        ],
        // Mandaron el salmo entero («Psalmul 23»): va su primer versículo, que lo resume.
        verse: {
          text: 'Domnul este Păstorul meu: nu voi duce lipsă de nimic.',
          reference: 'Psalmul 23:1',
        },
      },
      {
        id: 'fechete-cosma-simona',
        surname: 'Fechete',
        names: 'Cosma și Simona',
        // La familia ha pedido que no se publique su foto.
        withoutPhoto: true,
        message: [
          'Dorim să mulțumim lui Dumnezeu pentru pacea și binecuvântările revărsate peste familia noastră.',
        ],
        // Mandaron dos versículos: cada uno con su referencia.
        verse: [
          {
            text: 'Voi cânta totdeauna îndurările Domnului, voi spune din neam în neam, cu gura mea, credincioșia Ta.',
            reference: 'Psalmul 89:1',
          },
          {
            text: 'Căci mare este bunătatea Lui față de noi, și credincioșia Lui ține în veci.',
            reference: 'Psalmul 117:2',
          },
        ],
      },
      {
        id: 'filimon-gabriel-lenuta',
        surname: 'Filimon',
        names: 'Gabriel și Lenuța',
        children: ['Roland', 'Natanael', 'Sarai'],
        // U+2060 (word joiner) tras los guiones: «să-I», «să-L» no se parten.
        message: [
          'Mulțumim Domnului pentru sănătate și purtarea Lui de grijă.',
          'Dorința noastră este ca Domnul să ne ajute să-⁠I rămânem credincioși și să-⁠L slujim cu dăruire și din toată inima, toată viața.',
        ],
        // Sólo la referencia («Iosua 24:15»): la frase del versículo que la familia toma como lema.
        verse: {
          text: 'Cât despre mine, eu și casa mea vom sluji Domnului.',
          reference: 'Iosua 24:15',
        },
      },
      {
        id: 'gaita-elena',
        surname: 'Gaiță',
        names: 'Elena',
        children: ['Darius'],
        message: [
          'Mulțumesc lui Dumnezeu pentru protecția, dragostea, grija și bunătatea pe care ne-o arată zi de zi.',
          'Dorința noastră este să ne apropiem mai mult de Dumnezeu și să putem duce sfințenia cerută de El până la capăt și să avem parte cu El în Împărăția Sa.',
        ],
        // Sólo la referencia («Isaia 49:15-16»); el pasaje va completo (Cornilescu).
        // U+2060 (word joiner) tras el guion: «n-aibă» no se parte en dos renglones.
        verse: {
          text: 'Poate o femeie să uite copilul pe care-l alăptează și să n-⁠aibă milă de rodul pântecelui ei? Dar chiar dacă l-ar uita, totuși Eu nu te voi uita cu niciun chip: iată că te-am săpat pe mâinile Mele; zidurile tale sunt totdeauna înaintea ochilor Mei.',
          reference: 'Isaia 49:15-16',
        },
      },
    ],
  },
  {
    number: 16,
    presentedOn: '2026-12-20',
    families: [
      {
        id: 'fluerariu-marginean-ionut-ramona',
        surname: 'Fluerariu Mărginean',
        names: 'Ionuț și Ramona',
        // Mandaron también las edades (11 y 8 años); como en el resto, sólo los nombres.
        children: ['Ionatan', 'David'],
        message: [
          'Mulțumim lui Dumnezeu pentru toată dragostea Sa, pe care ne-o arată în fiecare zi în familia noastră.',
          'Dorința noastră este să rămânem credincioși până la sfârșitul zilelor noastre. Amin.',
        ],
        verse: {
          text: 'Dacă ați gustat în adevăr că bun este Domnul. Apropiați-vă de El, piatra vie, lepădată de oameni, dar aleasă și scumpă înaintea lui Dumnezeu. Și voi, ca niște pietre vii, sunteți zidiți ca să fiți o casă duhovnicească, o preoție sfântă, și să aduceți jertfe duhovnicești plăcute lui Dumnezeu, prin Isus Hristos.',
          reference: '1 Petru 2:3-5',
        },
      },
      {
        id: 'galambicza-beni-ionela',
        surname: 'Galambicza',
        names: 'Beni și Ionela',
        children: ['David'],
        // Espacio de no separación antes de «Sa»: no queda sola en el último renglón.
        message: [
          'Domnul S-a îndurat de noi, ne-a binecuvântat cu binecuvântări cerești și pământești. Suntem pe deplin recunoscători.',
          'Dorim în continuare ca Domnul să ne dea har în slujire și toate să le facem sub călăuzirea Sa.',
        ],
        verse: {
          text: 'Cât despre mine, eu și casa mea vom sluji Domnului.',
          reference: 'Iosua 24:15',
        },
      },
      {
        id: 'georgiu-vasile-lidia',
        surname: 'Georgiu',
        names: 'Vasile și Lidia',
        children: ['Miriam', 'Cadmiel', 'Sofia'],
        // El texto llegó en una captura de WhatsApp; se omiten el saludo y la despedida.
        message: [
          'Binecuvântat să fie Domnul, care ne poartă de grijă zi de zi. Mulțumim pentru toate binecuvântările Lui.',
          'Dorim să ne ajute să ne apropiem în fiecare zi mai mult de El.',
        ],
        verse: {
          text: 'De aceea, preaiubiții mei frați, fiți tari, neclintiți, sporiți totdeauna în lucrul Domnului, căci știți că osteneala voastră în Domnul nu este zadarnică.',
          reference: '1 Corinteni 15:58',
        },
      },
      {
        id: 'grijincu-iosif-mirabela',
        surname: 'Grijincu',
        names: 'Iosif și Mirabela',
        children: ['Teresa', 'Miriam', 'Sara'],
        // U+2060 (word joiner) tras el guion: «să-L» no se parte en dos renglones.
        message: [
          'Dorința noastră este ca Domnul să ne ajute să trăim pocăința, să stăm în veghe, să ascultăm de Cuvântul Domnului și să-⁠L iubim mai mult pe Isus, Domnul slavei.',
          'Să trăim o viață sfântă și curată împreună cu toată familia.',
        ],
        verse: {
          text: 'Domnul Însuși va merge înaintea ta, El Însuși va fi cu tine, nu te va părăsi și nu te va lăsa; nu te teme și nu te înspăimânta!',
          reference: 'Deuteronom 31:8',
        },
      },
      {
        id: 'halas-petrica-lidia',
        surname: 'Halas',
        names: 'Petrică și Lidia',
        children: ['Luigi', 'Noemi', 'Ariana'],
        message: [
          'Mulțumim lui Dumnezeu pentru fiecare binecuvântare, pentru belșugul de har revărsat și lucrarea de mântuire din familia noastră.',
          'Dorința noastră ca familie este de a ne apropia tot mai mult de Domnul, de a fi credincioși față de marea Sa îndurare și să aducem roadă pentru gloria Domnului!',
        ],
      },
    ],
  },
  {
    number: 17,
    presentedOn: '2026-12-27',
    families: [
      {
        id: 'halas-remus-lavinia',
        surname: 'Halas',
        names: 'Remus și Lavinia',
        children: ['Timo', 'Damaris', 'Flavius'],
        // Lo mandaron como oración: la entrada, un punto por petición y el cierre.
        // U+2060 (word joiner) tras los guiones: «îndură-Te», «crește-ne» no se parten.
        message: [
          'Doamne, ne-⁠am așezat cortul la umbra aripilor Tale…',
          'Privim cu nădejde spre mâna harului Tău și Te rugăm:',
        ],
        wishes: [
          'Binecuvântează și păzește umblarea noastră spre ceruri;',
          'Fă să ne lumineze fața Ta și îndură-⁠Te de noi;',
          'Înalță-⁠Ți fața peste noi și dă-⁠ne pacea, în fiecare zi;',
          'Păzește-⁠ne de orice rău, la plecare și la venire;',
          'Ascunde-⁠ne în Tine, căci din Tine își trage numele orice familie în ceruri și pe pământ, și crește-⁠ne pentru slava Împărăției Tale, căci Te iubim și vrem să rămânem ai Tăi pentru totdeauna.',
        ],
        closing: [
          'Îți mulțumim frumos pentru tot!',
          'Același lucru îl dorim pentru toate familiile Bisericii Elim.',
        ],
      },
      {
        // El id conserva «georgeana»: va en los enlaces que ya se han compartido.
        id: 'hadarau-ioan-georgeana',
        surname: 'Hădărău',
        names: 'Ioan și Georgiana',
        message: [
          'Dorința noastră ca familie este să rămânem în dragostea lui Dumnezeu revărsată peste noi, având parte de ocrotirea Lui zilnică și de iubirea Lui dăruită prin jertfa Domnului Isus Hristos, pentru care Îi mulțumim.',
        ],
        verse: {
          text: '…să trăim în veacul de acum cu cumpătare, dreptate și evlavie, așteptând fericita noastră nădejde și arătarea slavei marelui nostru Dumnezeu și Mântuitor Isus Hristos.',
          reference: 'Tit 2:12-13',
        },
      },
      {
        id: 'iacob-constantin-valerica',
        surname: 'Iacob',
        names: 'Constantin și Valerica',
        // «Abigaíl» con tilde: así lo escribe la familia.
        children: ['Ionatan', 'Abigaíl', 'David'],
        // U+2060 (word joiner) tras el guion: «să-I» no se parte en dos renglones.
        message: [
          'Mulțumim Domnului pentru toată purtarea de grijă de până aici, pentru că bun a fost cu noi, prin încercări, cât și în binecuvântări.',
          'Dorim să-⁠I rămânem martori credincioși până la capăt. Domnul să fie lăudat.',
        ],
      },
      {
        id: 'iasciuc-andrei-anamaria',
        surname: 'Iasciuc',
        names: 'Andrei și Anamaria',
        // Una sola hija, con dos nombres.
        children: ['Andreea Isabela'],
        // La primera frase es Psalmul 46:1, citado sin referencia: va en su mensaje,
        // como lo escribieron (la segunda, «El să binecuvânteze…», se apoya en ella).
        message: [
          'Dumnezeu este adăpostul și sprijinul nostru, un ajutor care nu lipsește niciodată în nevoi.',
          'El să binecuvânteze căminul nostru cu dragoste curată, unitate și prezența Sa în fiecare zi.',
        ],
      },
    ],
  },
];
