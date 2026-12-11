const express = require('express')
const { readDb, writeDb } = require('../lib/store')
const { defaultQuickLinks } = require('../data/seedData')

const router = express.Router()

const ALLOWED_ICONS = ['scale', 'file', 'star']

router.get('/', (req, res) => {
  res.json(readDb().quickLinks)
})

router.post('/reset', (req, res) => {
  const db = readDb()
  db.quickLinks = defaultQuickLinks.map((item) => ({ ...item }))
  writeDb(db)
  res.json(db.quickLinks)
})

router.post('/', (req, res) => {
  const { label, query = '', icon = 'file' } = req.body || {}
  if (typeof label !== 'string' || !label.trim()) {
    return res.status(400).json({ error: 'label is required' })
  }
  const db = readDb()
  const item = {
    id: `quick-${Date.now()}`,
    label: label.trim(),
    query: typeof query === 'string' ? query.trim() : '',
    icon: ALLOWED_ICONS.includes(icon) ? icon : 'file',
  }
  db.quickLinks.push(item)
  writeDb(db)
  res.status(201).json(item)
})

router.put('/:id', (req, res) => {
  const db = readDb()
  const idx = db.quickLinks.findIndex((item) => item.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Quick link not found' })

  const { label, query, icon } = req.body || {}
  if (label !== undefined && (typeof label !== 'string' || !label.trim())) {
    return res.status(400).json({ error: 'label cannot be empty' })
  }

  db.quickLinks[idx] = {
    ...db.quickLinks[idx],
    ...(label !== undefined ? { label: label.trim() } : {}),
    ...(query !== undefined ? { query: String(query).trim() } : {}),
    ...(icon !== undefined && ALLOWED_ICONS.includes(icon) ? { icon } : {}),
  }
  writeDb(db)
  res.json(db.quickLinks[idx])
})

router.delete('/:id', (req, res) => {
  const db = readDb()
  const next = db.quickLinks.filter((item) => item.id !== req.params.id)
  if (next.length === db.quickLinks.length) {
    return res.status(404).json({ error: 'Quick link not found' })
  }
  db.quickLinks = next
  writeDb(db)
  res.status(204).end()
})

module.exports = router
