// Read on the device. Only the returned payload is sent when the user submits.
export const MAX_FILES = 3;
export const MAX_BYTES = 12 * 1024 * 1024;
export const MAX_TEXT = 180000;
const textTypes = new Set(('txt text md mdx markdown csv tsv json jsonl ndjson log xml html htm css scss '+
  'yaml yml toml sql tex bib rst js jsx mjs cjs ts tsx py ipynb r jl java go rs rb php sh bash '+
  'c h cc cpp cxx hpp cs swift kt scala lua dart vue svelte').split(' '));
const images = {png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp'};
export const accept = ['pdf','docx','pptx',...Object.keys(images),...textTypes].map(x=>'.'+x).join(',');
const messages = {
  count: ['Choose up to three files.', '파일은 최대 3개까지 선택할 수 있어요.'],
  size: ['Select up to 12 MiB in total.', '파일 크기 합계는 12MiB 이하여야 해요.'],
  empty: ['No readable text or data found.', '읽을 수 있는 텍스트나 데이터가 없어요.'],
  long: ['The combined text limit is 180,000 characters.', '첨부 문서의 텍스트 합계는 18만 자 이하여야 해요.'],
  type: ['Choose a PDF, DOCX, PPTX, PNG, JPEG, WebP, text or code file.', 'PDF, DOCX, PPTX, PNG, JPEG, WebP, 텍스트 또는 코드 파일을 선택해 주세요.'],
  format: ['The file is damaged, protected or has the wrong extension.', '파일이 손상되었거나 잠겨 있거나 확장자가 올바르지 않아요.'],
  encoding: ['Save this text as UTF-8 and try again.', 'UTF-8 형식으로 저장한 뒤 다시 시도해 주세요.'],
  office: ['This document is too complex to unpack safely. Export it as a PDF.', '문서가 너무 복잡해요. PDF로 내보낸 뒤 첨부해 주세요.'],
  browser: ['This browser cannot unpack this file. Export it as a PDF.', '이 브라우저에서는 문서를 열 수 없어요. PDF로 내보낸 뒤 첨부해 주세요.'],
  read: ['Could not read the file. Try selecting it again.', '파일을 읽지 못했어요. 다시 선택해 주세요.']
};
function fail(code, name='') {
  const ko = /^ko/i.test(globalThis.document?.documentElement?.lang || '');
  const err = new Error((name ? name+' — ' : '') + messages[code][ko ? 1 : 0]);
  err.attachmentCode = code;
  throw err;
}
function base64(bytes) {
  if (typeof bytes.toBase64 === 'function') return bytes.toBase64();
  let result = '';
  const step = 3 * 8192; // Avoid padding in the middle of the result.
  for (let i=0; i<bytes.length; i+=step) {
    result += btoa(String.fromCharCode(...bytes.subarray(i,i+step)));
  }
  return result;
}
function decode(bytes, plain=false) {
  const encoding = bytes[0]===255 && bytes[1]===254 ? 'utf-16le'
    : bytes[0]===254 && bytes[1]===255 ? 'utf-16be' : 'utf-8';
  let text;
  try { text = new TextDecoder(encoding,{fatal:true}).decode(bytes); }
  catch {
    if (!plain || encoding!=='utf-8') fail('encoding');
    try { text = new TextDecoder('euc-kr',{fatal:true}).decode(bytes); }
    catch { fail('encoding'); }
  }
  if (/[\x00-\x08\x0B\x0E-\x1F]/.test(text)) fail('encoding');
  return text;
}

// OOXML is a ZIP archive. Index the directory, then expand only the XML parts
// we actually read. Enforce a limit on the streamed bytes as well as metadata.
function officeArchive(bytes) {
  const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const u16 = pos=>view.getUint16(pos,true), u32 = pos=>view.getUint32(pos,true);
  let end = bytes.length-22;
  const lower = Math.max(0,end-65535);
  while (end>=lower && (u32(end)!==0x06054b50 || end+22+u16(end+20)!==bytes.length)) end--;
  if (end<lower || u16(end+4) || u16(end+6)) fail('format');
  const count = u16(end+10), directory = u32(end+16);
  if (count>4096 || directory+u32(end+12)>end) fail('office');
  const parts = new Map();
  let pos = directory;
  for (let i=0; i<count; i++) {
    if (pos+46>end || u32(pos)!==0x02014b50) fail('format');
    const len=u16(pos+28), next=pos+46+len+u16(pos+30)+u16(pos+32);
    if (next>end || len>1024) fail('format');
    const key=new TextDecoder().decode(bytes.subarray(pos+46,pos+46+len));
    if (parts.has(key)) fail('format');
    parts.set(key,pos);
    pos=next;
  }
  let remaining = 16*1024*1024;
  async function read(key) {
    const p=parts.get(key);
    if (p===undefined) fail('format');
    const method=u16(p+10), expected=u32(p+24), local=u32(p+42);
    if (u16(p+8)&1 || local+30>directory || u32(local)!==0x04034b50 || u16(local+8)!==method) fail('format');
    if (expected>Math.min(remaining,5*1024*1024)) fail('office');
    remaining-=expected;
    const start=local+30+u16(local+26)+u16(local+28), finish=start+u32(p+20);
    if (finish>directory) fail('format');
    const source=bytes.subarray(start,finish);
    if (method===0 && source.length===expected) return decode(source);
    if (method!==8) fail('format');
    let unzip;
    try { unzip=new DecompressionStream('deflate-raw'); } catch { fail('browser'); }
    const reader=new Blob([source]).stream().pipeThrough(unzip).getReader();
    const output=new Uint8Array(expected);
    let used=0;
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      if (used+value.length>expected) { await reader.cancel(); fail('office'); }
      output.set(value,used);
      used+=value.length;
    }
    if (used!==expected) fail('format');
    return decode(output);
  }
  return {parts,read};
}

