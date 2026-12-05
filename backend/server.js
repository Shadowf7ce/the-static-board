const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const seed = require('./discussions')

const app = express()
const PORT = process.env.PORT || 5000
const DATA_FILE = path.join(__dirname, 'data', 'discussions.json')
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }))
app.use(express.json({ limit: '1mb' }))

function ensureData() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2))
}
function readRecords() { ensureData(); return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) }
function writeRecords(records) { fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2)) }
function makeId(records) { const max = records.reduce((n, item) => Math.max(n, Number((item.id || '').split('-')[1]) || 0), 0); return `SB-${String(max + 1).padStart(3, '0')}` }
function cleanText(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : '' }

app.get('/', (_req, res) => res.send('THE STATIC BOARD — backend is running.'))
app.get('/api/health', (_req, res) => res.json({ status: 'online', storage: 'local-json', message: 'The Static Board API is working.' }))
app.get('/api/discussions', (_req, res) => res.json(readRecords()))
app.get('/api/discussions/:id', (req, res) => {
  const record = readRecords().find(item => item.id === req.params.id)
  if (!record) return res.status(404).json({ error: 'Record not found.' })
  res.json(record)
})
app.post('/api/discussions', (req, res) => {
  const title = cleanText(req.body.title, 140)
  const body = cleanText(req.body.body, 4000)
  if (title.length < 8 || body.length < 20) return res.status(400).json({ error: 'A title (8+ characters) and account (20+ characters) are required.' })
  const records = readRecords()
  const now = new Date().toISOString()
  const record = { id: makeId(records), title, preview: body.slice(0, 150), body, image: null, filename: null, fileSize: null, author: cleanText(req.body.author, 32) || 'anonymous', category: ['Audio','Observations','Documents','Images','Other'].includes(req.body.category) ? req.body.category : 'Other', replies: 0, updated: 'Just now', createdAt: now, updatedAt: now, status: 'new', comments: [] }
  records.unshift(record); writeRecords(records); res.status(201).json(record)
})
app.post('/api/discussions/:id/replies', (req, res) => {
  const records = readRecords(); const record = records.find(item => item.id === req.params.id)
  if (!record) return res.status(404).json({ error: 'Record not found.' })
  const body = cleanText(req.body.body, 1200)
  if (body.length < 2) return res.status(400).json({ error: 'A response must contain at least 2 characters.' })
  record.comments = record.comments || []; record.comments.push({ author: cleanText(req.body.author, 32) || 'anonymous', time: 'Just now', body })
  record.replies = record.comments.length; record.updatedAt = new Date().toISOString(); record.updated = 'Just now'
  writeRecords(records); res.status(201).json(record)
})
app.patch('/api/discussions/:id', (req, res) => {
  const records = readRecords(); const record = records.find(item => item.id === req.params.id)
  if (!record) return res.status(404).json({ error: 'Record not found.' })
  if (req.body.status && !['active','new','unresolved','closed'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid record status.' })
  if (req.body.status) record.status = req.body.status
  record.updatedAt = new Date().toISOString(); writeRecords(records); res.json(record)
})
app.get('/api/analytics/summary', (_req, res) => {
  const records = readRecords(); const categories = {}; const statuses = {}; let totalReplies = 0
  for (const record of records) { categories[record.category] = (categories[record.category] || 0) + 1; statuses[record.status] = (statuses[record.status] || 0) + 1; totalReplies += record.comments?.length || record.replies || 0 }
  res.json({ total: records.length, totalReplies, unresolved: records.filter(r => r.status === 'unresolved').length, categories: Object.entries(categories).map(([label,count])=>({label,count})), statuses: Object.entries(statuses).map(([label,count])=>({label,count})), generatedAt: new Date().toISOString() })
})
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Unexpected server error.' }) })
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`))
