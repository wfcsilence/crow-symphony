// Articulated perch rig. Feet stay locked to the cable. Head yaw and jaw use independent angles.
const motion=new Map();
function perch(x,y,n,role,sing,scale){
const now=performance.now()*.001,sign=n%7<3?-1:1,size=S*scale*(role===1?1.08:role===2?.82:1);
let a=motion.get(n)||{time:now,voice:0,attention:0},dt=Math.min(.08,now-a.time);
a.time=now;a.voice+=(Number(sing)-a.voice)*(1-Math.exp(-dt*(sing?17:8)));a.attention+=(Number(Math.hypot(mouse[0]-x,mouse[1]-y)<50)-a.attention)*(1-Math.exp(-dt*6));motion.set(n,a);
let t=(reduced?0:now*(.9+(n%4)*.056))+n*7.493,phase=t%25;
const smooth=q=>q<=0?0:q>=1?1:q*q*(3-2*q),gesture=(u,v,r)=>smooth((phase-u)/r)*smooth((v-phase)/r);
let song=a.voice,free=(1-song)*(1-a.attention),look=gesture(1,4,.92)*free,clean=gesture(6,10,1.16)*free,back=gesture(12,16,1.08)*free,rest=gesture(18,23,1.5)*free;
let breath=.32*Math.sin(3.1*t),tail=.05*Math.sin(t*2.3)+.22*gesture(4.6,5.4,.33),lean=.08*Math.cos(n*4)+.042*Math.sin(t*1.9)+.21*clean-.115*song-.08*look;
// Cropped feather surfaces on independently articulated body, feet, neck and jaw.
const atlas=tiles[6];if(!atlas.naturalWidth)return;
const unit=.083*size;
c.save();c.translate(x,y);c.scale(unit*sign,unit);c.translate(-370,-448);
c.imageSmoothingQuality='high';
if(song>.01){c.globalAlpha=song;glow(c,370,276,428,'#ffe59cad');c.globalAlpha=1}
if(role===4)c.filter='grayscale(1) invert(1) sepia(.17)';
function part(d,x,y,w,h){c.save();c.clip(new Path2D(d));c.drawImage(atlas,x,y,w,h,x,y,w,h);c.restore()}
function tilt(x,y,v){c.translate(x,y);c.rotate(v);c.translate(-x,-y)}
// Rigid talons and lower legs.
part('M256 370L370 372L449 480H268Z',245,360,209,122);
c.save();c.translate(0,breath*6+rest*12);tilt(320,380,lean*.61-.03);
c.save();tilt(230,348,tail*.45);
part('M0 412L250 275L266 346L232 399L0 499Z',6,255,268,231);c.restore();
// Vane and breast retain irregular feather edges.
part('M22 412L135 262Q398 72 467 203Q554 290 396 391L338 403L261 403L250 374L205 371L19 430Z',12,144,524,278);
const yaw=Math.cos(pi*(back+clean*.86)),dx=-25*back-66*clean+8*look-14*rest,dy=-23*look-16*song+44*clean+24*rest+3*Math.sin(t*2);
const turn=(.03*Math.sin(t*2.2)-.48*look-.45*song-.15*a.attention+.28*rest+clean*(.98+.12*Math.sin(t*9)))*yaw;
let cx=448+dx,cy=179+dy;
c.save();c.beginPath();c.moveTo(345,204);c.quadraticCurveTo(383+dx,164+dy,cx,cy-27);c.lineTo(cx+64,cy+3);c.bezierCurveTo(cx+61,cy+73,509,254,448,313);c.lineTo(350,262);c.closePath();c.clip();c.drawImage(atlas,345,192,136,119,288,122+dy,238,205);c.restore();
c.translate(cx,cy);c.rotate(turn);
c.save();c.beginPath();c.ellipse(0,-2,77,64,-.16,0,2*pi);c.clip();c.drawImage(atlas,401,141,90,86,-82,-67,165,133);c.restore()
c.save();c.translate(-448,-179);
part('M370 167Q412 89 477 109Q516 112 516 151Q518 193 494 213Q471 231 447 238L447 232L425 240L426 232L402 235L380 211Z',354,90,180,160);
c.restore();
let angle=Math.abs(yaw);
function eye(ex,opacity){c.save();c.globalAlpha=opacity;let blink=1-.97*Math.pow(Math.max(0,Math.cos(t*1.85)),150);c.translate(ex,-38);c.scale(1,blink);c.drawImage(atlas,491,130,22,20,-11,-10,22,20);c.restore()}
// Keep the crown full when the bird turns. The near eye travels around the brow.
if(yaw<1.01){c.save();c.beginPath();c.ellipse(53,-38,15,13,0,0,pi*2);c.clip();c.drawImage(atlas,437,144,30,25,38,-51,30,26);c.restore()}
if(angle<.48){c.save();c.globalAlpha=1-smooth(angle/.48);c.translate(yaw*78,-5);path('M-21 -24Q-6 -35 13 -26L19 -16L1 28L-17 -7Z','#111826');line(c,-8,-20,0,17,3,'#42485a');c.restore()}
for(let side of [-1,1])if(side*yaw>-.31)eye(yaw*47+side*37*(1-angle),smooth((side*yaw+.31)/.52));
c.save();c.translate(yaw*52,-26+12*(1-angle));c.scale(yaw,Math.min(1,angle*2));c.translate(-508,-153);
part('M508 108H613V171Q565 155 509 157Z',508,111,102,67);
tilt(516,156,song*(.30+.078*Math.sin(t*29)));
part('M510 154Q558 154 606 167L596 177L525 181L510 177Z',509,150,102,36);
c.restore();c.restore();c.restore()
}






