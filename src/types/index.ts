import type { LucideIcon } from 'lucide-react';

export type Category = 'Productivity' | 'PDF & Documents' | 'Data & Statistics' | 'Entertainment' | 'Learning' | 'Experimental';
export type Status = 'live' | 'coming-soon';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  status: Status;
  url: string;
  icon: LucideIcon;
}
export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  featured?: boolean;
  body: string[];
}
export interface Update { date: string; title: string; text: string }
export interface SearchItem { type: 'Product' | 'Article' | 'Page'; title: string; description: string; to: string }
export interface NavItem { label: string; to: string }
