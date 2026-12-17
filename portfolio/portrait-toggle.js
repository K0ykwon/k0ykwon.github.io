const key='portfolio.about.portrait';
const modes=new Set(['photo','character']);

export function mountPortraitToggle(root,storage) {
  const buttons=[...root.querySelectorAll('[data-portrait-mode]')];
  const images=[...root.querySelectorAll('[data-portrait-image]')];
  const controls=root.querySelector('.about-portrait-switch');
  if (!controls || buttons.length!==2 || images.length!==2) return;
  function select(mode) {
    if (!modes.has(mode)) return;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.portraitMode===mode));
    for (const image of images) image.hidden=image.dataset.portraitImage!==mode;
  }
  let initial='photo';
  try { initial=storage?.getItem(key)||initial; } catch {}
  select(modes.has(initial)?initial:'photo');
  controls.hidden=false;
  controls.addEventListener('click',event=>{
    const button=event.target.closest('button[data-portrait-mode]');
    if (!button || !buttons.includes(button)) return;
    const mode=button.dataset.portraitMode;
    select(mode);
    try { storage?.setItem(key,mode); } catch {}
  });
}

if (typeof document!=='undefined') {
  const root=document.querySelector('[data-portrait-toggle]');
  if (root) {
    let storage;
    try { storage=window.localStorage; } catch {}
    mountPortraitToggle(root,storage);
  }
}
