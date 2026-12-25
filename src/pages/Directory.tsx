import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Check, ScanSearch } from 'lucide-react'
import { Action, Intro, SearchField, ProductMark, Status } from '../components/UI.tsx'
import { ProductCard, BlogCard, ArticleImage } from '../components/Cards.tsx'
import { products, categories } from '../data/products.ts'
import { articles, articlePath, readingTime } from '../data/articles.ts'
import { matches } from '../lib/search.ts'
import { NotFound } from './Information.tsx'
export function Directory({ blog = false }: { blog?: boolean }) {
  const [q, setQ] = useState(''),
    [category, setCategory] = useState('All')
  const choices = blog ? [...new Set(articles.map((a) => a.category))] : categories
  const active = (name: string) => category === 'All' || name === category
  const tools = blog
    ? []
    : products.filter(
        (p) =>
          active(p.category) && matches(q, p.name, p.category, p.description, p.overview, ...p.uses),
      )
  const posts = blog
    ? articles.filter(
        (a) =>
          active(a.category) &&
          matches(
            q,
            a.title,
            a.description,
            a.category,
            ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
          ),
      )
    : []
  const count = blog ? posts.length : tools.length,
    feature = posts.find((a) => a.featured),
    noun = blog ? 'article' : 'product'
  return (
    <div className="wrap page">
      {blog ? (
        <Intro
          title="ShreeDesk Blog"
          text="Practical guides for everyday work."
        />
      ) : (
        <Intro
          title="Products"
          text="Browse the ShreeDesk ecosystem. Select a product to open its tools."
        />
      )}
      <SearchField label={blog ? 'Search articles' : 'Search products'} value={q} change={setQ} />
      <div className="filters" role="group" aria-label={noun + ' categories'}>
        {['All', ...choices].map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <p role="status" className="counter">
        {count} {noun}
        {count === 1 ? '' : 's'}
      </p>
      {!count ? (
        <div className="empty text-center">
          <ScanSearch className="mx-auto" size={34} />
          <h2>No matches found</h2>
          <p>Try another keyword or clear your filters.</p>
          <button
            className="button secondary"
            onClick={() => {
              setQ('')
              setCategory('All')
            }}
          >
            Clear filters
          </button>
        </div>
      ) : blog ? (
        <>
          <div className="blog-grid">
            {feature && <BlogCard article={feature} feature />}
            {posts
              .filter((a) => a !== feature)
              .map((a) => (
                <BlogCard key={a.slug} article={a} />
              ))}
          </div>
          <aside className="notice blog-cta">
            <div>
              <strong>Explore all 10 engineering articles &amp; essays</strong>
              <p>Deep dives on PDF internals, browser video/audio pipelines, JPEG DPI/EXIF, CSV security and strict CSP—plus an open community submission page.</p>
            </div>
            <div className="actions">
              <a className="button secondary" href="/apps/blog/">Open ShreeDesk Blog ↗</a>
              <a className="button primary" href="/apps/blog/submit/">Submit a Post</a>
            </div>
          </aside>
        </>
      ) : (
        <div className="grid-cards">
          {tools.map((p) => (
            <ProductCard key={p.slug} product={p} directory />
          ))}
        </div>
      )}
    </div>
  )
}
export function ProductDetails() {
  const { slug } = useParams(),
    p = products.find((item) => item.slug === slug?.toLowerCase())
  if (!p) return <NotFound />
  const guide = articles.find((a) => a.slug === p.article)
  return (
    <div className="wrap page">
      <Link className="text-link" to="/products">
        All products
      </Link>
      <div className="detail-layout">
        <div>
          <div className="flex items-center gap-4">
            <ProductMark icon={p.icon} />
            <Status product={p} />
            <span className="count-pill">
              {p.tools.length} {p.slug === 'blog' ? 'posts' : p.slug === 'play' ? 'games' : 'tools'}
            </span>
          </div>
          <Intro title={p.name} text={p.overview} />
          <div className="actions"><a href={p.local} className="button primary">Open {p.name}</a>
          <a href={p.url} className="text-link">{p.url.slice(8)} ↗</a></div>
        </div>
        <aside className="panel">
          <p className="kicker">{p.category}</p>
          <h2>{p.slug === 'blog' ? 'Read a guide' : 'Choose a tool'}</h2>
          <ul className="tool-detail-list">
            {p.tools.map((tool) => (
              <li key={tool.slug}>
                <Check size={18} />
                <div>
                  <a className="text-link" href={p.local+tool.slug+'/'}>{tool.title}</a>
                  <p className="tool-desc">{tool.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          {guide ? (
            <Link className="text-link" to={articlePath(guide)}>
              {guide.title}
            </Link>
          ) : (
            <Link className="text-link" to="/contact">
              Suggest a feature
            </Link>
          )}
        </aside>
      </div>
    </div>
  )
}
export function ArticlePage() {
  const { slug } = useParams(),
    a = articles.find((item) => item.slug === slug?.toLowerCase())
  if (!a) return <NotFound />
  return (
    <article className="wrap narrow page prose">
      <Link className="text-link" to="/blog">
        All articles
      </Link>
      <div className="meta mt-8">
        <b>{a.category}</b>
        
        <span>{readingTime(a)}</span>
      </div>
      <Intro title={a.title} text={a.description} />
      <ArticleImage article={a} eager />
      {a.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
      <Action to="/blog" secondary>
        Browse more articles
      </Action>
    </article>
  )
}
