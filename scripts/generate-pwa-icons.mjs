// Genera TODOS los iconos de la app (pestaña, instalación, pantalla de inicio,
// atajos) y las imágenes de vista previa, a partir del símbolo vectorial de
// `lib/brand-symbol.mjs`. Cada uso tiene su pieza, como piden Chrome, Android e
// iOS:
//
//  · app.svg              → el icono dentro de la web (aviso y hoja de instalar).
//  · tab.svg              → la pestaña, nítida a cualquier densidad y con la
//                            baldosa más clara en navegadores oscuros.
//  · tab-96.png + favicon.ico (16/32/48) → la pestaña donde no se admite
//                            SVG, y el resultado de Google (96 = múltiplo de 48).
//  · icon-any-*           → instalación en escritorio y diálogo de instalar:
//                            baldosa de esquinas redondeadas, transparente fuera.
//                            A 48 px, con el dibujo pequeño: es lo que enseñan la
//                            barra de tareas y el menú Inicio.
//  · icon-maskable-*      → Android recorta con su propia forma: a sangre y el
//                            símbolo dentro del círculo de seguridad.
//  · icon-monochrome-512  → iconos temáticos de Android 13+: una sola tinta.
//  · apple-touch-180      → iPhone y iPad: a sangre (iOS redondea solo).
//  · shortcut-*-192       → atajos del manifiesto (pulsación larga).
//  · badge-impreuna-96    → insignia de la amintire zilnică (web push) para la
//                            barra de estado de Android.
//
// La carpeta lleva versión (`ICON_DIR`): si se cambia un dibujo, se sube.
// `assets/pwa/icon-any-512.png` conserva su dirección de siempre porque la usan
// servicios de fuera (OneSignal y los datos de la iglesia que lee Google).
//
// Se ejecuta con `npm run pwa:icons`. Los ficheros se versionan.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BRAND, ICON_DIR, LAYOUT, monochrome, symbol, tabIcon, tile } from './lib/brand-symbol.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const PWA_DIR = resolve(here, '..', 'src', 'assets', 'pwa');
const OUT_DIR = resolve(here, '..', 'src', ICON_DIR);
const FAVICON_ICO = resolve(here, '..', 'src', 'favicon.ico');
const ABOUT_DIR = resolve(here, '..', 'src', 'assets', 'about');
const PHOTO = resolve(ABOUT_DIR, 'biserica_adunata_2026-1600.webp');

/** Navy 900: el velo de las imágenes de vista previa. */
const NAVY_DEEP = '#0d1f35';

/**
 * Rasteriza un SVG. Se dibuja a cuatro veces su tamaño y se reduce: los bordes
 * de las piezas pequeñas salen más limpios que pintándolas directamente.
 */
async function png(svg, size) {
  const big = await sharp(Buffer.from(svg), { density: 288 }).resize(size * 4, size * 4).png().toBuffer();
  return sharp(big).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9, palette: true, quality: 100 }).toBuffer();
}

/**
 * Atajo: baldosa navy redondeada con un icono de trazo blanco (mismos trazados
 * de 24×24 que `core/ui/icon-registry.ts`).
 */
function shortcut(size, paths) {
  const s = size * 0.5;
  const o = (size - s) / 2;
  return sharp(
    Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <rect width="${size}" height="${size}" rx="${size * LAYOUT.any.radius}" fill="${BRAND.navy}"/>
        <svg x="${o}" y="${o}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"
             stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          ${paths.map((d) => `<path d="${d}"/>`).join('')}
        </svg>
      </svg>`),
  )
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Trazados de 24×24 (los mismos de `icon-registry.ts`). */
const SHORTCUT_ICONS = {
  announcements: ['M3 10v4a1 1 0 0 0 1 1h2.5l6.5 4V5L6.5 9H4a1 1 0 0 0-1 1z', 'M16.5 9.5a3.5 3.5 0 0 1 0 5', 'M19.5 7a7.5 7.5 0 0 1 0 10'],
  weekly: ['M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M16 2v4M8 2v4M3 10h18'],
  live: ['M8 5.5v13l11-6.5z'],
  donate: ['M20 12v9H4v-9', 'M2.5 7h19v5h-19z', 'M12 21V7', 'M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7z', 'M12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z'],
  // Proiectul Împreună: Lucide «book-open», el mismo glifo que su entrada del menú.
  impreuna: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
};

/**
 * Insignia de una notificación (`chrome_web_badge`): el icono pequeño que
 * Android pinta en la barra de estado. Sólo cuenta el canal alfa, así que es
 * trazo blanco sobre transparente, grueso para que se lea a 24 dp.
 */
function badge(size, paths) {
  const s = size * 0.8;
  const o = (size - s) / 2;
  return sharp(
    Buffer.from(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <svg x="${o}" y="${o}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"
             stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          ${paths.map((d) => `<path d="${d}"/>`).join('')}
        </svg>
      </svg>`),
  )
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Contenedor ICO: cabecera + directorio + los PNG tal cual. */
function ico(frames) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  const dir = Buffer.alloc(16 * frames.length);
  let offset = header.length + dir.length;
  frames.forEach(({ size, png }, i) => {
    const o = i * 16;
    dir[o] = size;
    dir[o + 1] = size;
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(png.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });
  return Buffer.concat([header, dir, ...frames.map((f) => f.png)]);
}

