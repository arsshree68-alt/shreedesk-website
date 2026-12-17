import { Button, PageHeader, Section } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

const blocks = [
  { id: 'what', title: 'What is ShreeDesk?', text: 'ShreeDesk is a digital product ecosystem: a growing family of online tools, productivity applications, data utilities and educational resources connected through one brand.' },
  { id: 'vision', title: 'Our vision', text: 'To make useful technology simple and accessible, so students, teachers, office professionals, researchers and small businesses can finish everyday digital work without friction.' },
  { id: 'approach', title: 'Our approach', text: 'Each product is an independent application that does one job well. This website helps people discover them, and lists every product honestly: anything not yet released is marked Coming Soon.' },
  { id: 'ecosystem', title: 'Our product ecosystem', text: 'The planned ecosystem covers productivity, PDF and document tools, data and statistics, entertainment, learning and experimental projects.' },
];

const roadmap = [
  ['Foundation', 'Main website and product directory.'],
  ['First releases', 'Independent applications launched on their own subdomains.'],
  ['Growth', 'Blog content management, newsletter and analytics integrations.'],
  ['Exploration', 'Accounts, multilingual support, installable apps and AI-powered tools are being considered.'],
];

export default function About() {
  useSeo('About ShreeDesk', 'Learn about ShreeDesk: our vision, approach, product ecosystem and roadmap.');
  return (
    <>
      <PageHeader title="About ShreeDesk" text="One brand, multiple possibilities." />
      {blocks.map((b, i) => (
        <Section key={b.id} id={b.id} className={`!py-10 ${i === 0 ? '' : 'border-t border-slate-200'}`}>
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-ink">{b.title}</h2>
            <p className="mt-3 text-lg text-slate-600">{b.text}</p>
          </div>
        </Section>
      ))}
      <Section id="roadmap" className="border-t border-slate-200 !py-10">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-ink">Future roadmap</h2>
          <p className="mt-3 text-slate-600">Planned phases, subject to change.</p>
          <ol className="mt-6 space-y-4">
            {roadmap.map(([t, d]) => (
              <li key={t} className="border-l-2 border-brand-600 pl-4">
                <h3 className="font-semibold text-ink">{t}</h3>
                <p className="text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8"><Button to="/products">See the products</Button></div>
        </div>
      </Section>
    </>
  );
}
