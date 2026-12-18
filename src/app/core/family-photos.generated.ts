/**
 * Manifiesto de fotos de «Rugăciune pentru familii» — GENERADO.
 *
 * No lo edites a mano: lo escribe `scripts/import-family-photos.mjs` leyendo
 * `src/assets/family-prayer/`. Clave `<domingo>/<id>`; `variants` son los
 * pares [lado mayor del fichero, ancho real en px] para montar el `srcset`.
 */

export interface FamilyPhotoManifestEntry {
  /** Medidas de la variante mayor (proporción de la foto). */
  readonly width: number;
  readonly height: number;
  /** [sufijo del fichero (lado mayor), ancho real], de menor a mayor. */
  readonly variants: readonly (readonly [number, number])[];
}

export const FAMILY_PHOTOS: Readonly<Record<string, FamilyPhotoManifestEntry>> = {
  '2026-09-06/albu-radu-araceli': { width: 1235, height: 1600, variants: [[480, 370], [960, 741], [1600, 1235]] },
  '2026-09-06/albu-radu-ionela': { width: 1600, height: 1187, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-09-06/albu-vasile-voichita': { width: 1457, height: 1600, variants: [[480, 437], [960, 874], [1600, 1457]] },
  '2026-09-06/andor-ioan-iuliana': { width: 1600, height: 900, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-09-06/andor-nelutu-dana': { width: 716, height: 1281, variants: [[480, 268], [960, 537], [1281, 716]] },
  '2026-09-13/andrei-daniela-florin': { width: 1497, height: 1600, variants: [[480, 449], [960, 898], [1600, 1497]] },
  '2026-09-13/apalaghiei-iulian-lenuta': { width: 1600, height: 1028, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-09-13/aparaschivei-cristina': { width: 1026, height: 1600, variants: [[480, 308], [960, 615], [1600, 1026]] },
  '2026-09-13/baceanu-emanuela': { width: 1213, height: 1600, variants: [[480, 364], [960, 728], [1600, 1213]] },
  '2026-09-13/bagosi-richard-marta': { width: 949, height: 1600, variants: [[480, 285], [960, 569], [1600, 949]] },
  '2026-09-20/bahmata-daniel-mihaela': { width: 1301, height: 1600, variants: [[480, 390], [960, 781], [1600, 1301]] },
  '2026-09-20/baleanu-antonel-rodica': { width: 1114, height: 1600, variants: [[480, 334], [960, 668], [1600, 1114]] },
  '2026-09-20/barba-bogdan-magdalena': { width: 1324, height: 1600, variants: [[480, 397], [960, 795], [1600, 1324]] },
  '2026-09-20/bena-andreas': { width: 1200, height: 1600, variants: [[480, 360], [960, 720], [1600, 1200]] },
  '2026-09-20/bena-iosua': { width: 1434, height: 1600, variants: [[480, 430], [960, 860], [1600, 1434]] },
  '2026-09-27/bena-maria-mircea': { width: 1600, height: 918, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-09-27/biris-florin-anca': { width: 1600, height: 1523, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-09-27/birle-otniel-cristina': { width: 1275, height: 1600, variants: [[480, 382], [960, 765], [1600, 1275]] },
  '2026-09-27/birle-sebastian-maria': { width: 1570, height: 1600, variants: [[480, 471], [960, 942], [1600, 1570]] },
  '2026-10-04/biroveti-claudiu-claudia': { width: 1600, height: 1365, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-10-04/biru-ioan-felicia': { width: 1106, height: 1600, variants: [[480, 332], [960, 664], [1600, 1106]] },
  '2026-10-04/blaj-lucia': { width: 370, height: 658, variants: [[480, 270], [658, 370]] },
  '2026-10-04/bloch-elena-liliana': { width: 784, height: 1600, variants: [[480, 235], [960, 470], [1600, 784]] },
  '2026-10-04/bodnariu-petrica-luminita': { width: 1397, height: 1600, variants: [[480, 419], [960, 838], [1600, 1397]] },
  '2026-10-11/bogdan-samuel-naomi': { width: 528, height: 1202, variants: [[480, 211], [960, 422], [1202, 528]] },
  '2026-10-11/bolbos-alex-monica': { width: 1138, height: 1600, variants: [[480, 341], [960, 683], [1600, 1138]] },
  '2026-10-11/bolfa-silviu-valeria': { width: 1600, height: 1148, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-10-11/bontas-dorut-saveta': { width: 697, height: 1124, variants: [[480, 298], [960, 595], [1124, 697]] },
  '2026-10-11/bosancu-beniamin': { width: 1172, height: 700, variants: [[480, 480], [960, 960], [1172, 1172]] },
  '2026-10-18/blejusca-nicu-mirela': { width: 1600, height: 900, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-10-18/bosancu-cornel-bianca': { width: 1024, height: 768, variants: [[480, 480], [960, 960], [1024, 1024]] },
  '2026-10-18/bosancu-ioan-daniela': { width: 1600, height: 1200, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-10-18/bosancu-sandu-floarea': { width: 519, height: 804, variants: [[480, 310], [804, 519]] },
  '2026-10-18/bradean-calin-denisa': { width: 532, height: 824, variants: [[480, 310], [824, 532]] },
  '2026-10-25/breban-daniel-anamaria': { width: 1077, height: 1070, variants: [[480, 480], [960, 960], [1077, 1077]] },
  '2026-10-25/brinzoi-madalin-erasmina': { width: 814, height: 1176, variants: [[480, 332], [960, 664], [1176, 814]] },
  '2026-10-25/bucur-ionel-mirela': { width: 1200, height: 1209, variants: [[480, 476], [960, 953], [1209, 1200]] },
  '2026-10-25/bucurici-samuel-cristina': { width: 1031, height: 855, variants: [[480, 480], [960, 960], [1031, 1031]] },
  '2026-10-25/burdet-aurel-marga': { width: 780, height: 905, variants: [[480, 414], [905, 780]] },
  '2026-11-01/carsai-cristian-domnita': { width: 1298, height: 1600, variants: [[480, 389], [960, 779], [1600, 1298]] },
  '2026-11-01/ceposu-jose-mirabela': { width: 1554, height: 1600, variants: [[480, 466], [960, 932], [1600, 1554]] },
  '2026-11-01/cetanas-gabriel': { width: 901, height: 1160, variants: [[480, 373], [960, 746], [1160, 901]] },
  '2026-11-01/chereji-sorin-roxana': { width: 1076, height: 1569, variants: [[480, 329], [960, 658], [1569, 1076]] },
  '2026-11-01/chis-calin-angela-simona': { width: 1200, height: 1196, variants: [[480, 480], [960, 960], [1200, 1200]] },
  '2026-11-08/calini-alina': { width: 1087, height: 1000, variants: [[480, 480], [960, 960], [1087, 1087]] },
  '2026-11-08/cifor-gabi-rebeca': { width: 1174, height: 1480, variants: [[480, 381], [960, 762], [1480, 1174]] },
  '2026-11-08/cioarba-daniel-maria-magdalena': { width: 1152, height: 1289, variants: [[480, 429], [960, 858], [1289, 1152]] },
  '2026-11-08/ciobanu-oleg-maria': { width: 1600, height: 1066, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-11-08/circu-onita': { width: 415, height: 672, variants: [[480, 296], [672, 415]] },
  '2026-11-15/codre-ioan-cristina': { width: 966, height: 944, variants: [[480, 480], [960, 960], [966, 966]] },
  '2026-11-15/copran-dan-maria': { width: 1600, height: 1554, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-11-15/corjuc-ioan-camelia': { width: 747, height: 1327, variants: [[480, 270], [960, 540], [1327, 747]] },
  '2026-11-15/crainiciuc-andrei-anca': { width: 671, height: 972, variants: [[480, 331], [960, 663], [972, 671]] },
  '2026-11-15/creta-andrei-naomii': { width: 1600, height: 846, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-11-22/crisan-ionut-ioana': { width: 673, height: 694, variants: [[480, 465], [694, 673]] },
  '2026-11-22/cristea-beni-cristina': { width: 1265, height: 941, variants: [[480, 480], [960, 960], [1265, 1265]] },
  '2026-11-22/cristea-daniel-laura': { width: 1360, height: 1156, variants: [[480, 480], [960, 960], [1360, 1360]] },
  '2026-11-22/cristea-vasile-dina': { width: 640, height: 503, variants: [[480, 480], [640, 640]] },
  '2026-11-22/cucu-dumitru-ana': { width: 1200, height: 1600, variants: [[480, 360], [960, 720], [1600, 1200]] },
  '2026-11-29/curtusan-alexandru-maria': { width: 929, height: 727, variants: [[480, 480], [929, 929]] },
  '2026-11-29/cuth-adrian-anca': { width: 809, height: 1037, variants: [[480, 374], [960, 749], [1037, 809]] },
  '2026-11-29/daniluc-oliviu-anca': { width: 1345, height: 1345, variants: [[480, 480], [960, 960], [1345, 1345]] },
  '2026-11-29/deac-david-amelia': { width: 775, height: 1228, variants: [[480, 303], [960, 606], [1228, 775]] },
  '2026-11-29/dobre-silviu-marilena': { width: 886, height: 842, variants: [[480, 480], [886, 886]] },
  '2026-12-06/dragan-simion-simona': { width: 630, height: 545, variants: [[480, 480], [630, 630]] },
  '2026-12-06/dulca-beniamin-adina': { width: 845, height: 1039, variants: [[480, 390], [960, 781], [1039, 845]] },
  '2026-12-06/dumea-emil-andrea': { width: 862, height: 1168, variants: [[480, 354], [960, 708], [1168, 862]] },
  '2026-12-13/dumitrean-roberto-ioana': { width: 1014, height: 1600, variants: [[480, 304], [960, 608], [1600, 1014]] },
  '2026-12-13/dumitrean-vasile-pamela': { width: 1032, height: 544, variants: [[480, 480], [960, 960], [1032, 1032]] },
  '2026-12-13/filimon-gabriel-lenuta': { width: 1583, height: 1600, variants: [[480, 475], [960, 950], [1600, 1583]] },
  '2026-12-13/gaita-elena': { width: 470, height: 485, variants: [[480, 465], [485, 470]] },
  '2026-12-20/fluerariu-marginean-ionut-ramona': { width: 1429, height: 1068, variants: [[480, 480], [960, 960], [1429, 1429]] },
  '2026-12-20/galambicza-beni-ionela': { width: 702, height: 1057, variants: [[480, 319], [960, 638], [1057, 702]] },
  '2026-12-20/georgiu-vasile-lidia': { width: 1600, height: 1547, variants: [[480, 480], [960, 960], [1600, 1600]] },
  '2026-12-20/grijincu-iosif-mirabela': { width: 1423, height: 1600, variants: [[480, 427], [960, 854], [1600, 1423]] },
  '2026-12-20/halas-petrica-lidia': { width: 732, height: 718, variants: [[480, 480], [732, 732]] },
};
