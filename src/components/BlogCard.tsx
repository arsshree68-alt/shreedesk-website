import { Link } from 'react-router-dom';
import { readingTime } from '../lib/content';
import type { Post } from '../types';

export default function BlogCard({ post }: { post: Post }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3 text-xs">
        <span className="rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700">{post.category}</span>
        <span className="text-slate-500">{readingTime(post.body)} min read</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink">
        <Link to={`/blog/${post.slug}`} className="hover:text-brand-700">{post.title}</Link>
      </h3>
      <p className="mt-2 flex-1 text-sm text-slate-600">{post.excerpt}</p>
      <p className="mt-4 text-xs text-slate-500">Demonstration article, {post.date}</p>
    </article>
  );
}
