// Tiny JSON-file persistence layer.
// Good enough for a small CMS without a real database: every request reads
// the current state from disk and every mutation writes it back.

const fs = require('fs')
const path = require('path')
const { defaultSiteSettings, defaultQuickLinks, defaultLaws } = require('../data/seedData')

const DATA_DIR = path.join(__dirname, '..', 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      siteSettings: defaultSiteSettings,
      quickLinks: defaultQuickLinks,
      laws: defaultLaws,
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8')
  }
}

function readDb() {
  ensureDb()
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'))
}

function writeDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8')
}

module.exports = { readDb, writeDb }
