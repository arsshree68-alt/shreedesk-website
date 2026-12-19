import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { render, routes, site } from '../.prerender/render.mjs'
const template = await readFile('dist/index.html', 'utf8')
if (!template.includes('<!--page-head-->') || !template.includes('<!--page-body-->'))
  throw Error('Missing HTML template markers')
for (const route of routes) {
  if (!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(route.path)) throw Error('Invalid slug ' + route.path)
  const { head, body } = render(route.path)
  const file = route.path === '/' ? 'dist/index.html' : 'dist' + route.path + '.html'
  await mkdir(dirname(file), { recursive: true })
  const html = template
    .replace('lang="en"', () => 'lang="' + site.language + '"')
    .replace('<!--page-head-->', () => head)
    .replace('id="root"', () => 'id="root" data-page="' + route.path + '"')
    .replace('<!--page-body-->', () => body)
  await writeFile(file, html)
}
// Recreate crawl files on every build. Exclude sample articles.
const urls = routes
  .filter((p) => !p.noindex)
  .map((p) => '  <url><loc>' + site.origin + p.path + '</loc></url>')
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n')
await writeFile('dist/sitemap.xml', sitemap)
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site.origin + '/sitemap.xml\n')
await rm('.prerender', { recursive: true, force: true })
console.log('Rendered ' + routes.length + ' static routes and ' + urls.length + ' sitemap entries.')
