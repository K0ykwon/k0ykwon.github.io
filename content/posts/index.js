import solar, {en as solarEn} from './solar-cell-regression/index.js?v=20261224-solar-headings';
import waste, {en as wasteEn} from './ichs-ai-visual-guide/index.js?v=20261221-ichs-simple';
import quantum1, {en as quantumEn1} from './quantum-computing-01/index.js?v=20261218-qubit';
import quantum2, {en as quantumEn2} from './quantum-computing-02/index.js?v=20261219-quantum';
import quantum3, {en as quantumEn3} from './quantum-computing-03/index.js?v=20261219-quantum';
import quantum4, {en as quantumEn4} from './quantum-computing-04/index.js?v=20261219-quantum';
import quantum5, {en as quantumEn5} from './quantum-computing-05/index.js?v=20261219-quantum';
import quantum6, {en as quantumEn6} from './quantum-computing-06/index.js?v=20261219-quantum';
import reward1, {en as rewardEn1} from './reward-model-01/index.js?v=20261218-read';
import reward2, {en as rewardEn2} from './reward-model-02/index.js?v=20261218-read';
import reward3, {en as rewardEn3} from './reward-model-03/index.js?v=20261218-read';
import reward4, {en as rewardEn4} from './reward-model-04/index.js?v=20261218-read';
import pact,{en as enPact} from './pact/index.js?v=20261208-labs';
import coast,{en as enCoast} from './coast/index.js?v=20261208-labs';
import geo, {en as enGeo} from './geo-harness/index.js?v=20261119-geo';
import wsp, {en as enWsp} from './weight-space-programming/index.js?v=20261119-wsp';
import post0 from './attention-is-all-you-need/index.js?v=20261113-content-review';
import post1 from './tinyvit/index.js?v=20261113-content-review';
import post2 from './calm-continuous-autoregressive-language-models/index.js?v=20261113-content-review';
import post3 from './nested-learning/index.js?v=20261113-content-review';
import post4 from './cv-qaoa-continuous-problems/index.js?v=20261113-content-review';
import post5 from './boj-python-17467-n-mod-p-2/index.js?v=20261031-content-folders';
import post6 from './boj-python-2392-polygon-partition/index.js?v=20261031-content-folders';
import post7 from './boj-python-1126-equal-towers/index.js?v=20261113-content-review';
import post8 from './boj-python-1799-bishops/index.js?v=20261113-content-review';
import post9 from './boj-python-9663-n-queens/index.js?v=20261031-content-folders';
import {en as en0} from './attention-is-all-you-need/index.js?v=20261113-content-review';
import {en as en1} from './tinyvit/index.js?v=20261113-content-review';
import {en as en2} from './calm-continuous-autoregressive-language-models/index.js?v=20261113-content-review';
import {en as en3} from './nested-learning/index.js?v=20261113-content-review';
import {en as en4} from './cv-qaoa-continuous-problems/index.js?v=20261113-content-review';
import {en as en5} from './boj-python-17467-n-mod-p-2/index.js?v=20261031-content-folders';
import {en as en6} from './boj-python-2392-polygon-partition/index.js?v=20261031-content-folders';
import {en as en7} from './boj-python-1126-equal-towers/index.js?v=20261113-content-review';
import {en as en8} from './boj-python-1799-bishops/index.js?v=20261113-content-review';
import {en as en9} from './boj-python-9663-n-queens/index.js?v=20261031-content-folders';
export const POSTS=[solar,waste,quantum1,quantum2,quantum3,quantum4,quantum5,quantum6,reward1,reward2,reward3,reward4,pact,coast,geo,wsp,post0,post1,post2,post3,post4,post5,post6,post7,post8,post9];
export const ENGLISH_POSTS={
 [solar.slug]:solarEn,
 [waste.slug]:wasteEn,
 [quantum1.slug]:quantumEn1,
 [quantum2.slug]:quantumEn2,
 [quantum3.slug]:quantumEn3,
 [quantum4.slug]:quantumEn4,
 [quantum5.slug]:quantumEn5,
 [quantum6.slug]:quantumEn6,
 [reward1.slug]:rewardEn1,
 [reward2.slug]:rewardEn2,
 [reward3.slug]:rewardEn3,
 [reward4.slug]:rewardEn4,
 "pact":enPact,
 "coast":enCoast,
 "geo-harness":enGeo,
 "weight-space-programming":enWsp,
 "attention-is-all-you-need":en0,
 "tinyvit":en1,
 "calm-continuous-autoregressive-language-models":en2,
 "nested-learning":en3,
 "cv-qaoa-continuous-problems":en4,
 "boj-python-17467-n-mod-p-2":en5,
 "boj-python-2392-polygon-partition":en6,
 "boj-python-1126-equal-towers":en7,
 "boj-python-1799-bishops":en8,
 "boj-python-9663-n-queens":en9,
};
export const PAPER_REVIEWS=POSTS.filter(post=>post.kind==='review');
