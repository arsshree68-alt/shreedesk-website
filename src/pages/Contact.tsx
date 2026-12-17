import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { Button, PageHeader, wrap } from '../components/ui';
import { site } from '../config/site';
import { useSeo } from '../hooks/useSeo';

type Values = { name: string; email: string; subject: string; message: string };

const fields: { key: keyof Values; label: string; type?: string; rows?: number }[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'subject', label: 'Subject' },
  { key: 'message', label: 'Message', rows: 6 },
];

const validate = (v: Values) => {
  const e: Partial<Values> = {};
  if (v.name.trim().length < 2) e.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.subject.trim().length < 3) e.subject = 'Enter a subject of at least 3 characters.';
  if (v.message.trim().length < 10) e.message = 'Write a message of at least 10 characters.';
  return e;
};

export default function Contact() {
  useSeo('Contact', 'Get in touch with ShreeDesk by email.');
  const [v, setV] = useState<Values>({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [opened, setOpened] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(v);
    setErrors(found);
    setOpened(false);
    if (Object.keys(found).length) return;
    const body = `${v.message.trim()}\n\n${v.name.trim()} (${v.email.trim()})`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(v.subject.trim())}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <>
      <PageHeader title="Contact" text="Questions, feedback or ideas? Write to us." />
      <div className={`${wrap} grid gap-12 py-14 md:grid-cols-[2fr_1fr]`}>
        <form onSubmit={submit} noValidate className="space-y-5">
          {fields.map(({ key, label, type = 'text', rows }) => {
            const id = `c-${key}`;
            const err = errors[key];
            const common = {
              id,
              value: v[key],
              'aria-invalid': !!err,
              'aria-describedby': err ? `${id}-err` : undefined,
              className: `mt-1 w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-600 ${err ? 'border-red-500' : 'border-slate-300'}`,
              onChange: (ev: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [key]: ev.target.value }),
            };
            return (
              <div key={key}>
                <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
                {rows ? <textarea rows={rows} {...common} /> : <input type={type} {...common} />}
                {err && <p id={`${id}-err`} className="mt-1 text-sm text-red-600">{err}</p>}
              </div>
            );
          })}
          <Button type="submit">Open in email app</Button>
          {opened && (
            <p role="status" className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
              Your email app should open with the message filled in. This website has no mail backend, so nothing is sent until you send it from your email app.
            </p>
          )}
        </form>
        <aside className="h-fit rounded-2xl border border-slate-200 p-6">
          <Mail className="text-brand-700" size={22} aria-hidden />
          <h2 className="mt-3 font-semibold text-ink">Prefer to write directly?</h2>
          <a href={`mailto:${site.email}`} className="mt-2 inline-block text-sm text-brand-700 hover:underline">{site.email}</a>
        </aside>
      </div>
    </>
  );
}
