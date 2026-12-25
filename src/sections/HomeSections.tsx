import { useState } from 'react'
import { Link } from 'react-router'
import { LazyMotion, domAnimation, useReducedMotion } from 'framer-motion'
import * as m from 'framer-motion/m'
import {
  Accessibility,
  ArrowUpRight,
  Clock3,
  LayoutGrid,
  LockKeyhole,
  Mail,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { Action, SectionTitle } from '../components/UI.tsx'
import { site } from '../config/site.ts'
import { products } from '../data/products.ts'
import { highlights, updates } from '../data/sections.ts'

const launcherTabs = [
  {
    id: 'popular',
    label: 'Popular',
    tools: [
      {
        title: 'Photo, Signature & Image Resizer',
        meta: 'Labs · KB, DPI & Batch',
        href: '/apps/labs/photo-signature-resizer/',
      },
      {
        title: 'Video Editor + Auto-Captions',
        meta: 'Labs · Trim & WAV Audio',
        href: '/apps/labs/video-toolkit/',
      },
      {
        title: 'Merge PDF files',
        meta: 'PDFMaster · Lossless',
        href: '/apps/pdf/merge-pdf/',
      },
      {
        title: 'CSV cleaner',
        meta: 'Data · Profile & Dedupe',
        href: '/apps/data/csv-cleaner/',
      },
      {
        title: 'Document editor',
        meta: 'Office · Rich & Markdown',
        href: '/apps/office/document-editor/',
      },
      {
        title: '2048 Slide',
        meta: 'Play · Strategy',
        href: '/apps/play/2048/',
      },
    ],
  },
  {
    id: 'pdf-docs',
    label: 'PDF & Docs',
    tools: [
      {
        title: 'Merge PDF files',
        meta: 'PDFMaster',
        href: '/apps/pdf/merge-pdf/',
      },
      {
        title: 'JPG, PNG & WebP to PDF',
        meta: 'PDFMaster',
        href: '/apps/pdf/images-to-pdf/',
      },
      {
        title: 'PDF to JPG, PNG & WebP',
        meta: 'PDFMaster',
        href: '/apps/pdf/pdf-to-jpg/',
      },
      {
        title: 'Compress a scanned PDF',
        meta: 'PDFMaster',
        href: '/apps/pdf/compress-pdf/',
      },
      {
        title: 'Document editor',
        meta: 'Office',
        href: '/apps/office/document-editor/',
      },
      {
        title: 'Word and character counter',
        meta: 'Office',
        href: '/apps/office/word-counter/',
      },
    ],
  },
  {
    id: 'media',
    label: 'Images & Video',
    tools: [
      {
        title: 'Photo, Signature & Image Resizer',
        meta: 'KB, DPI & Combine',
        href: '/apps/labs/photo-signature-resizer/',
      },
      {
        title: 'Video Editor + Auto-Captions',
        meta: 'Waveform & WAV',
        href: '/apps/labs/video-toolkit/',
      },
      {
        title: 'QR code generator',
        meta: 'PNG & SVG',
        href: '/apps/labs/qr-code-generator/',
      },
      {
        title: 'Colour contrast checker',
        meta: 'WCAG AA / AAA',
        href: '/apps/labs/contrast-checker/',
      },
    ],
  },
  {
    id: 'data',
    label: 'Data & Stats',
    tools: [
      {
        title: 'CSV cleaner',
        meta: 'Column Profiler',
        href: '/apps/data/csv-cleaner/',
      },
      {
        title: 'Statistics calculator',
        meta: 'IQR & Histogram',
        href: '/apps/data/statistics-calculator/',
      },
      {
        title: 'CSV to JSON converter',
        meta: 'NDJSON & Two-Way',
        href: '/apps/data/csv-to-json/',
      },
      {
        title: 'Bar chart maker',
        meta: 'PNG & Vector SVG',
        href: '/apps/data/bar-chart-maker/',
      },
      {
        title: 'CSV spreadsheet editor',
        meta: 'Keyboard Grid',
        href: '/apps/office/spreadsheet-editor/',
      },
      {
        title: 'JSON formatter and validator',
        meta: 'Indent & Minify',
        href: '/apps/labs/json-formatter/',
      },
    ],
  },
  {
    id: 'play',
    label: 'Play',
    tools: [
      {
        title: 'Typing Test Studio',
        meta: 'EN · हिन्दी · SSC · CPCT · RRB',
        href: '/apps/play/typing-test/',
      },
      {
        title: '2048 Slide',
        meta: 'Undo & Endless',
        href: '/apps/play/2048/',
      },
      {
        title: 'Memory match',
        meta: '4×3, 4×4 & 6×4',
        href: '/apps/play/memory-match/',
      },
      {
        title: 'Tic-tac-toe',
        meta: 'Unbeatable Minimax',
        href: '/apps/play/tic-tac-toe/',
      },
      {
        title: 'Word scramble',
        meta: '60+ Words & Streaks',
        href: '/apps/play/word-scramble/',
      },
      {
        title: 'Reaction time test',
        meta: '5-Round Chart',
        href: '/apps/play/reaction-test/',
      },
    ],
  },
] as const

const totalToolCount = products
  .filter((p) => p.slug !== 'blog')
  .reduce((sum, p) => sum + p.tools.length, 0)

export function QuickLauncher() {
  const [activeId, setActiveId] = useState<string>(launcherTabs[0].id)
  const current = launcherTabs.find((t) => t.id === activeId) ?? launcherTabs[0]

  return (
    <section className="wrap launcher" aria-label="Quick tool launcher">
      <div className="launcher-head">
        <div className="launcher-title">
          <h2>Quick Tool Launcher</h2>
          <span className="status live">
            <Sparkles size={14} />
            {totalToolCount} live tools &amp; games
          </span>
        </div>
        <div className="filters launcher-tabs" role="tablist" aria-label="Tool categories">
          {launcherTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === current.id}
              aria-pressed={tab.id === current.id}
              onClick={() => setActiveId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="launcher-grid" role="tabpanel" aria-label={current.label}>
        {current.tools.map((tool) => (
          <Link key={tool.href + tool.title} className="launcher-item" to={tool.href} reloadDocument>
            <div>
              <strong>{tool.title}</strong>
              <span>{tool.meta}</span>
            </div>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  return (
    <section className="hero">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="tagline">
            {site.tagline.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </p>
          <h1>
            One Brand.
            <br />
            <span>Multiple Possibilities.</span>
          </h1>
          <p className="hero-description">{site.description}</p>
          <div className="actions">
            <Action to="/products">
              <LayoutGrid size={18} />
              Explore Products
            </Action>
            <Action secondary to="/about">
              Discover ShreeDesk
            </Action>
          </div>
        </div>
        <LazyMotion features={domAnimation}>
          <m.div
            className="hero-art"
            initial={false}
            animate={{ y: 0 }}
            transition={{ duration: 0.55 }}
            whileHover={reduce ? {} : { y: -5 }}
          >
            <img
              width="640"
              height="468"
              src="/images/ecosystem.svg"
              fetchPriority="high"
              alt="The six product icons connected to the ShreeDesk hub"
            />
          </m.div>
        </LazyMotion>
      </div>
    </section>
  )
}
const symbols = [Accessibility, Clock3, LayoutGrid, LockKeyhole, RefreshCw]
export function Why() {
  return (
    <section id="why" tabIndex={-1} className="tinted">
      <div className="wrap why band">
        <div>
          <h2>Why ShreeDesk?</h2>
          <p>
            Sometimes you need a single page from a PDF. Other days, you need to make sense of a
            spreadsheet. ShreeDesk brings those tasks together in one directory, with a clear purpose for
            each tool.
          </p>
          <Link className="text-link" to="/solutions">
            Explore solutions
          </Link>
        </div>
        <div className="highlights">
          {highlights.map(([title, text], i) => {
            const Icon = symbols[i] ?? LayoutGrid
            return (
              <details key={title} name="highlights" open={i === 0}>
                <summary>
                  <Icon size={21} />
                  {title}
                </summary>
                <p>{text}</p>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
export function Updates() {
  return (
    <section id="updates" tabIndex={-1} className="wrap band">
      <SectionTitle>Latest Updates</SectionTitle>
      <div className="grid-cards">
        {updates.map((item) => (
          <Link
            className="card"
            key={item.path}
            to={item.path}
            reloadDocument={item.path.startsWith('/apps/')}
          >
            <span className="kicker">{item.label}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Newsletter() {
  return (
    <section className="wrap devbox" id="newsletter" tabIndex={-1}>
      <img className="devphoto" src="/developer.webp" alt="Abhishek Raj Shrivastava" />
      <div>
        <p className="kicker">Developer</p>
        <h2>Abhishek Raj Shrivastava</h2>
        <a className="text-link" href={'mailto:' + site.email}>
          {site.email}
        </a>
      </div>
      <Action to="/contact">
        <Mail size={18} />
        Send feedback
      </Action>
    </section>
  )
}
