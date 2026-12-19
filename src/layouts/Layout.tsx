import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Menu, Search, X } from 'lucide-react'
import { navigation, legal, site } from '../config/site.ts'
import { products, productPath } from '../data/products.ts'
import { httpsUrl } from '../lib/search.ts'
import { usePage } from '../hooks/usePage.ts'
import { Brand } from '../components/UI.tsx'
import { SiteSearch } from '../components/Search.tsx'
function Navigation({ close, mobile = false }: { close: () => void; mobile?: boolean }) {
  return (
    <nav
      aria-label={mobile ? 'Mobile' : 'Main'}
      id={mobile ? 'mobile-nav' : undefined}
      className={mobile ? 'mobile-nav' : 'desktop-nav'}
    >
      {navigation.map(([label, path]) => (
        <NavLink key={path} to={path} end={path === '/'} onClick={close}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
function Header() {
  const [open, setOpen] = useState(false),
    [searching, setSearching] = useState(false),
    toggle = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
    setSearching(false)
  }, [location.key])
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (site.features.searchShortcut && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(false)
        setSearching(true)
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [open])
  return (
    <header
      className="masthead"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap header-row">
        <Brand />
        <Navigation close={() => setOpen(false)} />
        <div className="flex items-center gap-2">
          <button
            className="search-trigger"
            aria-label="Search ShreeDesk"
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(false)
              setSearching(true)
            }}
          >
            <Search size={20} />
            <span>Search</span>
            {site.features.searchShortcut && <kbd>Ctrl K</kbd>}
          </button>
          <button
            className="icon-button toggle"
            ref={toggle}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls={open ? 'mobile-nav' : undefined}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <Navigation mobile close={() => setOpen(false)} />}
      {searching && <SiteSearch close={() => setSearching(false)} />}
    </header>
  )
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>Digital tools and practical guides for documents, data and everyday work.</p>
            <Link className="footer-email" to="/contact">
              {site.email}
            </Link>
            {!site.emailConfirmed && <small className="block">Proposed contact address</small>}
            {site.socials
              .filter((s) => httpsUrl(s.url))
              .map((s) => (
                <a
                  className="block mt-3"
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.label}
                </a>
              ))}
          </div>
          <nav aria-label="Product list">
            <h2>Products</h2>
            {products.map((p) => (
              <Link key={p.slug} to={productPath(p)}>
                {p.name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Company">
            <h2>Company</h2>
            {navigation.slice(2).map(([name, path]) => (
              <Link key={path} to={path}>
                {name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Legal">
            <h2>Legal</h2>
            {legal.map(([name, path]) => (
              <Link key={path} to={path}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="copyright">
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {site.name}. Developed by Abhishek Raj Shrivastava.
        </div>
      </div>
    </footer>
  )
}
export function Layout() {
  usePage()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
