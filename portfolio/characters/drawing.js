// Coordinates are measured on the 1586 × 992 source illustrations.
// Each figure has a fixed origin. Its joints are keyed locally inside its group.
export const ink = '#000000', white = '#fdfdfd';
export const {sin, cos, PI} = Math;
export const round = x => Math.round(x * 100) / 100;
export const clamp = x => Math.min(1, Math.max(0,x));
export function ease(x) {
  const v = clamp(x);
  return v*v*(3-2*v);
}
export const step = (t,start,end) => ease((t-start)/(end-start));
export const beat = (t,a,b,c,d) => step(t,a,b)-step(t,c,d);
export const move = (x,y) => 'translate('+round(x)+' '+round(y)+')';
export const turn = (angle,x,y) => 'rotate('+round(angle)+' '+x+' '+y+')';
export const size = (s,x,y) => move(x,y)+' scale('+round(s)+') '+move(-x,-y);
export const joint = (key,content) => '<g data-joint="'+key+'">'+content+'</g>';
export const path = (d,fill=ink,weight=0,stroke=ink) =>
  '<path fill="'+fill+'" d="'+d+'"'+(weight?' stroke="'+stroke+'" stroke-width="'+weight+'"':'')+'/>';
export const line = (d,color,width) => path(d,'none',width,color);
export const limb = (d,color,width,border=4) => line(d,ink,width+2*border)+line(d,color,width);
export const disc = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
export const oval = (x,y,rx,ry,fill) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
export const star = (x,y,r,color=white) =>
  '<g transform="'+move(x,y)+' scale('+r+')">'+path('M0 -1L.24 -.25 1 0 .24 .25 0 1 -.24 .25 -1 0 -.24 -.25Z',color)+'</g>';

// Cover only the printed eyes when a face is part of the background artwork.
export function eyes(x,y,gap=20,rx=6.5,ry=10,angle=0,matte='') {
  const centers=gap ? [-gap/2,gap/2] : [0];
  const cover = matte ? centers.map(k=>oval(k,0,rx+2.4,ry+2.4,matte)).join('') : '';
  const shapes = centers.map(k=>oval(k,0,rx,ry,ink)+oval(k+1,-ry*.4,rx*.29,ry*.24,white)).join('');
  const arcs = centers.map(k=>line('M'+(k-rx*.82)+' 1 q'+rx*.82+' -7 '+rx*1.64+' 0',ink,3.5)).join('');
  return '<g transform="'+move(x,y)+' rotate('+angle+')">'+cover+
    joint('look',joint('open',shapes)+joint('closed',arcs))+'</g>';
}

export function poseFor(actor, state) {
  const {t, u, x, y, blink, active} = state;
  const grin = actor.grin ? beat(u,.12,.19,.61,.70) : 0;
  const close=Math.max(blink,clamp(grin*2));
  return {
    look:move(x*3.5,y*2.35),
    open:'scale(1 '+round(1-.90*close)+')',
    'open:opacity':round(1-step(grin,.43,.63)),
    'closed:opacity':round(step(grin,.35,.6)),
    ...actor.pose({...state, rhythm:active*sin(u*PI*3),breath:sin(t*2.22)})
  };
}
