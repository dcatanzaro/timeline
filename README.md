# Timeline Journey

Timeline personal con Next.js, TypeScript, Tailwind y posts en Markdown. La home y los posts se generan estáticamente; solo las galerías y los embeds necesitan JavaScript en el cliente.

## Desarrollo

Requisitos: Node.js 24 y pnpm 12 (versión fijada en `package.json`). Usar **pnpm** para instalaciones y actualizaciones; `pnpm-lock.yaml` es el lockfile canónico. El `package-lock.json` previo se conserva sin modificar para no perder cambios locales existentes, pero no se utiliza en desarrollo ni CI.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Contenido

- `data/timeline.json`: índice cronológico. Cada hito requiere `id`, `date` (`YYYY-MM-DD`), `title` y `description` (puede estar vacía); `image` y `slug` son opcionales.
- `posts/<slug>.md`: relato del hito. Todo post debe estar asociado a la timeline.
- `public/images_opt/`: imágenes originales. Se conservan sin modificaciones.
- El frontmatter admite `gallery` (nombres de imágenes locales) y `tweets` (**IDs entre comillas**, para no perder precisión).
- Para insertar contenido en el relato, escribir `{{tweet:123456789}}` o `{{gallery:foto1.png,foto2.png}}` en una línea propia, fuera de bloques de código.
- Las imágenes Markdown deben usar `/images_opt/<archivo>`; los embeds y galerías las resuelven por nombre.

`pnpm images` prepara derivados WebP de hasta 1920 px y registra sus dimensiones reales. Se ejecuta automáticamente antes de dev/build/check; sus archivos generados no se versionan. Los nombres incluyen un hash del original para evitar cachés desactualizadas.

`pnpm validate-content` comprueba fechas, orden, campos, duplicados, frontmatter y referencias a posts/imágenes. El build falla si encuentra contenido inconsistente.

## Verificación

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Las pruebas unitarias cubren fechas, edades, validación, navegación y marcadores Markdown. Las pruebas de navegador cubren 404, vuelta al hito, galería con teclado/touch y carga única de embeds. CI ejecuta todos los chequeos con instalación congelada.

## Producción y SEO

Configurar `SITE_URL` con el origen real de producción (por ejemplo, `https://tu-dominio.com`) **antes del build**, o usar `VERCEL_PROJECT_PRODUCTION_URL` en Vercel. No se inventa un dominio: sin esta configuración se omiten las URLs canónicas y el sitemap queda vacío.

```sh
pnpm build
pnpm start
```

Los posts tienen título/descripción propios; `/opengraph-image` genera la imagen social, `/sitemap.xml` lista la home y los posts y `/robots.txt` referencia el sitemap. Las fechas de los hitos no se presentan como fechas de publicación de los artículos.

Los embeds de X se cargan una sola vez cuando están cerca del viewport. Si el servicio falla o está bloqueado, queda disponible el enlace a la publicación.
