// Model output is untrusted. Build a small subset of Markdown as DOM nodes.
// Link destinations always come from the answer's source metadata.
const node = (tag, cls) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  return el;
};
function safeURL(value) {
  if (typeof value !== 'string' || !value.trim()) return;
  try {
    const u = new URL(value, document.baseURI);
    if (/^https?:$/.test(u.protocol) && !u.username && !u.password) return u.href;
  } catch {}
}
function sourceIndex(sources) {
  const urls = new Map(), ids = new Map();
  for (const source of sources || []) {
    const url = safeURL(source?.url);
    if (!url) continue;
    const item = {url, title: source.title || url};
    urls.set(url, item);
    if (source.id) ids.set(String(source.id).toUpperCase(), item);
  }
  return {urls, ids};
}
function link(source, label, cite = false) {
  const a = node('a', cite ? 'citation' : '');
  a.textContent = label;
  a.href = source.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.title = source.title;
  if (cite) a.setAttribute('aria-label', label + ' · ' + source.title);
  return a;
}

// Load the site's own KaTeX assets only for answers that use math. Keep the
// original text if an expression is invalid or the optional assets fail.
let mathReady;
function typeset(target, tex, displayMode) {
  if (!mathReady) {
    const css = new URL('./assets/vendor/katex/katex.min.css', import.meta.url).href;
    if (![...document.styleSheets].some(s => s.href === css)) {
      const sheet = node('link');
      sheet.rel = 'stylesheet';
      sheet.href = css;
      document.head.append(sheet);
    }
    mathReady = import('./assets/vendor/katex/katex.mjs');
  }
  mathReady.then(({default: katex}) => {
    if (!target.parentNode) return;
    katex.render(tex, target, {
      displayMode, trust: false, strict: 'error', throwOnError: true,
      maxExpand: 150, maxSize: 12
    });
  }).catch(() => {});
}

const inlineToken = /`[^`\n]+`|\$\$[\s\S]{1,2500}?\$\$|\\\[[\s\S]{1,2500}?\\\]|\\\(.{1,1200}?\\\)|\$(?!\s)[^$\n]{1,1200}?(?<!\s)\$|\*\*(?=\S).{1,1200}?\*\*|__(?=\S).{1,1200}?__|\*(?![*\s])[^*\n]{1,600}\*|\[([^\]\n]{1,300})\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\)|\[([a-z]\d{1,4}(?:,\s*[a-z]\d{1,4})*)\]|https?:\/\/[^\s<>"`\]]+/gi;
function inline(parent, text, refs, depth = 0) {
  if (depth >= 3) return parent.append(text);
  let offset = 0;
  for (const m of text.matchAll(inlineToken)) {
    const [token, label, url, ids] = m;
    if (m.index > offset) parent.append(text.slice(offset, m.index));
    offset = m.index + token.length;
    const c = token[0];
    if (c === '`') {
      const code = node('code');
      code.textContent = token.slice(1, -1);
      parent.append(code);
    } else if (c === '$' || c === '\\') {
      const display = token.startsWith('$$') || token.startsWith('\\[');
      const n = c === '$' && !display ? 1 : 2;
      const math = node('span', display ? 'formula' : 'math-inline');
      math.textContent = token;
      parent.append(math);
      if (refs.mathLeft-- > 0) typeset(math, token.slice(n, -n), display);
    } else if (c === '*' || c === '_') {
      const n = token[1] === c ? 2 : 1;
      const el = node(n === 2 ? 'strong' : 'em');
      inline(el, token.slice(n, -n), refs, depth + 1);
      parent.append(el);
    } else if (label) {
      const source = refs.urls.get(safeURL(url));
      parent.append(source ? link(source, label) : label);
    } else if (ids) {
      for (const id of ids.toUpperCase().split(/,\s*/)) {
        const source = refs.ids.get(id);
        parent.append(source ? link(source, id, true) : '[' + id + ']');
      }
    } else {
      const raw = token.replace(/[.,;:!?)]+$/, '');
      const source = refs.urls.get(safeURL(token)) || refs.urls.get(safeURL(raw));
      if (!source) parent.append(token);
      else if (source.url === safeURL(token)) parent.append(link(source, token));
      else parent.append(link(source, raw), token.slice(raw.length));
    }
  }
  if (offset < text.length) parent.append(text.slice(offset));
}

