import { readFileSync, mkdirSync, writeFileSync, existsSync, cpSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const hosted = existsSync(join(root,'.openai/hosting.json'))
const dist = join(root, hosted ? 'dist/server' : 'dist/api')
const src = name => readFileSync(join(root,'worker',name),'utf8')
const data = name => JSON.parse(src(name+'.json'))
function bundle(name, fn) {
  return 'const '+fn+'=(()=>{\n'+src(name).replace(/^export /gm,'')+'\nreturn '+fn+';})();\n'
}

// Share the chat implementation with the local portfolio without embedding the static assets.
const parts = src('handler.mjs').split('export default {')
if (parts.length !== 2) throw Error('Expected one local Worker export')
const server = [
  'const voices='+src('voices.json')+';',
  'const corpus='+JSON.stringify([...data('corpus'),...data('newsletter')])+';',
  'const chunks='+src('chunks.json')+';',
  bundle('papers.mjs','searchPapers'),
  bundle('retrieve.mjs','retrieve'),
  bundle('fusion.mjs','fuse'),
  bundle('hybrid.mjs','createSearch'),
  bundle('conversation.mjs','conversation'),
  bundle('quota.mjs','claimQuota'),
  parts[0],
  src('api.mjs')
].join('\n')
mkdirSync(dist, {recursive:true})
writeFileSync(join(dist, 'index.js'), server)
if (hosted) {
  const manifest = join(root,'dist/.openai')
  mkdirSync(manifest, {recursive:true})
  cpSync(join(root,'.openai/hosting.json'), join(manifest,'hosting.json'))
  cpSync(join(root,'drizzle'), join(manifest,'drizzle'), {recursive:true})
}
console.log('Chat API built', Buffer.byteLength(server), 'bytes')
