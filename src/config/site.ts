import type { NavItem } from '../types';

/** Central brand, domain, contact, social and feature-flag configuration. */
export const site = {
  name: 'ShreeDesk',
  tagline: 'Documents • Data • Decisions',
  positioning: 'One Brand. Multiple Possibilities.',
  description:
    'ShreeDesk is a digital product ecosystem of online tools, productivity applications, data utilities and educational resources.',
  domain: 'shreedesk.in',
  url: 'https://shreedesk.in',
  /** PLACEHOLDER: replace with the real contact address. */
  email: 'hello@shreedesk.in',
  /** Shown in the footer. Set to '' to hide. */
  developerCredit: 'Abhishek Raj Shrivastava',
  /** Links with an empty url are hidden. */
  socials: [
    { label: 'Instagram', url: '' },
    { label: 'X', url: '' },
    { label: 'LinkedIn', url: '' },
    { label: 'GitHub', url: '' },
  ],
  features: {
    search: true,
    /** Keep false until a newsletter provider is wired into the Newsletter section. */
    newsletter: false,
  },
};

export const nav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Solutions', to: '/#solutions' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

/** Builds a product URL on a ShreeDesk subdomain. */
export const subdomain = (name: string) => `https://${name}.${site.domain}`;
