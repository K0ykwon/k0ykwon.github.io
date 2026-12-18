import {ink,white,joint,eyes,move,turn,line,limb,disc,path,sin,cos,beat} from './drawing.js';
import {backdrops} from './backdrops.js?v=software-ink';

const red='#fd5e55', teal='#22c9b6', yellow='#fed330';
const border=4;
const outline=d=>path(d,ink,2*border);

// Draw the ink behind the colour so it never cuts through a hip or shoulder.
const rust='M384 334Q362 329 370 308L388 277L374 255Q368 246 373 234L414 162Q422 150 442 155L465 159Q487 164 478 185L466 210Q460 224 446 220L430 218L419 236L432 264Q436 275 430 286L412 323Q408 339 384 334Z';
const arm='M405 227Q427 242 448 241.5Q449.5 241.5 449.5 239A8.5 8.5 0 0 1 466.5 239Q466.5 258.5 448 258.5Q421 258.5 396 242';
const shoes=['M385 322L372 355L380 360','M399 320Q431 328 418 358H431'];
const push={
  key:'push',box:[357,151,122,210],en:'Help push the S',ko:'S 밀어보기',
  art:backdrops.push+
    shoes.map(d=>line(d,ink,11+2*border)).join('')+
    joint('torso',outline(rust)+path(rust,red)+
      eyes(449.6,178,17.6,5.4,9.4,11)+line('M439 192Q446 201 454 193',ink,3.2))+
    shoes.map(d=>line(d,red,11)).join('')+
    // Leave the shoulder end open so the two edge lines stop cleanly inside the torso.
    joint('elbow',path(arm,red,border)),
  pose({u,breath}){
    const shove=beat(u,0,.19,.25,.49)+.78*beat(u,.48,.70,.81,1.25);
    return {torso:turn(-5*shove+.45*breath,396,321),elbow:turn(8*shove+.65*breath,456,242)};
  }
};

const stair='M713 197V168Q713 160 721 160H733Q742 160 742 151V128Q742 121 750 121H762Q772 121 772 112V95Q772 86 782 86H820Q828 86 828 95V129Q828 137 820 137H803Q796 137 796 145V157Q796 164 788 164H775Q768 164 768 171V197Q768 205 760 205H721Q713 205 713 197Z';
const steps={
  key:'climb',box:[712,81,155,171],en:'Climb the F',ko:'F 한 계단 오르기',grin:true,
  art:backdrops.climb+
    joint('rim',outline(stair))+
    joint('back',limb('M781 151Q789 177 784 201H796',teal,12,border))+
    joint('boot',limb('M751 190Q745 216 736 245H753',teal,12,border))+
    joint('reach',limb('M815 126C832 135 840 139 851 139Q860 139 861 147',teal,12,border))+
    limb('M810 127Q822 148 837 147',teal,12,border)+
    joint('steps',path(stair,teal)+
      eyes(805.2,103.7,16.2,5.3,8.4,1)+line('M799 117Q805 123 811 117',ink,2.9)),
  pose({active,breath,rhythm,u}){
    const step=beat(u,0,.28,.62,1.15);
    const body=move(3.8*step,breath-6*step)+' '+turn(1.8*rhythm,793,150);
    return {
      steps:body,rim:body,
      boot:turn(13*active+9*rhythm+1.2*breath,750,197),
      back:move(3*rhythm,-4*active),reach:turn(-18*step+7*rhythm,823,131)
    };
  }
};

// A travelling wave passes along the body. Opposite phases lift and plant the feet.
const segments=[[1041,207,21],[1071,175,24],[1108,151,24],[1140,134,21]];
const feet=['M1036 219V242H1043','M1073 192L1082 213L1091 209','M1104 165L1119 189L1128 184','M1140 146L1151 172L1161 168'];
const bug={
  key:'crawl',box:[1019,73,211,175],en:'Watch the caterpillar climb',ko:'애벌레 걸음 보기',grin:true,
  art:path('M1009 67H1238V161H1179L1110 206L1096 231H1055V252H1019Z')+
    path('M1011.5 258Q1037 214 1060 248L1064 258H1011.5ZM1090 236L1105 202Q1110 196 1181 163L1168 193L1111 218L1101 236Z',white)+
    feet.map((d,i)=>joint('foot'+i,limb(d,yellow,10,3.9))).join('')+
    segments.map(([x,y,r],i)=>joint('ring'+i,disc(x,y,r+3,ink)+disc(x,y,r,yellow))).join('')+
    joint('head',
      joint('a',line('M1186 111L1199 84',yellow,4.3)+disc(1199,84,5.6,yellow))+
      joint('b',line('M1204 111L1221 86',yellow,4.3)+disc(1221,86,5.6,yellow))+
      path('M1156 133C1156 99 1208 96 1218 119C1231 153 1188 170 1173 148Q1156 149 1156 133Z',yellow)+
      eyes(1197.6,122,16.2,5.2,8.3,1)+line('M1192 135Q1198 141 1204 135',ink,2.8)),
  pose({t,u,active,breath}){
    const phase=10.4*u;
    const poses={
      head:move(3.5*active,-4*active+1.5*breath)+' '+turn(6*active*sin(phase),1188,135),
      a:turn((active*16+4)*sin(t*5),1186,111),
      b:turn((active*18+4)*sin(t*5-.69),1204,111)
    };
    segments.forEach(([x,y],i)=>{
      const wave=phase-i*1.27;
      const rise=active*(1+sin(wave))*3.9;
      poses['ring'+i]=move(2*active*cos(wave),-rise+1.25*sin(2.8*t-i));
      poses['foot'+i]=move(0,-rise*.69)+' '+turn(11*active*cos(wave),x,y+11);
    });
    return poses;
  }
};
export default {crop:[350,60,1200,330],actors:[push,steps,bug]};
