import { BarChart3, BookOpen, FileText, FlaskConical, Gamepad2, LayoutDashboard } from 'lucide-react';
import { subdomain } from '../config/site';
import type { Category, Product } from '../types';

export const categories: Category[] = ['Productivity', 'PDF & Documents', 'Data & Statistics', 'Entertainment', 'Learning', 'Experimental'];

/** Add a product here. Set status to 'live' only once its URL works. */
export const products: Product[] = [
  { id: 'office', name: 'ShreeDeskOffice', description: 'All-in-one document, spreadsheet and productivity platform.', category: 'Productivity', status: 'coming-soon', url: subdomain('app'), icon: LayoutDashboard },
  { id: 'pdfmaster', name: 'PDFMaster', description: 'Powerful and easy-to-use PDF tools.', category: 'PDF & Documents', status: 'coming-soon', url: subdomain('pdfmaster'), icon: FileText },
  { id: 'data', name: 'ShreeDesk Data', description: 'Data cleaning, analysis and statistical utilities.', category: 'Data & Statistics', status: 'coming-soon', url: subdomain('data'), icon: BarChart3 },
  { id: 'play', name: 'ShreeDesk Play', description: 'Browser-based games and interactive experiences.', category: 'Entertainment', status: 'coming-soon', url: subdomain('play'), icon: Gamepad2 },
  { id: 'blog', name: 'ShreeDesk Blog', description: 'Technology, productivity, tutorials and useful insights.', category: 'Learning', status: 'coming-soon', url: subdomain('blog'), icon: BookOpen },
  { id: 'labs', name: 'ShreeDesk Labs', description: 'Experimental tools, prototypes and new ideas.', category: 'Experimental', status: 'coming-soon', url: subdomain('labs'), icon: FlaskConical },
];
