import { site } from '../config/site.ts'
import { products, productPath } from '../data/products.ts'
import { articles, articlePath } from '../data/articles.ts'
import { solutions } from '../data/sections.ts'
import type { PageInfo, SearchItem } from '../types/content.ts'
const pages: PageInfo[] = [
  { path: '/', title: 'Home', description: site.description },
  {
    path: '/products',
    title: 'Products',
    description:
      'Find ShreeDesk products by name, category or task and check which tools are available.',
  },
  {
    path: '/solutions',
    title: 'Solutions',
    description:
      'See practical ways to prepare reports, review data and organise study materials with ShreeDesk guides and tools.',
  },
  {
    path: '/blog',
    title: 'Blog',
    description: 'Read ShreeDesk guides on documents, spreadsheets and everyday productivity.',
  },
  {
    path: '/about',
    title: 'About ShreeDesk',
    description: 'Explore the ShreeDesk vision, design approach, product ecosystem and developer.',
  },
  {
    path: '/contact',
    title: 'Contact',
    description:
      'Prepare an email for ShreeDesk with a question, product suggestion or feedback about the site.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy',
    description:
      'How the ShreeDesk website handles search terms, email drafts, local files and links.',
  },
  {
    path: '/terms',
    title: 'Terms and Conditions',
    description: 'Read the terms for using the ShreeDesk website and its learning materials.',
  },
]
export const routes: PageInfo[] = [
  ...pages,
  ...products.map((p) => ({ path: productPath(p), title: p.name, description: p.overview })),
  ...articles.map((a) => ({
    path: articlePath(a),
    title: a.title,
    description: a.description,
    article: true,
    noindex: a.demo,
  })),
]
const missing: PageInfo = {
  path: '/404',
  title: 'Page not found',
  description: 'The requested page could not be found. Browse the ShreeDesk directory.',
  noindex: true,
}
export function pageInfo(path: string) {
  return routes.find((r) => r.path === (path.replace(/\/+$/, '').toLowerCase() || '/')) ?? missing
}
export function pageTitle(p: PageInfo) {
  return p.path === '/'
    ? site.name + ' | ' + site.tagline.join(' • ')
    : p.title.endsWith(site.name)
      ? p.title
      : p.title + ' | ' + site.name
}
const sections: SearchItem[] = [
  { label: 'Product ecosystem', kind: 'Section', path: '/#products', keywords: 'tools applications' },
  {
    label: 'Why ShreeDesk',
    kind: 'Section',
    path: '/#why',
    keywords: 'features accessibility privacy highlights',
  },
  {
    label: 'Developer profile',
    kind: 'Section',
    path: '/about#roadmap',
    keywords: 'roadmap Abhishek Raj Shrivastava',
  },
]
if (site.features.latestUpdates)
  sections.push({ label: 'Latest updates', kind: 'Section', path: '/#updates', keywords: 'news' })
if (site.features.newsletter)
  sections.push({
    label: 'Developer feedback',
    kind: 'Section',
    path: '/#newsletter',
    keywords: 'email feedback',
  })
export const searchIndex: SearchItem[] = [
  ...products.flatMap(p => p.tools.map((t): SearchItem => ({ label:t.title, path:p.local+t.slug+'/',kind:p.slug==='blog'?'Article':'Product',keywords:t.desc+' '+p.category }))),
  ...products.map((p): SearchItem => ({
    label: p.name,
    path: productPath(p),
    kind: 'Product',
    keywords: [p.category, p.description, p.overview, ...p.uses].join(' '),
  })),
  ...articles.map((a): SearchItem => ({
    label: a.title,
    path: articlePath(a),
    kind: 'Article',
    keywords: [
      a.category,
      a.description,
      ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ].join(' '),
  })),
  ...pages.map((p): SearchItem => ({
    label: p.title,
    path: p.path,
    kind: 'Page',
    keywords: p.description,
  })),
  ...sections,
  ...solutions.map((s): SearchItem => ({
    label: s.title,
    path: '/solutions#' + s.slug,
    kind: 'Solution',
    keywords: [s.intro, ...s.steps].join(' '),
  })),
]
