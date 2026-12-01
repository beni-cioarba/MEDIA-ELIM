// GENERADO por `npm run predici:index` (scripts/sermons.mjs). No editar a mano:
// se edita `data/<programa>.json` y se regenera. Receta: docs/ai/82-predici.md.
import type { SermonEntry, SermonProgram } from './sermon.model';

/** Todos los mensajes, más recientes primero (lo que pinta la lista, sin esquemas). */
export const SERMON_ENTRIES: readonly SermonEntry[] = [
  {
    "id": "2026-11-29-stapaneste-ti-limba",
    "programId": "2026-11-29-seara",
    "date": "2026-11-29",
    "service": "seara",
    "youtubeId": "tlwCPbza3gs",
    "kind": "predica",
    "speaker": {
      "personId": "pavel-negrusier",
      "name": "Pavel Negrușier",
      "profile": true
    },
    "startS": 4954,
    "endS": 6590,
    "title": {
      "ro": "Stăpânește-ți limba",
      "es": "Domina tu lengua"
    },
    "passages": [
      "JAS.3.1-10"
    ],
    "bigIdea": {
      "ro": "Limba e un mădular mic, dar cârmuiește toată viața, ca frâul calul și cârma corabia. Ca s-o stăpânești: veghează asupra pornirilor tale, ai grijă cu cine te aduni și schimbă-ți vocabularul. Unde n-ai reușit, vino la Dumnezeu cu cuvinte de pocăință și cere-I să-ți păzească gura.",
      "es": "La lengua es un miembro pequeño, pero gobierna toda la vida, como el freno al caballo y el timón al barco. Para dominarla: vigila tus impulsos, cuida con quién te juntas y cambia tu vocabulario. Donde no lo has logrado, ven a Dios con palabras de arrepentimiento y pídele que guarde tu boca."
    },
    "sections": 13
  },
  {
    "id": "2026-11-29-inradacinati-in-hristos",
    "programId": "2026-11-29-seara",
    "date": "2026-11-29",
    "service": "seara",
    "youtubeId": "tlwCPbza3gs",
    "kind": "indemn",
    "speaker": {
      "personId": "pavel-santa",
      "name": "Pavel Șanta",
      "profile": true
    },
    "startS": 386,
    "endS": 1005,
    "title": {
      "ro": "Înrădăcinați și zidiți în Hristos",
      "es": "Arraigados y sobreedificados en Cristo"
    },
    "passages": [
      "COL.2.6-7"
    ],
    "bigIdea": {
      "ro": "Lumea se schimbă tot mai repede și ne împinge ca un val. Rămâne în picioare cine e înrădăcinat în Cuvânt: statornic în direcție, nu încremenit pe loc.",
      "es": "El mundo cambia cada vez más rápido y nos empuja como una ola. Sigue en pie quien está arraigado en la Palabra: firme en la dirección, no estancado."
    },
    "sections": 6
  },
  {
    "id": "2026-11-29-lui-isus-i-s-a-facut-mila",
    "programId": "2026-11-29-seara",
    "date": "2026-11-29",
    "service": "seara",
    "youtubeId": "tlwCPbza3gs",
    "kind": "indemn",
    "speaker": {
      "personId": "sebastian-birle",
      "name": "Sebastian Bîrle",
      "profile": true
    },
    "startS": 1919,
    "endS": 2550,
    "title": {
      "ro": "Lui Isus I s-a făcut milă",
      "es": "Jesús tuvo compasión"
    },
    "passages": [
      "MAT.9.35-38",
      "MAT.10.1"
    ],
    "bigIdea": {
      "ro": "Tot ce avem, chiar și în necazuri, este mila lui Dumnezeu. Avem un Mare Preot care are milă de slăbiciunile noastre, iar El ne cheamă să arătăm și noi milă.",
      "es": "Todo lo que tenemos, incluso en medio de las pruebas, es misericordia de Dios. Tenemos un Sumo Sacerdote que se compadece de nuestras debilidades, y Él nos llama a mostrar también misericordia."
    },
    "sections": 6
  }
];

/** Un `import()` literal por programa: el bundler hace un trozo por fichero y sólo se baja al abrirlo. */
export const SERMON_PROGRAMS: Readonly<Record<string, () => Promise<SermonProgram>>> = {
  '2026-11-29-seara': () => import('./data/2026-11-29-seara.json').then((m) => m.default as unknown as SermonProgram),
};
