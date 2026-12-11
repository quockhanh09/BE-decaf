const express = require('express')
const { readDb, writeDb } = require('../lib/store')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(readDb().siteSettings)
})

router.put('/', (req, res) => {
  const { eyebrow, title } = req.body || {}
  if (typeof eyebrow !== 'string' || !eyebrow.trim() || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'eyebrow and title are required strings' })
  }
  const db = readDb()
  db.siteSettings = { eyebrow: eyebrow.trim(), title: title.trim() }
  writeDb(db)
  res.json(db.siteSettings)
})

module.exports = router
