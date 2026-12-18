import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { newsletterIndex } from '../scripts/news-index.mjs'

test('Every published issue is indexed offline and linked to the canonical public page', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../apps/newsletter/publication.json', import.meta.url)))
  const entries = newsletterIndex()
  assert.deepEqual(entries.map(row => row.id), manifest.articles.map(a => 'news-' + a.slug))
  for (const [i, entry] of entries.entries()) {
    const article = manifest.articles[i]
    assert.equal(entry.title, article.title.trim())
    assert.equal(entry.href, 'https://k0ykwon.github.io/apps/newsletter/' + article.slug + '/')
    assert.ok(entry.text.startsWith(article.date + ' · ' + article.category))
    assert.ok(entry.text.length <= 1100)
    assert.doesNotMatch(entry.text, /<\/?(?:style|script|article|a|p|div|strong)\b[^>]*>/i)
  }
})

test('Additions, edits and removals follow the manifest without reviving old files', t => {
  const root = mkdtempSync(join(tmpdir(),'public-news-'))
  t.after(() => rmSync(root,{recursive:true,force:true}))
  const article = { slug:'2026-12-18-ai', title:'새 소식', date:'2026-12-18', category:'AI' }
  const publish = articles => writeFileSync(join(root,'publication.json'), JSON.stringify({articles}))
  const page = text => writeFileSync(join(root,article.slug,'index.html'),
    '<meta name="description" content="A &amp; B"><article><h2>주목할 논문</h2><h3>새 모델</h3><p><strong>' + text + '</strong></p><script>alert(1)</script></article>')
  mkdirSync(join(root,article.slug))
  page('원문')
  publish([article])
  assert.match(newsletterIndex(root)[0].text,/A & B\n주목할 논문 · 새 모델 — 원문$/)
  page('수정문')
  assert.match(newsletterIndex(root)[0].text,/수정문$/)
  publish([])
  assert.deepEqual(newsletterIndex(root),[])
  publish([article,article])
  assert.throws(() => newsletterIndex(root),/duplicate/)
  publish([{...article, slug:'../outside'}])
  assert.throws(() => newsletterIndex(root),/Invalid/)
})
