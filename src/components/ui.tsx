import type { ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Search,
  X,

  FileText,
  ChartNoAxesColumn,
  BookOpen,
  FlaskConical,
  Gamepad2,
  CircleCheck,
} from 'lucide-react'
import { site } from '../config/site.ts'
import type { Product } from '../types/content.ts'
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label={site.name + ' home'}>
      <span className="logocrop"><img src="/logo.webp" alt="" /></span>
      {site.name}
    </Link>
  )
}
export function Action({
  to,
  children,
  secondary = false,
}: {
  to: string
  children: ReactNode
  secondary?: boolean
}) {
  return (
    <Link to={to} className={'button ' + (secondary ? 'secondary' : 'primary')}>
      {children}
    </Link>
  )
}
export function SectionTitle({
  children,
  link,
  label,
}: {
  children: ReactNode
  link?: string
  label?: string
}) {
  return (
    <div className="section-title flex items-center justify-between gap-4">
      <h2>{children}</h2>
      {link && (
        <Link to={link} className="text-link">
          {label}
        </Link>
      )}
    </div>
  )
}
export function Intro({ title, text }: { title: string; text: string }) {
  return (
    <div className="intro">
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}
const icons = {
  document: FileText,
  pdf: FileText,
  chart: ChartNoAxesColumn,
  game: Gamepad2,
  book: BookOpen,
  lab: FlaskConical,
}
export function ProductMark({ icon }: { icon: Product['icon'] }) {
  const Icon = icons[icon]
  return (
    <span className={'mark ' + icon} aria-hidden="true">
      {icon === 'pdf' ? (
        <svg
          viewBox="0 0 32 36"
          width="29"
          height="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinejoin="round"
        >
          <path d="M6 19V5Q6 2 9 2H20L27 9V19M20 2V10H27M6 31Q6 34 9 34H24Q27 34 27 31" />
          <path
            d="M3 28V20H6C10 20 10 25 6 25H3M13 20V28H15C21 28 21 20 15 20ZM23 28V20H29M23 24H28"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <Icon size={30} strokeWidth={icon === 'chart' ? 3.5 : 2} />
      )}
    </span>
  )
}
export function Status({ product }: { product: Product }) {
  return (
    <span className="status live" title={product.name}>
      <CircleCheck size={14} />
      Available
    </span>
  )
}
export function SearchField({
  label,
  value,
  change,
}: {
  label: string
  value: string
  change: (q: string) => void
}) {
  return (
    <div className="search-field">
      <Search size={20} />
      <input
        aria-label={label}
        placeholder={label}
        maxLength={120}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      {value && (
        <button aria-label="Clear search" onClick={() => change('')}>
          <X size={18} />
        </button>
      )}
    </div>
  )
}
