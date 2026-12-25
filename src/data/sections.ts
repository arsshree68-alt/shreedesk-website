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
    label: 'Labs Studio',
    title: 'Unified Photo, Signature & Image Resizer',
    text: 'Resize for SSC, UPSC, IBPS and PAN in KB & DPI, combine photo + signature, or batch convert with EXIF stripping.',
    path: '/apps/labs/photo-signature-resizer/',
  },
  {
    label: 'Video & Audio',
    title: 'Video Editor + Auto-Captions & WAV Audio',
    text: 'Trim on a live audio waveform, auto-generate speech-segment captions, burn subtitles or extract WAV audio locally.',
    path: '/apps/labs/video-toolkit/',
  },
  {
    label: 'Blog & Community',
    title: 'Deep Technical Guides & Post Submissions',
    text: 'Read engineering breakdowns or compose, preview and submit your own technical article for owner review.',
    path: '/apps/blog/submit/',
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
    quickTools: [
      { label: 'Document editor', href: '/apps/office/document-editor/' },
      { label: 'Merge PDF', href: '/apps/pdf/merge-pdf/' },
      { label: 'Compress PDF', href: '/apps/pdf/compress-pdf/' },
    ],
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
    quickTools: [
      { label: 'CSV cleaner', href: '/apps/data/csv-cleaner/' },
      { label: 'Statistics calculator', href: '/apps/data/statistics-calculator/' },
      { label: 'Chart maker', href: '/apps/data/bar-chart-maker/' },
    ],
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
    quickTools: [
      { label: 'Task list', href: '/apps/office/task-list/' },
      { label: 'Word counter', href: '/apps/office/word-counter/' },
      { label: 'Split PDF', href: '/apps/pdf/split-pdf/' },
    ],
    guide: 'organise-project-files',
  },
  {
    slug: 'exam-forms',
    title: 'Prepare exam & KYC forms',
    intro: 'Hit strict pixel, DPI and KB limits for photos, signatures and multi-page certificates.',
    steps: [
      'Resize your passport photo and signature in KB & DPI with EXIF metadata stripped.',
      'Combine photo + signature onto one sheet or add a Date of Photo banner when required.',
      'Convert supporting JPG, PNG or WebP certificates into an A4 PDF and inspect page order.',
    ],
    tools: ['labs', 'pdfmaster'],
    quickTools: [
      { label: 'Photo & Signature Resizer', href: '/apps/labs/photo-signature-resizer/' },
      { label: 'Images to PDF', href: '/apps/pdf/images-to-pdf/' },
      { label: 'PDF to JPG / PNG', href: '/apps/pdf/pdf-to-jpg/' },
    ],
    guide: 'prepare-exam-documents-locally',
  },
  {
    slug: 'video-captions',
    title: 'Edit clips, auto-captions & WAV audio',
    intro: 'Prepare Reels, Shorts or lecture clips with burned-in subtitles and clean audio exports.',
    steps: [
      'Trim dead air or cut a middle section directly on the decoded audio waveform.',
      'Auto-generate speech-segment captions or auto-align a pasted script, then refine SRT/VTT cues.',
      'Export 9:16 or 16:9 video with burned-in captions, or download a trimmed WAV audio file.',
    ],
    tools: ['labs', 'office'],
    quickTools: [
      { label: 'Video Editor', href: '/apps/labs/video-toolkit/' },
      { label: 'Word counter', href: '/apps/office/word-counter/' },
      { label: 'Colour contrast checker', href: '/apps/labs/contrast-checker/' },
    ],
    guide: 'organise-project-files',
  },
]
