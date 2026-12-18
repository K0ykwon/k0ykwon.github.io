// Produce one self-contained artifact. No API key or network is required.
import { writeFileSync } from 'node:fs'
import { generateIndex } from './generate-index.mjs'
import { newsletterIndex } from './news-index.mjs'

const { corpus, chunks } = await generateIndex()
const newsletter = newsletterIndex()
const all = [...corpus, ...newsletter]
const ids = new Set(all.map(d=>d.id))
if (ids.size !== all.length || chunks.some(c=>!ids.has(c.id))) throw Error('Inconsistent index')
const output = JSON.stringify({schema:1,corpus:all,chunks})
if (Buffer.byteLength(output)>1_850_000) throw Error('Index exceeds the worker input limit')
console.log('Portfolio:', corpus.length, 'Newsletters:', newsletter.length, 'Passages:', chunks.length)
if (process.argv[2] === '--bundle') {
  for(const [name,rows] of Object.entries({corpus,chunks,newsletter})){
    writeFileSync(new URL('../worker/'+name+'.json',import.meta.url),JSON.stringify(rows))
  }
} else {
  writeFileSync(process.argv[2] || 'index.json',output)
}
