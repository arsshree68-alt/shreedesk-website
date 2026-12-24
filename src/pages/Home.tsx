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
        <h2>आज क्या करना है?</h2>
        <a className="button secondary" href="https://labs.shreedesk.in/photo-signature-resizer/">फोटो / साइन का KB घटाएँ</a>
        <a className="button secondary" href="https://pdf.shreedesk.in">PDF जोड़ें या compress करें</a>
        <a className="button secondary" href="https://data.shreedesk.in/csv-cleaner/">CSV साफ करें</a>
        <a className="button secondary" href="https://office.shreedesk.in/word-counter/">शब्द गिनें</a>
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
