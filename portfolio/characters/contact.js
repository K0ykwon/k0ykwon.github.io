import {ink,white,eyes,path,joint,line,limb,move,turn,beat,sin,PI} from './drawing.js';

const red='#fd5e5e', mint='#3fd9b1', yellow='#fecf24';

const envelope={
  key:'dash',box:[375,55,230,205],en:'Send the envelope running',ko:'편지 봉투 달리기',
  // Reveal the contour of the C between strides.
  art:path('M367 50H608V191L594 205L573 225L553 260H367Z')+
    path('M394.5 265C413 216 448 195 495 195H569L551.4 260H502Q480 259 470 266H394.5Z',white)+
    joint('runner',
      joint('stride',limb('M431 188Q415 226 385 227L388 250',red,17,5))+
      joint('leg',limb('M517 193C547 151 582 154 564 190L560 200L579 204',red,17,5))+
      path('M405 116Q403 105 416 103L539 84Q550 82 552 94L561 154Q533 156 512 187L432 193Q416 194 415 182Z',red,4.5)+
      line('M406 113L482 156Q493 163 503 151L551 96',ink,5)+
      eyes(487.4,121.5,22,7.3,12.1,-8)+line('M481 144Q491 151 498 141',ink,3.7)+
      joint('reach',line('M546 128Q565 139 580 131L587 115',red,17))+
      joint('hand',limb('M447 193L451 217M452 212L470 209',red,17,5)+line('M446 184L448 196',red,17)))+
    joint('speed',line('M559 73L563 59 M572 79L584 68 M579 90L594 86',white,7)),
  pose({u,active,breath,rhythm}){
    const run=sin(u*4*PI)*active;
    return {
      runner:move(5*active,breath-10*Math.abs(run))+' '+turn(2*rhythm,485,168),
      leg:turn(18*run,519,188),stride:turn(-22*run,432,188),hand:turn(20*run,447,190),
      reach:turn(-7*run,546,128),
      speed:move(8*active,-8*active)+' '+turn(-5*run,570,76)
    };
  }
};

const delivery={
  key:'deliver',box:[718,260,263,182],en:'Hold up the letter',ko:'편지 들어 보이기',grin:true,
  art:path('M899 262H984V350H899Z')+
    path('M894 255H904V334H894ZM951.5 257H990V355H944Z',white)+
    joint('offer',
      path('M914 268L975 281Q982 283 979 290L972 319Q971 325 964 323L910 311Q902 310 905 302Z',white,5.5)+
      line('M914 271L942 301L978 287',ink,4.8)+
      limb('M898 346Q921 343 927 319L926 317M927 322L941 322',mint,14.5,5.4))+
    eyes(830,308.6,22,6.8,11.5,3,mint),
  pose({active,breath,rhythm}){
    return {offer:turn(-14*active+7*rhythm+1.6*breath,899,346)};
  }
};

const wave={
  key:'hello',box:[1280,74,217,174],en:'Wave back',ko:'손 흔들어 인사하기',grin:true,
  art:path('M1267 67H1356L1364 112L1391 155H1267Z')+
    joint('arm',
      limb('M1383 146Q1361 146 1343 116',yellow,14,4)+
      path('M1346 125C1327 126 1309 124 1314 109Q1318 99 1338 108C1339 95 1353 95 1349 110L1349 119Z',yellow)+
      joint('marks',line('M1315 91L1311 78 M1303 98L1292 88 M1298 109L1284 107',white,7)))+
    eyes(1416.6,115.3,21.5,6.9,11.6,0,yellow),
  pose({active,breath,u}){
    const arc=active*(13+10*sin(u*14));
    return {arm:turn(arc+1.35*breath,1383,146),
      marks:turn(-arc*.8,1336,106)+' '+move(0,-active*2),
      'marks:opacity':1-.49*beat(u,.1,.19,.26,.37)};
  }
};

export default {crop:[360,45,1180,405],actors:[envelope,delivery,wave]};
