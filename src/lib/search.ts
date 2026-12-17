import { products } from '../data/products';
import type { SearchItem } from '../types';
import { getPosts } from './content';

const pages: SearchItem[] = [
  { type: 'Page', title: 'Solutions', description: 'Simple, productivity-focused and independent tools.', to: '/#solutions' },
  { type: 'Page', title: 'Why ShreeDesk', description: 'Our focus on simplicity, usefulness and accessible technology.', to: '/#why' },
  { type: 'Page', title: 'Latest updates', description: 'Recent progress across the ShreeDesk ecosystem.', to: '/#updates' },
  { type: 'Page', title: 'Newsletter', description: 'Newsletter signup status.', to: '/#newsletter' },
  { type: 'Page', title: 'About ShreeDesk', description: 'Vision, approach and product ecosystem.', to: '/about' },
  { type: 'Page', title: 'Roadmap', description: 'Planned phases for the ShreeDesk ecosystem.', to: '/about#roadmap' },
  { type: 'Page', title: 'Contact', description: 'Get in touch with ShreeDesk.', to: '/contact' },
  { type: 'Page', title: 'Privacy Policy', description: 'How this website handles information.', to: '/privacy' },
  { type: 'Page', title: 'Terms and Conditions', description: 'Terms for using this website.', to: '/terms' },
];

/** True when every word of the query appears in the combined fields. */
export const matches = (query: string, ...fields: string[]) => {
  const hay = fields.join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
};

export function search(query: string): SearchItem[] {
  if (!query.trim()) return [];
  const items: SearchItem[] = [
    ...products.map((p) => ({ type: 'Product' as const, title: p.name, description: p.description, to: `/products?q=${encodeURIComponent(p.name)}` })),
    ...getPosts().map((p) => ({ type: 'Article' as const, title: p.title, description: p.excerpt, to: `/blog/${p.slug}` })),
    ...pages,
  ];
  return items.filter((i) => matches(query, i.title, i.description)).slice(0, 8);
}
