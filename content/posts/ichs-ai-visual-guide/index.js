import metadata from './meta.js?v=20261221-ichs-simple';
import ko from './ko.js?v=20261221-ichs-simple';
import en from './en.js?v=20261221-ichs-simple';
const {sourceText,...fields}=ko;
export {en};
export default {...metadata,...fields,sources:metadata.sources.map((source,i)=>({...source,...sourceText[i]}))};
