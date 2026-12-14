import {white,ink,eyes,path,joint,line,limb,move,turn,step,sin,PI,round} from './drawing.js';

const coral='#fd6b5d', aqua='#63d7d2', blue='#78b1fe';

const pen={
  key:'underline',box:[373,208,146,207],en:'Draw an underline',ko:'펜으로 밑줄 긋기',
  art:path('M448 319L481 318L520 396L589 402V422H462L451 372H439Z')+
    path('M405 320L443 319L450 330L442 349L452 360Q387 378 382 340Z',coral)+
    eyes(431,295.6,19.6,5.9,10.9,.3,coral)+
    joint('stroke',line('M511 411.3H581','#ff2142',9.5))+
    joint('pen',path('M449 334 Q449 327 464 324L506 392L508 414L489 402Z',white,4.4)+line('M488 400L505 391',ink,3.5))+
    '<path data-joint="sleeve" fill="'+coral+'" stroke="'+ink+'" stroke-width="5"/>'+
    path('M388 328 L406 332 L399 355 L383 348Z',coral),
  pose({u,x,breath}) {
    const draw=step(u,.12,.78), reset=step(u,.86,1.31);
    const reach=draw-reset, lift=sin(reset*PI);
    const px=round(467+49*reach),py=round(357+15*reach-9*lift);
    return {
      stroke:move(511,411)+' scale('+round(1-step(u,0,.13)+draw)+' 1) '+move(-511,-411),
      pen:move(73*reach,-12*lift)+' '+turn(-22*reach-4*lift+.85*breath,507,411),
      'sleeve:d':'M402 342 Q431 '+round(359+9*reach)+' '+(px-7)+' '+(py-6)+
        ' C'+(px+6)+' '+(py-12)+' '+(px+10)+' '+(py+5)+' '+(px-2)+' '+(py+8)+
        ' L'+(px+2)+' '+(py+17)+' Q413 388 387 357',
      look:move(1+x+2*reach,1.6)
    };
  }
};

const ribbon={
  key:'paper',box:[781,91,338,138],en:'Show the manuscript',ko:'원고 흔들기',grin:true,
  art:path('M766 140H892Q892 174 914 189L906 202L908 211H815L807 216H766Z')+path('M779 216.3H793Q803 216.5 815 225L815 232H779Z',white)+
    joint('tail',path('M914 191C885 175 867 148 824 154C787 159 771 198 791 224 C839 145 868 206 908 206Z',aqua,4))+
    path('M1026 84H1131V208H1094V214H1015L990 200L1011 178H1028Z')+
    joint('paper',path('M1060 98L1122 108L1100 180L1038 168Z',white,4)+
      line('M1071 117L1101 122M1067 131L1097 136M1063 144L1087 148',ink,3.7)+
      limb('M996 190Q1040 227 1065 174L1070 168',aqua,16,4.3))+
    eyes(998.2,139.2,19.7,6,10.6,0,aqua),
  pose({active,rhythm,t,u}){
    return {tail:turn(1.45*sin(t*2.2)+4.5*active+2.4*rhythm,906,201),
      paper:turn(-5*active+6*active*sin(u*13)+1.9*sin(t*2.1),1001,190)};
  }
};

const reader={
  key:'read',box:[1311,90,202,196],en:'Turn a page',ko:'책 한 장 넘기기',
  art:eyes(1425,135.5,19.1,5.6,10.2,.1,blue)+
    path('M1390 172Q1406 170 1426 178Q1444 170 1462 172L1460 206Q1442 206 1426 213Q1409 206 1390 207Z',white,3.5)+
    line('M1426 178V213',ink,3)+
    '<path data-joint="page" fill="#fff" stroke="#030303" stroke-width="2.5"/>'+
    path('M1374 204Q1377 184 1393 187C1405 188 1406 204 1394 205Q1379 216 1374 204Z',blue,4.5)+
    path('M1476 204Q1474 184 1458 187C1446 188 1447 205 1457 205Q1470 216 1476 204Z',blue,4.5),
  pose({u,x,y,active}){
    const phase=step(u,.1,1.04);
    const tip=round(1426+33*Math.cos(phase*PI)), z=round(sin(phase*PI)*19);
    return {
      'page:d':'M1426 178 Q'+round((1426+tip)/2)+' '+(167-z)+' '+tip+' '+(172-z)+
        'L'+tip+' '+(206-z)+' Q'+round((1426+tip)/2)+' '+(203-z)+' 1426 212Z',
      'page:opacity':round(step(u,.01,.15)-step(u,.99,1.12)),
      look:move(x*2+3.4*active*Math.cos(phase*PI),2.4*active+y*1.5)
    };
  }
};
export default {crop:[365,70,1175,355],actors:[pen,ribbon,reader]};
