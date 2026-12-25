import { Link } from 'react-router'
import { Clock3 } from 'lucide-react'
import { productPath } from '../data/products.ts'
import { articlePath, readingTime } from '../data/articles.ts'
import type { Product, Article } from '../types/content.ts'
import { ProductMark, Status } from './UI.tsx'
export function ProductCard({
  product: p,
  directory = false,
}: {
  product: Product
  directory?: boolean
}) {
  const Heading = directory ? 'h2' : 'h3'
  const countLabel =
    p.tools.length +
    ' ' +
    (p.slug === 'blog' ? 'posts' : p.slug === 'play' ? 'games' : 'tools')
  return (
    <Link className="card product" to={productPath(p)}>
      <div className="flex justify-between items-start gap-2">
        <ProductMark icon={p.icon} />
        <div className="card-badges">
          <span className="count-pill">{countLabel}</span>
          <Status product={p} />
        </div>
      </div>
      <Heading>{p.name}</Heading>
      <p>{p.description}</p>
      {directory && (
        <>
          <div className="tool-tags" aria-label="Featured tools">
            {p.tools.slice(0, 3).map((t) => (
              <span key={t.slug} className="tool-tag">
                {t.title}
              </span>
            ))}
          </div>
          <div className="card-end">
            <span>{p.category}</span>
            <span className="text-link">Explore</span>
          </div>
        </>
      )}
    </Link>
  )
}
export function ArticleImage({ article, eager = false }: { article: Article; eager?: boolean }) {
  return (
    <img
      className="article-visual"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      alt=""
      width="800"
      height="450"
      src={'/images/' + article.image + '.svg'}
    />
  )
}
export function BlogCard({ article: a, feature = false }: { article: Article; feature?: boolean }) {
  return (
    <Link to={articlePath(a)} className={'card blog-card' + (feature ? ' feature' : '')}>
      <ArticleImage article={a} eager={feature} />
      <div className="blog-copy">
        <div className="meta">
          {feature && <b>Featured</b>}
          <span>{a.category}</span>
        </div>
        <h2>{a.title}</h2>
        <p>{a.description}</p>
        <div className="duration">
          <Clock3 size={15} />
          {readingTime(a)}
        </div>
      </div>
    </Link>
  )
}
