import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { search } from '../lib/search';

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQ('');
      ref.current?.focus();
    }
  }, [open]);
  if (!open) return null;
  const results = search(q);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 pt-24" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Site search" className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-200 px-4">
          <Search size={18} className="text-slate-400" aria-hidden />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, articles and pages" aria-label="Search the site" className="h-14 flex-1 bg-transparent text-sm outline-none" />
          <button onClick={onClose} aria-label="Close search" className="rounded p-1 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <ul className="max-h-80 overflow-auto p-2">
          {!q.trim() && <li className="p-4 text-sm text-slate-500">Type to search the whole site.</li>}
          {q.trim() && results.length === 0 && <li className="p-4 text-sm text-slate-500">No results for “{q}”. Try a different word.</li>}
          {results.map((r) => (
            <li key={r.type + r.to}>
              <Link to={r.to} onClick={onClose} className="block rounded-lg px-3 py-2 hover:bg-slate-50">
                <span className="text-xs font-medium text-brand-700">{r.type}</span>
                <span className="block text-sm font-medium text-ink">{r.title}</span>
                <span className="block truncate text-xs text-slate-500">{r.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
