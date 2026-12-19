import metadata from './meta.js?v=20261219-quantum';
import ko from './ko.js?v=20261219-quantum';
import en from './en.js?v=20261219-quantum';

const {sourceText, ...fields} = ko;
export {en};
export default {
  ...metadata, ...fields,
  sources: metadata.sources.map((source, i) => ({...source, ...sourceText[i]}))
};
