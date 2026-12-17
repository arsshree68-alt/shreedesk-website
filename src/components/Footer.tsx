import { Link } from 'react-router-dom';
import { site } from '../config/site';
import { products } from '../data/products';
import Logo from './Logo';
import { wrap } from './ui';

const columns = [
  { title: 'Products', links: products.map((p) => ({ label: p.name, to: `/products?q=${encodeURIComponent(p.name)}` })) },
  { title: 'Company', links: [{ label: 'About', to: '/about' }, { label: 'Blog', to: '/blog' }, { label: 'Contact', to: '/contact' }] },
  { title: 'Legal', links: [{ label: 'Privacy Policy', to: '/privacy' }, { label: 'Terms and Conditions', to: '/terms' }] },
];

export default function Footer() {
  const socials = site.socials.filter((s) => s.url);
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className={`${wrap} grid gap-10 py-14 md:grid-cols-4`}>
        <div>
          <Link to="/" className="flex items-center gap-2 font-semibold text-ink"><Logo className="h-8 w-8" />{site.name}</Link>
          <p className="mt-4 text-sm text-slate-600">{site.description}</p>
          <a href={`mailto:${site.email}`} className="mt-3 inline-block text-sm text-brand-700 hover:underline">{site.email}</a>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold text-ink">{c.title}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.label}><Link to={l.to} className="text-slate-600 hover:text-brand-700">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-slate-200">
        <div className={`${wrap} flex flex-col gap-3 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between`}>
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          {site.developerCredit && <p>Designed and developed by {site.developerCredit}</p>}
          {socials.length > 0 && (
            <ul className="flex gap-4">
              {socials.map((s) => (
                <li key={s.label}><a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700">{s.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
