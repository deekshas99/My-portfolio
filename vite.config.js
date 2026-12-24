import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { PAGES, SITE, tabTitle } from './src/pages.js'

/* One HTML file per page in src/pages.js: the same app, with that page's own
   title, words and share picture. Also the sitemap, and a 404 page that opens
   the site itself. */
function pages() {
  let out = 'dist'
  return {
    name: 'pages',
    apply: 'build',
    configResolved(config) { out = join(config.root, config.build.outDir) },
    closeBundle() {
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      const safe = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
      const swap = (html, find, to) => {
        if (!find.test(html)) throw new Error(`pages: ${find} is not in index.html`)
        return html.replace(find, () => to)
      }
      for (const page of PAGES.slice(1)) {
        const title = safe(tabTitle(page.path)), words = safe(page.description), url = SITE + page.path, image = `${SITE}/share/${page.image}.jpg`
        const meta = (key, name, value) => [new RegExp(`<meta ${key}="${name}" content="[^"]*" />`), `<meta ${key}="${name}" content="${value}" />`]
        const html = [
          [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
          [/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`],
          meta('name', 'description', words), meta('property', 'og:url', url),
          meta('property', 'og:title', title), meta('property', 'og:description', words), meta('property', 'og:image', image), meta('property', 'og:image:alt', title),
          meta('name', 'twitter:title', title), meta('name', 'twitter:description', words), meta('name', 'twitter:image', image),
        ].reduce((h, [find, to]) => swap(h, find, to), base)
        const file = join(out, page.path, 'index.html')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      writeFileSync(join(out, '404.html'), swap(base, /<meta name="author"/, '<meta name="robots" content="noindex" />\n    <meta name="author"'))
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pages()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
})
