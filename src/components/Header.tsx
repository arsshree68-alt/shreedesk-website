import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { nav, site } from '../config/site';
import Logo from './Logo';

export default function Header({ onSearch }: { onSearch: () => void }) {
  const [open, setOpen] = useState(false);
  const cls = (active: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'}`;
  const links = nav.map((n) => (
    <NavLink key={n.label} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => cls(isActive && !n.to.includes('#'))}>
      {n.label}
    </NavLink>
  ));
  const icon = 'rounded-lg p-2 text-slate-600 hover:bg-slate-100';
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold text-ink" aria-label={`${site.name} home`}>
          <Logo className="h-8 w-8" />
          {site.name}
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">{links}</nav>
        <div className="flex items-center gap-1">
          {site.features.search && (
            <button onClick={onSearch} aria-label="Search" className={icon}><Search size={20} /></button>
          )}
          <button className={`${icon} md:hidden`} aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && <nav aria-label="Mobile" className="flex flex-col border-t border-slate-200 bg-white p-3 md:hidden">{links}</nav>}
    </header>
  );
}
