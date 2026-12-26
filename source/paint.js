const cache=new Map();
function path(d,col,w=0){if(!cache.has(d))cache.set(d,new Path2D(d));let p=cache.get(d);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function crow(x,y,n,role,sing=false,flying=false,scale=1){
if(!flat&&flying)return airborne(x,y,n,role,scale);
if(!flat)return perch(x,y,n,role,sing,scale);let t=performance.now()/1000,z=t+n*4.21,white=role===4,ink=white?'#fff8e4':'#0e101c',shade=white?'#b5b8c4':'#1e2030',edge=white?'#9396a5':'#38374c',near=Math.hypot(mouse[0]-x,mouse[1]-y)<65;
let face=flying?1:n%7<3?-1:1,sz=S*scale*(role===2?.81:role===1?1.08:1);
c.save();c.translate(x,y);c.scale(face*sz,sz);
if(sing){glow(c,0,-14,47,'#ffdc85');dot(c,0,0,2.7,'#fff2bc')}
if(!flying)for(let a of [-4,3]){line(c,a+1,-10,a-1,-5,1.6,ink);line(c,a-1,-5,a+1,0,1.32,ink);line(c,a-1,0,a+4,-.4,1.15,ink);line(c,a+4,0,a+4,1.3,.85,ink)}
c.translate(0,-9);let rest=reduced?0:Math.pow(Math.max(0,Math.sin(z*.86)),12);
c.rotate(flying?.32:sing?-.18:rest*.22+(n%4-2)*.048);
if(!flying)c.scale(1,role===1?1.14:.96+.04*Math.sin(z*2));
path(flying?'M-7 -6 L-30 -7 Q-34 2 -26 11 L-6 2Z':'M-6 -6 L-26 5 L-25 7 L-21 6 L-23 8 L-19 8 L-6 3Z',ink);
path('M-17 1 Q-10 -10 0 -12 L5 -18 L15 -13 L14 -8 L13 -9 Q12 0 4 2 L-1 3 L0 2 L-7 2 Z',ink);
c.save();c.translate(9,-14);c.rotate(sing?-.32:near?-.2:rest*.58);
path('M-9 4 Q-6 -8 1 -7 Q6 -7 8 -4 Q14 -3 17 1 L7 0 L5 5 L5 3 L0 8 L0 6 L-5 8Z',ink);
path(sing?'M6 0 L16 4 L6 3Z':'M5 0 L16 1 L6 2Z',ink);
path('M7 -3 Q13 -2 16 .5',edge,.78);path('M-4 -4 Q1 -9 6 -4',edge,1);
dot(c,4,-2,1.28,'#070919');dot(c,4.3,-2.4,.6,'#b5b6cd');c.restore();
if(flying||(sing&&role===3)){
let f=Math.sin(z*15);for(let side of [-1,1]){c.save();c.scale(1,side*(.52+.45*f));c.rotate(side*.25);
path('M7 -5 Q4 -24 -8 -33 L-25 -46 L-16 -35 L-30 -44 L-20 -33 L-33 -39 L-24 -29 L-34 -33 L-20 -20 Q-19 -6 -6 0Z',side===1?ink:shade);
path('M2 -6 Q-2 -20 -21 -32',edge,1);c.restore()}}
else{path('M5 -9 Q-1 -15 -12 -6 L-22 3 L-14 1 L-17 4 Q7 0 5 -9Z',shade);
path('M2 -7 Q-4 -4 -18 1 M-1 -6 L-15 -1 M0 -10 Q-5 -10 -9 -6',edge,.62);
path('M-15 0 L-4 -1 L-18 4Z',ink)}
c.restore()}
function bus(x,travel=x){if(!flat)return coach(x,travel);
let s=Math.min(H/800,W/650,1.5);c.save();c.translate(x,H*(flat?.827:.878));c.scale(s,s);
function rect(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
rect(-68,-43,136,38,5,'#18202d');rect(-65,-45,128,4,2,'#a2aac1');rect(-68,-17,136,11,2,'#49667b');box(c,-68,-14,136,3,'#a7adaa');
for(let i=-63;i<45;i+=14){rect(i,-36,12,17,1,'#edc88d');box(c,i,-34,12,2,'#fff3c7');dot(c,i+7,-23,3,'#54444a');box(c,i+3,-21,8,3,'#423a46')}
for(let i of [-45,32]){dot(c,i,-7,7,'#0a0d16');dot(c,i,-7,3,'#666979');line(c,i,-7,i+4*Math.cos(travel/(7*s)),-7+4*Math.sin(travel/(7*s)),1.3,'#e8dac5')}
box(c,47,-28,17,10,'#c6aa80');c.font='bold 10px monospace';c.fillStyle='#ffdb78';c.fillText(routes[city],46,-30);glow(c,55,-33,20,'#ffa02f77');glow(c,66,-9,32,'#ffcc76');dot(c,65,-10,2,'#fff');dot(c,-66,-11,1.7,'red');c.restore()}
let frame=0;
function draw(ms,force=false){
if(!force)requestAnimationFrame(draw);if(!force&&ms-frame<1000/65)return;frame=ms;
let p=tick(),now=ms/1000,pan=cameraCue(p);cameraMoving=pan.moving;
refreshWireBackdrop();
c.drawImage(pan.moving?sceneBase:bg,0,0,W,H);
if(typeof drawWeatherUnderlay==='function')drawWeatherUnderlay(c,now);
if(pan.moving)wires(c,[pan.old,pan.incoming],wireBounds(pan));
air();
if(flat&&!reduced){for(let [x,y,color] of windowsLit){c.globalAlpha=Math.min(1,Math.max(0,.65+Math.sin(now*.58+x*13+y*18)*1.8));box(c,x,y,4,5,color)}c.globalAlpha=1}
if(!flat&&!reduced){let drift=(now%52)/27;for(let k=0;k<5;k++){let x=W*(drift-.21)+Math.sin(k*31)*31,y=H*.21+Math.cos(k*2.2)*12+Math.sin(now*.7+k)*3;let v=Math.sin(now*5+k)*3;line(c,x-5,y+v,x,y,1.2,"#212641bf");line(c,x,y,x+4,y+v-1,1.2,"#212641bf")}}if(weather===2||weather===3){let rain=weather===2;for(let i=0;i<(rain?230:115);i++){let y=((i*.618+(reduced?0:now)*(rain?1.05:.044)*(1+i%5*.12))%1)*H,x=(W*2+(i*.3782%1)*W+(rain?-y*.14:Math.sin(now*.65+i)*14))%W;if(rain)line(c,x,y,x-2,y+14,1,'#f4ffff59');else dot(c,x,y,i%3*.62+.58,'#fff9')}}
if(pan.moving)movingGuides(pan);else guides();
if(start!==null){let x=pan.x;glow(c,x,H*.52,gap*1.85,'#fff4c347');line(c,x,H*.262,x,H*.808,1,'#fff9')}
let f=flight?(ms-flight)/1900:1;if(f>=1)flight=0;
if(flight&&f<.45)last.forEach(([i,j,r],n)=>{let u=Math.max(0,f*3-n%4*.06);crow(X(i)+u*W*.28,Y(i,j)-H*u,n,r,false,true,1-u*.6)});
if(pan.moving){pageBirds(birds,pan.old,pageIndex,true);pageBirds(pan.list,pan.incoming,pan.next,false)}
else birds.forEach((a,n)=>{let [i,j,r]=a,x=X(i),y=Y(i,j);if(drag?.a===a)return;
if(flight){let u=Math.min(1,Math.max(0,(1-f)*2.3-n%4*.07));crow(x-W*.28*u,y-H*u*u*.82-65*u,n,r,false,u>0,1-u*.5)}
else {crow(x,y,pageIndex*512+n,r,step===i||flash===a);if(a.length===4)pitchTag(x,y+Math.min(12,gap*.45),label(a[3]),true)}});
if(drag&&!pan.moving){let {x,y,a}=drag,q=snap(x,y);if(q&&!birds.some(r=>r!==a&&r[0]===q[0]&&r[1]===q[1]))dot(c,X(q[0]),Y(...q),5,'#fff2bc');crow(x,y,birds.indexOf(a),a[2],true,true)}
flights=flights.filter(v=>{let t=now-v.t;crow(v.x+t*220,v.y-t*H*.78,1,v.r,false,true);return t<1.5});
if(!pan.moving)poleMarks();if(start===null)drawSeekMarker();bus(pan.x,pan.travel);seekBusX=pan.x
}


