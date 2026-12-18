const key='portfolio.about.portrait';

export function mountPortraitToggle(button,storage) {
  const photo=button.querySelector('[data-portrait-image="photo"]');
  const character=button.querySelector('[data-portrait-image="character"]');
  if (!photo || !character) return;

  function showCharacter(visible) {
    photo.hidden=visible;
    character.hidden=!visible;
    button.setAttribute('aria-pressed',String(visible));
  }

  let saved;
  try { saved=storage?.getItem(key); } catch {}
  showCharacter(saved==='character');
  button.addEventListener('click',()=>{
    const next=character.hidden;
    showCharacter(next);
    try { storage?.setItem(key,next?'character':'photo'); } catch {}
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
