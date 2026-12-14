// The loose poses use a body-local coordinate system. Each anchor points back
// to the character's body on the original illustration, not its hit rectangle.
import {ink,white,joint,path,line,limb,disc,oval,star,sin} from './drawing.js';

const shape=(d,color)=>path(d,color,4);
const crossed=limb('M22 -14Q18 21 -5 -6Q-19 -24 -30 -13','#fc5e59',11,3)+
  limb('M-32 -19Q-43 3 -18 -5Q3 -13 12 -5','#fc5e59',11,3);
const manuscript=path('M-23 -24H22V30H-23Z',white,4)+line('M-17 -13H12M-17 -2H12M-17 9H4',ink,3);
const letter=path('M-28 -17H28V18H-28Z',white,4)+line('M-27 -15L0 4L27 -15',ink,3.4);
const book=path('M-35 0Q-17 -5 0 3Q16 -5 35 0V35Q15 30 0 38Q-17 31 -35 35Z',white,4)+
  line('M0 4V36',ink,3)+joint('sheet',path('M0 4Q15 -5 31 -4V31Q18 28 0 36Z',white,2.5));
const map=path('M-40 -3L1 6L40 -3L34 32L-2 40L-41 31Z',ink,7)+
  line('M-40 -3L1 6L40 -3L34 32L-2 40L-41 31ZM1 6L-2 40',white,2.5)+
  line('M-31 10L-20 9L-12 19L9 22L22 14',white,1.4)+star(22,14,9)+disc(-20,9,2,white)+disc(-12,19,2,white);
const pen=path('M-6 -36H6V25L0 41L-6 25Z',white,3.6)+line('M-6 25H6',ink,3.5);
const hands=(color,x,y)=>(x?[-x,x]:[0]).map(u=>oval(u,y,9,10,ink)+oval(u,y,5.7,6.7,color)).join('');
const faceOfPen=line('M0 -57V-32',ink,4)+disc(0,-32,5.5,ink);
// A single scalloped shell. The seams stop at the book, clear of the face.
const fan=shape('M-65 12Q-72 11 -70 1Q-68 -16 -57 -22Q-55 -38 -37 -42Q-23 -56 0 -51Q26 -56 39 -42Q56 -38 58 -21Q68 -17 70 1Q71 12 64 13L0 23Z','#78b1fe')+
  line('M-57 -22L-28 4M-37 -42L-15 5M39 -42L15 5M58 -21L28 4',ink,3.2);
const bugTail=[0,1,2,3].map(i=>joint('ring'+i,
  joint('toe'+i,limb('M0 9V24H6','#fed330',6,2.4))+
  disc(0,0,19.3-i*.75,ink)+disc(0,0,17-i*.75,'#fed330'))).join('');
const wave=(t,f=1)=>sin(t*f*2*Math.PI);

// Only animate limbs present on the original drawing. 0 and 1 are the
// left and right arm sockets. Some hands belong to the prop or the body.
// The peeker paddles on its two mitts, and the ribbon bounds on its tail.
const both=[0,1], left=[0], right=[1], none=[];
const antenna=(d,x,y,rx,ry,color,width,border)=>
  line(d,ink,width+2*border)+oval(x,y,rx+border,ry+border,ink)+
  line(d,color,width)+oval(x,y,rx,ry,color);
