import metadata from './meta.js?v=20261220-ichs-inline';
import ko from './ko.js?v=20261220-ichs-inline';
import en from './en.js?v=20261220-ichs-inline';
const {sourceText,...fields}=ko;
export {en};
export default {...metadata,...fields,sources:metadata.sources.map((source,i)=>({...source,...sourceText[i]}))};
