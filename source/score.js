const routes=['1','2','20','600','107'];
let lower=0,upper=4,base=[],recentPole=null;
function pitch(d){return 60+12*Math.floor(d/7)+[0,2,4,5,7,9,11][(d+70)%7]}
function tune(lo,hi){lower=lo;upper=hi;base=Array.from({length:hi-lo+1},(_,i)=>pitch(hi-i))}
tune(0,4);
// Each character is an eighth-note slot. Letters above 7 continue in the next octave.
const scores=[
[108,'3.553.2.3.6.5...','3.553.2.1.2.3...','5.668.5.6.8.9.8.','3.553.2.3.2.1...'],
[80,'1..35.6.5..32...','1..35.6.8..65...','6..58.9.8..53.2.','1..35.6.5.3.1...'],
[70,'6...3.5.6..53...','4...3.2.3..21...','6...3.5.8..76.5.','4.3.2..31.......'],
[86,'8.75..3.5..68...','9.86..4.6..59...','8.75..3.5..68.9.','a.98..5.3.2.1...'],
[96,'2.34.6..5..32...','2.34.6..8..75...','6.58.9..8..65.3.','2.34.6..5.2.1...']];
function song(m){
const [tempo,...bars]=scores[m],hi=Math.max(4,...bars.join('').replaceAll('.','').split('').map(v=>parseInt(v,11)-1));
let list=bars.map((bar,k)=>{
let a=[];for(let i=0;i<16;i++){if(bar[i]==='.')continue;let d=parseInt(bar[i],11)-1;
a.push([i,hi-d,bar.slice(i+1,i+3)==='..'?1:bar[i+1]!=='.'?2:0]);
if(i===0||i===8||k===3&&i>=8&&bar.slice(i+1).replaceAll('.','')===''){
let root=[-2,-1,0,-2,0,0,2,0,4,0,0][d];if(k===3&&d===0)root=2;
if(root!==d)a.push([i,hi-root,1])}}
const melody=a.slice();for(let beat of [3,6,11,14]){if(a.some(v=>v[0]===beat)||k===3&&beat>=12)continue;
let prev=melody.filter(v=>v[0]<beat&&v[2]!==1).at(-1);if(!prev)continue;
let d=hi-prev[1],root=[2,-1,0,-2,2,0,2,4,4,2][d];if(beat===6||beat===14||m===0)a.push([beat,hi-root,2])}
return a});
return {birds:list[0],other:list.slice(1),pageIndex:0,lower:-2,upper:hi,N:16,bpm:tempo,weather,voice,flat,city}}
const dayIndex=()=>Number(date().replaceAll('.',''))%5;
function replaceSong(m){lastSong=m;stop();remember();let a=song(m);last=birds;apply(a);flight=reduced?0:performance.now();hint(moods[m]+' · 四个乐章 · 可撤回')}
function insertLeftRight(right){if(other.length===15)return hint('最多 16 个乐章');stop();remember();clearSeek();let list=pages(),at=pageIndex+Number(right);list.splice(at,0,[]);flip(at,list);hint('已新增第 '+(at+1)+' 乐章 · 点底部「乐章」可删除')}
function pole(right){
 let x=W*(right?.962:.038),i=(x-L)*(N-1)/(R-L),first=wirePoleY(0),end=wirePoleY(base.length-1),top=first-Math.min(32,H*.042),foot=H*.824;
 return {x,i,top,first,end,foot,add:Math.max(end+Math.min(42,H*.061),foot-(foot-top)/3)}
}
let lastSong=0;
function wireBounds(pan=null){
 const count=other.length+1,first=pageIndex===0,last=pageIndex===count-1||!!(pan?.moving&&pan.next===count-1);
 return [Math.max(0,first?pole(false).x+(pan?.moving?pan.old:0):0),Math.min(W,last?pole(true).x+(pan?.moving?pan.incoming:0):W)]
}
function wires(k=b,offsets=[0],bounds=wireBounds()){
 const drawn=new Set(),origin=offsets[0]??0,top=pole(false).top,foot=pole(false).foot;
 const u=Math.max(.54,Math.min(1.4,W/1100,H/660)),w=11*u;
 for(let offset of offsets)for(let side of [0,1]){
  const x=W*(side?.962:.038)+offset,key=Math.round(x*1000);
  if(x < -48 || x > W+48 || drawn.has(key))continue;
  drawn.add(key);
  if(!flat){concretePole(x,top,foot,u,k,origin);continue}
  let steel=k.createLinearGradient(x-w*.5,0,x+w*.5,0);
  ['#131522','#373849','#555461','#25263a','#0e1120'].forEach((col,n)=>steel.addColorStop(n/4,col));
  box(k,x-w/2,top,w,foot-top,steel);box(k,x-w*.59,top,w*1.18,4*u,'#171928');
  for(let y=top+5;y<foot;y+=3)box(k,x-w*.48,y,w*.88,.6,'rgba(3,5,16,'+((Math.sin(y*37.1)*13867)%1+1)%1*.4+')');
  for(let j=0;j<base.length;j++){
   const y=wirePoleY(j),v=Math.min(u,gap/17);
   line(k,x-17*v,y+8*v,x+17*v,y+8*v,3*v,'#111525');
   for(let dir of [-1,1]){
    line(k,x+dir*15*v,y+8*v,x,y+18*v,1.6*v,'#171929');
    const xx=x+dir*13*v,yy=wireY(xx,j,origin);
    box(k,xx-2*v,yy-3*v,4*v,11*v,'#141321');
    for(let ring=0;ring<3;ring++){
     box(k,xx-3.5*v,yy+ring*2.5*v,7*v,1.8*v,'#0c1020');box(k,xx-3*v,yy+ring*2.5*v,3*v,.7*v,'#88869a')
    }
   }
   box(k,x-w*.65,y+5*v,w*1.3,4*v,'#131627');dot(k,x,y+7*v,1.2*v,'#8c8890')
  }
  k.textAlign='start';
 }
 for(let j=0;j<base.length;j++){
  const [from,to]=bounds;
  k.beginPath();k.moveTo(from,wireY(from,j,origin));
  for(let x=from+3;x<to;x+=3)k.lineTo(x,wireY(x,j,origin));
  k.lineTo(to,wireY(to,j,origin));
  k.strokeStyle='#171827';k.lineWidth=Math.min(1.9,W/720+.55);k.stroke();
  if(weather===3){k.strokeStyle='#fcfcffa0';k.lineWidth=.65;k.stroke()}
 }
 if(weather===2)for(let n=0;n<65;n++){let j=n%base.length,x=origin+W*.038+((n*.618034)%1)*wireSpan();
  while(x>bounds[0])x-=wireSpan();while(x<bounds[0])x+=wireSpan();
  for(;x<=bounds[1];x+=wireSpan())dot(k,x,wireY(x,j,origin)+2,1.15,'#e7f5ff83')
 }
}
function concretePole(x,top,foot,u,k=b,origin=0){
 const shaft=tiles[12],w=u*16;
 k.save();k.translate(x,top);k.imageSmoothingQuality='high';
 k.filter=weather===4?'brightness(.34) saturate(.58)':weather===1?'brightness(.72) sepia(.18)':'brightness(.59) saturate(.72)';
 if(shaft.naturalWidth)k.drawImage(shaft,282,6,160,2159,-w/2,0,w,foot-top+2);
 k.restore();
 for(let j=0;j<base.length;j++){
  const y=wirePoleY(j),v=Math.min(u,gap/17),a=8*u/v+(y-top)/(foot-top)*1.1,px=15.8;
  const lo='#131521',hi=weather===4?'#53505a':'#88828a';
  k.save();k.translate(x,y);k.scale(v,v);
  // A single metal crossarm with matching insulators on BOTH sides.
  box(k,-19,4,38,3,lo);box(k,-19,4,38,.65,hi);
  for(let band of [5,11]){
   box(k,-a-1,band,2*a+2,2.4,'#151620');box(k,-a,band,2*a,.5,hi);
   for(let dir of [-1,1]){dot(k,dir*(a+.4),band+1,1.3,lo);dot(k,dir*(a+.4),band+.6,.55,hi)}
  }
  for(let dir of [-1,1]){
   k.save();k.scale(dir,1);
   line(k,a,13,16,6,1.35,lo);line(k,a,12.5,16,5.5,.45,hi);
   let py=(wireY(x+dir*px*v,j,origin)-y)/v;
   line(k,px,py-2,px,5,2.8,lo);
   for(let ring=0;ring<3;ring++){
    let yy=py+.5+ring*1.6;
    k.fillStyle='#101521';k.beginPath();k.ellipse(px,yy,3.3,1.04,0,0,Math.PI*2);k.fill();
    line(k,px-2,yy-.53,px-.5,yy-.63,.48,hi)
   }
   k.beginPath();k.moveTo(px,py);k.quadraticCurveTo(px-4,12,a,7);k.lineWidth=.86;k.strokeStyle=lo;k.stroke();k.restore()
  }
  k.restore();
 }
}
