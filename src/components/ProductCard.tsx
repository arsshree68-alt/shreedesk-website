import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../types';

export default function ProductCard({ p }: { p: Product }) {
  const live = p.status === 'live';
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="rounded-xl bg-brand-50 p-2.5 text-brand-700">
          <p.icon size={22} aria-hidden />
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${live ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
          {live ? 'Live' : 'Coming Soon'}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink">{p.name}</h3>
      <p className="mt-1 text-xs text-slate-500">{p.category}</p>
      <p className="mt-3 flex-1 text-sm text-slate-600">{p.description}</p>
      {live ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
          Open {p.name}
          <ArrowUpRight size={16} aria-hidden />
        </a>
      ) : (
        <span className="mt-5 text-sm text-slate-400">Not available yet</span>
      )}
    </article>
  );
}
