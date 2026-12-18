// All inputs to the persistent cache come from this one public data branch.
// Only the ephemeral query embedding is created from a visitor's message.
const SOURCE='https://raw.githubusercontent.com/K0ykwon/k0ykwon.github.io/portfolio-search/index.json'
const MODEL='text-embedding-3-small'
const DIM=512
const TTL=180000
const BATCH=64
const encoder=new TextEncoder()

// Never log upstream bodies, credentials, input text or query vectors.
function diagnostic(stage,error){
  const reason=String(error?.message||'')
  const known=/^(?:size|format|route|record|source [0-9]+|database|encoding|dimensions|invalid vector|embeddings|count|order)$/
  const kind=known.test(reason)?reason:reason.startsWith('D1_')?'D1':
    /redirect/i.test(reason)?'redirect':/fetch|network/i.test(reason)?'network':error?.name
  console.warn('RAG '+stage+' '+kind)
}

async function hash(text){
  const bytes=await crypto.subtle.digest('SHA-256',encoder.encode(text))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}

function parseIndex(text){
  if(encoder.encode(text).byteLength>1850000) throw Error('size')
  const data=JSON.parse(text)
  const {corpus,chunks}=data
  if(data.schema!==1 || !Array.isArray(corpus) || !Array.isArray(chunks) ||
     !corpus.length || !chunks.length || corpus.length+chunks.length>3000) throw Error('format')
  const ids=new Set()
  for(const doc of corpus){
    if(!doc || typeof doc.id!=='string' || !/^[a-z0-9_-]{1,160}$/.test(doc.id) || ids.has(doc.id) ||
      typeof doc.href!=='string' || !/^(?:#[a-z0-9/_-]+|https:\/\/k0ykwon\.github\.io\/apps\/(?:p2imap|newsletter)\/[A-Za-z0-9_/-]*)$/.test(doc.href)) throw Error('route')
    ids.add(doc.id)
  }
  for(const d of [...corpus,...chunks]){
    if(!d || !ids.has(d.id) || typeof d.title!=='string' || !d.title || d.title.length>500 ||
      typeof d.text!=='string' || !d.text.trim() || d.text.length>2000) throw Error('record')
  }
  return {corpus,chunks}
}

// Reject partial downloads before replacing the last known good snapshot.
async function remoteIndex(){
  const control=new AbortController()
  const timer=setTimeout(()=>control.abort(),4000)
  try{
    const res=await fetch(SOURCE+'?epoch='+Math.floor(Date.now()/TTL),{redirect:'manual',signal:control.signal})
    if(!res.ok || Number(res.headers.get('content-length'))>1850000) throw Error('source '+res.status)
    const reader=res.body.getReader(), decoder=new TextDecoder()
    let length=0,text=''
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      length+=value.length
      if(length>1850000){await reader.cancel();throw Error('size')}
      text+=decoder.decode(value,{stream:true})
    }
    return text+decoder.decode()
  }finally{clearTimeout(timer)}
}

async function sql(db,statement,...params){
  const [out]=await db.batch([db.prepare(statement).bind(...params)])
  if(!out?.success)throw Error('database')
  return out
}

async function snapshot(db,previous,now){
  if(previous && previous.next>now)return previous
  const last=(await sql(db,'SELECT checked,digest,body FROM rag_manifest WHERE id=?',1)).results[0]
  function state(body,digest,source,next){
    if(previous?.digest===digest)return {...previous,source,next}
    return {...parseIndex(body),digest,source,next}
  }
  if(last && last.checked+TTL>now)return state(last.body,last.digest,'cache',last.checked+TTL)
  try{
    const body=await remoteIndex()
    const digest=await hash(body)
    const result=state(body,digest,'github',now+TTL)
    if(last?.digest===digest){
      await sql(db,'UPDATE rag_manifest SET checked=? WHERE id=1 AND digest=? AND checked<?',now,digest,now)
    }else{
      await sql(db,`INSERT INTO rag_manifest(id,checked,digest,body) VALUES(1,?,?,?)
        ON CONFLICT(id) DO UPDATE SET checked=excluded.checked, digest=excluded.digest, body=excluded.body
        WHERE rag_manifest.checked<excluded.checked`,now,digest,body)
    }
    return result
  }catch(error){
    diagnostic('refresh',error)
    if(last)return state(last.body,last.digest,'stale',now+60000)
    if(previous)return {...previous,next:now+60000}
    return null
  }
}

function vector(base64){
  if(typeof base64!=='string'||base64.length!==4*Math.ceil(DIM*4/3))throw Error('encoding')
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(base64) : Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  if(bytes.length!==4*DIM)throw Error('dimensions')
  const values=new Float32Array(bytes.buffer,bytes.byteOffset,DIM)
  let norm=0
  for(let i=0;i<DIM;i++)norm+=values[i]*values[i]
  if(!(norm>0&&Number.isFinite(norm)))throw Error('invalid vector')
  norm=Math.sqrt(norm)
  for(let i=0;i<DIM;i++)values[i]/=norm
  return values
}
function dot(a,b){
  if(!a || !b)return -1
  let n=0
  for(let i=0;i<DIM;i++)n+=a[i]*b[i]
  return n
}
async function embed(key,inputs,timeout){
  const c=new AbortController(), timer=setTimeout(()=>c.abort(),timeout)
  try{
    const response=await fetch('https://api.openai.com/v1/embeddings',{
      method:'POST',redirect:'manual',signal:c.signal,
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:MODEL,dimensions:DIM,encoding_format:'base64',input:inputs})
    })
    if(!response.ok){
      console.warn('Embedding HTTP status',response.status)
      throw Error('embeddings')
    }
    const {data}=await response.json()
    if(!Array.isArray(data)||data.length!==inputs.length)throw Error('count')
    return data.sort((a,b)=>a.index-b.index).map(({index,embedding},i)=>{
      if(i!==index)throw Error('order')
      return {encoded:embedding,values:vector(embedding)}
    })
  }finally{clearTimeout(timer)}
}

