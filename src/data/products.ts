import type { Product } from '../types/content.ts'
export const products: Product[] = [
  {
    "slug": "office",
    "name": "ShreeDesk Office",
    "category": "Productivity",
    "icon": "document",
    "status": "live",
    "url": "https://office.shreedesk.in",
    "local": "/apps/office/",
    "description": "Write, edit CSV tables, count words and track tasks.",
    "overview": "Write a document, edit a small spreadsheet, count words or organise tasks. Work in your browser and keep a copy on your device.",
    "uses": [
      "Document editor",
      "CSV spreadsheet editor",
      "Word and character counter",
      "Task list"
    ],
    "tools": [
      {
        "slug": "document-editor",
        "title": "Document editor",
        "desc": "Write, format and print a document or download a text file."
      },
      {
        "slug": "spreadsheet-editor",
        "title": "CSV spreadsheet editor",
        "desc": "Edit a table, add rows and columns, and total a numeric column."
      },
      {
        "slug": "word-counter",
        "title": "Word and character counter",
        "desc": "Count words, characters, lines and estimated reading time as you type."
      },
      {
        "slug": "task-list",
        "title": "Task list",
        "desc": "Add, complete and filter tasks. Save a checklist as a text file."
      }
    ],
    "article": "organise-project-files"
  },
  {
    "slug": "pdfmaster",
    "name": "PDFMaster",
    "category": "PDF & Documents",
    "icon": "pdf",
    "status": "live",
    "url": "https://pdf.shreedesk.in",
    "local": "/apps/pdf/",
    "description": "Merge, split, rotate, compress and convert PDFs.",
    "overview": "Combine documents, extract pages, rotate scans and convert images. Your files are processed in this browser.",
    "uses": [
      "Merge PDF files",
      "Split PDF and extract pages",
      "Rotate PDF pages",
      "JPG and PNG to PDF",
      "Compress a scanned PDF",
      "PDF to JPG"
    ],
    "tools": [
      {
        "slug": "merge-pdf",
        "title": "Merge PDF files",
        "desc": "Combine two or more PDFs into one file in your chosen order."
      },
      {
        "slug": "split-pdf",
        "title": "Split PDF and extract pages",
        "desc": "Save selected pages or reorder them into a new PDF."
      },
      {
        "slug": "rotate-pdf",
        "title": "Rotate PDF pages",
        "desc": "Turn all pages or just the sideways scans in a PDF."
      },
      {
        "slug": "images-to-pdf",
        "title": "JPG and PNG to PDF",
        "desc": "Turn a set of photos or screenshots into a multi-page PDF."
      },
      {
        "slug": "compress-pdf",
        "title": "Compress a scanned PDF",
        "desc": "Make an image-based copy of a large scanned PDF at a lower resolution."
      },
      {
        "slug": "pdf-to-jpg",
        "title": "PDF to JPG",
        "desc": "Save a PDF page as a high-quality JPEG image."
      }
    ],
    "article": "check-before-sharing-a-pdf"
  },
  {
    "slug": "data",
    "name": "ShreeDesk Data",
    "category": "Data & Statistics",
    "icon": "chart",
    "status": "live",
    "url": "https://data.shreedesk.in",
    "local": "/apps/data/",
    "description": "Clean CSV files, calculate statistics and create charts.",
    "overview": "Clean a table, check a column of numbers, convert CSV to JSON or draw a bar chart. Start with a file or paste your data.",
    "uses": [
      "CSV cleaner",
      "Statistics calculator",
      "CSV to JSON converter",
      "Bar chart maker"
    ],
    "tools": [
      {
        "slug": "csv-cleaner",
        "title": "CSV cleaner",
        "desc": "Trim extra spaces, remove empty rows and find duplicate records."
      },
      {
        "slug": "statistics-calculator",
        "title": "Statistics calculator",
        "desc": "Calculate mean, median, mode, range and standard deviation."
      },
      {
        "slug": "csv-to-json",
        "title": "CSV to JSON converter",
        "desc": "Turn a CSV with headers into a formatted array of JSON records."
      },
      {
        "slug": "bar-chart-maker",
        "title": "Bar chart maker",
        "desc": "Create a bar chart from two CSV columns and save a PNG."
      }
    ],
    "article": "clean-a-spreadsheet"
  },
  {
    "slug": "play",
    "name": "ShreeDesk Play",
    "category": "Entertainment",
    "icon": "game",
    "status": "live",
    "url": "https://play.shreedesk.in",
    "local": "/apps/play/",
    "description": "Play memory, word, timing and strategy games.",
    "overview": "Play quick games of memory, words and timing. Challenge a friend on the same screen or play on your own.",
    "uses": [
      "Memory match",
      "Tic-tac-toe",
      "Word scramble",
      "Reaction time test"
    ],
    "tools": [
      {
        "slug": "memory-match",
        "title": "Memory match",
        "desc": "Flip tiles to find eight matching pairs in as few moves as possible."
      },
      {
        "slug": "tic-tac-toe",
        "title": "Tic-tac-toe",
        "desc": "Play against the computer or a friend on the same screen."
      },
      {
        "slug": "word-scramble",
        "title": "Word scramble",
        "desc": "Unscramble five words with a clue for each round."
      },
      {
        "slug": "reaction-test",
        "title": "Reaction time test",
        "desc": "Test how quickly you react to a colour change over five rounds."
      }
    ]
  },
  {
    "slug": "blog",
    "name": "ShreeDesk Blog",
    "category": "Learning",
    "icon": "book",
    "status": "live",
    "url": "https://blog.shreedesk.in",
    "local": "/apps/blog/",
    "description": "Follow six step-by-step guides to everyday tasks.",
    "overview": "Essays on privacy, AI and digital life, with step-by-step tutorials on PDFs, data, productivity and browser tools. Search by task or explore a topic.",
    "uses": [
      "Privacy is a myth. Or have we just stopped asking?",
      "The AI dilemma: a helpful assistant, or a habit we cannot drop?",
      "If the app is free, what are you paying with?",
      "Instant answers, slower understanding",
      "How to resize a photo and signature for an online form",
      "How to combine scanned pages into one PDF",
      "Why a smaller PDF can become harder to read",
      "How to keep leading zeros in CSV data",
      "When should you use the median instead of the mean?",
      "How to test a QR code before printing",
      "Turn meeting notes into an action list"
    ],
    "tools": [
      {
        "slug": "privacy-is-a-myth",
        "title": "Privacy is a myth. Or have we just stopped asking?",
        "desc": "We say privacy is dead, then lock the bathroom door. What we really mean, and what we can still protect."
      },
      {
        "slug": "the-ai-dilemma",
        "title": "The AI dilemma: a helpful assistant, or a habit we cannot drop?",
        "desc": "AI can save hours. It can also take away the practice that makes us good at our work."
      },
      {
        "slug": "free-apps",
        "title": "If the app is free, what are you paying with?",
        "desc": "Free services cost money to run. It is worth knowing where that money comes from."
      },
      {
        "slug": "slow-down",
        "title": "Instant answers, slower understanding",
        "desc": "Search gives us answers in seconds. Understanding still takes as long as it always did."
      },
      {
        "slug": "photo-signature-size",
        "title": "How to resize a photo and signature for an online form",
        "desc": "Match the pixel size and KB limit your form asks for, without uploading your picture anywhere."
      },
      {
        "slug": "combine-scans",
        "title": "How to combine scanned pages into one PDF",
        "desc": "Assemble a multi-page form in a clear reading order and catch rotated pages before you send it."
      },
      {
        "slug": "pdf-size",
        "title": "Why a smaller PDF can become harder to read",
        "desc": "Decide when to compress scans and when to keep searchable text."
      },
      {
        "slug": "csv-identifiers",
        "title": "How to keep leading zeros in CSV data",
        "desc": "Keep codes such as 0042 intact when moving a table between tools."
      },
      {
        "slug": "mean-median",
        "title": "When should you use the median instead of the mean?",
        "desc": "Use a five-value example to understand how one unusual observation changes a summary."
      },
      {
        "slug": "print-a-qr",
        "title": "How to test a QR code before printing",
        "desc": "A simple check for links, margins and scanning distance."
      },
      {
        "slug": "meeting-notes",
        "title": "Turn meeting notes into an action list",
        "desc": "A short template for making decisions and follow-ups easy to track."
      }
    ],
    "article": "organise-project-files"
  },
  {
    "slug": "labs",
    "name": "ShreeDesk Labs",
    "category": "Utilities",
    "icon": "lab",
    "status": "live",
    "url": "https://labs.shreedesk.in",
    "local": "/apps/labs/",
    "description": "Generate QR codes, resize images and convert units.",
    "overview": "Create QR codes, resize images, format JSON, check contrast or convert units. Try each utility without an account.",
    "uses": [
      "QR code generator",
      "Photo & Signature Resizer in KB",
      "Video Toolkit: Trim, Crop to 9:16, Compress, Extract Audio",
      "Image resizer",
      "JSON formatter and validator",
      "Colour contrast checker",
      "Unit converter"
    ],
    "tools": [
      {
        "slug": "qr-code-generator",
        "title": "QR code generator",
        "desc": "Make a downloadable QR code for a link or plain text."
      },
      {
        "slug": "photo-signature-resizer",
        "title": "Photo & Signature Resizer in KB",
        "desc": "Resize a photo or signature to the pixel size and KB limit your form asks for."
      },
      {
        "slug": "video-toolkit",
        "title": "Video Toolkit: Trim, Crop to 9:16, Compress, Extract Audio",
        "desc": "Trim your own video, crop it for Reels and Shorts, reduce its size or save the audio."
      },
      {
        "slug": "image-resizer",
        "title": "Image resizer",
        "desc": "Resize a JPEG, PNG or WebP image and export a new copy."
      },
      {
        "slug": "json-formatter",
        "title": "JSON formatter and validator",
        "desc": "Validate, indent or minify a JSON document and save it as a file."
      },
      {
        "slug": "contrast-checker",
        "title": "Colour contrast checker",
        "desc": "Compare foreground and background colours with a live preview."
      },
      {
        "slug": "unit-converter",
        "title": "Unit converter",
        "desc": "Convert length, mass, area, temperature and digital storage units."
      }
    ]
  }
]
export const productPath = (p: Product) => '/products/' + p.slug
export const categories = [...new Set(products.map((p) => p.category))]
