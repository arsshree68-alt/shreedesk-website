import { wrap } from '../components/ui';
import { legal } from '../data/legal';
import { useSeo } from '../hooks/useSeo';

export default function Legal({ doc }: { doc: 'privacy' | 'terms' }) {
  const d = legal[doc];
  useSeo(d.title, d.intro);
  return (
    <div className={`${wrap} max-w-3xl py-14`}>
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{d.title}</h1>
      <p className="mt-4 text-slate-600">{d.intro}</p>
      {d.sections.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-xl font-semibold text-ink">{s.h}</h2>
          <p className="mt-2 text-slate-600">{s.p}</p>
        </section>
      ))}
    </div>
  );
}
