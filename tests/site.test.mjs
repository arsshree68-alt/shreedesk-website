import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validate, mailto } from '../src/lib/contact.ts'
import { httpsUrl, search, matches } from '../src/lib/search.ts'
import { searchIndex, pageInfo } from '../src/lib/routes.ts'
import { categories, products } from '../src/data/products.ts'
test('site search ranks titles first and reaches every type of content', () => {
  const find = (q) => search(searchIndex, q)[0]?.path
  assert.equal(find('PDFMaster'), '/products/pdfmaster')
  assert.equal(find('CLEAN spreadsheet'), '/blog/clean-a-spreadsheet')
  assert.equal(find('Roadmap'), '/about#roadmap')
  assert.equal(find('Privacy Policy'), '/privacy')
  assert.equal(find('Prepare a report'), '/solutions#report')
  assert.equal(find('   '), undefined)
  assert.equal(find('nothingmatchesxyz'), undefined)
})
test('category filters and multiword queries', () => {
  assert(matches('pdf documents', 'PDF & Documents'))
  assert(matches(' DATA statistics ', 'Data & Statistics'))
  assert(!matches('biology', 'Entertainment'))
  for (const c of categories) assert(products.some((p) => p.category === c))
})
test('unknown paths stay out of search indexes', () => {
  assert(pageInfo('/bad-url').noindex)
  assert.equal(pageInfo('/about/').path, '/about')
  assert.equal(pageInfo('/products/no-such-product').path, '/404')
})
test('external links require HTTPS without credentials', () => {
  assert(httpsUrl('https://example.org'))
  for (const url of [
    '//example.org',
    'http://example.org',
    'javascript:alert(1)',
    'https://u:p@example.org',
  ])
    assert(!httpsUrl(url))
})
const draft = {
  name: 'Test Reader',
  email: 'reader@example.org',
  subject: 'Tips & tools?',
  message: 'Notes + ideas\nSecond line',
}
test('validate blank, malformed and overlong contact fields', () => {
  assert.deepEqual(validate(draft), {})
  for (const key of Object.keys(draft)) assert(validate({ ...draft, [key]: ' ' })[key])
  assert(validate({ ...draft, email: 'bad@a' }).email)
  assert(validate({ ...draft, subject: 'Bad\nHeader' }).subject)
  assert(validate({ ...draft, message: 'a'.repeat(1201) }).message)
})
test('mail drafts preserve punctuation and line breaks', () => {
  const link = new URL(mailto('contact@example.org', draft))
  assert.deepEqual([...link.searchParams.keys()], ['subject', 'body'])
  assert.equal(link.searchParams.get('subject'), draft.subject)
  assert(link.searchParams.get('body').includes(draft.message))
})
