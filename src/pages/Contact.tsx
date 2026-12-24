import { useEffect, useState, type FormEvent } from 'react'
import { Mail, Copy } from 'lucide-react'
import { site } from '../config/site.ts'
import { Intro } from '../components/UI.tsx'
import {
  fields,
  fieldNames,
  emailBody,
  mailto,
  validate,
  type Draft,
  type Errors,
} from '../lib/contact.ts'
export function Contact() {
  const [ready, setReady] = useState(false),
    [errors, setErrors] = useState<Errors>({}),
    [message, setMessage] = useState(''),
    [copy, setCopy] = useState('')
  useEffect(() => setReady(true), [])
  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const draft = Object.fromEntries(new FormData(e.currentTarget)) as Draft
    const problems = validate(draft)
    setErrors(problems)
    const first = fieldNames.find((k) => problems[k])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    if ((e.nativeEvent as SubmitEvent).submitter?.id === 'copy') {
      const text = draft.subject.trim() + '\n\n' + emailBody(draft)
      function manual() {
        setCopy(text)
        setMessage('Select and copy your draft below.')
      }
      if (!navigator.clipboard) {
        manual()
        return
      }
      navigator.clipboard
        .writeText(text)
        .then(() => setMessage('Draft copied. You can paste it into your email app.'), manual)
      return
    }
    setMessage('Send from your email app when ready. If it didn’t open, use Copy draft.')
    window.location.href = mailto(site.email, draft)
  }
  return (
    <div className="wrap page contact">
      <div>
        <Intro
          title="Contact ShreeDesk"
          text="Have a question or an idea for a tool? Prepare a draft here and send it from your email app."
        />
        <a className="text-link inline-flex items-center gap-2" href={'mailto:' + site.email}>
          <Mail size={20} />
          {site.email}
        </a>
        <p><a className="text-link" href="https://www.instagram.com/shree_desk/" target="_blank" rel="noopener noreferrer">Follow ShreeDesk on Instagram: @shree_desk</a></p>
        {!site.emailConfirmed && (
          <p className="notice">This is a placeholder address. Delivery is unconfirmed.</p>
        )}
        <p className="subtle">
          This form does not send or store messages. Leave out sensitive information.
        </p>
      </div>
      <form
        onSubmit={prepare}
        noValidate
        className="card contact-card"
        onInput={(e) => {
          const key = (e.target as HTMLInputElement).name
          setErrors((prev) => ({ ...prev, [key]: undefined }))
          setMessage('')
          setCopy('')
        }}
      >
        {fieldNames.map((key) => {
          const options = {
            id: key,
            name: key,
            required: true,
            maxLength: fields[key].max,
            'aria-invalid': !!errors[key],
            'aria-describedby': errors[key] ? key + '-error' : undefined,
          }
          return (
            <div key={key}>
              <label htmlFor={key}>{fields[key].label}</label>
              {key === 'message' ? (
                <textarea {...options} rows={5} />
              ) : (
                <input
                  {...options}
                  type={key === 'email' ? 'email' : 'text'}
                  autoComplete={key === 'subject' ? 'off' : key}
                />
              )}
              {errors[key] && (
                <small id={key + '-error'} role="alert" className="error">
                  {errors[key]}
                </small>
              )}
            </div>
          )
        })}
        <div className="actions">
          <button disabled={!ready} className="button primary" type="submit">
            <Mail size={18} />
            Open email app
          </button>
          <button disabled={!ready} className="button secondary" type="submit" id="copy">
            <Copy size={18} />
            Copy draft
          </button>
        </div>
        <div role="status" className="subtle empty:hidden">
          {message}
        </div>
        {copy && (
          <textarea
            readOnly
            aria-label="Your email draft"
            onFocus={(e) => e.currentTarget.select()}
            value={copy}
          />
        )}
      </form>
    </div>
  )
}