const fence = /^ {0,3}(`{3,}|~{3,})/;
const heading = /^ {0,3}(#{1,6})\s+(.+)/;
const bullet = /^(\s*)([-+*•]|\d{1,6}[.)])\s+(.+)/;
const divider = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;
const quote = /^ {0,3}>\s?/;
const displayStart = /^\s*(?:\$\$|\\\[)\s*$/;
function cells(line) {
  const raw = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  return raw.split(/(?<!\\)\|/).map(value => value.trim().replace(/\\\|/g, '|'));
}
function tableRule(lines, i) {
  const row = lines[i + 1];
  if (!row || !row.includes('|') || !lines[i].includes('|') || row.length > 1000) return;
  const cols = cells(row);
  if (cols.length <= 20 && cols.every(v => /^:?-{2,}:?$/.test(v)) && cells(lines[i]).length === cols.length) return cols;
}
function table(root, refs, lines, i, rule) {
  const scroll = node('div', 'answer-table'), grid = node('table');
  scroll.tabIndex = 0;
  const head = node('thead'), body = node('tbody');
  grid.append(head, body);
  scroll.append(grid);
  root.append(scroll);
  function row(line, header) {
    const tr = node('tr'), values = cells(line);
    rule.forEach((format, j) => {
      const td = node(header ? 'th' : 'td');
      if (header) td.scope = 'col';
      if (format.endsWith(':')) td.className = format.startsWith(':') ? 'center' : 'right';
      inline(td, values[j] || '', refs);
      tr.append(td);
    });
    (header ? head : body).append(tr);
  }
  row(lines[i], true);
  i += 2;
  let count = 0;
  while (i < lines.length && lines[i].includes('|') && count++ < 300) row(lines[i++], false);
  return i;
}

export function renderAnswer(element, text, sources = []) {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const refs = {...sourceIndex(sources), mathLeft: 32};
  const root = document.createDocumentFragment();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i], start = i;
    if (!line.trim()) { i++; continue; }
    const block = fence.exec(line), title = heading.exec(line), item = bullet.exec(line);
    const columns = tableRule(lines, i);
    if (block) {
      const pre = node('pre'), code = node('code');
      const close = new RegExp('^ {0,3}' + block[1][0] + '{' + block[1].length + ',}\\s*$');
      i++;
      while (i < lines.length && !close.test(lines[i])) i++;
      code.textContent = lines.slice(start + 1, i).join('\n');
      pre.tabIndex = 0;
      pre.append(code);
      root.append(pre);
      i++;
    } else if (displayStart.test(line)) {
      const end = line.trim() === '$$' ? '$$' : '\\]';
      i++;
      while (i < lines.length && lines[i].trim() !== end) i++;
      const p = node('p');
      inline(p, lines.slice(start, ++i).join('\n'), refs);
      root.append(p);
    } else if (columns) {
      i = table(root, refs, lines, i, columns);
    } else if (title) {
      const h = node('h' + Math.min(title[1].length + 2, 6));
      inline(h, title[2], refs);
      root.append(h);
      i++;
    } else if (divider.test(line)) {
      root.append(node('hr'));
      i++;
    } else if (item) {
      const stack = [];
      let match;
      while (i < lines.length && (match = bullet.exec(lines[i]))) {
        const indent = match[1].length, ordered = /^\d/.test(match[2]);
        while (stack.length && stack.at(-1).indent > indent) stack.pop();
        if (stack.at(-1)?.indent === indent && stack.at(-1).ordered !== ordered) stack.pop();
        if (!stack.length || (stack.at(-1).indent < indent && stack.length < 5)) {
          const list = node(ordered ? 'ol' : 'ul');
          if (ordered) list.start = parseInt(match[2], 10);
          (stack.at(-1)?.last || root).append(list);
          stack.push({indent, ordered, list});
        }
        const current = stack.at(-1), li = node('li');
        inline(li, match[3], refs);
        current.list.append(li);
        current.last = li;
        i++;
      }
    } else if (quote.test(line)) {
      const bq = node('blockquote');
      while (i < lines.length && quote.test(lines[i])) {
        if (i > start) bq.append(node('br'));
        inline(bq, lines[i++].replace(quote, ''), refs);
      }
      root.append(bq);
    } else {
      const p = node('p');
      do {
        if (i > start) p.append(node('br'));
        inline(p, lines[i++], refs);
      } while (i < lines.length && lines[i].trim() && ![heading, bullet, fence, quote, divider, displayStart].some(re => re.test(lines[i])) && !tableRule(lines, i));
      root.append(p);
    }
  }
  element.replaceChildren(root);
}
