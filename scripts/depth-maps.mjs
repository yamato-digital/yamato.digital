// Genera los mapas de profundidad del efecto parallax (<ParallaxImage>).
//
//   npm run depth-maps            → todas las imágenes de IMAGES que aún no tengan mapa
//   npm run depth-maps -- --force → las regenera todas
//
// Escribe `foto.depth.png` junto a cada `foto.webp` y actualiza src/lib/depth-maps.gen.json,
// la lista que usa <ParallaxImage> para saber qué imágenes tienen mapa. Una imagen sin mapa
// se pinta como un <img> normal: nunca se descarga el modelo en el navegador del visitante.
//
// Antes, autoaloja las portadas externas: si un post tiene `cover: "https://..."` (Unsplash,
// Pexels…), descarga la imagen, la guarda como public/assets/blog/<slug>.webp (1600 px) y
// cambia el `cover:` del post a esa ruta. Así toda portada tiene mapa y se sirve desde el dominio.
// Tras publicar un post nuevo, lanza este script y commitea todo lo que cambie.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { generateDepthMap } from "img-auto-parallax-build";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "src/lib/depth-maps.gen.json");
const force = process.argv.includes("--force");
const BLOG = path.join(ROOT, "src/content/blog");

for (const file of readdirSync(BLOG).filter((f) => f.endsWith(".md"))) {
  const mdPath = path.join(BLOG, file);
  const md = await readFile(mdPath, "utf8");
  const cover = md.match(/^cover:\s*"(https?:\/\/[^"]+)"\s*$/m)?.[1];
  if (!cover) continue;
  const slug =
    md.match(/^slug:\s*"([^"]+)"/m)?.[1] ?? file.replace(/^\d{4}-\d{2}-\d{2}-|\.md$/g, "");
  const local = `/assets/blog/${slug}.webp`;
  const res = await fetch(cover);
  if (!res.ok) throw new Error(`${file}: no se pudo descargar la portada (${res.status}) ${cover}`);
  await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(PUBLIC, local));
  writeFileSync(mdPath, md.replace(`"${cover}"`, `"${local}"`));
  console.log(`↓ ${file}: portada autoalojada en ${local}`);
}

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
