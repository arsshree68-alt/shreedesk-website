import { Link } from 'react-router'
import { LazyMotion, domAnimation, useReducedMotion } from 'framer-motion'
import * as m from 'framer-motion/m'
import { Accessibility, Clock3, LayoutGrid, LockKeyhole, RefreshCw, Mail } from 'lucide-react'
import { Action, SectionTitle } from '../components/UI.tsx'
import { site } from '../config/site.ts'
import { highlights, updates } from '../data/sections.ts'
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
          <Link className="card" key={item.path} to={item.path}>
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
  return <section className="wrap devbox" id="newsletter" tabIndex={-1}>
    <img className="devphoto" src="/developer.webp" alt="Abhishek Raj Shrivastava" />
    <div><p className="kicker">Developer</p><h2>Abhishek Raj Shrivastava</h2>
    <a className="text-link" href={'mailto:'+site.email}>{site.email}</a></div>
    <Action to="/contact"><Mail size={18}/>Send feedback</Action>
  </section>
}
