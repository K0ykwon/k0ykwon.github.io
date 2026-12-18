// Keep existing permalinks, including the old Blog and Experience addresses.
const sections = new Set(['about', 'research', 'software', 'writing', 'contact']);
export function routeFor(hash) {
  const path = hash.replace(/^#/, '').replace(/\/+$/, '').toLowerCase();
  if (path === 'experience' || path === 'about/cv' || path === 'about/profile') {
    return 'about';
  }
  if (path === 'blog') return 'writing';
  if (/^(research|blog)\/[a-z0-9_-]+$/.test(path)) return path;
  const sectionLink = path.match(/^blog\/([a-z0-9_-]+)\/section\/[a-z0-9_-]+$/);
  if (sectionLink) return 'blog/' + sectionLink[1];
  if (/^research\/[a-z0-9_-]+\/demo$/.test(path)) return path;
  if (/^writing\/[a-z0-9_-]+$/.test(path)) return path.replace('writing/', 'blog/');
  return sections.has(path) ? path : 'home';
}

export function sectionFor(path) {
  const [section] = path.split('/');
  return section === 'blog' ? 'writing' : section;
}

// Keep the question's source separate from the reader, which covers chat on phones.
export function askedPage({pathname, hash}) {
  if (pathname !== '/chat' || !hash.startsWith('#ask/')) return '';
  const page = routeFor(hash.slice(5));
  return page === 'home' ? '' : page;
}

export function readingKey(hash) {
  // These two posts are also listed in the research collection.
  return hash.replace(/^#blog\/(pact|coast)$/, '#research/$1');
}