// Keys include the model, dimension and actual text, not a page number or date.
async function passages(index){
  const docs=new Map(index.corpus.map(d=>[d.id,d]))
  return Promise.all([...index.corpus,...index.chunks].map(async d=>{
    const input=[...new Set([docs.get(d.id).title,d.title,d.text])].join('\n')
    return {input,digest:await hash(MODEL+':'+DIM+'\n'+input)}
  }))
}

async function loadVectors(index,db){
  const rows=index.rows??=await passages(index)
  const ids=JSON.stringify(rows.map(r=>r.digest))
  const saved=await sql(db,'SELECT digest,vector FROM rag_vectors WHERE digest IN (SELECT value FROM json_each(?))',ids)
  const found=new Map()
  for(const entry of saved.results){
    try{found.set(entry.digest,vector(entry.vector))}catch{}
  }
  for(const row of rows)row.values=found.get(row.digest)
  return rows
}

// A D1 lease prevents simultaneous cold starts from paying for the same batches.
// Save each completed batch so that the next request can resume after a timeout.
async function fill(index,env,missing){
  const db=env.DB, owner=crypto.randomUUID(), start=Date.now()
  const lease=await sql(db,`INSERT INTO rag_lease(id,owner,expires) VALUES(1,?,?)
    ON CONFLICT(id) DO UPDATE SET owner=excluded.owner,expires=excluded.expires
    WHERE rag_lease.expires<=?`,owner,start+90000,start)
  if(!lease.meta.changes)return
  const unique=[...new Map(missing.map(r=>[r.digest,r])).values()]
  for(let i=0;i<unique.length && Date.now()-start<21000;i+=BATCH){
    const batch=unique.slice(i,i+BATCH)
    const vectors=await embed(env.OPENAI_API_KEY,batch.map(r=>r.input),10000)
    const pairs=batch.map((r,j)=>[r.digest,vectors[j].encoded])
    await sql(db,`INSERT OR REPLACE INTO rag_vectors(digest,vector,created)
      SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),? FROM json_each(?)`,
      start,JSON.stringify(pairs))
    batch.forEach((r,j)=>{r.values=vectors[j].values})
  }
  await sql(db,`DELETE FROM rag_vectors WHERE created<? AND digest NOT IN (SELECT value FROM json_each(?))`,
    start-7*86400000,JSON.stringify(index.rows.map(r=>r.digest)))
  await sql(db,'DELETE FROM rag_lease WHERE owner=?',owner)
  index.retry=0
}

