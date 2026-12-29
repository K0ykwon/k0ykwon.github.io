// Use only the site's issue catalogue and links to its published editions.
export function editions(data) {
  const groups = new Map();
  for (const item of data?.articles ?? []) {
    const {category,slug,date,title} = item ?? {};
    if (!['AI','DEV','QPU'].includes(category) || !/^\d{4}-\d\d-\d\d$/.test(date) ||
        slug !== date+'-'+category.toLowerCase() || typeof title!=='string' || !title.trim()) continue;
    if (!groups.has(category)) groups.set(category,[]);
    groups.get(category).push({title,slug,date});
  }
  return groups;
}

// The evidence comes from the same article as the full Research page.
export function evidence(paper, lang) {
  const passages = [
    ['approach','Which patches are sent?', '어떤 영역을 보내나요?', 'Patch ranking','우선순위가 높은 패치'],
    ['approach','How is data compressed?', '어떻게 압축하나요?', 'autoencoder bottleneck','오토인코더의 병목 표현'],
    ['results','Which datasets were used?', '어떤 데이터를 썼나요?', 'KSC and Salinas','KSC와 Salinas']
  ];
  return passages.flatMap(([section,en,ko,key,keyword])=>{
    const focus = lang==='ko' ? keyword : key;
    const source = paper[section][lang].split(/(?<=[.!?])\s+/).find(s=>s.includes(focus));
    if (!source) return [];
    const [start,end] = source.split(focus);
    return [{question:lang==='ko'?ko:en, start,focus,end}];
  });
}

const tr=(en,ko)=>document.documentElement.lang==='ko'?ko:en;
const motion=()=>!document.querySelector('#ykr-sliding-portfolio.mascots-paused') &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;

function animate(el,from) {
  if (!motion() || !el.animate) return;
  el.getAnimations().forEach(animation=>animation.cancel());
  el.animate([from,{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)'});
}

// One focusable group of choices. Leave vertical arrows for page scrolling in horizontal groups.
function choices(container,select,vertical=false) {
  const buttons=[...container.querySelectorAll('button')];
  let active=0;
  function choose(i) {
    active=(i+buttons.length)%buttons.length;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===active)));
    select(active);
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>choose(i));
    b.addEventListener('keydown',e=>{
      const keys=vertical?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      choose(i+(e.key===keys[0]?-1:1));
      buttons[active].focus({preventScroll:true});
    });
  });
  return choose;
}

const svg=(viewBox,body)=>'<svg aria-hidden="true" viewBox="'+viewBox+'" fill="none" stroke="currentColor">'+body+'</svg>';
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
// Original print patterns for each of the three series.
function print(category) {
  const drawing = {
    AI:()=>repeat(26,i=>'<path d="M-4 '+(94-i*2.7)+' C70 '+(96-i*4.4)+' 65 '+(5+i*4.2)+' 132 '+(5+i*3.1)+' S214 '+(134-i*4)+' 285 '+(25+i*1.6)+'"/>'),
    DEV:()=>repeat(14,i=>'<path d="M'+(72-i*6)+' 0l-49 50 49 50M'+(208+i*6)+' 0l49 50-49 50M'+(152+i*4)+' 0l-76 100"/>'),
    QPU:()=>repeat(21,i=>'<ellipse cx="140" cy="50" rx="124" ry="33" transform="rotate('+(i*4-40)+' 140 50)"/>')
  };
  return svg('0 0 280 100','<g stroke-width="1.75">'+drawing[category]()+'</g>');
}
async function newsletter(el) {
  const response=await fetch(new URL('../apps/newsletter/publication.json',import.meta.url),{cache:'no-cache'});
  if (!response.ok) return;
  const groups=editions(await response.json());
  if (!groups.size) return;
  const topics=['AI','DEV','QPU'].filter(topic=>groups.has(topic));
  const arrow=svg('0 0 24 24','<path d="M4 12h16m-7-7 7 7-7 7" stroke-width="2"/>');
  el.innerHTML=`
    <div class="sw-tools"><div class="issue-topics" role="group"></div>
      <div class="issue-pager"><button type="button">${arrow}</button><button type="button">${arrow}</button></div>
    </div>
    <div class="sw-field issue-field">
      <div class="issue-pack">
        <a class="issue-cover">
          <span class="issue-mast"><b>NEWSLETTER</b><time></time></span>
          <span class="issue-art"></span>
          <strong class="issue-title" lang="ko" aria-live="polite"></strong>
          <span class="issue-foot"><b></b><span></span></span>
        </a>
      </div>
    </div>`;
  const tabs=el.querySelector('.issue-topics');
  for (const topic of topics) {
    const b=document.createElement('button');
    b.type='button';
    b.textContent=topic;
    tabs.append(b);
  }
  const [back,next]=el.querySelectorAll('.issue-pager button');
  const cover=el.querySelector('.issue-cover');
  const date=cover.querySelector('time');
  let topic, index=0;
  const positions=topics.map(()=>0);
  function show(direction) {
    const items=groups.get(topic);
    index=(index+direction+items.length)%items.length;
    positions[topics.indexOf(topic)]=index;
    const issue=items[index];
    date.dateTime=issue.date;
    date.textContent=issue.date.replaceAll('-','.');
    cover.href='apps/newsletter/'+issue.slug+'/';
    cover.querySelector('.issue-title').textContent=issue.title;
    cover.querySelector('.issue-foot b').textContent=topic+'   /   '+String(index+1).padStart(2,'0')+'   —   '+items.length;
    back.disabled=next.disabled=items.length===1;
    animate(cover,{opacity:.2,transform:'translateX('+(direction<0?-22:22)+'px) rotate(5deg)'});
  }
  const choose=choices(tabs,i=>{
    topic=topics[i];
    el.dataset.topic=topic;
    index=positions[i];
    cover.querySelector('.issue-art').innerHTML=print(topic);
    show(0);
  });
  choose(0);
  back.onclick=()=>show(-1);
  next.onclick=()=>show(1);
  // A horizontal swipe turns a page. Leave taps, vertical pan and pinch zoom native.
  let start,swiped=false;
  cover.draggable=false;
  cover.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    swiped=false;
    start={id:e.pointerId,x:e.clientX,y:e.clientY};
    cover.setPointerCapture(e.pointerId);
  });
  cover.addEventListener('pointerup',e=>{
    if(start?.id!==e.pointerId) return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    swiped=Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy);
    if(swiped) show(dx<0?1:-1);
    start=null;
  });
  cover.addEventListener('lostpointercapture',()=>{start=null;});
  cover.addEventListener('click',e=>{
    if(swiped && e.detail) e.preventDefault();
    swiped=false;
  });
  cover.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    show(e.key==='ArrowLeft'?-1:1);
  });
  return ()=>{
    tabs.setAttribute('aria-label',tr('Topic','분야'));
    back.setAttribute('aria-label',tr('Previous article','이전 글'));
    next.setAttribute('aria-label',tr('Next article','다음 글'));
    cover.querySelector('.issue-foot span').textContent=tr('Read in Korean','글 읽기');
  };
}

