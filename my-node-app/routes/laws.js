const express = require('express')
const { readDb, writeDb } = require('../lib/store')

const router = express.Router()

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '') || 'van-ban'
}

function buildTocArticles(articles) {
  return articles.map((article) => ({
    id: article.id,
    label: `${article.no}${article.title ? ` ${article.title}` : ''}`,
  }))
}

function normalizeArticles(articles) {
  if (!Array.isArray(articles)) return []
  return articles.map((article, index) => ({
    id: article?.id || `art-${index + 1}`,
    no: article?.no?.trim() || `Điều ${index + 1}`,
    title: article?.title?.trim() || '',
    content: article?.content?.trim() || '',
  }))
}

function prepareLawForResponse(law) {
  const articles = Array.isArray(law.articles) ? law.articles : []
  return {
    ...law,
    historyOptions: Array.isArray(law.historyOptions) ? law.historyOptions : [],
    articles,
    tocArticles: buildTocArticles(articles),
  }
}

router.get('/', (req, res) => {
  res.json(readDb().laws.map(prepareLawForResponse))
})

router.get('/:id', (req, res) => {
  const law = readDb().laws.find((item) => item.id === req.params.id)
  if (!law) return res.status(404).json({ error: 'Law not found' })
  res.json(prepareLawForResponse(law))
})

router.post('/', (req, res) => {
  const body = req.body || {}
  if (typeof body.name !== 'string' || !body.name.trim()) {
    return res.status(400).json({ error: 'name is required' })
  }

  const db = readDb()
  const articles = normalizeArticles(body.articles)
  let id = slugify(body.name)
  if (db.laws.some((item) => item.id === id)) {
    id = `${id}-${Date.now().toString(36)}`
  }

  const law = {
    id,
    no: db.laws.length ? Math.max(...db.laws.map((item) => item.no)) + 1 : 1,
    name: body.name.trim(),
    shortName: (body.shortName || body.name).trim(),
    abbr: (body.abbr || body.name).trim(),
    status: (body.status || '').trim(),
    promulgated: (body.promulgated || '').trim(),
    promulgatedNo: (body.promulgatedNo || '').trim(),
    effective: (body.effective || '').trim(),
    lawNo: (body.lawNo || '').trim(),
    lawType: (body.lawType || 'Luật').trim(),
    amendmentType: (body.amendmentType || 'Ban hành').trim(),
    ministry: (body.ministry || 'Quốc hội').trim(),
    ministryDetail: (body.ministryDetail || body.ministry || '').trim(),
    historyOptions: Array.isArray(body.historyOptions)
      ? body.historyOptions.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
      : [],
    articles,
    tocArticles: buildTocArticles(articles),
  }

  db.laws.push(law)
  writeDb(db)
  res.status(201).json(law)
})

router.put('/:id', (req, res) => {
  const db = readDb()
  const idx = db.laws.findIndex((item) => item.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Law not found' })

  const body = req.body || {}
  if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim())) {
    return res.status(400).json({ error: 'name cannot be empty' })
  }

  const existing = db.laws[idx]
  const articles = body.articles !== undefined ? normalizeArticles(body.articles) : existing.articles
  const historyOptions = Array.isArray(body.historyOptions)
    ? body.historyOptions.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
    : existing.historyOptions

  const updated = {
    ...existing,
    name: body.name !== undefined ? body.name.trim() : existing.name,
    shortName: body.shortName !== undefined ? body.shortName.trim() : existing.shortName,
    abbr: body.abbr !== undefined ? body.abbr.trim() : existing.abbr,
    status: body.status !== undefined ? body.status.trim() : existing.status,
    promulgated: body.promulgated !== undefined ? body.promulgated.trim() : existing.promulgated,
    promulgatedNo: body.promulgatedNo !== undefined ? body.promulgatedNo.trim() : existing.promulgatedNo,
    effective: body.effective !== undefined ? body.effective.trim() : existing.effective,
    lawNo: body.lawNo !== undefined ? body.lawNo.trim() : existing.lawNo,
    lawType: body.lawType !== undefined ? body.lawType.trim() : existing.lawType,
    amendmentType: body.amendmentType !== undefined ? body.amendmentType.trim() : existing.amendmentType,
    ministry: body.ministry !== undefined ? body.ministry.trim() : existing.ministry,
    ministryDetail: body.ministryDetail !== undefined ? body.ministryDetail.trim() : existing.ministryDetail,
    historyOptions,
    articles,
    tocArticles: buildTocArticles(articles),
  }

  db.laws[idx] = updated
  writeDb(db)
  res.json(updated)
})

router.delete('/:id', (req, res) => {
  const db = readDb()
  const next = db.laws.filter((item) => item.id !== req.params.id)
  if (next.length === db.laws.length) {
    return res.status(404).json({ error: 'Law not found' })
  }
  db.laws = next
  writeDb(db)
  res.status(204).end()
})

module.exports = router