const mitten=path('M0 -8C-6 -15 -17 -11 -18 -1C-19 9 -9 14 -2 9Q0 7 0 4C2 14 15 12 18 2C21 -8 9 -16 2 -10Q1 -9 0 -8Z','#36c9bb',3.65);
const antennaGold=antenna('M.4 -39Q.1 -61.6 3.6 -62.6',3.6,-62.6,7.9,7.45,'#fed54c',9.5,3.8);
export const cast = {
  peek: {
    arms:none,legs:0,base:47,mute:true,front:joint('mittL',mitten)+joint('mittR',mitten),
    anchor:[379,531],color:'#36c9bb',scale:1.07,pad:81,weight:1.03,spring:.16,speed:670,
    face:[26,-8,-8],mood:'shy',bounce:8,
    body:shape('M-65 17C-47 -12 -9 -43 23 -43C51 -43 60 -22 58 6Q57 39 21 39H-45Q-78 39 -65 17Z','#36c9bb'),
    hold(t) { // Hide behind one hand, then peek through the fingers.
      const peek=Math.max(0,wave(t,.51)), shy=wave(t,1.15);
      return {l:[-43+4*shy,26+4*shy],r:[25+12*peek,-6+29*peek],tilt:-7+3*shy};
    }
  },
  hop: {
    arms:none,legs:2,mute:true,
    anchor:[800,801],color:'#fed54c',scale:1,pad:76,weight:.94,spring:.39,speed:575,
    face:[-4.8,-27,12],mood:'delighted',
    body:shape('M-47.85 17C-47.85 -9 -34 -45.75 0 -45.75C34 -45.75 48.8 -10 48.8 17C48.8 36 28 44.2 0 44.2C-28 44.2 -47.85 36 -47.85 17Z','#fed54c'),
    trim:joint('stem',antennaGold),
    front:joint('root',line('M.4 -41L.5 -50','#fed54c',9.5)),
    hold(t) {
      const f=wave(t,.82);
      return {kick:.75*wave(t,.95),tilt:6*f,rise:3*wave(t,1.1)};
    }
  },
  lean: {
    arms:both,legs:2,base:106,top:94,
    anchor:[452,257],color:'#fc5e59',scale:1.55,pad:89,weight:1.24,spring:.09,speed:465,
    face:[22,-55,14],mood:'sour',front:joint('crossed',crossed),
    body:shape('M-38 46C-51 -8 -24 -76 14 -81C49 -87 63 -52 36 -22C23 -3 18 33 -5 58Q-31 76 -38 46Z','#fc5e59'),
    hold(t) {return {l:[2,-7],r:[-10,-7],kick:.32*wave(t,.58),tilt:-11+2*wave(t,.39)};}
  },
  cheer: {
    arms:both,legs:2,base:74,
    anchor:[902,325],color:'#ffda27',scale:1.27,pad:82,weight:.84,spring:.34,speed:710,
    face:[4,-17,0],mood:'delighted',
    body:shape('M-48 -5L-8 -46Q0 -54 8 -46L48 -6Q54 0 47 8L8 47Q0 54 -8 46L-47 7Q-54 0 -48 -5Z','#ffda27'),
    hold(t) {
      const j=wave(t,.78), f=wave(t,1.15);
      return {l:[-63+6*f,-18-15*f],r:[63-6*f,-18-15*f],kick:j,spread:8+6*f,tilt:9*j};
    }
  },
  cloud: {
    arms:left,legs:2,base:73,
    anchor:[1358,146],color:'#3dccbf',scale:1.43,pad:88,weight:.46,spring:.24,speed:415,
    face:[-3,-12,-2],mood:'calm',bounce:3,
    body:shape('M-65 31C-88 27 -77 -6 -55 -5Q-54 -39 -26 -35C-10 -57 26 -52 37 -27C70 -34 88 -5 78 22Q76 33 60 33Z','#3dccbf'),
    hold(t) {
      const s=wave(t,.32);
      return {l:[-20+5*s,34+5*s],kick:.25*wave(t,.46),tilt:5*s,rise:3*wave(t,.41)};
    }
  },
  telescope: {
    arms:both,legs:2,base:84,oneEye:true,
    anchor:[454,151],color:'#39a4fa',scale:1.06,pad:78,weight:1,spring:.22,speed:615,
    face:[12,-10,-4],mood:'curious',
    body:shape('M-56 35L-6 -51Q0 -60 6 -51L55 34Q62 44 49 44H-50Q-61 44 -56 35Z','#39a4fa'),
    hold(t) {
      const scan=wave(t,.36);
      return {l:[-62+4*scan,19+8*scan],r:[53+4*scan,-11+10*scan],kick:.48*wave(t,.62),tilt:7*scan};
    }
  },
  chart: {
    arms:none,legs:2,base:72,mute:true,
    anchor:[760,188],color:'#fdd44c',scale:1.22,pad:83,weight:.89,spring:.2,speed:568,
    face:[4,-18,0],mood:'uneasy',
    body:shape('M-8 -32C-28 -77 29 -79 16 -31C49 -69 78 -20 32 -12C84 -3 54 46 23 14C46 61 -15 64 -6 24C-41 60 -77 10 -32 -4C-77 -18 -44 -63 -8 -32Z','#fdd44c'),
    front:joint('map',limb('M-42 9Q-58 36 -36 30','#fdd44c',10,3)+map+hands('#fdd44c',39,21)),
    hold(t) {
      return {kick:wave(t,.83),tilt:3*wave(t,1.22),rise:2*wave(t,1.4)};
    }
  },
  moon: {
    arms:both,legs:2,base:96,mute:true,
    anchor:[1318,271],color:'#1cdbc9',scale:1.51,pad:88,weight:.57,spring:.29,speed:540,
    face:[10,-31,5],mood:'delighted',
    body:shape('M-54 -58C-6 -76 45 -38 45 3Q43 56 -25 63C20 23 5 -41 -54 -58Z','#1cdbc9'),
    hold(t) {const a=wave(t,.84);return {l:[-31+6*a,-5+11*a],r:[62+3*a,22-5*a],kick:.6*wave(t,.55),tilt:10*wave(t,.38)};}
  },
  push: {
    arms:right,legs:2,base:86,
    anchor:[422,249],color:'#fd5e55',scale:1.45,pad:83,weight:1.34,spring:.11,speed:558,
    face:[15,-46,10],mood:'sour',
    body:shape('M-27 59Q-42 56 -36 41L-24 20L-34 4Q-38 -2 -34 -10L-6 -60Q-1 -69 14 -65L30 -62Q46 -59 39 -45L31 -28Q27 -18 17 -21L6 -23L-2 -10L7 9Q10 16 6 24L-7 51Q-10 62 -27 59Z','#fd5e55'),
    hold(t) {const k=wave(t,1.03);return {r:[32+6*k,2-15*k],kick:k,tilt:8*k};}
  },
  climb: {
    arms:both,legs:2,base:76,
    anchor:[774,149],color:'#22c9b6',scale:1.27,pad:80,weight:1.09,spring:.19,speed:588,
    face:[20,-35,0],mood:'curious',
    body:shape('M-47 38V7Q-47 0 -39 0H-23V-21Q-23 -29 -16 -29H-1V-46Q-1 -54 7 -54H36Q43 -54 43 -46V-19Q43 -11 37 -11H20V4Q20 11 12 11H-4V38Q-4 45 -11 45H-40Q-47 45 -47 38Z','#22c9b6'),
    hold(t) {const k=wave(t,.75);return {l:[-46-8*k,-20-16*k],r:[58-4*k,-2+16*k],kick:k,tilt:-6*k,rise:3*wave(t,1.09)};}
  },
  crawl: {
    arms:none,legs:4,
    anchor:[1110,155],color:'#fed330',scale:1.43,pad:106,weight:.87,spring:.17,speed:352,
    face:[34,-17,0],mood:'uneasy',bounce:2,
    body:shape('M5 -11C4 -41 51 -48 57 -20Q64 7 32 10Q7 8 5 -11Z','#fed330'),
    trim:joint('a',antenna('M25 -29L34 -55',34,-55,5,5,'#fed330',4,2.8))+
      joint('b',antenna('M42 -28L57 -50',57,-50,5,5,'#fed330',4,2.8)),
    tail:bugTail,
    hold(t) {return {tilt:6*wave(t,.89),rise:4*wave(t,.64)};}
  },
  underline: {
    arms:right,legs:2,base:85,
    anchor:[422,295],color:'#fd6b5d',scale:1.38,pad:84,weight:1.15,spring:.17,speed:604,
    face:[2,-9,0],mood:'sour',
    body:shape('M-8 -56H8L40 2L19 43H-22L-43 1Z','#fd6b5d')+faceOfPen,front:joint('pencil',pen+hands('#fd6b5d',0,1)),
    hold(t) {const w=wave(t,1.22);return {r:[53+3*w,19+6*w],tilt:-8+6*w,kick:wave(t,1.03)};}
  },
  paper: {
    arms:both,legs:0,base:45,
    anchor:[974,155],color:'#63d7d2',scale:1.43,pad:112,weight:.71,spring:.26,speed:686,
    face:[14,-15,0],mood:'delighted',
    tail:joint('tail',shape('M-24 23C-51 14 -82 -38 -101 6Q-109 16 -100 30C-75 -5 -49 31 -23 32Z','#63d7d2')),
    body:shape('M-30 24C-71 -32 9 -71 38 -33C58 -5 29 28 0 38H-27Q-39 38 -30 24ZM-21 16C-3 0 1 -36 -17 -27Q-38 -14 -21 16Z','#63d7d2').replace('<path','<path fill-rule="evenodd"'),
    detail:line('M-31 25Q-25 20 -19 13',ink,3.6),
    front:joint('note',manuscript+hands('#63d7d2',0,25)),
    hold(t) {const q=wave(t,.7);return {l:[1+3*q,42+2*q],r:[65+4*q,9+9*q],tilt:7*q};}
  },
  read: {
    arms:none,legs:2,base:81,
    anchor:[1415,161],color:'#78b1fe',scale:1.46,pad:82,weight:1.12,spring:.08,speed:462,
    face:[0,-25,0],mood:'absorbed',bounce:3,body:fan,front:joint('book',book+hands('#78b1fe',33,20)),
    hold(t) {return {kick:.19*wave(t,.43),tilt:2*wave(t,.31)};}
  },
  dash: {
    arms:both,legs:2,base:111,bounce:6,limbWidth:14.5,
    anchor:[484,141],color:'#fd5e5e',scale:1.17,pad:100,weight:.9,spring:.25,speed:875,
    face:[3,-17,-8],mood:'delighted',
    // Keep the sloping flap and lower edge of the envelope on the C.
    body:shape('M-67 -21Q-69 -31 -58 -33L47 -49Q56 -50 58 -40L66 14Q68 25 57 27L24 36L-44 44Q-58 45 -59 35Z','#fd5e5e')+
      line('M-66 -24L-2 13Q8 19 16 9L57 -38',ink,4),
    hold(t) {const k=wave(t,.91);return {l:[-12+3*k,58-5*k],r:[86-3*k,-25+8*k],kick:k,tilt:2+4*wave(t,.57)};}
  },
  deliver: {
    arms:both,legs:2,base:73,
    anchor:[836,349],color:'#3fd9b1',scale:1.29,pad:104,weight:1.14,spring:.24,speed:650,
    face:[-8,-30,2],mood:'uneasy',
    body:shape('M-48 1C-38 -78 33 -71 47 -1C60 61 -61 66 -48 1Z','#3fd9b1'),
    detail:
      line('M7 20C23 9 1 2 -9 14C-25 34 24 44 30 22C39 -16 -37 -11 -35 19',ink,3.9),
    front:joint('envelope',letter+hands('#3fd9b1',0,15)),
    hold(t) {const k=wave(t,.95);return {l:[-65,-3+16*k],r:[70+4*k,4+10*k],kick:-k,tilt:5*wave(t,1.22)};}
  },
  hello: {
    arms:both,legs:2,base:75,
    anchor:[1412,139],color:'#fecf24',scale:1.23,pad:87,weight:.97,spring:.32,speed:644,
    face:[0,-24,0],mood:'delighted',
    body:shape('M-48 -45Q-54 -56 0 -55Q54 -56 48 -45L24 -4L46 34Q54 45 0 44Q-54 45 -46 34L-24 -4Z','#fecf24'),
    hold(t) {const u=wave(t,1.04);return {l:[-64+6*u,-25-10*u],r:[54,11+8*u],kick:.72*wave(t,.78),tilt:9*wave(t,.41)};}
  }
};
