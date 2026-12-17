import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../config/site';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Sets the title, description, Open Graph tags and canonical URL for the current page. */
export function useSeo(title: string, description: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    const full = title === site.name ? `${site.name} | ${site.tagline}` : `${title} | ${site.name}`;
    const url = site.url + (pathname.length > 1 ? pathname.replace(/\/$/, '') : '/');
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }, [title, description, pathname]);
}
