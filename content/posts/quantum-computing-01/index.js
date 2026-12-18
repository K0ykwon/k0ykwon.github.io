import metadata from './meta.js?v=20261218-qubit';
import ko from './ko.js?v=20261218-qubit';
import en from './en.js?v=20261218-qubit';

const {sourceText, ...fields} = ko;
export {en};
export default {
  ...metadata, ...fields,
  sources: metadata.sources.map((source, i) => ({...source, ...sourceText[i]}))
};
