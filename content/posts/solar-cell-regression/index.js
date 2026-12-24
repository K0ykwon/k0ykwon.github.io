import metadata from './meta.js?v=20261224-solar';
import ko from './ko.js?v=20261224-solar';
import en from './en.js?v=20261224-solar';
const {sourceText,...fields}=ko;
export {en};
export default {...metadata,...fields,sources:metadata.sources.map((source,i)=>({...source,...sourceText[i]}))};