const rentalTerms=[
  {en:['The deposit is ','₩10,000,000','.','Deposit'],ko:['보증금은 ','1,000만 원','으로 한다.','보증금']},
  {en:['Rent is due ','on the 5th',' each month.','Monthly due date'],ko:['월세는 ','매월 5일','에 납부한다.','월세 납부일']},
  {en:['The lease runs for ','24 months','.','Lease term'],ko:['임대차 기간은 ','24개월','로 한다.','계약 기간']}
];
function miney(el) {
  const key=svg('0 0 58 42','<path stroke-width="4" stroke-linejoin="round" fill="#ff9bd2" d="M4 20a14 14 0 1 0 27-5H54v10h-5v6h-7v-6H31A14 14 0 0 0 4 20Z"/><circle cx="13" cy="20" r="3" fill="currentColor"/>');
  const signature=svg('0 0 100 30','<path stroke-width="2" stroke-linecap="round" d="M3 24Q39-8 32 8T21 25Q20 20 48 6C62-2 25 31 53 17S49 26 69 17L91 10M34 26L97 19"/>');
  const lens=svg('0 0 52 52','<path stroke="black" stroke-width="11" d="m32 32 16 16"/><path stroke="#ff9bd2" stroke-width="6" d="m32 32 16 16"/><circle cx="21" cy="21" r="17" fill="white" stroke-width="4"/><circle cx="21" cy="21" r="13" fill="#ff9bd2" stroke-width="2"/><path d="M13 20q1-6 7-7" stroke="white" stroke-width="3" stroke-linecap="round"/>');
  el.innerHTML=`
    <div class="sw-tools"><span></span><small></small></div>
    <div class="sw-field lease-field">
      <div class="lease-paper">
        <div class="lease-title"><b></b>${key}</div>
        <div class="lease-selector">
          <div class="lease-lines" role="group">
            ${repeat(rentalTerms.length,i=>'<button type="button"><small>0'+(i+1)+'</small><span></span></button>')}
          </div>
          <button type="button" class="lease-lens">${lens}</button>
        </div>
        <div class="lease-sign">${signature}</div>
      </div>
      <div class="lease-result" aria-live="polite" aria-atomic="true"><span></span><b></b></div>
    </div>`;
  const lines=el.querySelector('.lease-lines');
  const handle=el.querySelector('.lease-lens');
  const buttons=[...lines.querySelectorAll('button')];
  const result=el.querySelector('.lease-result');
  let selected=0;
  function display(i) {
    selected=i;
    const [,,,label]=rentalTerms[i][document.documentElement.lang];
    const selectedText=buttons[i].querySelector('mark').textContent;
    result.firstElementChild.textContent=label;
    result.lastElementChild.textContent=selectedText;
    handle.style.setProperty('--term',i);
    animate(result.lastElementChild,{opacity:0,transform:'translateY(6px)'});
  }
  const choose=choices(lines,display,true);
  let grab,dragged=false;
  handle.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    dragged=false;
    grab={id:e.pointerId,y:e.clientY,term:selected};
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{
    if(grab?.id!==e.pointerId) return;
    const dy=e.clientY-grab.y;
    if(Math.abs(dy)>6) dragged=true;
    const i=Math.round(grab.term+dy/buttons[0].offsetHeight);
    if(i!==selected && buttons[i]) choose(i);
  });
  handle.addEventListener('lostpointercapture',()=>{grab=null;});
  handle.addEventListener('click',e=>{
    if(!dragged || !e.detail) choose(selected+1);
    dragged=false;
  });
  return ()=>{
    handle.setAttribute('aria-label',tr('Drag the lens or select the next clause','돋보기를 끌거나 다음 조항 선택'));
    el.querySelector('.sw-tools span').textContent=tr('Pick a clause or drag the lens','조항 선택 또는 돋보기 드래그');
    el.querySelector('.sw-tools small').textContent=tr('Sample lease','예시 계약서');
    el.querySelector('.lease-title b').textContent=tr('Rental agreement','임대차계약서');
    lines.setAttribute('aria-label',tr('Lease clauses','계약 조항'));
    buttons.forEach((b,i)=>{
      const [pre,term,post]=rentalTerms[i][document.documentElement.lang];
      const mark=document.createElement('mark');
      mark.textContent=term;
      b.lastElementChild.replaceChildren(pre,mark,post);
    });
    choose(selected);
  };
}

