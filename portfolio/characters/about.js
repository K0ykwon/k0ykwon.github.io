import {white,ink,path,line,limb,eyes,joint,turn,move,beat,sin} from './drawing.js';

const coral='#fc5e59', lemon='#ffda27', mint='#3dccbf';

// Keep the crossed arms and the shoulder against the A stationary.
const lean = {
  key:'lean', box:[384,124,143,192], en:'Nod hello', ko:'고개를 끄덕여 인사하기',
  art:path('M383 215V118H541V196L524 208L509 227L490 216L431 214Z')+
    joint('head',
      path('M392 219 C409 171 444 123 490 132 C536 140 540 188 504 226 L483 224 Q449 210 392 219Z',coral)+
      eyes(487.7,170.4,23.7,7.9,13.2,14)+
      line('M472 190 Q477 204 492.5 194',ink,3.7))+
    path('M394 217 C413 202 465 200 510 220 L501 231 L474 227 L443 229 Q427 212 407 220Z',coral),
  pose({u,breath,active,x}) {
    const nod=beat(u,0,.22,.26,.53)+.54*beat(u,.52,.70,.74,1.06);
    return {head:move(-3.3*active+1.2*x,4.8*nod+.75*breath)+' '+turn(6.3*nod-4*active+breath,452,217)};
  }
};

// Small sections of B and O that become visible behind the raised hands.
const cheer = {
  key:'cheer',box:[799,253,209,172],en:'Cheer with the diamond',ko:'노란 다이아몬드와 만세하기',grin:true,
  art:path('M792 275H868V256H1011V438H792Z')+
    path('M780 266H859 Q849 291 819 298 C852 301 878 334 873 376 Q869 422 819 423 H780V359H809V337H780Z',white)+
    path('M886 250 C863 301 866 425 981 425.2 Q998 425 1016 421V250Z',white)+
    path('M889 372V404 C867 403 869 427 880 427H905Q915 427 912 411V376Z',lemon,5)+
    joint('dance',
      joint('kick',limb('M923 367L950 391Q953 393 960 380',lemon,17,5))+
      joint('left',limb('M858 326L824 307L816 308 M831 310L828 299',lemon,16,5))+
      joint('right',limb('M948 323L979 303L992 303 M978 306L979 296',lemon,16,5))+
      path('M842 319L889 270Q901 257 915 269L962 317Q969 325 959 336L913 383Q902 394 891 384L846 339Q837 330 842 319Z',lemon,5)+
      joint('cuffL',line('M858 326L839 315',lemon,15.7))+
      joint('cuffR',line('M948 323L964 313',lemon,15.7))+
      joint('knee',line('M923 367L933 376',lemon,16.7))+
      eyes(910,302,21.7,6.8,11)+line('M902 320Q911 331 919 320',ink,3.7)),
  pose({active,breath,rhythm}){
    const left=turn(30*active+16*rhythm+3*breath,855,326);
    const right=turn(-32*active+13*rhythm-3*breath,953,321);
    const kick=turn(-27*active-12*rhythm,923,367);
    return {
      dance:move(0,-active*5+breath)+' '+turn(-6*rhythm,902,384),
      left,right,kick,cuffL:left,cuffR:right,knee:kick
    };
  }
};

const cloud = {
  key:'cloud',box:[1227,83,275,168],en:'Swing the cloud’s feet',ko:'구름 다리 흔들기',
  art:path('M1383 159H1462V163H1506V243H1383Z')+
    path('M1373 193.4H1510.6V267H1373Z',white)+
    path('M1375 158L1462 156Q1463 176 1457 187.8H1375Z',mint)+
    joint('far',limb('M1457 178C1480 178 1475 213 1476 224Q1476 240 1490 238',mint,16,5))+
    path('M1439 168Q1458 167 1461 173L1456 184H1438Z',mint)+
    joint('near',path('M1396 179 C1412 166 1445 168 1445 204 L1445 228 C1467 230 1464 258 1444 256 Q1423 256 1424 231 V213 Q1424 188 1409 188 H1396Z',mint,5))+
    path('M1374 168H1392L1400 179L1410 187.8H1374Z',mint)+
    eyes(1355,128.3,23,6.9,11,-2,mint),
  pose({t,active,u}){
    const swing=sin(t*2)*3+sin(11*u)*active*9.5;
    return {far:turn(-swing,1461,179),near:turn(swing,1410,187)};
  }
};
export default {crop:[360,60,1195,390],actors:[lean,cheer,cloud]};
