import test from 'node:test';
import assert from 'node:assert/strict';
import {getBlogPost, renderBlogArticle, renderBlogIndex} from '../blog/ui.js';
import {localizePost} from '../blog/localization.js';
import {renderMath} from '../blog/math.js';

for (const slug of ['solar-cell-regression', 'ichs-ai-visual-guide']) {
  test(slug + ' has complete English and Korean editions with matching interactive controls', () => {
    const post = getBlogPost(slug);
    const previous = globalThis.document;
    try {
      const editions = ['ko', 'en'].map(lang => {
        globalThis.document = {documentElement: {lang}};
        const article = localizePost(post, lang);
        assert.equal(article.language, lang);
        const {title, subtitle, summary, sections, sources} = article;
        assert.ok(renderBlogIndex().includes('<h3>' + title + '</h3>'));
        assert.equal(/[가-힣]/.test(title), lang === 'ko');
        const body = sections.map(s => s.html).join('');
        if (lang === 'en') {
          assert.doesNotMatch(JSON.stringify({title, subtitle, summary, sections, sources}), /[가-힣]/);
        }
        const rendered = renderBlogArticle(article);
        assert.ok(rendered.includes('lang="' + lang + '"'));
        for (const {id, title} of sections) {
          assert.ok(rendered.includes('data-scroll-to="' + slug + '-' + id + '">' + title + '</button>'));
        }
        const math = (body.match(/data-math=/g) || []).length;
        assert.equal((renderMath(body).match(/class="katex"/g) || []).length, math);
        return {
          sections: sections.map(s => s.id),
          sources: sources.map(s => s.url),
          controls: [...body.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]),
          disclosures: (body.match(/<details\b/g) || []).length,
          math
        };
      });
      assert.deepEqual(editions[0], editions[1]);
    } finally {
      if (previous === undefined) delete globalThis.document;
      else globalThis.document = previous;
    }
  });
}
