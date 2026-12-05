const test = require('node:test')
const assert = require('node:assert/strict')
const { cleanText, validateDiscussion, validateReply, STATUSES } = require('../lib/validation')

test('trims text and enforces maximum length', () => {
  assert.equal(cleanText('  hello  ', 5), 'hello')
  assert.equal(cleanText('abcdef', 3), 'abc')
  assert.equal(cleanText(42, 10), '')
})

test('rejects discussion titles and bodies that are too short', () => {
  assert.match(validateDiscussion({ title: 'short', body: 'This body is long enough.' }).error, /title/)
  assert.match(validateDiscussion({ title: 'A valid title', body: 'tiny' }).error, /description/)
})

test('normalizes valid discussion input and restricts categories', () => {
  const result = validateDiscussion({ title: 'A valid title', body: 'This description is long enough.', author: '  guest ', category: 'Audio' })
  assert.equal(result.value.author, 'guest')
  assert.equal(result.value.category, 'Audio')
  assert.equal(validateDiscussion({ title: 'A valid title', body: 'This description is long enough.', category: 'Injected' }).value.category, 'Other')
})

test('validates replies and defaults anonymous authors', () => {
  assert.ok(validateReply({ body: 'x' }).error)
  assert.deepEqual(validateReply({ body: ' A useful reply ' }).value, { body: 'A useful reply', author: 'anonymous' })
})

test('only known statuses are accepted', () => {
  assert.deepEqual([...STATUSES].sort(), ['active', 'closed', 'new', 'unresolved'])
})
