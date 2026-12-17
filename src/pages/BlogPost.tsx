import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { wrap } from '../components/ui';
import { useSeo } from '../hooks/useSeo';
import { getPost, readingTime } from '../lib/content';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug = '' } = useParams();
  const post = getPost(slug);
  useSeo(post?.title ?? 'Article not found', post?.excerpt ?? 'This article could not be found.');
  if (!post) return <NotFound />;
  return (
    <article className={`${wrap} max-w-3xl py-14`}>
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
        <ArrowLeft size={16} aria-hidden /> Back to blog
      </Link>
      <p className="mt-6 text-sm text-slate-500">{post.category} · {readingTime(post.body)} min read · {post.date}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{post.title}</h1>
      <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">This is a sample demonstration article, not a real announcement.</p>
      <div className="mt-8 space-y-5 text-lg leading-8 text-slate-700">
        {post.body.map((para) => <p key={para}>{para}</p>)}
      </div>
    </article>
  );
}
