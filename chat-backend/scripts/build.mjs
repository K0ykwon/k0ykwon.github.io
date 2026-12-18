import { readFileSync,mkdirSync,writeFileSync } from 'node:fs'
import {extname} from 'node:path'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const mime = {html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',jpg:'image/jpeg',woff2:'font/woff2',pdf:'application/pdf',webp:'image/webp',py:'text/plain',tex:'text/plain'}
const assets={}
for(const path of JSON.parse(readFileSync('assets.json','utf8'))){
  if(path.split('/').some(s=>s.startsWith('.'))) throw Error(path)
  const type=mime[extname(path).slice(1)]
  if(!type)continue
  const file=readFileSync('../'+path)
  const zip=gzipSync(file,{level:9})
  assets['/'+path]=[type,zip.length<file.length?1:0,(zip.length<file.length?zip:file).toString('base64')]
}
const src=name=>readFileSync('worker/'+name,'utf8')
const data=name=>JSON.parse(src(name+'.json'))
const bundle=(name,fn)=>'const '+fn+'=(()=>{\n'+src(name).replace(/^export /gm,'')+'\nreturn '+fn+';})();\n'
const voices=data('voices')
const labels=Object.fromEntries(Object.entries(voices).map(([name,[en,ko]])=>{
  if(!assets['/avatars/'+name+'.svg']) throw Error(name)
  return [name,[en,ko]]
}))
assets['/cast-labels.js']=['text/javascript',0,Buffer.from('export default '+JSON.stringify(labels)).toString('base64')]
const server='const voices='+JSON.stringify(voices)+';\nconst assets='+JSON.stringify(assets)+';\nconst corpus='+JSON.stringify([...data('corpus'),...data('newsletter')])+';\nconst chunks='+src('chunks.json')+';\n'+bundle('papers.mjs','searchPapers')+bundle('retrieve.mjs','retrieve')+bundle('fusion.mjs','fuse')+bundle('hybrid.mjs','createSearch')+bundle('conversation.mjs','conversation')+src('handler.mjs')
mkdirSync('dist/server',{recursive:true})

writeFileSync('dist/server/index.js',server)

console.log('Bundled',Object.keys(assets).length,'assets,',Buffer.byteLength(server),'bytes')