// Both wings pivot inside the same shoulder as the textured thorax.
// Only the distal feathers foreshorten through the plane of the body.
function airborne(x,y,n,role,scale){
 const atlas=tiles[6],t=(reduced?.7:performance.now()*.017)+n*2;
 const beat=Math.sin(t),s=S*scale*(role===1?1.08:role===2?.82:1);
 c.save();c.translate(x,y-s*(12+1.5*beat));c.scale(s,s);
 if(role===4)c.filter='grayscale(1) invert(1) sepia(.17)';
 c.imageSmoothingQuality='high';
 function wing(far){
  c.save();c.translate(far?2:0,far?-1:0);
  const lift=Math.sin(t+(far?.13:0)),bend=Math.cos(t);
  const reach=far?.83:1;
  const ax=(far?9:-10)+3*bend,ay=-lift*reach*18;
  const wristX=ax-4+4*bend,wristY=ay-reach*(lift*10-bend*5);
  const tipX=wristX-16+3*bend,tipY=wristY-reach*(lift*15-bend*8);
  c.fillStyle=far?'#090e19':'#171f31';
  c.beginPath();c.moveTo(5,-3);c.quadraticCurveTo(ax+7,ay,wristX+5,wristY);
  c.lineTo(wristX-8,wristY+lift*8);c.quadraticCurveTo(ax-8,ay+lift*10,-6,4);c.closePath();c.fill();
  for(let j=0;j<12;j++){
   let q=j/11,tx=tipX+12-22*q,ty=tipY+lift*(q*q*18-3)+bend*q*3;
   let rx=wristX+4-13*q,ry=wristY+lift*q*9;
   c.save();c.translate(rx,ry);c.rotate(Math.atan2(ty-ry,tx-rx));let len=Math.hypot(tx-rx,ty-ry);
   // A rounded, layered primary feather: dark vane, blue-grey sheen and a
   // subtle central shaft. Feather bases overlap the wrist throughout the beat.
   const fw=2.05+.35*Math.sin(q*pi);
   const vane=c.createLinearGradient(0,-fw,0,fw);
   vane.addColorStop(0,far?'#101624':'#242d40');
   vane.addColorStop(.35,far?'#171d2b':'#323c50');
   vane.addColorStop(.52,far?'#0b101a':'#101726');
   vane.addColorStop(1,far?'#080e17':'#111724');
   c.fillStyle=vane;c.beginPath();c.moveTo(-len*.24,-fw);
   c.bezierCurveTo(len*.33,-fw*1.07,len*.89,-fw*.78,len,0);
   c.bezierCurveTo(len*.86,fw*.72,len*.26,fw,-len*.24,fw*.94);
   c.closePath();c.fill();
   c.strokeStyle=far?'#68708035':'#70809847';c.lineWidth=.32;
   c.beginPath();c.moveTo(0,-.08);c.quadraticCurveTo(len*.58,-.12,len*.92,.02);c.stroke();c.restore()
  }
  c.beginPath();c.moveTo(5,-3);c.quadraticCurveTo(ax+7,ay,wristX+5,wristY);
  c.lineTo(wristX-8,wristY+lift*8);c.quadraticCurveTo(ax-8,ay+lift*10,-6,4);c.closePath();c.clip();
  c.translate(0,0);c.rotate(Math.atan2(wristY,wristX)+.44);c.scale(-1,-1);c.drawImage(atlas,210,213,192,119,-31,-7,38,18);c.restore()
 }
 wing(true);
 c.save();c.rotate(.39);c.scale(.084,.084);
 c.drawImage(atlas,0,90,618,392,-345,-190,618,392);c.restore();
 wing(false);c.restore()
}
