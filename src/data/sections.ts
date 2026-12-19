export const highlights = [
  [
    'Simple and accessible',
    'Clear labels, readable text and keyboard navigation make everyday tasks easier to follow.',
  ],
  [
    'Focused on productivity',
    'Start with a task, such as preparing a PDF, and find the relevant tool or guide.',
  ],
  ['Independent applications', 'Each app can grow at its own pace and have its own address.'],
  [
    'Privacy-conscious design',
    'Search and filtering run in this browser. Files are processed on your device.',
  ],
  ['Room to evolve', 'The directory can grow as new tools move from an idea to a working product.'],
] as const
export const updates = [
  {
    label: 'Directory',
    title: 'Explore the product directory',
    text: 'Find a product by category and see the tasks it is designed for.',
    path: '/products',
  },
  {
    label: 'Learning',
    title: 'Read practical guides',
    text: 'Browse practical examples for spreadsheets, PDFs and file organisation.',
    path: '/blog',
  },
  {
    label: 'Developer',
    title: 'Meet the developer',
    text: 'Contact Abhishek Raj Shrivastava to report an issue or suggest a tool.',
    path: '/about#roadmap',
  },
]
export const solutions = [
  {
    slug: 'report',
    title: 'Prepare a report',
    intro: 'From a first draft to a document ready to share.',
    steps: [
      'Put source files and working copies in separate folders.',
      'Outline the report and add labelled tables.',
      'Open the exported PDF and review the page breaks.',
    ],
    tools: ['office', 'pdfmaster'],
    guide: 'check-before-sharing-a-pdf',
  },
  {
    slug: 'analyse',
    title: 'Check a dataset',
    intro: 'Start an analysis with a reliable working copy.',
    steps: [
      'Keep an untouched copy of the original data.',
      'Check identifiers, missing entries and date formats.',
      'Compare the cleaned row count with the original.',
    ],
    tools: ['data', 'office'],
    guide: 'clean-a-spreadsheet',
  },
  {
    slug: 'study',
    title: 'Organise study materials',
    intro: 'Keep readings and assignments easy to find.',
    steps: [
      'Create a folder for each subject.',
      'Give notes and handouts consistent names.',
      'Keep submitted work separate from active drafts.',
    ],
    tools: ['office', 'blog'],
    guide: 'organise-project-files',
  },
]
