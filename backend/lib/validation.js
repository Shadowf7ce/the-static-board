const CATEGORIES = new Set(['Audio', 'Observations', 'Documents', 'Images', 'Other'])
const STATUSES = new Set(['active', 'new', 'unresolved', 'closed'])

function cleanText(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function validateDiscussion(input = {}) {
  const title = cleanText(input.title, 140)
  const body = cleanText(input.body, 4000)
  if (title.length < 8) return { error: 'A title must contain at least 8 characters.' }
  if (body.length < 20) return { error: 'A description must contain at least 20 characters.' }
  return {
    value: {
      title,
      body,
      author: cleanText(input.author, 32) || 'anonymous',
      category: CATEGORIES.has(input.category) ? input.category : 'Other'
    }
  }
}

function validateReply(input = {}) {
  const body = cleanText(input.body, 1200)
  if (body.length < 2) return { error: 'A response must contain at least 2 characters.' }
  return { value: { body, author: cleanText(input.author, 32) || 'anonymous' } }
}

module.exports = { CATEGORIES, STATUSES, cleanText, validateDiscussion, validateReply }
