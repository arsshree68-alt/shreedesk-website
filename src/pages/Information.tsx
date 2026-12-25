import { Link } from 'react-router'
import { Action, Intro } from '../components/UI.tsx'
import { products, productPath } from '../data/products.ts'
import { articles, articlePath } from '../data/articles.ts'
import { solutions } from '../data/sections.ts'
export function Solutions() {
  return (
    <div className="wrap page">
      <Intro
        title="Solutions"
        text="Choose a task for a short checklist, a guide and related tools."
      />
      <div className="solution-list">
        {solutions.map((s) => {
          const guide = articles.find((a) => a.slug === s.guide)
          return (
            <section key={s.slug} className="solution" id={s.slug} tabIndex={-1}>
              <div>
                <h2>{s.title}</h2>
                <p>{s.intro}</p>
                <ol>
                  {s.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div>
                {guide && (
                  <>
                    <h3>Guide</h3>
                    <Link to={articlePath(guide)} className="text-link">
                      {guide.title}
                    </Link>
                  </>
                )}
                <h3>Related products</h3>
                <div className="flex flex-wrap gap-2">
                  {products
                    .filter((p) => s.tools.includes(p.slug))
                    .map((p) => (
                      <Link key={p.slug} className="chip" to={productPath(p)}>
                        {p.name}
                      </Link>
                    ))}
                </div>
                {s.quickTools?.length ? (
                  <>
                    <h3>Open a tool directly</h3>
                    <div className="flex flex-wrap gap-2">
                      {s.quickTools.map((qt) => (
                        <Link key={qt.href} className="chip chip-tool" to={qt.href} reloadDocument>
                          {qt.label} ↗
                        </Link>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
export function About() {
  return (
    <div className="wrap page">
      <div className="about-hero">
        <Intro
          title="About ShreeDesk"
          text="ShreeDesk is a home for independent digital tools, educational resources and browser experiences. It brings them together in one searchable directory."
        />
        <img src="/images/ecosystem.svg" width="640" height="468" alt="" />
      </div>
      <div className="about-sections">
        <section>
          <h2>Our vision</h2>
          <p>
            A student preparing an assignment and an office team reviewing a report often face similar
            problems. We want practical tools for those tasks to be easy to find and understand.
          </p>
        </section>
        <section>
          <h2>Our approach</h2>
          <p>
            Start with a familiar task. Use clear language, keep controls easy to reach and explain how each tool processes your files. Each application can change independently.
          </p>
        </section>
        <section>
          <h2>Our product ecosystem</h2>
          <p>
            The directory covers documents, PDFs, data, games, learning and experiments. Every product
            has a page explaining its purpose and available tools.
          </p>
          <Link className="text-link" to="/products">
            Browse products
          </Link>
        </section>
        <section id="roadmap" tabIndex={-1}>
          <img className="devphoto" src="/developer.webp" alt="Abhishek Raj Shrivastava" />
          <h2>Abhishek Raj Shrivastava</h2><p>Developer of ShreeDesk. For questions or feedback, email <a className="text-link" href="mailto:shreedesk.ars@gmail.com">shreedesk.ars@gmail.com</a>.</p>
          <Link className="text-link" to="/contact">
            Share a suggestion
          </Link>
        </section>
      </div>
    </div>
  )
}
const privacy = [
  [
    'Browsing and search',
    'This policy covers the ShreeDesk directory and its blog. Site search, product filters and article search run in your browser. This version does not send those terms to a search service or include third-party analytics or advertising scripts.',
  ],
  [
    'Hosting',
    'The hosting provider receives requests for pages and assets. Those requests can include your IP address, browser details and requested path. The provider may process access logs to operate and maintain the service.',
  ],
  [
    'Email drafts',
    'The contact form prepares text on your device. Opening an email draft passes its content to your email application. Copying a draft puts it on your clipboard. If you choose to send an email, the email providers and the recipient will receive the information you send. Avoid including sensitive documents or personal identifiers.',
  ],
  ['Local processing', 'Tool files stay on your device. Tasks are kept in browser storage until removed or cleared. Download your work before closing the page.'],
  [
    'Other applications',
    'A separate product or external website may process information differently. Check its current privacy notice before using it. This page will be updated when the directory changes how it handles information.',
  ],
] as const
const terms = [
  [
    'Using the site',
    'ShreeDesk provides a directory, product descriptions and learning material. You may browse the website and use the guides for your own work. Use the website lawfully and avoid disrupting access for others.',
  ],
  [
    'Product availability',
    'Features and availability can change. File processing depends on browser capabilities and device memory. Keep original copies of your documents.',
  ],
  [
    'Learning materials',
    'Blog examples illustrate general techniques. Check your results before relying on them, and keep a backup of important files.',
  ],
  [
    'Content and links',
    'Names, branding and content belong to their respective owners. Use of this website does not transfer ownership. Third-party websites and applications are governed by their own terms.',
  ],
  [
    'Changes',
    'These terms may be revised as the website develops. Review the current version when using new services.',
  ],
] as const
export function Legal({ termsPage = false }: { termsPage?: boolean }) {
  return (
    <article className="wrap page narrow prose">
      <h1>{termsPage ? 'Terms and Conditions' : 'Privacy Policy'}</h1>
      {(termsPage ? terms : privacy).map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section>
        <h2>Questions</h2>
        <p>
          Visit the{' '}
          <Link className="text-link" to="/contact">
            contact page
          </Link>{' '}
          for the current email options.
        </p>
      </section>
    </article>
  )
}
export function NotFound() {
  return (
    <div className="wrap page text-center missing">
      <span className="kicker">404</span>
      <Intro
        title="Page not found"
        text="The address may have changed. Try searching ShreeDesk or go back to the homepage."
      />
      <div className="actions justify-center">
        <Action to="/">Back to home</Action>
        <Action to="/products" secondary>
          Explore Products
        </Action>
      </div>
    </div>
  )
}
