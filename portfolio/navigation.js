import {routeFor, sectionFor, askedPage} from './routes.js?v=20261218-ask';

{
  const html = document.documentElement;
  const root = document.getElementById('ykr-sliding-portfolio');
  const select = selector => root.querySelector(selector);
  const stage = select('.ykr-stage');
  const menu = select('.ykr-menu');
  const links = Array.from(menu.querySelectorAll('[data-page]'));
  const routes = new Map(links.map(link => [link.dataset.page, {
    link, panel: document.getElementById(link.getAttribute('aria-controls')),
    en: link.querySelector('.ykr-menu-word').textContent
  }]));
  const translations = {home:'홈',about:'소개',research:'연구',software:'소프트웨어',writing:'글',contact:'연락처'};
  const home = select('.ykr-home-button');
  const compactMenu = select('.ykr-compact');
  const progress = select('.ykr-progress');
  const wordmark = select('.ykr-rail-art');
  const art = select('.ykr-home-art');
  const main = select('.ykr-content');
  const status = select('.ykr-announcement');
  const copy = select('[data-copy-email]');
  const artLabel = art.getAttribute('aria-label');
  const languageSwitch = select('.ykr-language');
  const langButtons = [...root.querySelectorAll('[data-lang]')];
  const textNodes = [...root.querySelectorAll('[data-ko]')].map(node => ({
    node, en:node.innerHTML, ko:node.dataset.ko
  }));
  const localizedLinks = [...root.querySelectorAll('a[data-ko-href]')].map(node => ({
    node, en:node.href, ko:node.dataset.koHref
  }));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const homeTitle = document.title;
  const focus = item => item?.focus({preventScroll:true});
  const reader = select('#reader');
  const readerTitle = select('#page-title');
  const readerParent = select('#reader-parent');
  const intro = select('#page-intro');
  const originalLanguage = select('#reader-language');
  const content = select('#page-content');
  let readerVersion = 0;
  let disposeReader;
  let currentPath;
  let styleReady;
  const archive = select('#writing-archive');
  let archiveLanguage, archiveVersion=0, disposeArchive, archiveModule;

  // Reuse the original Blog index and controls, directly below the Writing title.
  async function showArchive(scrollY) {
    const lang=html.lang;
    if (archiveLanguage===lang) return;
    const version=++archiveVersion;
    archive.setAttribute('aria-busy','true');
    try {
      const [library] = await Promise.all([import('./reader.js?v=20261228-bilingual'),loadReaderStyles()]);
      archiveModule ??= library.preparePage('blog');
      const prepare = await archiveModule;
      if (version!==archiveVersion || lang!==html.lang) return;
      const state = archiveLanguage ? library.captureState(archive) : null;
      const page=prepare(lang,{resetCategory:false});
      disposeArchive?.();
      archive.innerHTML=page.body;
      disposeArchive=page.mount(archive,state);
      archiveLanguage=lang;
      archive.removeAttribute('aria-busy');
      if (currentPath==='writing') positionPage(scrollY);
    } catch (error) {
      if (version!==archiveVersion) return;
      console.error(error);
      archive.removeAttribute('aria-busy');
      archiveModule=undefined;
      const retry=document.createElement('button');
      retry.textContent=lang==='ko'?'글 목록 다시 불러오기':'Retry loading posts';
      retry.onclick=()=>showArchive(window.scrollY);
      archive.replaceChildren(retry);
      measure();
    }
  }

  // The homepage and five section overviews do not depend on article code or fonts.
  function loadReaderStyles() {
    if (!styleReady) {
      const styles = [
        'assets/vendor/katex/katex.min.css', 'blog/blog.css',
        'content/research/historical-battle-records/demo.css',
        'content/research/articles.css', 'portfolio/reader.css?v=20261218-sort',
        'blog/training-flow.css?v=20261218-map2',
        'content/posts/quantum-computing-01/qubit.css?v=20261218-qubit',
        'blog/quantum.css?v=20261219-quantum',
        'content/posts/ichs-ai-visual-guide/visuals.css?v=20261228-bilingual',
        'content/posts/solar-cell-regression/visuals.css?v=20261228-bilingual'
      ];
      styleReady = Promise.all(styles.map(href => new Promise(resolve => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = link.onerror = resolve;
        document.head.append(link);
      })));
    }
    return styleReady;
  }
  const viewName = name => html.lang === 'ko' ? translations[name] : (routes.get(name)?.en || 'Home');
  let current = null;
  let copyTimeout, copyOrder = 0;
  let previousEntry = 0, serial = 0;
  const positions = new Map();
  try { history.scrollRestoration = 'manual'; } catch (_) {}

  // Keep both labels in one grid cell. Switching language leaves each row in place.
  links.forEach((link, index) => {
    const key = link.dataset.page;
    const word = link.querySelector('.ykr-menu-word');
    const labels = ['en','ko'].map(lang => {
      const label = document.createElement('span');
      label.lang = lang;
      label.textContent = lang === 'en' ? routes.get(key).en : translations[key];
      return label;
    });
    word.setAttribute('aria-hidden','true');
    word.replaceChildren(...labels);
    link.style.setProperty('--order',index);
  });

  function finishEntrance() {
    html.classList.remove('home-entry','playing');
  }

  function playEntrance() {
    if (motion.matches || current !== 'home' || !html.classList.contains('home-entry')) {
      finishEntrance();
      return;
    }
    // Decode the cover before animating its four bands. Input never waits for the animation.
    const image = new Image();
    image.src = document.querySelector('link[rel=preload][as=image]').href;
    const start = () => {
      if (!html.classList.contains('home-entry') || current !== 'home') return;
      html.classList.add('playing');
      const last = links.at(-1);
      last.addEventListener('animationend', event => {
        if (event.animationName === 'menu-in') finishEntrance();
      }, {once:true});
    };
    if (image.decode) image.decode().then(start,finishEntrance);
    else start();
  }

  // Cancel only the text transition. The menu's horizontal motion can continue.
  let textAnimation;
  function fadeCopy(element) {
    textAnimation?.cancel();
    if (motion.matches || !element?.animate) return;
    textAnimation = element.animate(
      [{opacity:.22,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:200,easing:'cubic-bezier(.22,1,.36,1)'}
    );
  }

  function labelMenu() {
    routes.forEach(({link,panel}, key) => {
      const label = viewName(key);
      link.setAttribute('aria-label', label);
      panel.querySelector('h1 span').textContent = label;
    });
  }
  // Keep menu coordinates independent of the active section's height.
  function measure() {
    const width = root.clientWidth;
    if (!width) return;
    const frame = stage.clientWidth;
    const inset = (width - frame) / 2;
    const viewport = document.documentElement.clientHeight;
    const compact = width <= 620;
    const style = root.style;
    const px = (name, number) => style.setProperty('--ykr-' + name, number + 'px');
    px('home-edge',Math.round(.04 * width - inset));
    const guide=select('#ask');
    const stacked=compact || html.dataset.layout==='stack';
    // Position against the visible lettering, excluding the transparent margins in the SVG.
    const sheetWidth=compact? width*1.29 : Math.min(frame*(stacked?1.14:1),stacked?1220:1280,
      Math.max(766,(viewport-(stacked?261:205))/.44));
    const rowHeight=compact?54:64;
    const gap=compact?Math.max(18,Math.min(37,viewport*.036)):Math.max(18, Math.min(42,.03*sheetWidth));
    const menuGap=compact?26:42;
    const inkHeight=sheetWidth*.438;
    const blockHeight=inkHeight+gap+rowHeight+(stacked ? menuGap+(compact?132:48) : 0);
    const inkTop=Math.max(compact?80:74,Math.floor((viewport-blockHeight)/2)-(compact?0:3));
    const askY=Math.round(inkTop+inkHeight+gap);
    let coverX=0;
    if(compact) {
      px('menu-open-x',24);
      px('menu-open-y',62);
    } else {
      const sectionHeight = Math.min(Math.max(580,frame * .65),Math.max(frame * .46 + 62,viewport));
      const belowMark = wordmark.offsetTop + wordmark.offsetHeight + 32;
      px('menu-open-x',Math.round(frame * .035));
      px('menu-open-y',Math.round(Math.max(belowMark, sectionHeight - frame * .361)));
      if(stacked) coverX=Math.round((frame-sheetWidth*.804)/2);
      else {
        const labelEnd=Math.max(...links.map(link => {
          const word=link.querySelector('.ykr-menu-word');
          return word.offsetLeft+word.offsetWidth;
        }));
        const menuOffset=sheetWidth*.795+Math.min(128,(width-sheetWidth)*.14);
        coverX=Math.round(Math.max(-inset,(frame-menuOffset-labelEnd-sheetWidth*.01)/2));
        px('menu-home-x',Math.round(coverX+menuOffset));
        style.setProperty('--ykr-menu-home-y','calc('+Math.round(inkTop+inkHeight*.55)+'px - 50%)');
      }
    }
    px('cover-x',coverX);
    px('cover-width',compact?width:sheetWidth*.78);
    px('sheet-top',Math.round(inkTop-sheetWidth*.155));
    px('guide-top',askY);
    px('guide-x',compact?24:Math.round(coverX+sheetWidth*.042));
    const guideWidth=compact?width-48:Math.round(sheetWidth*.722);
    px('guide-width',guideWidth);
    px('guide-line',rowHeight);
    px('row-type',Math.min(25,Math.max(16,guideWidth*.028)));
    const guideHeight=guide.offsetHeight || rowHeight;
    if(stacked) {
      px('menu-home-x',compact?24:Math.round(coverX+sheetWidth*.042));
      px('menu-home-y',askY+guideHeight+menuGap);
    }
    const baseHeight=Math.ceil(Math.max(viewport,askY+guideHeight+(stacked?menuGap+(compact?132:48):0)+78));
    px('scene-base',baseHeight);
    const top = parseFloat(getComputedStyle(main).top) || 0;
    const bottomSpace = location.pathname === '/chat' ? 64 : 100;
    const height = current === 'home' ? baseHeight : Math.max(viewport,top + main.getBoundingClientRect().height + bottomSpace,
      compact ? 620 : wordmark.offsetTop + wordmark.offsetHeight + 370);
    const value = Math.ceil(height) + 'px';
    if (stage.style.height !== value) stage.style.height = value;
    syncScroll();
  }
  function syncScroll() {
    const y = window.scrollY;
    const show = routes.has(current) && root.clientWidth <= 620 && y > 96;
    if (compactMenu.hidden !== !show) compactMenu.hidden = !show;
    const reading = !reader.hidden && !reader.hasAttribute('aria-busy') && currentPath !== 'blog';
    if (progress.hidden !== !reading) progress.hidden = !reading;
    if (reading) {
      const end = html.scrollHeight - html.clientHeight;
      progress.style.transform = 'scaleX(' + (end > 0 ? Math.max(0,Math.min(1,y/end)) : 0) + ')';
    }
  }
  compactMenu.addEventListener('click', () => {
    focus(routes.get(current)?.link);
    window.scrollTo({top:0,behavior:motion.matches ? 'instant' : 'smooth'});
  });
  window.addEventListener('scroll',syncScroll,{passive:true});
  let pending = 0;
  function queueMeasure() {
    if (!pending) pending=requestAnimationFrame(() => { pending=0; measure(); });
  }
  const setTitle = () => {
    document.title = current === 'home' ? homeTitle : viewName(current) + ' — Youngkwon Ko';
    compactMenu.textContent = viewName(current) + ' ↑';
    compactMenu.setAttribute('aria-label',html.lang === 'ko' ?
      viewName(current) + ' · 메뉴로 이동' : viewName(current) + ' · Back to menu');
  };
  function resetCopy() {
    ++copyOrder;
    clearTimeout(copyTimeout);
    copy.textContent = html.lang === 'ko' ? copy.dataset.ko : 'Copy email address';
  }

  function resetReader() {
    ++readerVersion;
    disposeReader?.();
    disposeReader = undefined;
    reader.hidden = true;
    reader.removeAttribute('aria-busy');
    content.replaceChildren();
  }

  function positionPage(y) {
    // Restoring a scroll offset requires the destination's full height immediately.
    if (y) root.classList.add('restoring');
    measure();
    window.scrollTo(0, y);
    syncScroll();
    if (y) {
      stage.getBoundingClientRect();
      root.classList.remove('restoring');
    }
  }

  function revealArticleDiagram() {
    const prefix = '#' + currentPath + '/section/';
    if (!location.hash.startsWith(prefix)) return;
    const section = location.hash.slice(prefix.length);
    const diagram = section === 'training' ? content.querySelector('[data-training]') :
      [...content.querySelectorAll('[data-qubit]')].find(el=>el.dataset.qubit===section);
    const target = diagram ?? content.querySelector(`[id="${currentPath.split('/')[1]}-${section}"]`);
    if (!target) return;
    const box = target.getBoundingClientRect();
    const offset = Math.max(root.clientWidth <= 630 ? 68 : 16, (innerHeight - box.height) / 2);
    window.scrollBy({top:box.top - offset,behavior:'instant'});
  }

  async function showReader(path, scrollY, {translating=false, restore=false} = {}) {
    const version = ++readerVersion;
    const lang = html.lang;
    const ko = lang === 'ko';
    readerParent.href = '#' + current;
    readerParent.textContent = '← ' + viewName(current);
    reader.setAttribute('aria-busy', 'true');
    if (!translating) {
      readerTitle.textContent = ko ? '불러오는 중…' : 'Loading…';
      originalLanguage.hidden = true;
      intro.hidden = true;
      reader.hidden = false;
      window.scrollTo(0,0);
    }
    try {
      const [library] = await Promise.all([import('./reader.js?v=20261228-bilingual'), loadReaderStyles()]);
      if (version !== readerVersion) return;
      const prepare = await library.preparePage(path);
      if (version !== readerVersion) return;
      const page = prepare(lang,{resetCategory:!translating && !restore});
      if (!page) {
        history.replaceState(history.state,'','#' + current);
        render(current,previousEntry);
        return;
      }
      const state = translating ? library.captureState(content) : null;
      disposeReader?.();
      reader.dataset.section = page.section;
      readerTitle.textContent = page.title;
      originalLanguage.hidden = !(page.contentLanguage && page.contentLanguage !== lang);
      originalLanguage.lang = lang;
      originalLanguage.textContent = ko ? '영문 원문' : 'Korean original';
      intro.textContent = page.intro || '';
      intro.hidden = !page.intro;
      content.innerHTML = page.body;
      disposeReader = page.mount?.(content,state);
      reader.removeAttribute('aria-busy');
      if (!askedPage(location)) document.title = page.title + ' — Youngkwon Ko';
      status.textContent = page.title;
      positionPage(scrollY);
      // Keep the menu and title still when the reader is already at the top.
      if (state?.anchor && scrollY > 0) library.restoreAnchor(state);
      if (!translating && path.endsWith('/demo') && !(restore && positions.has(previousEntry))) {
        const example = content.querySelector('.research-illustration');
        if (example) {
          example.tabIndex = -1;
          example.scrollIntoView({block:'start',behavior:'instant'});
          focus(example);
        }
      }
      if (!translating && !scrollY) revealArticleDiagram();
      if (translating) fadeCopy(content);
    } catch (error) {
      if (version !== readerVersion) return;
      console.error(error);
      reader.removeAttribute('aria-busy');
      readerTitle.textContent = ko ? '페이지를 불러오지 못했습니다.' : 'Could not load this page.';
      const retry = document.createElement('button');
      retry.textContent = ko ? '다시 시도' : 'Try again';
      retry.onclick = () => location.reload();
      content.replaceChildren(retry);
      measure();
    }
  }

  function clearClosedPanels() {
    if (current === 'home') {
      routes.forEach(({panel}) => { panel.hidden = true; });
      reader.hidden = true;
    }
  }

  function render(path, entry, {restore=false, initial=false} = {}) {
    if (!initial) finishEntrance();
    textAnimation?.cancel();
    const name = sectionFor(path);
    const last = current;
    const active = routes.get(name);
    const opened = Boolean(active);
    const reading = name !== path;
    const switching = opened && routes.has(last);
    const focusLost = main.contains(document.activeElement) || document.activeElement === home;
    if (!initial) positions.set(previousEntry, window.scrollY);
    previousEntry = entry;
    current = name;
    currentPath = path;
    if (last === 'contact') resetCopy();
    resetReader();
    root.dataset.page = name;
    root.classList.toggle('is-open',opened);
    // Set the new document height before a click or keyboard focus can scroll it.
    stage.style.transition = switching || reading ? 'none' : '';
    art.hidden = opened;
    art.setAttribute('aria-hidden', String(opened));
    art.classList.toggle('returning', !opened && !initial);
    if (!opened && last) focus(routes.get(last)?.link);
    if (opened && (focusLost || menu.contains(document.activeElement))) focus(active.link);
    home.disabled = !opened;
    main.inert = !opened;
    main.setAttribute('aria-hidden',String(!opened));
    routes.forEach(({link,panel}, key) => {
      if (key === name) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
      if (opened) {
        panel.classList.toggle('swap', key === name && !reading && switching);
        panel.hidden = key !== name || reading;
      }
    });
    if (!opened) {
      const exit = main.getAnimations?.().find(a => a.transitionProperty === 'opacity');
      if (exit && !motion.matches) exit.finished.then(clearClosedPanels, () => {});
      else clearClosedPanels();
    }
    setTitle();
    status.textContent = initial ? '' : viewName(name);
    const scrollY = location.pathname==="/chat" ? (history.state?.pipOffset || 0) : restore ? (positions.get(entry) || 0) : 0;
    reader.classList.toggle('swap',reading && switching);
    if (reading) showReader(path,scrollY,{restore});
    if (path === 'writing') showArchive(scrollY);
    positionPage(reading ? 0 : scrollY);
  }

  function navigate(path) {
    if (path === currentPath) { window.scrollTo(0,0); return; }
    // Only a reader opened from this exact overview can go back to it.
    if (path === current && currentPath !== current && positions.has(history.state?.overview)) {
      history.back();
      return;
    }
    const entry = ++serial;
    try {
      const overview = currentPath === current && sectionFor(path) === current ? previousEntry : undefined;
      history.pushState({ykrEntry:entry,overview}, '', '#' + path);
    } catch (error) {
      // Embedded HTML previews can navigate by fragment but reject pushState.
      if (error.name !== 'SecurityError') throw error;
      location.hash = path;
    }
    render(path,entry);
    if (location.pathname==='/chat') window.dispatchEvent(new Event('pip-section'));
  }

  function readHistory(initial=false) {
    const entry = history.state?.ykrEntry || 0;
    serial = Math.max(serial,entry);
    // Keep the existing reader mounted while asking about it.
    const path = askedPage(location) || routeFor(location.hash);
    if (!initial && path === currentPath) { revealArticleDiagram(); return; }
    render(path,entry,{restore:!initial, initial});
  }

  root.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0) return;
    const link = event.target.closest('.ykr-menu-item, .ykr-home-button, [data-go], a[href^="#"]');
    if (!link) return;
    if (link.tagName === 'A' && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target)) return;
    const path = routeFor(link.dataset.page || link.dataset.go || link.hash || 'home');
    if (link.hash && path === 'home' && link.hash !== '#home') return;
    event.preventDefault();
    navigate(path);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && location.pathname!=='/chat' && current !== 'home' && !event.defaultPrevented) {
      event.preventDefault();
      navigate('home');
    }
  });
  window.addEventListener('pip-route', () => readHistory());
  window.addEventListener('popstate', () => readHistory());
  window.addEventListener('hashchange', () => readHistory());
  window.addEventListener('pageshow', event => { if (event.persisted) readHistory(); });

  function setLanguage(lang) {
    if (current) finishEntrance();
    const korean = lang === 'ko';
    html.lang = lang;
    languageSwitch.setAttribute('aria-label', korean ? '표시 언어' : 'Language');
    art.setAttribute('aria-label', korean
      ? 'Hello, I’m Youngkwon Ko. AI/ML 연구자이자 소프트웨어 개발자입니다. 이름 속의 초록색과 노란색 캐릭터와 인물 일러스트.'
      : artLabel);
    langButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    menu.setAttribute('aria-label', korean ? '포트폴리오 메뉴' : 'Portfolio sections');
    home.textContent = korean ? '홈' : 'HOME';
    home.setAttribute('aria-label', viewName('home'));
    localizedLinks.forEach(({node,en,ko}) => { node.href = korean ? ko : en; });
    textNodes.forEach(({node,en,ko}) => {
      if (!korean) { node.innerHTML = en; return; }
      node.replaceChildren();
      ko.split('|').forEach((text,i) => {
        if (i) node.append(document.createElement('br'));
        node.append(text);
      });
    });
    labelMenu();
    measure();
    resetCopy();
    if (current) {
      setTitle();
      status.textContent = viewName(current);
      if (!reader.hidden) showReader(currentPath,window.scrollY,{translating:true});
      else if (currentPath === 'writing') showArchive(window.scrollY);
      else if (routes.has(current)) fadeCopy(routes.get(current).panel.querySelector('.ykr-body'));
    }
  }
  langButtons.forEach(button => button.addEventListener('click', () => {
    if (html.lang !== button.dataset.lang) setLanguage(button.dataset.lang);
  }));
  languageSwitch.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const button = langButtons[['ArrowLeft','Home'].includes(event.key) ? 0 : 1];
    focus(button);
    button.click();
  });
  root.addEventListener('pointerdown',finishEntrance,{once:true});
  root.addEventListener('focusin',finishEntrance,{once:true});
  copy.addEventListener('click', async () => {
    resetCopy();
    const request = copyOrder;
    const email = select('.ykr-contact-email a');
    const address = email.textContent.trim();
    let copied = false;
    try { await navigator.clipboard.writeText(address); copied = true; }
    catch (_) {
      if (current !== 'contact' || copyOrder !== request) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(email);
      selection.removeAllRanges(); selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch (_) {}
      if (copied) selection.removeAllRanges();
    }
    if (current !== 'contact' || copyOrder !== request) return;
    copy.textContent = html.lang === 'ko' ? (copied ? '복사 완료' : '이메일 주소 선택됨') : (copied ? 'Copied' : 'Email selected');
    status.textContent = copy.textContent;
    copyTimeout = setTimeout(resetCopy,2000);
  });
  menu.addEventListener('keydown', event => {
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
    const index = links.indexOf(event.target.closest('.ykr-menu-item'));
    if(index < 0) return;
    if (current==='home' && root.clientWidth>620 && html.dataset.layout==='stack' && ['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      select('#question').focus();
      return;
    }
    const columns = current === 'home' ? 2 : 3;
    const step = root.clientWidth<=620 && ['ArrowUp','ArrowDown'].includes(event.key) ? columns : 1;
    const direction = ['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1;
    event.preventDefault();
    links[(index + step*direction + links.length) % links.length].focus();
  });
  function syncMotion() {
    html.classList.toggle('reduce',motion.matches);
    if (motion.matches) {
      finishEntrance();
      textAnimation?.cancel();
      clearClosedPanels();
    }
  }
  if (motion.addEventListener) motion.addEventListener('change',syncMotion);
  else motion.addListener(syncMotion);
  if (window.ResizeObserver) {
    let width = -1;
    new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== width) { width = entry.contentRect.width; queueMeasure(); }
    }).observe(root);
    new ResizeObserver(queueMeasure).observe(main);
    new ResizeObserver(queueMeasure).observe(select('#ask'));
  }
  window.addEventListener('resize',queueMeasure);
  root.addEventListener('guide-layout',measure);
  root.querySelectorAll('details').forEach(item => item.addEventListener('toggle',queueMeasure));
  syncMotion();
  // English starts every document. The current choice follows in-page navigation.
  setLanguage('en');
  readHistory(true);
  root.getBoundingClientRect();
  html.classList.add('ready');
  playEntrance();
}
