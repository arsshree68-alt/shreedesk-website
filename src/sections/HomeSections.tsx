import { motion } from 'framer-motion';
import { Boxes, MousePointerClick, RefreshCw, ShieldCheck, Zap } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Button, Section, SectionHeading } from '../components/ui';
import { site } from '../config/site';
import { products } from '../data/products';
import { updates } from '../data/updates';

function HeroArt() {
  return (
    <svg viewBox="0 0 400 320" role="img" aria-label="Abstract illustration of a document, a chart and a completed decision" className="w-full">
      <rect x="40" y="40" width="200" height="240" rx="16" fill="#fff" stroke="#cbd5e1" />
      <rect x="64" y="68" width="90" height="10" rx="5" fill="#1d4ed8" />
      {[96, 116, 136, 156].map((y, i) => <rect key={y} x="64" y={y} width={i % 2 ? 120 : 140} height="8" rx="4" fill="#e2e8f0" />)}
      <rect x="64" y="190" width="152" height="70" rx="10" fill="#eff6ff" />
      {[0, 1, 2, 3, 4].map((i) => {
        const h = (i % 3 + 1) * 14 + i * 4;
        return <rect key={i} x={78 + i * 28} y={250 - h} width="16" height={h} rx="3" fill="#1d4ed8" opacity={0.35 + i * 0.13} />;
      })}
      <rect x="200" y="90" width="160" height="110" rx="16" fill="#0b1b33" />
      <path d="M220 170l30-30 24 16 40-40" stroke="#60a5fa" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="314" cy="116" r="5" fill="#f97316" />
      <rect x="236" y="214" width="124" height="66" rx="14" fill="#fff" stroke="#cbd5e1" />
      <circle cx="262" cy="247" r="12" fill="#1d4ed8" />
      <path d="M257 247l4 4 8-8" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="284" y="238" width="62" height="8" rx="4" fill="#e2e8f0" />
      <rect x="284" y="252" width="40" height="8" rx="4" fill="#e2e8f0" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-sm font-medium text-brand-700">{site.tagline}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{site.positioning}</h1>
          <p className="mt-5 max-w-lg text-lg text-slate-600">
            Explore powerful digital tools, productivity solutions and useful online experiences — all connected through ShreeDesk.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/products">Explore Products</Button>
            <Button to="/about" variant="secondary">Discover ShreeDesk</Button>
          </div>
        </motion.div>
        <HeroArt />
      </div>
    </section>
  );
}

export function Ecosystem() {
  return (
    <Section id="ecosystem">
      <SectionHeading title="The ShreeDesk ecosystem" text="Independent products under one brand. Anything not yet released is marked Coming Soon." />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      <div className="mt-10"><Button to="/products" variant="secondary">Browse the product directory</Button></div>
    </Section>
  );
}

const features = [
  { icon: MousePointerClick, title: 'Simple and accessible tools', text: 'Clear interfaces for students, professionals and everyday users.' },
  { icon: Zap, title: 'Productivity-focused experiences', text: 'Each product exists to save time on documents, data or daily tasks.' },
  { icon: Boxes, title: 'Independent applications', text: 'Every product lives on its own subdomain and evolves on its own schedule.' },
  { icon: ShieldCheck, title: 'Privacy-conscious design', text: 'We aim to keep data handling minimal. Each product describes its own practices.' },
  { icon: RefreshCw, title: 'Continuously evolving', text: 'New tools and improvements arrive as the ecosystem grows.' },
];

export function Features() {
  return (
    <Section id="solutions" className="border-y border-slate-200 bg-slate-50">
      <SectionHeading title="Built around everyday work" text="What you can expect from every ShreeDesk product." />
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <Icon className="text-brand-700" size={24} aria-hidden />
            <h3 className="mt-3 font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

const values = [
  { t: 'Simplicity', d: 'Clear interfaces and focused features, without clutter.' },
  { t: 'Usefulness', d: 'Every product starts from a real task people need to finish.' },
  { t: 'Accessible technology', d: 'Browser-based tools designed for a wide range of users.' },
];

export function Why() {
  return (
    <Section id="why">
      <div className="grid gap-10 md:grid-cols-2">
        <SectionHeading title="Why ShreeDesk" text="Technology should feel simple. ShreeDesk builds tools that are easy to understand, genuinely useful and open to anyone who needs them." />
        <dl className="space-y-6">
          {values.map((v) => (
            <div key={v.t} className="border-l-2 border-brand-600 pl-4">
              <dt className="font-semibold text-ink">{v.t}</dt>
              <dd className="mt-1 text-slate-600">{v.d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function Updates() {
  return (
    <Section id="updates" className="border-t border-slate-200">
      <SectionHeading title="Latest updates" />
      <ul className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
        {updates.map((u) => (
          <li key={u.title} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr]">
            <time className="text-sm text-slate-500">{u.date}</time>
            <div>
              <h3 className="font-semibold text-ink">{u.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{u.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Newsletter() {
  const on = site.features.newsletter;
  return (
    <Section id="newsletter">
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-12 md:flex md:items-center md:justify-between md:gap-10">
        <div className="max-w-md">
          <h2 className="text-2xl font-semibold text-ink">Get product news by email</h2>
          <p className="mt-2 text-slate-600">An occasional note when new ShreeDesk products and articles are published.</p>
        </div>
        <form className="mt-6 md:mt-0 md:w-96" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="nl-email" className="sr-only">Email address</label>
          <div className="flex gap-2">
            <input id="nl-email" type="email" disabled={!on} placeholder="you@example.com" className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none disabled:bg-slate-100" />
            <Button type="submit" disabled={!on}>Subscribe</Button>
          </div>
          {!on && <p className="mt-3 text-sm text-amber-700" role="note">Newsletter backend integration is not configured yet, so signup is turned off.</p>}
        </form>
      </div>
    </Section>
  );
}
