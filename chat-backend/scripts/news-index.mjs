import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const publicationRoot = fileURLToPath(new URL('../../apps/newsletter/', import.meta.url))
const publicBase = 'https://k0ykwon.github.io/apps/newsletter/'
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
function plain(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi, (match, name) => {
    if (name[0] !== '#') return entities[name.toLowerCase()]
    const code = Number(name.slice(1).replace(/^x/i, '0x'))
    return code <= 0x10ffff ? String.fromCodePoint(code) : match
  }).replace(/\s+/g, ' ').trim()
}

// Index the introduction and a representative passage from each topic.
// The generated newsletter uses h2 section labels and optional h3 headlines.
function clip(text, max) {
  if (text.length <= max) return text
  const head = text.slice(0,max-1)
  const boundary = head.lastIndexOf('. ')
  return boundary > max / 2 ? head.slice(0,boundary + 1) : head.replace(/[\uD800-\uDBFF]$/, '') + '…'
}
function excerpt(html) {
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || ''
  const safe = article.replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  const lead = plain(html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] || '')
  const sections = safe.split(/(?=<h2\b)/i)
  const intro = lead || plain(sections[0].match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '')
  const parts = [clip(intro,240)]
  const topics = sections.filter(s => /^<h2\b/i.test(s))
  const budget = Math.floor((1050 - parts[0].length) / Math.max(1,topics.length)) - 1
  for (const section of topics) {
    const heading = [...section.matchAll(/<(h[23])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
      .slice(0, 2).map(m => plain(m[2])).join(' · ')
    const first = plain(section.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '')
    parts.push(clip([heading,first].filter(Boolean).join(' — '), budget))
  }
  return parts.filter(Boolean).join('\n')
}

// Only manifest entries are published. Deleted entries must disappear even if
// their old directories are still present in the checkout.
export function newsletterIndex(root = publicationRoot) {
  const { articles } = JSON.parse(readFileSync(join(root, 'publication.json'), 'utf8'))
  if (!Array.isArray(articles)) throw new Error('Invalid newsletter publication list')
  const seen = new Set()
  return articles.map(({ slug, title, category, date }) => {
    if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(slug) || slug !== date + '-' + String(category).toLowerCase()
        || typeof title !== 'string' || !title.trim() || seen.has(slug)) {
      throw new Error('Invalid or duplicate newsletter entry: ' + slug)
    }
    seen.add(slug)
    const summary = excerpt(readFileSync(join(root, slug, 'index.html'), 'utf8'))
    if (!summary) throw new Error('Empty newsletter entry: ' + slug)
    const text = date + ' · ' + category + ' · Newsletter 뉴스레터 | ' + summary
    return { id: 'news-' + slug, title: title.trim(), href: publicBase + slug + '/',
      text: clip(text,1100) }
  })
}
