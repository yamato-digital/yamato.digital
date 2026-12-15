## Notas del proyecto

### Portadas del blog y parallax

- Las portadas viven en `public/assets/blog/<slug>.webp`. Nunca dejes una URL externa (Unsplash, Pexels…) en el `cover:` de un post.
- Tras añadir o cambiar un post o una portada, lanza `npm run depth-maps`: autoaloja las portadas externas (descarga, webp de 1600 px, cambia el `cover:`) y genera su mapa de profundidad (`<slug>.depth.png` y `src/lib/depth-maps.gen.json`). Commitea todo lo que cambie en el mismo PR del post. Sin mapa, la portada sale sin parallax.
- `npm install` falla dentro de Google Drive. Si `node_modules` no tiene `sharp` o `img-auto-parallax-build`, lanza el script desde un worktree en un disco local (`git worktree add <ruta local> <rama>`, `npm ci`, `npm run depth-maps`) y commitea desde ahí.
