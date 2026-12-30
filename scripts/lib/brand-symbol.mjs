// El símbolo de la iglesia, en vectorial: la paloma con la cruz recortada en el
// cuerpo y la cinta dorada bajo el vuelo. Son las tres piezas del emblema
// institucional (`scripts/assets-src/emblema-elim.png`), redibujadas con pocos
// nodos, planas y dentro de un cuadrado para que sirvan de icono.
//
// Hay dos dibujos, como en las marcas que se ven a todos los tamaños: no es el
// mismo encogido, sino uno pensado para cada uno.
//
//  · `full`   → a partir de 64 px: cuatro plumas y la cruz.
//  · `small`  → pestaña y barra de tareas (16–48 px): tres plumas, huecos y
//               cinta más anchos, y sin cruz (a 16 px medía un píxel y medio).
//
// Aquí sólo hay datos y SVG; los ficheros los escribe `generate-pwa-icons.mjs`.
// Reglas de uso: docs/ai/45-design-system.md → «Símbolo».

/**
 * Carpeta publicada de los iconos, **con versión**. Chrome sólo cambia el icono
 * de una app ya instalada si cambia su dirección: si se retoca el dibujo, se
 * sube el número, se regenera y se borra la carpeta anterior.
 */
export const ICON_DIR = 'assets/pwa/v2';

/** Paleta de marca (`src/styles/_tokens.scss`). */
export const BRAND = {
  navy: '#1a365d', // navy 700
  navyLight: '#2c5282', // navy 500: la baldosa de la pestaña en un navegador oscuro
  gold: '#d4af37', // gold 500
  white: '#ffffff',
};

/** Trazados en las unidades del emblema original (674 × 674). */
const DRAWINGS = {
  full: {
    dove:
      'M228 45C262 69 297 86 319 112C333 128.5 340 141 358 141C384 141 388 113 414 113C436 113 438 129 454 143' +
      'C437 142.5 425 145 420 164.5C415 189 411 205 392 220C366 240 314 247 283 281C292 262 302 246 316 229.5' +
      'C324 220 332 213.5 332 206C332 198 322 196.3 305 195.6C268 194 246 180 232 150C246 155.5 260 157 275 154.5' +
      'C250 151 233 142 225 119C240 127.5 257 133 276 135.5C249 126 226 112 223 81C239 96 257 107 279 115.5' +
      'C252 98 228 77 228 45Z',
    cross: 'M358 150V168.5H340V182.5H358V218H372V182.5H390V168.5H372V150Z',
    ribbon: 'M260 325C281 290 315 271 351 257.5C396 241 427 224 436 183C453 233 430 267 386 283C341 299 294 296 260 325Z',
    box: [223, 45, 454, 325],
  },
  small: {
    dove:
      'M226 45C260 69 297 86 319 111C333 127.5 340 140 358 140C384 140 388 110 415 110C438 110 441 128 459 144' +
      'C439 143.5 426 147 421 167C415 192 411 206 391 221C365 241 316 248 281 284C290 263 301 247 315 230' +
      'C323 221 331 214 331 206.5C331 198.5 321 196.5 304 195.8C264 194 240 178 228 144C247 152 269 153 289 147' +
      'C257 143 229 126 219 91C240 107 262 116 290 118C256 103 226 82 226 45Z',
    cross: '',
    ribbon: 'M250 336C274 297 312 280 350 267C397 250 431 230 441 184C465 242 439 284 392 302C346 319 292 304 250 336Z',
    box: [219, 45, 459, 336],
  },
};

/**
 * El símbolo como `<g>`, centrado en (`cx`, `cy`) y con `height` de alto.
 * La cruz es un hueco (`evenodd`), no un color encima: vale para cualquier
 * fondo y para la versión de una sola tinta.
 */
export function symbol({ variant = 'full', height, cx, cy, dove = BRAND.white, ribbon = BRAND.gold }) {
  const { dove: body, cross, ribbon: tape, box } = DRAWINGS[variant];
  const [x0, y0, x1, y1] = box;
  const k = height / (y1 - y0);
  const round = (n) => Number(n.toFixed(3));
  const move = `translate(${round(cx - (k * (x0 + x1)) / 2)} ${round(cy - (k * (y0 + y1)) / 2)}) scale(${round(k)})`;
  return `<g transform="${move}"><path fill="${dove}" fill-rule="evenodd" d="${body}${cross}"/><path fill="${ribbon}" d="${tape}"/></g>`;
}

/**
 * El icono completo: baldosa lisa y el símbolo.
 *
 * @param radius Esquinas, en proporción al lado (0 = a sangre: iOS y Android ponen las suyas).
 * @param scale  Alto del símbolo, en proporción al lado.
 */
export function tile({ size = 512, variant = 'full', radius = 0.225, scale = 0.68, fill = BRAND.navy } = {}) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">` +
    `<rect width="512" height="512" rx="${512 * radius}" fill="${fill}"/>` +
    symbol({ variant, height: 512 * scale, cx: 256, cy: 256 }) +
    '</svg>\n'
  );
}

/** Medidas de cada uso. La del `maskable` cabe en el círculo de seguridad (80 %). */
export const LAYOUT = {
  any: { variant: 'full', radius: 0.225, scale: 0.68 },
  maskable: { variant: 'full', radius: 0, scale: 0.58 },
  apple: { variant: 'full', radius: 0, scale: 0.66 },
  tab: { variant: 'small', radius: 0.2, scale: 0.82 },
};

/**
 * Icono de la pestaña en SVG: nítido a cualquier densidad. En un navegador
 * oscuro la baldosa se aclara para no fundirse con la barra. Se lee en los dos
 * casos, porque esa preferencia es la del sistema y no siempre la de la pestaña.
 */
export function tabIcon() {
  const { variant, radius, scale } = LAYOUT.tab;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">' +
    `<style>rect{fill:${BRAND.navy}}@media(prefers-color-scheme:dark){rect{fill:${BRAND.navyLight}}}</style>` +
    `<rect width="512" height="512" rx="${512 * radius}"/>` +
    symbol({ variant, height: 512 * scale, cx: 256, cy: 256 }) +
    '</svg>\n'
  );
}

/** Silueta de una tinta sobre transparente (iconos temáticos de Android). */
export function monochrome({ size = 512, scale = 0.56 } = {}) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">` +
    symbol({ height: 512 * scale, cx: 256, cy: 256, ribbon: BRAND.white }) +
    '</svg>\n'
  );
}
