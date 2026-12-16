// Joint positions use the coordinates of the original 1586 × 992 cover.
export const homeRig = (() => {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const n = x => Math.round(x * 100) / 100;
  const clamp = (x, a=0, b=1) => Math.min(b, Math.max(a,x));
  const smooth = x => (x=clamp(x),x*x*(3-2*x));
  const ramp = (x,a,b) => smooth((x-a)/(b-a));
  const bump = (x,a,b,c,d) => ramp(x,a,b)-ramp(x,c,d);
  const move = (x,y) => 'translate('+n(x)+' '+n(y)+')';
  const turn = (a,x,y) => 'rotate('+n(a)+' '+x+' '+y+')';
  const teal='#36c9bb', gold='#fed54c';
  const hand='M0 -8 C-6 -15 -17 -11 -18 -1 C-19 9 -9 14 -2 9 Q0 7 0 4 C2 14 15 12 18 2 C21 -8 9 -16 2 -10 Q1 -9 0 -8Z';
  const outlines={
    peek: [290,485,170,92],
    hop: [724,716,154,164]
  };
  function eyes(id, x, y, angle, sep, radius, height) {
    const eye='<ellipse fill="#030303" rx="'+radius+'" ry="'+height+'"/><ellipse cx="1" cy="-4" fill="#fff" rx="1.65" ry="2.25"/>';
    return '<g transform="translate('+x+' '+y+') rotate('+angle+')"><g id="'+id+'Gaze">'+
      '<g id="'+id+'Open"><g transform="translate(-'+sep+' 0)">'+eye+'</g><g transform="translate('+sep+' 0)">'+eye+'</g></g>'+
      '<path id="'+id+'Shut" opacity="0" d="M-16 1 Q-10 -7 -5 1 M5 1 Q10 -7 16 1" stroke="black" stroke-linecap="round" stroke-width="3.8" fill="none"/>'+
      '</g></g>';
  }
  const art={
    peek:'<defs><clipPath id="sill"><path d="M295 490.2H453.4V553.65H295Z"/></clipPath></defs>'+
      '<rect x="294.8" y="490.2" width="158.7" height="67.2" fill="#000"/>'+
      '<path fill="#fdfdfd" d="M305 557.25H447V572H305Z"/>'+
      '<g clip-path="url(#sill)"><g id="pHead">'+
      '<path fill="'+teal+'" d="M302 561C311 542 361 496.5 402 496.3C430 496 442.7 511.8 442.7 539Q443 551 439 563L424 580H294Z"/>'+
      eyes('p',408.7,526,-8,10.55,6.6,10.45)+'</g></g>'+
      '<g fill="'+teal+'" stroke="#030303" stroke-width="3.65" stroke-linecap="round" stroke-linejoin="round">'+
      '<path id="pLeft" d="'+hand+'"/><path id="pRight" d="'+hand+'"/></g>',
    hop:'<rect x="728" y="723" width="145" height="153" fill="#fdfdfd"/><ellipse id="yWindow" cx="800.5" cy="799.55" rx="67.8" ry="72.8" fill="#000"/>'+
      '<defs><clipPath id="yRim"><use href="#yWindow"/></clipPath></defs><g clip-path="url(#yRim)"><g id="yPair" fill="'+gold+'"><path id="yLeft"/><path id="yRight"/>'+
      '<g id="ySpine"><path id="yStemEdge" fill="none" stroke="#000" stroke-width="17.1" stroke-linecap="round"/>'+
      '<ellipse id="yBulbEdge" fill="#000" rx="11.7" ry="11.25"/><path id="yStem" fill="none" stroke="'+gold+'" stroke-width="9.5" stroke-linecap="round"/>'+
      '<ellipse id="yBulb" rx="7.9" ry="7.45"/><path id="yBody"/>'+
      '<g id="yFace">'+eyes('y',795.2,774,12,10.3,6.4,10.1)+'</g></g></g></g>'
  };
  // The eyes close independently of the head. The catchlight stays on the pupil.
  function look(out,id,x,y,blink,smile) {
    out[id+'Gaze']=move(x,y);
    out[id+'Open']='scale(1 '+n(1-.88*Math.max(blink,clamp(smile*2)))+')';
    out[id+'Open:opacity']=n(1-ramp(smile,.42,.66));
    out[id+'Shut:opacity']=n(ramp(smile,.34,.61));
  }
  function blink(t, period, offset) {
    const now=(t+period-offset)%period;
    return bump(now,0,.056,.092,.18);
  }
  function peeker(out, t, action, x, y, close, idle) {
    const tuck=bump(action,0,.22,.44,.75);
    const peek=bump(action,.54,.78,.79,1.04);
    const breath=idle*sin(PI*2*t/3.25);
    const lean=4.4*x+1.15*breath-6*tuck;
    const rise=clamp(1.6*breath+1.6*y-2.6*close+63*tuck-5.6*peek,-5,65);
    out.pHead=move(lean,rise)+' '+turn(1.5*x+2.3*tuck-.9*peek,391,538);
    out.pLeft=move(331.5+1.6*x+2*tuck,555.2+.6*breath+1.6*tuck)+' '+turn(2.2*x+6.3*tuck,0,0);
    out.pRight=move(421.7+1.6*x-2*tuck,555.1-.5*breath+1.2*tuck)+' '+turn(-3-7*tuck+2*x,0,0);
    const shut=idle*Math.max(blink(t,4.25,.83),blink(t,7.6,5.74),blink(t,7.6,6.02));
    look(out,'p',5.7*x-1.7*peek,4.2*y+1.4*tuck,shut,bump(action,.049,.088,.40,.44));
  }
  // Propulsion, a free-flight arc, a short landing and the antenna's damped follow-through.
  function bounce(time, duration) {
    const u=clamp(time/duration);
    return 4*u*(1-u);
  }
  function jumper(out,t,action,x,y,close,idle) {
    const first=bounce(action-.175,.374), second=bounce(action-.69,.24);
    const air=first+.46*second;
    const dip=bump(action,0,.137,.14,.222)+.68*bump(action,.483,.58,.59,.71)+.32*bump(action,.885,.96,.97,1.11);
    const breath=idle*sin(PI*2*t/2.75+.35);
    const lift=16.3*air;
    const sway=2.7*x+1.25*breath+3.6*first-1.5*second;
    const tilt=3.1*x+1.4*breath+6.2*first-3.7*second+1.8*close;
    const bend=11.8*dip+9.6*air+1.35*breath+.85*y-.6*close;
    const crown=755.25+bend, spread=3.7*dip-1.2*air+.55*breath;
    const L=752.15-spread, R=848.8+spread;
    out.ySpine=move(sway,-lift)+' '+turn(tilt,800,815);
    out['yBody:d']='M'+n(L)+' 818 C'+n(L)+' '+n(792+bend*.45)+' '+n(766-spread)+' '+n(crown)+' 800 '+n(crown)+
      ' C'+n(834+spread)+' '+n(crown)+' '+n(R)+' '+n(791+bend*.45)+' '+n(R)+' 818 C'+n(R)+' 837 828 845.2 800 845.2 C772 845.2 '+n(L)+' 837 '+n(L)+' 818Z';
    out.yFace=move(.55*x,bend*.91);
    const flick=action>.48 && action<1.85 ? 16*sin((action-.48)*21)*Math.exp(-3.1*(action-.48)) : 0;
    const theta=(11.4+8*breath+10*x+7*close+48*first+37*second-24*dip+flick)*PI/180;
    const bx=800.3+16.8*sin(theta);
    // Keep the short antenna within the black opening, even on a diagonal hop.
    const dx=bx-800+sway+75*sin(tilt*PI/180);
    const clearance=800-64.7*Math.sqrt(1-(dx/59.6)**2);
    const by=Math.max(crown-17.2*cos(theta)+air,clearance+lift-(bx-800)*sin(tilt*PI/180));
    out['yStem:d']='M800.4 '+n(crown+3)+' Q'+n(799.5+3.2*sin(theta))+' '+n(by+1)+' '+n(bx)+' '+n(by);
    out['yStemEdge:d']=out['yStem:d'];
    out.yBulbEdge=out.yBulb=move(bx,by);
    // Feet stay planted until take-off. The legs spread and toes turn out in the air.
    const toe=air*7.8, floor=865.2-lift+2.7*air;
    const foot=(sign)=>{
      const px=800.3+sign*(15.5+toe)+sway*air;
      return move(px,floor)+' '+turn(-sign*(14*air-1.8*dip),0,-5)+' scale('+sign+' 1)';
    };
    const sole='M-6 -28L7 -29L7 -15C14 -16 20 -11 17 -5C15 0 4 1 -5 0Q-11 -2 -9 -7Z';
    out['yLeft:d']=sole;out['yRight:d']=sole;
    out.yLeft=foot(-1);out.yRight=foot(1);
    look(out,'y',4.45*x,2.8*y+dip+Math.max(0,-2*x,-2.3*y)+1.5*air,idle*Math.max(blink(t,3.63,1.54),blink(t,7.9,5.48)),bump(action,.14,.21,.55,.62));
  }
  function pose(t,{p=9,h=9,px=0,py=0,hx=0,hy=0,pc=0,hc=0,idle=1}={}) {
    const out={yPair:'translate(0 0)',yWindow:'translate(0 0)'};
    peeker(out,t,p,px,py,pc,idle);
    jumper(out,t,h,hx,hy,hc,idle);
    return out;
  }
  return {art,outlines,pose,smooth,clamp};
})();