function xml(source) {
  if (typeof DOMParser==='undefined') fail('browser');
  if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source)) fail('format');
  let tags=0;
  for (let i=0;i<source.length;i++) if (source.charCodeAt(i)===60 && ++tags>160000) fail('office');
  const doc=new DOMParser().parseFromString(source,'application/xml');
  if (doc.getElementsByTagNameNS('*','parsererror').length) fail('format');
  return doc;
}
function documentText(doc,limit) {
  const walk=doc.createTreeWalker(doc.documentElement,1); // SHOW_ELEMENT
  let el, out='';
  while ((el=walk.nextNode())) {
    switch(el.localName) {
      case 'p': case 'br': case 'cr': if (out && !out.endsWith('\n')) out+='\n'; break;
      case 'tab': out+='\t'; break;
      case 't':
        // A real OOXML text run contains only text, not nested elements.
        if (!el.childElementCount) out+=el.textContent;
        break;
    }
    if (out.length>limit) fail('long');
  }
  return out.trim();
}
async function office(bytes,ext,limit) {
  try {
    const {parts,read}=officeArchive(bytes);
    if (ext==='docx') return documentText(xml(await read('word/document.xml')),limit);
    let slides=[...parts.keys()].filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k))
      .sort((a,b)=>parseInt(a.slice(16),10)-parseInt(b.slice(16),10));
    if (!slides.length) fail('format');
    if (slides.length>250) fail('office');
    // Use presentation order, which can differ from ZIP filenames after edits.
    if (parts.has('ppt/presentation.xml') && parts.has('ppt/_rels/presentation.xml.rels')) {
      const rels=xml(await read('ppt/_rels/presentation.xml.rels'));
      const targets=new Map();
      for(const rel of rels.getElementsByTagNameNS('*','Relationship')) {
        const path=(rel.getAttribute('Target')||'').replace(/^\/?(?:ppt\/|\.\/)?/,'');
        const key='ppt/'+path;
        if (slides.includes(key)) targets.set(rel.getAttribute('Id'),key);
      }
      const main=xml(await read('ppt/presentation.xml'));
      const ordered=Array.from(main.getElementsByTagNameNS('*','sldId'),el=>
        targets.get([...el.attributes].find(a=>a.localName==='id' && a.prefix)?.value));
      if (ordered.length && ordered.every(Boolean) && new Set(ordered).size===ordered.length) slides=ordered;
    }
    let out='';
    for (let i=0; i<slides.length; i++) {
      const body=documentText(xml(await read(slides[i])),limit-out.length);
      if (body) out+='[Slide '+(i+1)+']\n'+body+'\n\n';
      if (out.length>limit) fail('long');
    }
    return out.trim();
  } catch(err) {
    if (err.attachmentCode) throw err;
    fail('format');
  }
}
async function prepare(file,name,room) {
  const ext=name.split('.').pop().toLowerCase();
  const image=Object.hasOwn(images,ext);
  const doc=ext==='docx' || ext==='pptx';
  if (!name.includes('.') || (!doc && !image && ext!=='pdf' && !textTypes.has(ext))) fail('type');
  if (!file.size) fail('empty');
  if (textTypes.has(ext) && file.size>room*4+4) fail('long');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if (bytes.length!==file.size) fail('read');
  const at=(offset,str)=>String.fromCharCode(...bytes.subarray(offset,offset+str.length))===str;
  if (ext==='pdf') {
    if (!at(0,'%PDF-')) fail('format');
    return {name,kind:'pdf',data:base64(bytes)};
  }
  if (image) {
    const mime=images[ext];
    const valid=mime==='image/png' ? at(0,'\x89PNG\r\n\x1a\n') && at(12,'IHDR')
      : mime==='image/webp' ? at(0,'RIFF') && at(8,'WEBP') && at(12,'VP8')
      : at(0,'\xff\xd8\xff');
    if (!valid) fail('format');
    return {name,kind:'image',data:base64(bytes),mime};
  }
  const data=doc ? await office(bytes,ext,room) : decode(bytes,true);
  if (!data.trim()) fail('empty');
  if (data.length>room) fail('long');
  return {name,kind:'text',data};
}
export async function prepareFiles(fileList) {
  const files=Array.from(fileList||[]);
  if (files.length>MAX_FILES) fail('count');
  if (files.reduce((sum,f)=>sum+f.size,0)>MAX_BYTES) fail('size');
  let room=MAX_TEXT;
  const result=[];
  for (const file of files) {
    const name=file.name.replace(/[\x00-\x1f\x7f\/\\\u202a-\u202e\u2066-\u2069]/g,'_').slice(-180);
    try {
      const item=await prepare(file,name,room);
      if (item.kind==='text') room-=item.data.length;
      result.push(item);
    } catch (err) { fail(err.attachmentCode || 'read',name); }
  }
  return result;
}
