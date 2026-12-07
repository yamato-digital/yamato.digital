// Genera los mapas de profundidad del efecto parallax (<ParallaxImage>).
//
//   npm run depth-maps            → todas las imágenes de IMAGES que aún no tengan mapa
//   npm run depth-maps -- --force → las regenera todas
//
// Escribe `foto.depth.png` junto a cada `foto.webp` y actualiza src/lib/depth-maps.gen.json,
// la lista que usa <ParallaxImage> para saber qué imágenes tienen mapa. Una imagen sin mapa
// se pinta como un <img> normal: nunca se descarga el modelo en el navegador del visitante.
// Cuando subas una portada nueva al blog, vuelve a lanzar este script y commitea el resultado.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { generateDepthMap } from "img-auto-parallax-build";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "src/lib/depth-maps.gen.json");
const force = process.argv.includes("--force");

// Imágenes con efecto: portadas del blog y retratos (la variante más grande de cada uno,
// que es la que se usa como fuente del mapa; el mapa sirve para todos sus tamaños).
const IMAGES = [
  ...readdirSync(path.join(PUBLIC, "assets/blog"))
    .filter((f) => /\.(webp|jpe?g|png)$/i.test(f) && !f.endsWith(".depth.png"))
    .map((f) => `/assets/blog/${f}`),
  ...readdirSync(path.join(PUBLIC, "assets"))
    .filter((f) => /-retrato-800\.webp$|^ignacio-goni-fundador-yamato-456\.webp$/.test(f))
    .map((f) => `/assets/${f}`),
];

const depthPath = (src) => src.replace(/\.(webp|jpe?g|png)$/i, ".depth.png");

const manifest = {};
for (const src of IMAGES) {
  const out = depthPath(src);
  const outFile = path.join(PUBLIC, out);
  if (force || !existsSync(outFile)) {
    const t = Date.now();
    // El generador solo lee JPEG/PNG: convertimos en memoria.
    const png = await sharp(await readFile(path.join(PUBLIC, src)))
      .png()
      .toBuffer();
    const map = await generateDepthMap(new Uint8Array(png), { resolution: 518 });
    writeFileSync(outFile, map.png);
    console.log(`✓ ${out} (${map.width}×${map.height}, ${Date.now() - t} ms)`);
  }
  manifest[src] = out;
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${Object.keys(manifest).length} imágenes con mapa → src/lib/depth-maps.gen.json`);
