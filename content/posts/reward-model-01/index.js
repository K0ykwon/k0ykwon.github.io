import metadata from './meta.js?v=20261218-read';
import ko from './ko.js?v=20261218-read';
import en from './en.js?v=20261218-read';

const {sourceText, ...fields} = ko;
export {en};
export default {
  ...metadata, ...fields,
  sources: metadata.sources.map((source, i) => ({...source, ...sourceText[i]}))
};
