import { Hero, QuickLauncher, Why, Updates, Newsletter } from '../sections/HomeSections.tsx'
import { SectionTitle } from '../components/UI.tsx'
import { ProductCard } from '../components/Cards.tsx'
import { products } from '../data/products.ts'
import { site } from '../config/site.ts'
export function Home() {
  return (
    <>
      <Hero />
      <QuickLauncher />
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
