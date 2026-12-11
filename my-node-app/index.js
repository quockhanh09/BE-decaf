const express = require('express')
const cors = require('cors')
const siteSettingsRouter = require('./routes/siteSettings')
const quickLinksRouter = require('./routes/quickLinks')
const lawsRouter = require('./routes/laws')

const app = express()
// Use an uncommon default port to avoid clashing with other services that
// may already be running on the same machine (e.g. shared dev environments).
const PORT = process.env.PORT || 4790

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/site-settings', siteSettingsRouter)
app.use('/api/quick-links', quickLinksRouter)
app.use('/api/laws', lawsRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`decaf API server listening on http://localhost:${PORT}`)
})
