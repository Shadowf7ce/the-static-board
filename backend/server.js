require('dotenv').config()
const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const seed = require('./discussions')
const { cleanText, validateDiscussion, validateReply, STATUSES } = require('./lib/validation')

const app = express()
const PORT = process.env.PORT || 5000
const DATA_FILE = path.join(__dirname, 'data', 'discussions.json')
const discussionSchema = new mongoose.Schema({}, {
  strict: false,
  versionKey: false,
  collection: 'discussions'
})
discussionSchema.index({ id: 1 }, { unique: true })
const Discussion = mongoose.model('Discussion', discussionSchema)

const allowedOrigins = (process.env.CLIENT_ORIGIN || '').split(',').map(value => value.trim()).filter(Boolean)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
})
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true)
  return callback(new Error('Origin is not allowed by CORS.'))
} }))
app.use(express.json({ limit: '64kb' }))

// Lightweight in-memory write throttle for this single-instance portfolio API.
const writeHits = new Map()
app.use('/api/discussions', (req, res, next) => {
  if (!['POST', 'PATCH', 'DELETE'].includes(req.method)) return next()
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const entry = writeHits.get(key) || { count: 0, resetAt: now + 60_000 }
  if (now > entry.resetAt) { entry.count = 0; entry.resetAt = now + 60_000 }
  entry.count += 1
  writeHits.set(key, entry)
  if (entry.count > 30) return res.status(429).json({ error: 'Too many write requests. Please wait a minute.' })
  next()
})

function makeId(records) {
  const max = records.reduce((n, item) => Math.max(n, Number((item.id || '').split('-')[1]) || 0), 0)
  return `SB-${String(max + 1).padStart(3, '0')}`
}
async function migrateLocalRecords() {
  let records = seed
  if (fs.existsSync(DATA_FILE)) {
    try {
      const localRecords = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
      if (Array.isArray(localRecords) && localRecords.length) records = localRecords
    } catch (error) {
      throw new Error(`Could not read local discussion backup: ${error.message}`)
    }
  }

  // Safe, repeatable import: add records that are missing, but never overwrite
  // records already stored in MongoDB (which may contain newer user changes).
  const operations = [...records].reverse().map(record => ({
    updateOne: {
      filter: { id: record.id },
      update: { $setOnInsert: { ...record } },
      upsert: true
    }
  }))
  if (operations.length) await Discussion.bulkWrite(operations, { ordered: false })
  const finalCount = await Discussion.countDocuments()
  console.log(`Local import checked ${records.length} records; MongoDB now contains ${finalCount} discussions.`)
}

app.get('/', (_req, res) => res.send('THE STATIC BOARD — backend is running.'))
app.get('/api/health', (_req, res) => res.json({
  status: 'online',
  storage: 'mongodb',
  database: mongoose.connection.name,
  message: 'The Static Board API is connected to MongoDB.'
}))
app.get('/api/discussions', async (_req, res, next) => {
  try { res.json(await Discussion.find().sort({ _id: -1 }).lean()) } catch (error) { next(error) }
})
app.get('/api/discussions/:id', async (req, res, next) => {
  try {
    const record = await Discussion.findOne({ id: req.params.id }).lean()
    if (!record) return res.status(404).json({ error: 'Record not found.' })
    res.json(record)
  } catch (error) { next(error) }
})
app.post('/api/discussions', async (req, res, next) => {
  try {
    const validation = validateDiscussion(req.body)
    if (validation.error) return res.status(400).json({ error: validation.error })
    const { title, body, author, category } = validation.value
    const records = await Discussion.find({}, { id: 1 }).lean()
    const now = new Date().toISOString()
    const record = {
      id: makeId(records), title, preview: body.slice(0, 150), body,
      image: null, filename: null, fileSize: null,
      author, category,
      replies: 0, updated: 'Just now', createdAt: now, updatedAt: now,
      status: 'new', comments: []
    }
    const created = await Discussion.create(record)
    res.status(201).json(created.toObject())
  } catch (error) { next(error) }
})
app.post('/api/discussions/:id/replies', async (req, res, next) => {
  try {
    const record = await Discussion.findOne({ id: req.params.id })
    if (!record) return res.status(404).json({ error: 'Record not found.' })
    const validation = validateReply(req.body)
    if (validation.error) return res.status(400).json({ error: validation.error })
    const { body, author } = validation.value
    record.comments = record.comments || []
    record.comments.push({ author, time: 'Just now', body })
    record.replies = record.comments.length
    record.updatedAt = new Date().toISOString()
    record.updated = 'Just now'
    await record.save()
    res.status(201).json(record.toObject())
  } catch (error) { next(error) }
})
app.patch('/api/discussions/:id', async (req, res, next) => {
  try {
    const record = await Discussion.findOne({ id: req.params.id })
    if (!record) return res.status(404).json({ error: 'Record not found.' })
    if (req.body.status && !STATUSES.has(req.body.status)) {
      return res.status(400).json({ error: 'Invalid record status.' })
    }
    if (req.body.status) record.status = req.body.status
    record.updated = 'Just now'
    record.updatedAt = new Date().toISOString()
    await record.save()
    res.json(record.toObject())
  } catch (error) { next(error) }
})
app.get('/api/analytics/summary', async (_req, res, next) => {
  try {
    const records = await Discussion.find().lean()
    const categories = {}
    const statuses = {}
    let totalReplies = 0
    for (const record of records) {
      categories[record.category] = (categories[record.category] || 0) + 1
      statuses[record.status] = (statuses[record.status] || 0) + 1
      totalReplies += record.comments?.length || record.replies || 0
    }
    res.json({
      total: records.length,
      totalReplies,
      unresolved: records.filter(record => record.status === 'unresolved').length,
      categories: Object.entries(categories).map(([label, count]) => ({ label, count })),
      statuses: Object.entries(statuses).map(([label, count]) => ({ label, count })),
      generatedAt: new Date().toISOString()
    })
  } catch (error) { next(error) }
})
app.get('/api/analytics/export', async (_req, res, next) => {
  try {
    const records = await Discussion.find().sort({ createdAt: 1 }).lean()
    res.setHeader('Content-Disposition', 'attachment; filename="static-board-discussions.json"')
    res.json(records)
  } catch (error) { next(error) }
})

app.use((err, _req, res, _next) => {
  if (err.message === 'Origin is not allowed by CORS.') return res.status(403).json({ error: err.message })
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'Invalid JSON request body.' })
  console.error(err.message)
  res.status(500).json({ error: 'Unexpected server error.' })
})

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Add it to backend/.env.')
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`)
  await migrateLocalRecords()
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`))
}
start().catch(error => {
  console.error('Backend startup failed:', error.message)
  process.exit(1)
})
