// Builds the small site that replaces the old GitHub Pages address after moving to Cloudflare Pages.
//
// Every page of the old address (https://dbarretol.github.io/cv-dblara/) sends visitors and search engines to the
// new one: index.html and 404.html (GitHub Pages serves it for any unknown path) with a canonical link and an
// immediate meta refresh, which Google treats as a permanent redirect. The PDF is not copied: a PDF cannot carry a
// canonical link or redirect, so a copy would stay in Google's index under the old address. Its old URL now gets
// 404.html (HTTP 404), which drops it from the index and still sends visitors to the new site.
//
// The old Search Console property (https://dbarretol.github.io/cv-dblara/) is verified with an HTML file, so its tools
// (URL inspection, removals) stay available during the move. A meta tag does not work here: Google follows the meta
// refresh and reads the new site's tag instead.
// Keep this redirect in place: removing it would turn every old link into a dead end.
//
// Usage: node scripts/build-redirect.mjs   (after `npm run build`; writes redirect/)
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGET = (process.env.SITE_URL ?? 'https://cv-davidbarretolara.pages.dev').replace(/\/?$/, '/');
const OUT = fileURLToPath(new URL('../redirect/', import.meta.url));
// Verification file of the old Search Console property (the new site uses a meta tag, in src/data/site.ts).
const OLD_SITE_VERIFICATION_FILE = 'google0d657fea1a42525e.html';

const html = `<!doctype html>
<html lang="es">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>David Barreto Lara | Hoja de vida (nueva dirección)</title>
		<link rel="canonical" href="${TARGET}" />
		<meta http-equiv="refresh" content="0; url=${TARGET}" />
		<style>
			body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #faf7ee; color: #212529; font: 1.05rem/1.5 system-ui, sans-serif; }
			a { color: #790123; font-weight: 600; }
		</style>
	</head>
	<body>
		<p>La hoja de vida de David Barreto Lara se mudó a <a href="${TARGET}">${TARGET.replace(/^https:\/\/|\/$/g, '')}</a>.</p>
	</body>
</html>
`;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, 'index.html'), html);
await writeFile(join(OUT, '404.html'), html);
await writeFile(join(OUT, OLD_SITE_VERIFICATION_FILE), `google-site-verification: ${OLD_SITE_VERIFICATION_FILE}`);
console.log(`Redirect site written to redirect/ (target ${TARGET})`);
