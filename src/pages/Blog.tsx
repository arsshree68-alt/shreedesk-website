import { useState } from 'react';
import BlogCard from '../components/BlogCard';
import { FilterBar, PageHeader, wrap } from '../components/ui';
import { useSeo } from '../hooks/useSeo';
import { getPosts } from '../lib/content';
import { matches } from '../lib/search';

export default function Blog() {
  useSeo('Blog', 'Articles on technology, productivity and tutorials from ShreeDesk. Currently sample demonstration content.');
  const all = getPosts();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const list = all.filter((p) => (cat === 'All' || p.category === cat) && matches(q, p.title, p.excerpt, p.category));
  const featured = q || cat !== 'All' ? [] : all.filter((p) => p.featured);
  return (
    <>
      <PageHeader title="Blog" text="Technology, productivity and tutorials. The articles below are sample content that demonstrates the blog layout." />
      <div className={`${wrap} space-y-12 py-12`}>
        <FilterBar query={q} onQuery={setQ} label="Search articles" options={['All', ...Array.from(new Set(all.map((p) => p.category)))]} value={cat} onChange={setCat} />
        {featured.length > 0 && (
          <section aria-labelledby="featured">
            <h2 id="featured" className="text-xl font-semibold text-ink">Featured</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2">{featured.map((p) => <BlogCard key={p.slug} post={p} />)}</div>
          </section>
        )}
        <section aria-labelledby="all">
          <h2 id="all" className="text-xl font-semibold text-ink">All articles</h2>
          {list.length ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <BlogCard key={p.slug} post={p} />)}</div>
          ) : (
            <p className="mt-4 text-slate-600">No articles match your search.</p>
          )}
        </section>
      </div>
    </>
  );
}
