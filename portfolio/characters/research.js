import {ink,white,path,line,disc,oval,star,limb,joint,eyes,turn,size,move,sin,beat,step} from './drawing.js';

const blue='#39a4fa', gold='#fdd44c', mint='#1cdbc9';
const stars=[[868.5,62,13],[905,87.5,11],[936.5,44.5,21]];
// The instrument stays on the tripod when the observer is lifted.
export const mount=line('M555 154V116',white,7)+disc(555,141,10.9,white);
export const scope=
  path('M481 130L528 116L533 133L483 139Z',white,3.5)+
  path('M528 114L579 100L585 126L533 133Q526 131 528 114Z',white,4)+
  path('M573 101L679 70L687 111L579 129Q572 119 573 101Z',white,4.4)+
  '<g transform="rotate(-11 682 90)">'+oval(682,90,16.5,26,ink)+oval(682,90,13.1,23.4,white)+oval(682,90,9.2,19.4,ink)+'</g>'+
  line('M487 126L489 137',ink,3.7);

const telescope = {
  key:'telescope',box:[395,68,297,167],en:'Aim the telescope at the stars',ko:'망원경으로 별 찾기',
  art:path('M480 122L704 47V118L548 134L533 142H493Z')+
    mount+
    limb('M493 164Q521 174 525 133',blue,7.5,3)+disc(525,134,9,blue)+
    joint('scope',scope)+
    limb('M469 164Q502 181 503 134',blue,8,3)+disc(502.5,132.5,13.1,ink)+disc(502.5,132.5,9.8,blue)+
    line('M466 163Q472 166 479 166',blue,8.5)+line('M503 143L503 135',blue,8)+
    eyes(470.8,133.4,0,5.5,9.7,-6,blue)+
    path('M847 17H966V108H847Z')+
    stars.map(([x,y,r],i)=>joint('star'+i,star(x,y,r))).join('')+
    joint('trail',line('M-33 12L0 0',white,1.6)+star(0,0,6)),
  pose({t,u,x,y,active,breath}) {
    const f=step(u,.18,.87);
    const result={
      scope:turn(-7.7*active+2.5*y+breath,489,132),
      trail:move(1005+127*f,106-55*f),
      'trail:opacity':beat(u,.18,.34,.63,.88)
    };
    stars.forEach(([sx,sy],i)=>{
      const glint=beat(u-.16*i,.02,.23,.28,.58);
      result['star'+i]=size(.91+.12*sin(t*3+i*1.7)+.36*glint,sx,sy)+' '+turn(15*glint+x*4,sx,sy);
    });
    return result;
  }
};

const chart = {
  key:'chart',box:[694,122,162,157],en:'Unfold the star chart',ko:'별자리 지도 펼치기',
  art:path('M689 114H862V243H689Z')+
    path('M722 183 C686 168 709 128 738 152L747 159 Q741 124 764 124 Q785 123 782 159 C817 122 838 166 801 183 C823 189 821 219 799 219 L792 244 L733 242 L727 212 C692 243 678 193 722 183Z',gold)+
    eyes(769.4,172.9,17.3,5.5,9.8,1)+
    joint('chart',
      path('M750 185L806 197L852 184L839 233L799 243L744 233Z',ink,8)+
      path('M750 185L806 197L852 184L839 233L799 243L744 233Z',ink,3.2,white)+
      line('M806 197L799 242 M764 204L776 203L790 217L807 220L824 210M764 204L766 217L774 225L790 217',white,1.2)+
      disc(764,204,2,white)+disc(774,225,2,white)+disc(790,217,2,white)+
      joint('nova',star(825,211,13))+
      limb('M735 222Q731 250 749 239',gold,14,4)+
      oval(746,226,14.6,15.7,ink)+oval(746,226,10.4,11.6,gold)+
      oval(839,225,13,15,ink)+oval(839,225,9.1,11,gold)),
  pose({t,y,active,rhythm,breath}) {
    return {chart:move(0,breath-2.5*active+y)+' '+turn(4*rhythm+1.4*breath,793,224),
      nova:size(.84+.16*sin(t*3)+active*.44,825,211)+' '+turn(60*active,825,211)};
  }
};

const moon = {
  key:'moon',box:[1218,172,167,212],en:'Wave to the crescent moon',ko:'초승달과 손 흔들기',grin:true,
  // Restore the top of the C underneath the resting arm. Fingers and arm
  // share a silhouette and rotate around one point inside the shoulder.
  art:path('M1215 222H1339V269H1215Z')+
    path('M1230.68 272.5C1237.47 261.99 1245.72 253.58 1254.9 248.7C1263.8 244 1269.1 242.9 1283 242.9C1293.9 243 1299.4 243.5 1308 245.6C1313.9 247 1323.2 250.9 1325.4 253C1327.57 255.03 1328.86 263.97 1328.72 273.37Z','#fff')+
    joint('hand',path('M1332 240C1301 226 1283 223 1257 230C1242 225 1229 229 1223 240C1219 247 1220 254 1227 255Q1232 261 1239 258C1244 260 1249 254 1251 248Q1253 242 1260 241C1285 235 1301 239 1320 246L1333 247Z',mint,3.8)+
      line('M1227 255Q1224 247 1232 240M1239 258Q1234 251 1242 242',ink,3.3))+
    path('M1299.26 220.34C1303.38 226.29 1307 232.85 1310.1 240C1311.4 242.8 1311.4 242.8 1316.8 244.7C1323 246.9 1326.1 248.5 1328.3 250.5C1330.75 252.88 1332.27 263.31 1332.21 273.41H1342V220.34Z',mint)+
    eyes(1311.6,208.7,18.4,5.6,10.1,4,mint)+
    joint('glow',star(1209,155,10)+star(1233,136,6)),
  pose({u,active,breath,rhythm}){
    return {hand:turn(9*active+5*rhythm+.55*breath,1324,241),
      glow:size(.65+.55*active,1220,155)+' '+turn(20*rhythm,1220,155),'glow:opacity':beat(u,.13,.4,.69,1.21)};
  }
};
export default {crop:[380,16,1160,420],actors:[telescope,chart,moon]};
