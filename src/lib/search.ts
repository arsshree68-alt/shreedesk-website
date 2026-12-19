import type { SearchItem } from '../types/content.ts'
function normalise(text: string) {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
export function matches(q: string, ...values: string[]) {
  const content = normalise(values.join(' '))
  return normalise(q)
    .split(' ')
    .every((word) => content.includes(word))
}
export function search(items: SearchItem[], query: string) {
  const q = normalise(query)
  if (!q) return []
  function rank(item: SearchItem) {
    const name = normalise(item.label)
    return name === q ? 0 : name.startsWith(q) ? 1 : matches(q, name) ? 2 : 3
  }
  return items.filter((i) => matches(q, i.label, i.keywords, i.kind)).sort((a, b) => rank(a) - rank(b))
}
export function httpsUrl(input: string) {
  try {
    const u = new URL(input)
    return u.protocol === 'https:' && !u.username && !u.password
  } catch {
    return false
  }
}