async function dense(index,env,query,context){
  const now=Date.now()
  if(!index.complete && !(index.retry>now)){
    index.retry=now+12000
    const rows=await loadVectors(index,env.DB)
    const missing=rows.filter(r=>!r.values)
    if(!missing.length)index.complete=true
    else{
      const work=fill(index,env,missing).catch(error=>diagnostic('batch',error))
      if(missing.length>BATCH && context?.waitUntil)context.waitUntil(work)
      else await work
    }
  }
  if(!index.rows?.some(r=>r.values))return null
  const [q]=await embed(env.OPENAI_API_KEY,[query.trim()],4500)
  return index.rows.map(r=>dot(r.values,q.values))
}

function prioritizePage(index,records,reading,scores,lang){
  const opened=index.corpus.find(d=>d.href===reading)
  if(!opened)return records
  const match=records.find(d=>d.url===reading)
  const texts=new Set([opened.text])
  const parts=[]
  index.chunks.forEach((c,i)=>{
    if(c.id!==opened.id)return
    const ko=/[가-힣]/.test(c.text)
    parts.push({text:c.text,rank:(scores?.[index.corpus.length+i]??0) + (ko===(lang==='ko') ? 0.12 : 0)})
  })
  // Keep an overview and the best matching passages, including deep sections.
  if(match)texts.add(match.text)
  for(const p of parts.sort((a,b)=>b.rank-a.rank))texts.add(p.text)
  const text='Currently open in the reading pane. '+[...texts].join('\n').slice(0,12000)
  return [{title:opened.title,url:reading,text},...records.filter(d=>d.url!==reading)].slice(0,7)
}

// Limit both rankers before their top-seven cutoff for single-post recommendations.
// Otherwise many weak newsletter matches can crowd every post out of the candidate set.
const blogViews=new WeakMap()
function candidateView(index,query){
  if(!/(?:게시글|블로그|포스트|포스팅|글을|글이|글 한|글 추천|\b(?:articles?|posts?|blog)\b)/i.test(query)
    || !/추천|찾아|다룬|한 편|소개|읽을|\b(?:find|suggest|recommend|relevant|read|which)\b/i.test(query)
    || /뉴스|소식지|논문|목록|전체|archive|all posts|newsletter|paper|latest|recent|최신|최근/i.test(query))return index
  if(!blogViews.has(index.corpus)){
    const positions=[],corpus=[],chunks=[],ids=new Set()
    index.corpus.forEach((doc,i)=>{
      if(!doc.href.startsWith('#blog/'))return
      corpus.push(doc)
      ids.add(doc.id)
      positions.push(i)
    })
    index.chunks.forEach((part,i)=>{
      if(!ids.has(part.id))return
      chunks.push(part)
      positions.push(index.corpus.length+i)
    })
    blogViews.set(index.corpus,corpus.length?{corpus,chunks,positions}:null)
  }
  return blogViews.get(index.corpus)??index
}

export function createSearch(fallback,retrieve,fuse){
  let cached
  return async function search(env,query,prior,reading,lang,context){
    let index=fallback
    if(env.DB){
      try{
        cached=await snapshot(env.DB,cached,Date.now())
        if(!cached)cached={...fallback,source:'bundle',digest:await hash(JSON.stringify({schema:1,...fallback})),next:Date.now()+60000}
        index=cached
      }catch(error){diagnostic('cache',error);index=cached||fallback}
    }
    const view=candidateView(index,query)
    const lexical=retrieve(view.corpus,view.chunks,query,prior)
    let scores
    if(env.DB&&index===cached){
      try{scores=await dense(index,env,query,context)}catch(error){diagnostic('query',error)}
    }
    const rankedScores=scores&&view.positions ? view.positions.map(i=>scores[i]) : scores
    const merged=scores?fuse(view.corpus,view.chunks,lexical,rankedScores,query):lexical
    const records=prioritizePage(index,merged,reading,scores,lang)
    const coverage=index.rows?.filter(r=>r.values).length||0
    const headers={
      'X-Portfolio-Retrieval':scores?'hybrid':'lexical',
      'X-Portfolio-Vectors':coverage+'/'+(index.corpus.length+index.chunks.length),
      'X-Portfolio-Index':(index.source||'bundle')+'-'+(index.digest?.slice(0,12)||'local')
    }
    return {records,headers}
  }
}
