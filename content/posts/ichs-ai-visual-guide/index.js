import metadata from './meta.js?v=20261220-ichs';
import ko from './ko.js?v=20261220-ichs';
import en from './en.js?v=20261220-ichs';
const {sourceText,...fields}=ko;
export {en};
export default {...metadata,...fields,sources:metadata.sources.map((source,i)=>({...source,...sourceText[i]}))};
