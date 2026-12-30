// Load only the repository modules used by the selected document.
export async function preparePage(path) {
  const [section, slug] = path.split('/');
  if (section === 'about') {
    const {default:about} = await import('../content/about/index.js?v=20261230');
    return lang => ({...about(lang), section});
  }
  // These two articles also appear in Writing. Keep the originating section.
  if (section === 'research' && !['pact','coast'].includes(slug)) {
    const [studies, {activateResearch}, {notes, researchNote}] = await Promise.all([
      import('../content/research/articles.js?v=20261113-dbpia'),
      import('../content/research/interactions.js?v=20261031-research-posts'),
      import('../content/research/notes.js?v=20261230')
    ]);
    const note = notes.find(item => item.slug === slug);
    if (note) return lang => path.endsWith('/demo') ? null : researchNote(note, lang);
    return lang => {
      const study = studies.getResearchPost(slug,lang);
      if (!study) return null;
      return {
        section, title:study.title, intro:study.summary,
        body:studies.renderResearchArticle(study),
        mount(content,state) {
          const cleanup = activateResearch(content);
          restoreControls(content,state);
          return cleanup;
        }
      };
    };
  }

  const [blog, {localizePost}, locale, training, qubit, waste, solar] = await Promise.all([
    import('../blog/ui.js?v=20261228-bilingual'),
    import('../blog/localization.js?v=20261228-bilingual'),
    import('../i18n.js?v=20261031-content-folders'),
    /^reward-model-0[1-3]$/.test(slug) ? import('../blog/training-flow.js?v=20261218-map2') : null,
    slug==='quantum-computing-01' ? import('../content/posts/quantum-computing-01/qubit.js?v=20261218-qubit') :
      /^quantum-computing-0[2-6]$/.test(slug) ? import(`../content/posts/${slug}/lab.js?v=20261219-quantum`) : null,
    slug==='ichs-ai-visual-guide' ? import('../content/posts/ichs-ai-visual-guide/visuals.js?v=20261228-bilingual') : null,
    slug==='solar-cell-regression' ? import('../content/posts/solar-cell-regression/visuals.js?v=20261228-bilingual') : null
  ]);
  return (lang,options) => {
    if (lang !== locale.getLanguage()) locale.setLanguage(lang);
    const post = localizePost(blog.getBlogPost(slug), lang);
    if (slug && !post) return null;
    return {
      section, contentLanguage:post?.contentLanguage, title:post?.title || (lang === 'ko' ? '전체 글' : 'All writing'),
      intro:post?.kind==='studylog' ? post.subtitle : post?.summary, body:post ? blog.renderBlogArticle(post) : blog.renderBlogIndex(options),
      mount(content, state) {
        if (state?.comments) content.querySelector('.article-comments')?.replaceWith(state.comments);
        const unmount = blog.activateBlog(content,post);
        const disposeQubit = qubit?.mountQubitFigures(content,lang,state?.qubits);
        const disposeTraining = training?.mountTraining(content,lang,state?.training);
        const disposeSolar = solar?.mountSolarExperiment(content,lang,state?.solar);
        const disposeWaste = waste?.mountWasteGuide(content,lang,state?.waste);
        if (section === 'research') {
          content.querySelector('.post-meta a[href="#blog"]')?.remove();
          const back = content.querySelector('.article-footer a[href="#blog"]');
          if (back) {
            back.href = '#research';
            back.dataset.section = 'research';
            back.textContent = lang === 'ko' ? '전체 연구 →' : 'All research →';
          }
        }
        restoreControls(content,state);
        const translate = () => locale.translateDOM(content);
        translate();
        const observer = new MutationObserver(translate);
        observer.observe(content,{subtree:true,childList:true,characterData:true});
        return () => { observer.disconnect(); disposeQubit?.(); disposeTraining?.(); disposeWaste?.(); disposeSolar?.(); unmount(); };
      }
    };
  };
}

const controls = ':is([data-demo],[data-research-demo]) :is(input,select), [data-blog-search]';
export function captureState(content) {
  const flow = content.querySelector('[data-training]')?.dataset;
  const figures = [...content.querySelectorAll('[data-q-state]')];
  const qubits = Object.fromEntries(figures.map(f=>[f.dataset.qubit,JSON.parse(f.dataset.qState)]));
  const diagram = [...content.querySelectorAll('[data-training],[data-q-state]')].find(el=>{
    const box=el.getBoundingClientRect();
    return box.top < innerHeight * .65 && box.bottom > 100;
  });
  const anchor = diagram ?? [...content.querySelectorAll('.article-section, .article-demo, .article-code, .hbr-demo, .research-demo')]
    .find(el => el.getBoundingClientRect().bottom > 80 && el.getBoundingClientRect().top < innerHeight);
  return {
    qubits,
    waste:content.wasteExplorer?.getState(),
    solar:content.solarExperiment?.getState(),
    expanded:(content.solarExperiment || content.wasteExplorer)
      ? [...content.querySelectorAll('.article-section details')].map(item=>item.open) : null,
    training:flow && {key:flow.training,current:flow.current,value:Number(flow.value)},
    anchor:anchor?.id, top:anchor?.getBoundingClientRect().top,
    comments:content.querySelector('.article-comments iframe')?.closest('.article-comments'),
    filter:content.querySelector('[data-blog-filter][aria-pressed="true"]')?.dataset.blogFilter,
    tocOpen:content.querySelector('.article-toc')?.open,
    evidence:content.querySelector('[data-evidence-field][aria-pressed=true]')?.dataset.evidenceField,
    step:content.querySelector('[data-cctv-step][aria-pressed=true]')?.dataset.cctvStep,
    controls:[...content.querySelectorAll(controls)].map(el => ({value:el.value,checked:el.checked}))
  };
}

function restoreControls(content,state) {
  const toc = content.querySelector('.article-toc');
  if (toc) toc.open = state?.tocOpen ?? content.clientWidth > 540;
  if (!state) return;
  if (state.expanded) content.querySelectorAll('.article-section details').forEach((item,i) => {
    if (state.expanded[i] != null) item.open = state.expanded[i];
  });
  for (const [key, value] of [['evidenceField',state.evidence],['cctvStep',state.step]]) {
    if (value == null) continue;
    const selected = [...content.querySelectorAll('[data-research-demo] button')].find(el => el.dataset[key] === value);
    if (selected?.getAttribute('aria-pressed') === 'false') selected.click();
  }
  if (state.filter) {
    const selected = [...content.querySelectorAll('[data-blog-filter]')].find(el => el.dataset.blogFilter === state.filter);
    if (selected?.getAttribute('aria-pressed') === 'false') selected.click();
  }
  const nodes = content.querySelectorAll(controls);
  state.controls.forEach(({value,checked},i) => {
    const el = nodes[i];
    if (!el) return;
    el.value = value;
    if (el.type === 'checkbox') el.checked = checked;
    el.dispatchEvent(new Event('input',{bubbles:true}));
    if (el.tagName === 'SELECT') el.dispatchEvent(new Event('change',{bubbles:true}));
    if (el.matches('[data-blocks]')) el.form?.requestSubmit();
  });
}

export function restoreAnchor(state) {
  const el = document.getElementById(state.anchor);
  if (el) window.scrollBy(0, el.getBoundingClientRect().top - state.top);
}
