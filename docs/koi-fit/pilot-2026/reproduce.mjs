import { readFile } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
const corpus = JSON.parse(await readFile(new URL('./corpus.json', import.meta.url)))
const base = 'http://127.0.0.1:' + (process.env.PORT || 8080) + '/api/case'
const catalog = await (await fetch(base + '/catalog')).json()
if (catalog.provider !== 'gigachat') throw Error('Для этого эксперимента выберите LLM_PROVIDER=gigachat и перезапустите сервер.')
let expected = 0, proposed = 0, correct = 0, failures = 0
for (const sample of corpus) {
  expected += Object.keys(sample.gold).length
  const start = performance.now()
  const res = await fetch(base + '/propose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ module: sample.module, source: sample.source }),
    signal: AbortSignal.timeout(160000)
  })
  const output = await res.json()
  if (!res.ok) failures++
  const items = output.items || []
  proposed += items.length
  const matches = items.filter((item) => sample.gold[item.key] === item.value).length
  correct += matches
  console.log(JSON.stringify({ id: sample.id, ms: Math.round(performance.now() - start), matches, ...output }))
}
console.log(JSON.stringify({ expected, proposed, correct, failures }))
if (failures) process.exitCode = 1
