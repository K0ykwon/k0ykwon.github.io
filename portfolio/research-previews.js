// Keep the reading links and citations usable independently of the sketches.
export const choices={
  spectrum:   {initial:1,en:['6 patches','12 patches','24 patches'],ko:['패치 6개','패치 12개','패치 24개']},
  records:    {initial:1,en:['Unit','Place','Event'],ko:['부대','장소','사건']},
  cameras:    {initial:1,en:['Detect','Check','Alert'],ko:['탐지','검증','경보']},
  features:   {initial:2,en:['Color','Shape','Both'],ko:['색상','모양','조합']},
  personas:   {initial:1,en:['Person A','Person B','Person C'],ko:['인물 A','인물 B','인물 C']},
  provenance: {initial:0,en:['Input A','Input B','Input C'],ko:['입력 A','입력 B','입력 C']},
  phase:      {initial:0,en:['Focus','Zero phase','Spread'],ko:['집중','위상 0','확산']},
  outcomes:   {initial:1,en:['1 win path','2 win paths','3 win paths'],ko:['승리 경로 1개','승리 경로 2개','승리 경로 3개']}
};

function mount(root,draw) {
  const config=choices[root.dataset.study];
  let step=config.initial;
  root.innerHTML='<div class="study-canvas"><svg viewBox="0 0 340 152" aria-hidden="true"></svg></div>'+
    '<div class="study-switch" role="group"></div><span class="ykr-a11y" role="status"></span>';
  const svg=root.querySelector('svg'), controls=root.querySelector('.study-switch');
  controls.setAttribute('aria-labelledby',root.closest('article').getAttribute('aria-labelledby'));
  const buttons=config.en.map((_,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.addEventListener('click',()=>{
      if(step===i) return;
      step=i;
      update();
      if(svg.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !root.closest('.mascots-paused')) {
        svg.animate([{opacity:.62,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:180});
      }
    });
    controls.append(btn);
    return btn;
  });
  function update() {
    const ko=document.documentElement.lang==='ko';
    const {drawing,description}=draw(step,ko);
    svg.innerHTML=drawing;
    root.querySelector('[role=status]').textContent=description;
    buttons.forEach((b,i)=>{
      b.textContent=(ko?config.ko:config.en)[i];
      b.setAttribute('aria-pressed',String(step===i));
    });
  }
  update();
  return update;
}

function init(panel) {
  const links=[...panel.querySelectorAll('a[data-ko-href]')].map(el=>({el,en:el.href}));
  let refresh=[];
  function localize() {
    for(const {el,en} of links) el.href=document.documentElement.lang==='ko'?el.dataset.koHref:en;
    for(const update of refresh) update();
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // Load the study-specific demos only on the first visit to Research.
  const observer=new MutationObserver(show);
  function show() {
    if(panel.hidden) return;
    observer.disconnect();
    import('./study-figures.js?v=20261230').then(figures=>{
      refresh=[...panel.querySelectorAll('.study-preview[data-study]')].map(root=>mount(root,figures[root.dataset.study]));
    });
  }
  observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  show();
}

if(typeof document!=='undefined') init(document.getElementById('ykr-panel-research'));
