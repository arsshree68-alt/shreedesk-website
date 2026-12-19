import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { routes, searchIndex } from '../src/lib/routes.ts'
import { products, productPath } from '../src/data/products.ts'
import { solutions } from '../src/data/sections.ts'
import { articles } from '../src/data/articles.ts'
import { site } from '../src/config/site.ts'
import { httpsUrl } from '../src/lib/search.ts'
const get = (file) => readFileSync('dist/' + file, 'utf8')
const pages = new Map(
  routes.map(({ path }) => [path, get(path === '/' ? 'index.html' : path.slice(1) + '.html')]),
)
const sitemap = get('sitemap.xml'),
  titles = new Set(),
  descriptions = new Set(),
  links = new Set()
assert.equal(pages.size, routes.length, 'Duplicate route')
assert.equal(new URL(site.origin).origin, site.origin)
assert(httpsUrl(site.origin))
assert(get('_headers').includes('Content-Security-Policy:'))
assert(get('robots.txt').includes(site.origin + '/sitemap.xml'))
assert(!existsSync('dist/404.html'), 'Root 404.html disables the built-in Pages SPA fallback')
assert(get('_redirects').includes('/home / 301'))
function checkLink(href, from) {
  const link = new URL(href, site.origin + from)
  if (link.protocol === 'mailto:') return
  if (link.origin !== site.origin) {
    assert(httpsUrl(href), 'Unsafe link ' + href)

    return
  }
  if(link.pathname.startsWith('/apps/')){assert(existsSync('dist'+link.pathname+'index.html'),href);links.add(link.pathname);return}
  const html = pages.get(link.pathname)
  assert(html, 'Broken path ' + href + ' on ' + from)
  if (link.hash)
    assert(html.includes('id="' + link.hash.slice(1) + '"'), 'Broken anchor ' + href + ' on ' + from)
  links.add(link.pathname + link.hash)
}
for (const route of routes) {
  const html = pages.get(route.path)
  assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'Expected one h1 at ' + route.path)
  assert(html.includes('data-page="' + route.path + '"'))
  assert(html.includes('rel="canonical" href="' + site.origin + route.path + '"'))
  assert(html.includes('property="og:title"'))
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert(title && !titles.has(title), 'Duplicate or missing title ' + route.path)
  titles.add(title)
  assert(route.description && !descriptions.has(route.description))
  descriptions.add(route.description)
  assert.equal(sitemap.includes('<loc>' + site.origin + route.path + '</loc>'), !route.noindex)
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) checkLink(href, route.path)
  for (const [, file] of html.matchAll(/(?:src|href)="(\/(?:assets|images)\/[^"]+|\/favicon.svg)"/g))
    assert(existsSync('dist' + file), 'Missing asset ' + file)
}
for (const item of searchIndex) checkLink(item.path, '/')
for (const p of products) {
  assert(httpsUrl(p.url))
  assert.equal(pages.get(productPath(p)).includes('href="' + p.url + '"'), p.status === 'live')
  if (p.article) assert(articles.some((a) => a.slug === p.article))
}
for (const s of solutions) {
  assert(articles.some((a) => a.slug === s.guide))
  assert(s.tools.every((slug) => products.some((p) => p.slug === slug)))
}
assert(existsSync('dist/logo.webp'))
console.log(
  'Verified ' +
    pages.size +
    ' pages, ' +
    links.size +
    ' internal destinations, SEO tags, local assets and product links.',
)