const kb = (buf) => `${(buf.length / 1024).toFixed(1)} kB`;

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const write = async (name, data, dir = OUT_DIR) => {
    await writeFile(resolve(dir, name), data);
    console.log(`${name.padEnd(30)} ${kb(Buffer.from(data))}`);
  };

  // Dentro de la web y en la pestaña.
  await write('app.svg', tile(LAYOUT.any));
  await write('tab.svg', tabIcon());
  const tab = (size) => png(tile(LAYOUT.tab), size);
  await write('tab-96.png', await tab(96));
  const frames = await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await tab(size) })));
  await write('favicon.ico', ico(frames), dirname(FAVICON_ICO));

  // Instalación y pantalla de inicio.
  await write('icon-any-48.png', await tab(48));
  for (const size of [96, 192, 512]) await write(`icon-any-${size}.png`, await png(tile(LAYOUT.any), size));
  for (const size of [192, 512]) await write(`icon-maskable-${size}.png`, await png(tile(LAYOUT.maskable), size));
  await write('icon-monochrome-512.png', await png(monochrome(), 512));
  await write('apple-touch-180.png', await png(tile(LAYOUT.apple), 180));
  await write('icon-any-512.png', await png(tile(LAYOUT.any), 512), PWA_DIR);

  // Atajos del manifiesto.
  for (const [id, paths] of Object.entries(SHORTCUT_ICONS)) {
    await write(`shortcut-${id}-192.png`, await shortcut(192, paths));
  }

  // Insignia de la amintire zilnică de Proiectul Împreună (web push).
  await write('badge-impreuna-96.png', await badge(96, SHORTCUT_ICONS.impreuna));

  // Vista previa al compartir (og:image, 1200×630). JPEG: pesa un 80 % menos
  // que en PNG y WhatsApp la carga antes.
  await churchPhotos();
  // La misma, en su cuadrado central: la que se propone a Google (JSON-LD).
  const large = sharp(await ogImage(2)).extract({ left: 570, top: 0, width: 1260, height: 1260 });
  await write('og-square.jpg', await large.resize(1200, 1200).jpeg({ quality: 84, mozjpeg: true }).toBuffer(), PWA_DIR);
  await write('og-image.jpg', await sharp(await ogImage()).jpeg({ quality: 86, mozjpeg: true }).toBuffer(), PWA_DIR);
}

/**
 * La congregación reunida en las proporciones que usa Google (JSON-LD de la
 * portada, `CHURCH_PHOTOS` de generate-route-pages.mjs): sin texto y sin el
 * primer plano de cabezas desenfocadas.
 */
async function churchPhotos() {
  for (const [ratio, left, width] of [['1x1', 380, 900], ['4x3', 260, 1200], ['16x9', 0, 1600]]) {
    const file = resolve(ABOUT_DIR, `biserica-elim-arganda-${ratio}.jpg`);
    const jpg = await sharp(PHOTO).extract({ left, top: 60, width, height: 900 }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    await writeFile(file, jpg);
    console.log(`${`biserica-elim-arganda-${ratio}.jpg`.padEnd(26)} ${kb(jpg)}`);
  }
}

/**
 * Imagen de vista previa para redes (1200×630): la congregación bajo un velo
 * navy, con el símbolo y el nombre **centrados**. Todo lo que importa cabe en
 * el cuadrado central de 630 px: WhatsApp y Google la recortan a cuadrado, y
 * con el nombre a la derecha se leía «Biserica E» (25/11/2026). Tipografía del
 * sistema (sharp rasteriza el SVG sin las webfonts).
 */
async function ogImage(scale = 1) {
  const W = 1200 * scale;
  const H = 630 * scale;
  const photo = await sharp(PHOTO).extract({ left: 0, top: 90, width: 1600, height: 840 }).resize(W, H).toBuffer();
  const veil = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1200 630">
      <defs>
        <radialGradient id="v" cx="0.5" cy="0.5" r="0.62">
          <stop offset="0" stop-color="${NAVY_DEEP}" stop-opacity="0.94"/>
          <stop offset="0.5" stop-color="${NAVY_DEEP}" stop-opacity="0.86"/>
          <stop offset="1" stop-color="${BRAND.navy}" stop-opacity="0.5"/>
        </radialGradient>
        <linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stop-color="${NAVY_DEEP}" stop-opacity="0"/>
          <stop offset="1" stop-color="${NAVY_DEEP}" stop-opacity="0.75"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#v)"/>
      <rect width="1200" height="630" fill="url(#b)"/>
      ${symbol({ height: 268, cx: 600, cy: 210 })}
      <g text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif">
        <text x="600" y="446" font-size="84" font-weight="700" fill="#ffffff">Biserica Elim</text>
        <rect x="556" y="474" width="88" height="5" rx="2.5" fill="${BRAND.gold}"/>
        <text x="603" y="536" font-size="38" font-weight="600" letter-spacing="7" fill="#f3e3a6">ARGANDA DEL REY</text>
      </g>
    </svg>`);
  return sharp(photo).composite([{ input: veil, left: 0, top: 0 }]).png({ compressionLevel: 9 }).toBuffer();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
