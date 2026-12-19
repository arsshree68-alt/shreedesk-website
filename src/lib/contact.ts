export const fields = {
  name: { label: 'Name', max: 80 },
  email: { label: 'Email', max: 180 },
  subject: { label: 'Subject', max: 120 },
  message: { label: 'Message', max: 1200 },
}
type Field = keyof typeof fields
export type Draft = Record<Field, string>
export type Errors = Partial<Record<Field, string>>
export const fieldNames = Object.keys(fields) as Field[]
export function validate(draft: Draft) {
  const errors: Errors = {}
  for (const key of fieldNames) {
    const value = draft[key].trim()
    if (!value) errors[key] = 'Enter your ' + fields[key].label.toLowerCase() + '.'
    else if (value.length > fields[key].max)
      errors[key] = 'Use at most ' + fields[key].max + ' characters.'
    else if (key !== 'message' && /[\r\n]/.test(value)) errors[key] = 'Use a single line.'
    else if (key === 'email' && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value))
      errors.email = 'Enter an email such as name@example.com.'
  }
  return errors
}
export function emailBody(d: Draft) {
  return d.message.trim() + '\r\n\r\n' + d.name.trim() + '\r\n' + d.email.trim()
}
export function mailto(recipient: string, d: Draft) {
  return (
    'mailto:' +
    recipient +
    '?subject=' +
    encodeURIComponent(d.subject.trim()) +
    '&body=' +
    encodeURIComponent(emailBody(d))
  )
}
