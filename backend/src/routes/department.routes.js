import express from 'express'
import { fileURLToPath } from 'node:url'
import { departmentView } from '../domain/koi/model.js'
import { departmentTurtle } from '../domain/koi/export.js'
import { InputError } from '../domain/profile.js'

const router = express.Router()
const original = departmentView()
router.get('/sources.zip', (_, res) => {
  const archive = new URL('../../../docs/koi-fit/corpus-2026-11/sources.zip', import.meta.url)
  res.download(fileURLToPath(archive), 'koi-sources-2026-11.zip')
})
router.get('/documents/nazarov-2025', (_, res, next) => {
  const pdf = new URL('../../local-documents/Text_NazarovAK.pdf', import.meta.url)
  res.sendFile(fileURLToPath(pdf), error => {
    if (!error) return
    if (error.code !== 'ENOENT') return next(error)
    const excerpt = new URL('../../../docs/koi-fit/nazarov-2025.txt', import.meta.url)
    res.type('text/plain').sendFile(fileURLToPath(excerpt))
  })
})
router.get('/', (_, res) => res.json(original))
router.post('/scenario', (req, res) => {
  const view = departmentView(req.body?.edits)
  if (req.body?.export === true)
    return res.json({ ttl: departmentTurtle(view) })
  res.json(view)
})
router.use((error, req, res, next) => {
  if (!(error instanceof InputError)) return next(error)
  res.status(400).json({ error: error.message })
})
export default router
