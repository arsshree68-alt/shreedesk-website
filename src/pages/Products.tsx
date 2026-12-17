import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { FilterBar, PageHeader, wrap } from '../components/ui';
import { categories, products } from '../data/products';
import { useSeo } from '../hooks/useSeo';
import { matches } from '../lib/search';

export default function Products() {
  useSeo('Products', 'Browse the ShreeDesk product directory: productivity, PDF, data, entertainment, learning and experimental tools, with availability status.');
  const [params, setParams] = useSearchParams();
  const [cat, setCat] = useState('All');
  const q = params.get('q') ?? '';
  const list = products.filter((p) => (cat === 'All' || p.category === cat) && matches(q, p.name, p.description, p.category));
  return (
    <>
      <PageHeader title="Products" text="Every product in the ShreeDesk ecosystem and its current status. Products marked Coming Soon are planned and not yet available." />
      <div className={`${wrap} py-12`}>
        <FilterBar query={q} onQuery={(v) => setParams(v ? { q: v } : {}, { replace: true })} label="Search products" options={['All', ...categories]} value={cat} onChange={setCat} />
        <h2 className="sr-only">Product directory</h2>
        <p className="mt-6 text-sm text-slate-500" aria-live="polite">{list.length} of {products.length} products</p>
        {list.length ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <p className="mt-6 text-slate-600">No products match your search. Try a different word or choose All.</p>
        )}
      </div>
    </>
  );
}
