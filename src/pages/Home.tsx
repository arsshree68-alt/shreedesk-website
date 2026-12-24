import { Hero, Why, Updates, Newsletter } from '../sections/HomeSections.tsx'
import { SectionTitle } from '../components/UI.tsx'
import { ProductCard } from '../components/Cards.tsx'
import { products } from '../data/products.ts'
import { site } from '../config/site.ts'
export function Home() {
  return (
    <>
      <Hero />
      <nav className="wrap quick" aria-label="Popular tools">
        <h2>Popular tools</h2>
        <a className="button secondary" href="https://labs.shreedesk.in/photo-signature-resizer/">Resize photo or signature</a>
        <a className="button secondary" href="https://pdf.shreedesk.in">Merge or compress PDF</a>
        <a className="button secondary" href="https://data.shreedesk.in/csv-cleaner/">Clean a CSV file</a>
        <a className="button secondary" href="https://office.shreedesk.in/word-counter/">Count words</a>
      </nav>
      <section className="wrap band product-section" id="products" tabIndex={-1}>
        <SectionTitle link="/products" label="View all products">
          Our Products
        </SectionTitle>
        <div className="grid-cards">
          {products.slice(0, 6).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
      <Why />
      {site.features.latestUpdates && <Updates />}
      {site.features.newsletter && <Newsletter />}
    </>
  )
}
