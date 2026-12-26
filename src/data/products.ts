import type { Product } from '../types/content.ts'
export const products: Product[] = [
  {
    slug: 'office',
    name: 'ShreeDesk Office',
    category: 'Productivity',
    icon: 'document',
    status: 'live',
    url: 'https://office.shreedesk.in',
    local: '/apps/office/',
    description: 'Write formatted documents, edit CSV tables, analyse text and track tasks.',
    overview:
      'Write a rich document, edit a spreadsheet with keyboard navigation, inspect keyword density or manage prioritised tasks in your browser.',
    uses: [
      'Document editor',
      'CSV spreadsheet editor',
      'Word and character counter',
      'Task list',
    ],
    tools: [
      {
        slug: 'document-editor',
        title: 'Document editor',
        desc: 'Rich headings, lists, quotes, find & replace, focus mode, and Markdown/HTML/PDF export.',
      },
      {
        slug: 'spreadsheet-editor',
        title: 'CSV spreadsheet editor',
        desc: 'Keyboard grid, paste from Excel/Sheets, sort columns, filter rows, and export CSV or JSON.',
      },
      {
        slug: 'word-counter',
        title: 'Word and character counter',
        desc: 'Live word, sentence & paragraph counts, keyword density, find & count, and case transforms.',
      },
      {
        slug: 'task-list',
        title: 'Task list',
        desc: 'Priorities, tags, due dates, progress bar, search, sort, and JSON/Markdown import & export.',
      },
    ],
    article: 'organise-project-files',
  },
  {
    slug: 'pdfmaster',
    name: 'PDFMaster',
    category: 'PDF & Documents',
    icon: 'pdf',
    status: 'live',
    url: 'https://pdf.shreedesk.in',
    local: '/apps/pdf/',
    description: 'Merge, split, rotate, compress and convert PDFs.',
    overview:
      'Combine documents, extract pages, rotate scans and convert images. Your files are processed in this browser.',
    uses: [
      'Merge PDF files',
      'Split PDF and extract pages',
      'Rotate PDF pages',
      'JPG, PNG & WebP to PDF',
      'Compress a scanned PDF',
      'PDF to JPG, PNG & WebP',
    ],
    tools: [
      {
        slug: 'merge-pdf',
        title: 'Merge PDF files',
        desc: 'Combine two or more PDFs into one file in your chosen order.',
      },
      {
        slug: 'split-pdf',
        title: 'Split PDF and extract pages',
        desc: 'Save selected pages or reorder them into a new PDF.',
      },
      {
        slug: 'rotate-pdf',
        title: 'Rotate PDF pages',
        desc: 'Turn all pages or just the sideways scans in a PDF.',
      },
      {
        slug: 'images-to-pdf',
        title: 'JPG, PNG & WebP to PDF',
        desc: 'Combine JPG, PNG, and WebP photos or screenshots into a custom multi-page PDF.',
      },
      {
        slug: 'compress-pdf',
        title: 'Compress a scanned PDF',
        desc: 'Make an image-based copy of a large scanned PDF at a lower resolution.',
      },
      {
        slug: 'pdf-to-jpg',
        title: 'PDF to JPG, PNG & WebP',
        desc: 'Convert PDF pages to high-quality images, download all, or stitch into one long image.',
      },
    ],
    article: 'check-before-sharing-a-pdf',
  },
  {
    slug: 'data',
    name: 'ShreeDesk Data',
    category: 'Data & Statistics',
    icon: 'chart',
    status: 'live',
    url: 'https://data.shreedesk.in',
    local: '/apps/data/',
    description: 'Profile and clean CSV files, run statistics and export PNG or SVG charts.',
    overview:
      'Profile and clean CSVs, compute quartiles and IQR outliers with histograms, convert CSV and JSON both ways, or build PNG and SVG charts locally.',
    uses: [
      'CSV cleaner',
      'Statistics calculator',
      'CSV to JSON converter',
      'Bar chart maker',
    ],
    tools: [
      {
        slug: 'csv-cleaner',
        title: 'CSV cleaner',
        desc: 'Profile columns, deduplicate by key column, normalize text and export formula-safe CSV.',
      },
      {
        slug: 'statistics-calculator',
        title: 'Statistics calculator',
        desc: 'Compute mean, median, quartiles, IQR outliers, variance, SD and a downloadable histogram.',
      },
      {
        slug: 'csv-to-json',
        title: 'CSV to JSON converter',
        desc: 'Convert CSV and JSON both ways with NDJSON, keyed maps and leading-zero protection.',
      },
      {
        slug: 'bar-chart-maker',
        title: 'Bar chart maker',
        desc: 'Build bar, horizontal, line/area or donut charts from a live table and export PNG or SVG.',
      },
    ],
    article: 'clean-a-spreadsheet',
  },
  {
    slug: 'play',
    name: 'ShreeDesk Play',
    category: 'Entertainment',
    icon: 'game',
    status: 'live',
    url: 'https://play.shreedesk.in',
    local: '/apps/play/',
    description: 'Play six quick browser games of memory, strategy, words, timing and typing.',
    overview:
      'Play six instant, ad-free browser games with personal-best score tracking saved locally on your device.',
    uses: [
      'Typing Test Studio (English, Hindi & Exams)',
      '2048 Slide',
      'Memory match',
      'Tic-tac-toe',
      'Word scramble',
      'Reaction time test',
    ],
    tools: [
      {
        slug: 'typing-test',
        title: 'Typing Test Studio',
        desc: 'English, Hindi Unicode (Inscript), Hinglish & official SSC, CPCT & RRB NTPC exam tests with WPM chart, weak keys & certificate.',
      },
      {
        slug: '2048',
        title: '2048 Slide',
        desc: 'Combine matching numbered tiles on a 4×4 grid to reach 2048 and keep going.',
      },
      {
        slug: 'memory-match',
        title: 'Memory match',
        desc: 'Flip tiles across 4×3, 4×4 or 6×4 boards with symbols, tech or numbers.',
      },
      {
        slug: 'tic-tac-toe',
        title: 'Tic-tac-toe',
        desc: 'Challenge an unbeatable Minimax AI, Casual AI or a friend on one screen.',
      },
      {
        slug: 'word-scramble',
        title: 'Word scramble',
        desc: 'Unscramble 60+ words across Tech, Science and Everyday topics with streak tracking.',
      },
      {
        slug: 'reaction-test',
        title: 'Reaction time test',
        desc: 'Test your reflexes over five rounds with a live reaction chart and consistency score.',
      },
    ],
  },
  {
    slug: 'blog',
    name: 'ShreeDesk Blog',
    category: 'Learning',
    icon: 'book',
    status: 'live',
    url: 'https://blog.shreedesk.in',
    local: '/apps/blog/',
    description: 'Deep engineering breakdowns, essays and community article submissions.',
    overview:
      'Deep technical engineering articles on client-side PDFs, browser media pipelines, JPEG headers, CSV security, robust statistics and strict CSP—plus essays and a static submission workflow.',
    uses: [
      'Inside Client-Side PDF Processing: Object Graphs, Content Streams, and Canvas Rasterization',
      'Zero-Server Video & Audio Pipelines in the Browser: MediaRecorder, Web Audio Graphs, and RMS Captioning',
      'How JPEG Quantization, JFIF APP0 DPI Headers, and EXIF/GPS Stripping Work',
      'CSV Integrity in Production: RFC 4180 Quoting, Formula Injection Defense, and Identifier Preservation',
      'Applied Numerical Statistics: Welford\'s One-Pass Variance, IQR Outliers, and Skewed Distributions',
      'Zero-Backend Static Web Architecture Under Strict Content-Security-Policy',
      'Privacy is a myth. Or have we just stopped asking?',
      'The AI dilemma: a helpful assistant, or a habit we cannot drop?',
      'If the app is free, what are you paying with?',
      'Instant answers, slower understanding',
      'Submit a post for review',
    ],
    tools: [
      {
        slug: 'client-side-pdf-engineering',
        title: 'Inside Client-Side PDF Processing: Object Graphs, Content Streams, and Canvas Rasterization',
        desc: 'Why lossless structural merges preserve text while scanned PDFs require bounded canvas rasterization.',
      },
      {
        slug: 'browser-media-pipelines',
        title: 'Zero-Server Video & Audio Pipelines in the Browser: MediaRecorder, Web Audio Graphs, and RMS Captioning',
        desc: 'Compositing 60fps frames, extracting RIFF WAV PCM audio, and generating offline speech-segment captions.',
      },
      {
        slug: 'image-compression-dpi-metadata',
        title: 'How JPEG Quantization, JFIF APP0 DPI Headers, and EXIF/GPS Stripping Work',
        desc: 'Binary search KB budgets, 200/300/600 DPI header patching, and pixel-level EXIF removal.',
      },
      {
        slug: 'csv-data-integrity-rfc4180',
        title: 'CSV Integrity in Production: RFC 4180 Quoting, Formula Injection Defense, and Identifier Preservation',
        desc: 'Stateful CSV parsing, keeping leading-zero IDs intact, and neutralizing CWE-1236 spreadsheet formulas.',
      },
      {
        slug: 'robust-statistics-skewed-data',
        title: 'Applied Numerical Statistics: Welford\'s One-Pass Variance, IQR Outliers, and Skewed Distributions',
        desc: 'Avoiding IEEE-754 cancellation, Bessel\'s correction, and Tukey 1.5xIQR outlier detection.',
      },
      {
        slug: 'strict-csp-static-architecture',
        title: 'Zero-Backend Static Web Architecture Under Strict Content-Security-Policy',
        desc: 'Enforcing script-src \'self\', safe DOM rendering, and backend-free review workflows.',
      },
      {
        slug: 'privacy-is-a-myth',
        title: 'Privacy is a myth. Or have we just stopped asking?',
        desc: 'We say privacy is dead, then lock the bathroom door. What we really mean, and what we can still protect.',
      },
      {
        slug: 'the-ai-dilemma',
        title: 'The AI dilemma: a helpful assistant, or a habit we cannot drop?',
        desc: 'AI can save hours. It can also take away the practice that makes us good at our work.',
      },
      {
        slug: 'free-apps',
        title: 'If the app is free, what are you paying with?',
        desc: 'Free services cost money to run. It is worth knowing where that money comes from.',
      },
      {
        slug: 'slow-down',
        title: 'Instant answers, slower understanding',
        desc: 'Search gives us answers in seconds. Understanding still takes as long as it always did.',
      },
      {
        slug: 'submit',
        title: 'Submit a post for review',
        desc: 'Compose, preview, and submit an engineering article or essay for owner review without an account.',
      },
    ],
    article: 'organise-project-files',
  },
  {
    slug: 'labs',
    name: 'ShreeDesk Labs',
    category: 'Utilities',
    icon: 'lab',
    status: 'live',
    url: 'https://labs.shreedesk.in',
    local: '/apps/labs/',
    description: 'Resize exam photos in KB, remove visible watermarks, edit videos with auto-captions and generate QR codes.',
    overview:
      'Use our unified Photo, Signature & Image Resizer, Gemini Image & Video Watermark Removers (visible overlays only), browser Video Editor with auto-captions and WAV audio export, QR generator, JSON formatter, contrast checker and unit converter.',
    uses: [
      'QR code generator',
      'Photo, Signature & Image Resizer in KB',
      'Gemini Image Watermark Remover',
      'Video Editor',
      'Gemini Video Watermark Remover',
      'JSON formatter and validator',
      'Colour contrast checker',
      'Unit converter',
    ],
    tools: [
      {
        slug: 'qr-code-generator',
        title: 'QR code generator',
        desc: 'Make a downloadable QR code for a link or plain text.',
      },
      {
        slug: 'photo-signature-resizer',
        title: 'Photo, Signature & Image Resizer in KB',
        desc: 'Resize in KB & DPI (SSC, UPSC, IBPS, PAN), combine photo + signature, or batch convert WebP/JPG/PNG with EXIF stripping.',
      },
      {
        slug: 'image-watermark-remover',
        title: 'Gemini Image Watermark Remover',
        desc: 'Remove visible sparkles, badges & stamps on single or batch images (Reverse Alpha, Delogo, Blur, Clone & ZIP) — zero uploads.',
      },
      {
        slug: 'video-toolkit',
        title: 'Video Editor',
        desc: 'Waveform trim, auto-captions & SRT/VTT subtitles, 9:16 Reels or 16:9 YouTube framing, colour looks and WAV audio export.',
      },
      {
        slug: 'video-watermark-remover',
        title: 'Gemini Video Watermark Remover',
        desc: 'Clean visible video sparkles & Veo badges with multi-box Start/End timing, audio preservation & local MP4/WebM export.',
      },
      {
        slug: 'json-formatter',
        title: 'JSON formatter and validator',
        desc: 'Validate, indent or minify a JSON document and save it as a file.',
      },
      {
        slug: 'contrast-checker',
        title: 'Colour contrast checker',
        desc: 'Compare foreground and background colours with a live preview.',
      },
      {
        slug: 'unit-converter',
        title: 'Unit converter',
        desc: 'Convert length, mass, area, temperature and digital storage units.',
      },
    ],
    article: 'prepare-exam-documents-locally',
  },
]
export const productPath = (p: Product) => '/products/' + p.slug
export const categories = [...new Set(products.map((p) => p.category))]