async function assistant(el) {
  const {default:paper}=await import('../content/research/mission-aware-hyperspectral/article.js?v=20261031-research-posts');
  if (!['ko','en'].every(lang=>evidence(paper,lang).length===3)) return;
  const lines=repeat(3,i=>'<g transform="translate(0 '+(i*22)+')"><rect x="11" y="49" width="73" height="17"/><path d="M14 54h63M14 60h'+(45+7*i)+'" stroke-width="2.8"/></g>');
  const sheet=svg('0 0 110 136',`
    <path d="M5 10h73l23 23v98H5Z" fill="#36c9bb" stroke-width="3"/>
    <path d="M2 3H73L96 26V126H2Z" fill="#fff" stroke-width="3"/>
    <path d="M73 3V26H96" fill="#36c9bb" stroke-width="3"/>
    <path d="M14 15v16m0-15h5a4 4 0 1 1 0 8h-5m16-8v14h3a7 7 0 1 0 0-14zm17 15V16h10m-10 7h8" stroke-width="3.5"/>
    <path d="M14 40h69" stroke-width="2"/>
    ${lines}`);
  el.innerHTML=`
    <div class="sw-tools"><span></span><small></small></div>
    <div class="sw-field qa-field">
      <div class="qa-dialogue">
        <a class="qa-sheet" href="#research/mission-aware-hyperspectral">${sheet}</a>
        <div class="qa-questions" role="group">${repeat(3,()=>'<button type="button"></button>')}</div>
      </div>
      <div class="qa-evidence" aria-live="polite" aria-atomic="true">
        <small></small><blockquote></blockquote>
      </div>
    </div>`;
  const questions=el.querySelector('.qa-questions');
  const highlights=el.querySelectorAll('.qa-sheet rect');
  const quote=el.querySelector('blockquote');
  let answers,selected=0;
  const choose=choices(questions,i=>{
    selected=i;
    highlights.forEach((band,j)=>band.classList.toggle('current',i===j));
    const {start,focus,end}=answers[i];
    const mark=document.createElement('mark');
    mark.textContent=focus;
    quote.replaceChildren(start,mark,end);
    animate(quote,{opacity:0,transform:'translateY(5px)'});
  },true);
  return ()=>{
    el.querySelector('.sw-tools span').textContent=tr('Choose a question','질문을 선택하세요');
    el.querySelector('.sw-tools small').textContent=tr('Sample Q&A','질의응답 예시');
    el.querySelector('.qa-sheet').setAttribute('aria-label',tr('Read the source paper','예시 논문 읽기'));
    el.querySelector('.qa-evidence small').textContent=tr('Source · Hyperspectral imaging','근거 문장 · 초분광 영상 연구');
    questions.setAttribute('aria-label',tr('Questions about the paper','논문에 대한 질문'));
    answers=evidence(paper,document.documentElement.lang);
    answers.forEach(({question},i)=>questions.children[i].textContent=question);
    choose(selected);
  };
}

function mount(el) {
  const load={newsletter,miney,assistant}[el.dataset.preview];
  const fallback=el.querySelector('a') || el.parentElement.querySelector('.ykr-action-row a').cloneNode(true);
  const showLink=()=>{
    fallback.className='preview-fallback';
    el.replaceChildren(fallback);
    if (el.dataset.preview!=='newsletter') {
      fallback.textContent=tr('View repository','저장소 보기');
    }
  };
  let update;
  new MutationObserver(()=>update?.()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  Promise.resolve().then(()=>load(el)).then(translate=>{
    update=translate || showLink;
    update();
  }).catch(()=>{update=showLink;update();});
}

if (typeof document!=='undefined') {
  const previews=document.querySelectorAll('.software-grid [data-preview]');
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        mount(entry.target);
      }
    },{rootMargin:'200px'});
    previews.forEach(el=>observer.observe(el));
  } else previews.forEach(mount);
}
