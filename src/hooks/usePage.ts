import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { pageInfo, pageTitle } from '../lib/routes.ts'
import { site } from '../config/site.ts'
export function usePage() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const p = pageInfo(pathname),
      canonical = site.origin + p.path
    document.title = pageTitle(p)
    const meta = {
      'og:title': document.title,
      'og:description': p.description,
      'og:url': canonical,
      'og:type': p.article ? 'article' : 'website',
      description: p.description,
      robots: p.noindex ? 'noindex, follow' : 'index, follow',
    }
    for (const [key, value] of Object.entries(meta))
      document.head
        .querySelector('meta[' + (key.includes(':') ? 'property' : 'name') + '="' + key + '"]')
        ?.setAttribute('content', value)
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
    const frame = requestAnimationFrame(() => {
      const el = hash && document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ block: 'start' })
        el.focus({ preventScroll: true })
      } else {
        window.scrollTo(0, 0)
        document.getElementById('main')?.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
}
