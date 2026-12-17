import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

export function Section({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 sm:py-20 ${className}`}>
      <div className={wrap}>{children}</div>
    </section>
  );
}

export function SectionHeading({ title, text, as: Tag = 'h2' }: { title: string; text?: string; as?: 'h1' | 'h2' }) {
  return (
    <div className="max-w-2xl">
      <Tag className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{title}</Tag>
      {text && <p className="mt-4 text-lg text-slate-600">{text}</p>}
    </div>
  );
}

export function PageHeader({ title, text }: { title: string; text?: string }) {
  return (
    <div className="border-b border-slate-200 bg-slate-50">
      <div className={`${wrap} py-14`}>
        <SectionHeading as="h1" title={title} text={text} />
      </div>
    </div>
  );
}

interface ButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  variant?: 'primary' | 'secondary';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
}

export function Button({ children, to, href, variant = 'primary', className = '', ...rest }: ButtonProps) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    variant === 'primary' ? 'bg-brand-700 text-white hover:bg-brand-600' : 'border border-slate-300 bg-white text-ink hover:bg-slate-50'
  } ${className}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  if (href) return <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <button className={cls} {...rest}>{children}</button>;
}

interface FilterProps {
  query: string;
  onQuery: (v: string) => void;
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}

export function FilterBar({ query, onQuery, label, options, value, onChange }: FilterProps) {
  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={label}
          aria-label={label}
          className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-brand-600"
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              value === o ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
