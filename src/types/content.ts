export type Product = {
  slug: string
  name: string
  category: string
  icon: 'document' | 'pdf' | 'chart' | 'game' | 'book' | 'lab'
  status: 'live'
  local: string
  tools: { slug: string; title: string; desc: string }[]
  url: string
  description: string
  overview: string
  uses: string[]
  article?: string
}
export type Article = {
  slug: string
  title: string
  category: string
  description: string
  featured: boolean
  demo: boolean
  image: string
  sections: { heading: string; paragraphs: string[] }[]
}
export type PageInfo = {
  path: string
  title: string
  description: string
  article?: boolean
  noindex?: boolean
}
export type SearchItem = {
  label: string
  path: string
  kind: 'Page' | 'Product' | 'Article' | 'Section' | 'Solution'
  keywords: string
}
