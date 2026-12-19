import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App.tsx'
import { site } from './config/site.ts'
import { pageInfo, pageTitle, routes } from './lib/routes.ts'
export { site, routes }
export function render(path: string) {
  const p = pageInfo(path),
    title = pageTitle(p),
    url = site.origin + p.path
  const head = renderToStaticMarkup(
    <>
      <title>{title}</title>
      <meta name="description" content={p.description} />
      <meta name="robots" content={p.noindex ? 'noindex, follow' : 'index, follow'} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={p.description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={p.article ? 'article' : 'website'} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:image" content={site.origin + '/logo.webp'} />
      <meta property="og:image:alt" content={site.name + ' — ' + site.tagline.join(', ')} />
      <meta name="twitter:card" content="summary" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':p.article?'Article':path==='/'?'WebSite':'WebPage',name:title,headline:title,url,description:p.description,author:{'@type':'Person',name:'Abhishek Raj Shrivastava',url:site.origin+'/about#roadmap'}})}} /></>,
  )
  const body = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  )
  return { head, body }
}
