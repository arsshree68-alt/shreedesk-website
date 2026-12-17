import type { Post } from '../types';

/** Sample demonstration content only. Replace via lib/content.ts when a CMS or API is added. */
export const posts: Post[] = [
  {
    slug: 'organise-your-digital-workspace',
    title: 'Five habits for a tidier digital workspace',
    excerpt: 'A demonstration article about naming files, structuring folders and keeping documents easy to find.',
    category: 'Productivity',
    date: '2026-12-01',
    featured: true,
    body: [
      'A tidy workspace starts with consistent names. Pick a simple pattern for files, such as date first and topic second, and use it every time.',
      'Keep folders shallow, archive finished work regularly and review your desktop once a week. Small routines matter more than a perfect system.',
    ],
  },
  {
    slug: 'everyday-pdf-tasks',
    title: 'A beginner’s guide to everyday PDF tasks',
    excerpt: 'A demonstration article on merging, splitting and compressing documents without confusion.',
    category: 'Tutorials',
    date: '2026-12-03',
    featured: true,
    body: [
      'Most PDF work falls into a few jobs: combining pages, extracting pages and reducing file size. Knowing which job you need makes choosing a tool easier.',
      'Before sharing a document, check the page order and the file size. A quick review saves a second email later.',
    ],
  },
  {
    slug: 'clean-data-before-analysis',
    title: 'Why clean data comes before analysis',
    excerpt: 'A demonstration article about duplicates, blanks and inconsistent formats in spreadsheets.',
    category: 'Data',
    date: '2026-12-05',
    body: [
      'Duplicate rows, blank cells and mixed date formats quietly distort results. Cleaning them first makes every later step more reliable.',
      'Keep an untouched copy of the original file and record each change you make, so your results can be checked later.',
    ],
  },
  {
    slug: 'notes-on-building-simple-web-tools',
    title: 'Notes on building simple web tools',
    excerpt: 'A demonstration article on why small, focused tools tend to be the most useful.',
    category: 'Technology',
    date: '2026-12-08',
    body: [
      'A tool that does one job clearly is easier to learn, easier to trust and easier to improve than one that tries to do everything.',
      'Start with the task a person is trying to finish, remove every step that is not needed, and test it with real files.',
    ],
  },
];
