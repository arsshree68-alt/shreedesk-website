import { useRef, useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Search, X, PanelsTopLeft, LayoutGrid, BookOpen, Layers, Compass } from 'lucide-react'
import { searchIndex } from '../lib/routes.ts'
import { search } from '../lib/search.ts'
const icons = {
  Page: PanelsTopLeft,
  Section: Layers,
  Product: LayoutGrid,
  Article: BookOpen,
  Solution: Compass,
}
export function SiteSearch({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState(''),
    navigate = useNavigate()
  const results = q.trim() ? search(searchIndex, q) : searchIndex.filter((i) => i.kind === 'Product')
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    input.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
      el.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label="Search ShreeDesk"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      onKeyDown={(e) => {
        if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
        e.preventDefault()
        const items = [input.current!, ...dialog.current!.querySelectorAll('a')]
        const current = items.findIndex((i) => i === document.activeElement)
        items[(current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
      }}
    >
      <div>
        <form
          className="dialog-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (results[0]) {
              if (results[0].path.startsWith('/apps/')) window.location.assign(results[0].path)
              else navigate(results[0].path)
              close()
            }
          }}
        >
          <Search size={22} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={120}
            autoComplete="off"
            aria-label="Search ShreeDesk"
            placeholder="Search products, articles and pages"
          />
          <button type="button" aria-label="Close search" className="icon-button" onClick={close}>
            <X size={20} />
          </button>
        </form>
        <div className="results" key={q}>
          <p role="status">
            {q.trim()
              ? results.length + (results.length === 1 ? ' result' : ' results')
              : 'Explore products'}
          </p>
          {results.map((item) => {
            const Icon = icons[item.kind]
            return (
              <Link reloadDocument={item.path.startsWith('/apps/')} key={item.path} to={item.path} onClick={close}>
                <Icon size={19} />
                <span>{item.label}</span>
                <small>{item.kind}</small>
              </Link>
            )
          })}
          {!results.length && <div className="p-4">No matches. Try “PDF”, “data” or “QR code”.</div>}
        </div>
      </div>
    </dialog>
  )
}
