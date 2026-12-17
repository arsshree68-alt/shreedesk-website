import { Button, wrap } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

export default function NotFound() {
  useSeo('Page not found', 'The page you are looking for does not exist.');
  return (
    <div className={`${wrap} py-24 text-center`}>
      <h1 className="text-4xl font-semibold text-ink">Page not found</h1>
      <p className="mt-4 text-slate-600">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Button to="/">Go to the homepage</Button>
        <Button to="/products" variant="secondary">Browse products</Button>
      </div>
    </div>
  );
}
