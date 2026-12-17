import {POSTS} from '../blog/posts.js?v=20261208-labs';
import {localizePost} from '../blog/localization.js?v=20261208-labs';
import {categoryNames, trails, rankWriting, locateSection, snippet, sectionAliases} from './writing-data.js?v=20261217-unified';

const escape = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain = html => {
  const doc=document.createElement('template');
  doc.innerHTML=String(html??'').replace(/<\/(?:p|div|li|h[1-6]|td|tr)>|<br\s*\/?>/gi,' $&');
  return (doc.content.textContent??'').replace(/\s+/g,' ').trim();
};
const copy = {
  en:{eyebrow:'READING TRAILS',start:'Follow a question',more:'Two more questions',trail:'Start here',next:'Then read',archive:'The archive',search:'Search writing',placeholder:'Try “duplicate paths” or “latent space”',all:'All topics',none:'No matches. Try a shorter phrase, or clear the filters.',reset:'Clear filters',section:'Matched section',go:'Read section',goArticle:'Read article',count:n=>n===1?'1 article':n+' articles'},
  ko:{eyebrow:'읽기의 시작점',start:'질문에서 시작하기',more:'다른 질문 두 개',trail:'첫 글',next:'다음 글',archive:'전체 글',search:'글 검색',placeholder:'예: 중복 경로, 잠재 공간',all:'모든 주제',none:'맞는 글이 없어요. 짧은 검색어를 써 보거나 필터를 지워 보세요.',reset:'검색·필터 지우기',section:'관련 절',go:'이 절 읽기',goArticle:'글 읽기',count:n=>n+'편'}
};
export function mountWriting(root,initialLang) {
  const enDocs=POSTS.map(p=>localizePost(p,'en'));
  const index=POSTS.map((p,order)=>{
    const en=enDocs[order];
    return {slug:p.slug,category:p.category,order,en,ko:p,keywords:[p.title,p.summary,p.id,p.category,p.subcategory,...(p.tags??[]),en.title,en.summary,...(categoryNames[p.category]??[])].join(' '),
      sections:p.sections.map(s=>{
        const translated=en.sections.find(t=>t.id===s.id);
        const koBody=plain(s.html), enBody=translated?.html===s.html?koBody:plain(translated?.html);
        return {id:s.id,koTitle:s.title,enTitle:translated?.title??s.title,koBody,enBody,headings:[s.title,translated?.title,sectionAliases(p.slug,s.id)].join(' '),body:koBody+' '+enBody};
      })};
  });
  const map=new Map(index.map(x=>[x.slug,x]));
  const categories=['all',...Object.keys(categoryNames).filter(c=>index.some(x=>x.category===c)),...new Set(index.map(x=>x.category).filter(c=>!categoryNames[c]))];
  let lang=initialLang, query='', category='all';
  const t=()=>copy[lang]??copy.en;
  const locale=()=>lang==='ko'?1:0;
  const doc=row=>lang==='ko'?row.ko:row.en;
  const label=c=>c==='all'?t().all:categoryNames[c]?.[locale()]??c;

  function trailsMarkup() {
    const cards = trails.filter(group=>group.path.every(s=>map.has(s))).map((group,i)=>{
      const [first,second]=group.path.map(s=>map.get(s));
      return `<div class="wr-trail"><span class="wr-number" aria-hidden="true">0${i+1}.</span><div class="wr-trail-body"><span class="wr-topic">${escape(group.topic[locale()])}</span><h3>${escape(group.question[locale()])}</h3><p>${escape(group.hint[locale()])}</p><div class="wr-trail-links"><a class="wr-first cursor-interaction" href="#blog/${first.slug}"><span>${t().trail} ·</span> ${escape(doc(first).title)} <span aria-hidden="true">↗</span></a><a class="cursor-interaction" href="#blog/${second.slug}"><span>${t().next} ·</span> ${escape(doc(second).title)}</a></div></div></div>`;
    });
    const open=root.querySelector('.wr-more')?.open??!matchMedia('(max-width: 620px)').matches;
    return (cards[0]??'')+(cards.length>1?`<details class="wr-more"${open?' open':''}><summary>${t().more}</summary>${cards.slice(1).join('')}</details>`:'');
  }
  function resultMarkup({row,section}) {
    const p=doc(row); const ko=lang==='ko';
    const target=section?locateSection(row.slug,section.id):'#blog/'+row.slug;
    const excerpt=section?snippet(ko?section.koBody:section.enBody||section.koBody,query):'';
    const sec=section?(ko?section.koTitle:section.enTitle):'';
    return `<li class="wr-result"><a class="cursor-interaction" href="${escape(target)}"><span class="wr-result-copy"><span class="wr-result-meta">${escape(label(row.category))}${p.published?' · '+escape(p.published):''}</span><strong>${escape(p.title)}</strong>${section?`<span class="wr-match"><b>${t().section}:</b> ${escape(sec)}</span>`:'<span class="wr-summary">'+escape(p.summary)+'</span>'}${excerpt?`<span class="wr-summary">${escape(excerpt)}</span>`:''}</span><span class="wr-arrow" aria-label="${section?t().go:t().goArticle}">↗</span></a></li>`;
  }
  function refresh() {
    for(const button of root.querySelectorAll('[data-wr-category]'))button.setAttribute('aria-pressed',String(button.dataset.wrCategory===category));
    const matches=rankWriting(index,query,category);
    const list=root.querySelector('[data-wr-results]');
    list.innerHTML=matches.map(resultMarkup).join('');
    root.querySelector('[data-wr-count]').textContent=t().count(matches.length);
    root.querySelector('[data-wr-empty]').hidden=Boolean(matches.length);
    root.querySelector('[data-wr-clear]').hidden=!query && category==='all';
  }
  function render() {
    const active=root.contains(document.activeElement)?document.activeElement:null;
    const restoreInput=active?.matches('[data-wr-search]'),restoreCategory=active?.dataset.wrCategory;
    root.innerHTML=`<section class="wr-start" aria-labelledby="wr-start"><p class="wr-eyebrow">${t().eyebrow}</p><h2 id="wr-start">${t().start}</h2><div class="wr-trails">${trailsMarkup()}</div></section><section class="wr-archive" aria-labelledby="wr-archive"><div class="wr-archive-head"><h2 id="wr-archive">${t().archive}</h2><p data-wr-count role="status"></p></div><label class="wr-search"><span>${t().search}</span><input type="search" data-wr-search placeholder="${escape(t().placeholder)}" autocomplete="off" spellcheck="false"></label><div class="wr-filters" role="group" aria-label="${lang==='ko'?'글 분류':'Writing categories'}">${categories.map(cat=>`<button type="button" data-wr-category="${escape(cat)}" aria-pressed="false">${escape(label(cat))}</button>`).join('')}</div><p class="wr-empty" data-wr-empty hidden>${t().none}</p><button type="button" class="wr-clear" data-wr-clear hidden>${t().reset}</button><ul class="wr-results" data-wr-results></ul></section>`;
    const input=root.querySelector('[data-wr-search]');input.value=query;
    refresh();
    if(restoreInput)input.focus({preventScroll:true});
    else if(restoreCategory)[...root.querySelectorAll('[data-wr-category]')].find(x=>x.dataset.wrCategory===restoreCategory)?.focus({preventScroll:true});
  }
  root.addEventListener('input',e=>{if(e.target.matches('[data-wr-search]')){query=e.target.value;refresh();}});
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-wr-category],[data-wr-clear]');if(!b)return;
    if(b.hasAttribute('data-wr-clear')){query='';category='all';const input=root.querySelector('[data-wr-search]');input.value='';input.focus({preventScroll:true});}
    else category=b.dataset.wrCategory;
    refresh();
  });
  render();
  return {setLanguage(next){if(next!==lang){lang=next;render();}}};
}
