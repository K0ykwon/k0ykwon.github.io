// Keep existing permalinks, including the old Blog and Experience addresses.
const sections = new Set(['about', 'research', 'software', 'writing', 'contact']);
export function routeFor(hash) {
  const path = hash.replace(/^#/, '').replace(/\/+$/, '').toLowerCase();
  if (path === 'experience' || path === 'about/cv' || path === 'about/profile') {
    return 'about/profile';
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
