const template='<!doctype html>'+document.documentElement.outerHTML,photo=new Image(),dlg=$('dlg'),rand=()=> (seed=seed*16807%2147483647)/2147483647;
const climates=['蓝调时刻','日落时分','下雨天','初雪','深夜'],voices=['八音盒','暖钢琴','玻璃琴','钟琴','电钢琴'],moods=['今天有点开心','漫无目的地散步','一个人坐末班车','好像要下雪了','随便唱唱'],roles=['普通 · 自然','蓬羽 · 延音','幼鸦 · 短音','展翅 · 颤音','白鸦 · 泛音'];
const date=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('.')};
let flat=false,weather=0,voice=-1,bpm=68,loop=false,amb=false,volume=.7,guide=false,N=16,flight=0,last=[],flash,focused,mouse=[-999,-999],hold,idle,received,details={},reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function today(){const a=song(dayIndex()),motifs=['3.553.2.3.4.5...','1..35.4.3..21...','5..34.2.3..21...','3.52..3.5..43...','2.34.5..3..21...'];
let k=dayIndex(),bars=[motifs[k],motifs[(k+2)%5],motifs[k].slice(0,8)+'4.3.2.3.','5.4.3..21.......'];
let lists=bars.map(bar=>{let line=[];[...bar].forEach((v,i)=>{if(v==='.')return;let j=5-Number(v);line.push([i,j,bar[i+1]==='.'?0:2]);if(i%8===0)line.push([i,[4,3,4,1,2][j],1])});return line});
a.birds=lists[0];a.other=lists.slice(1);a.lower=0;a.upper=4;return a}
lastSong=dayIndex();let initial=today(),birds=initial.birds;bpm=initial.bpm;
// Poles are level; each span has a shallow gravity sag, fixed in world space.
// Periodicity means the shared pole keeps its height and the cable joins exactly
// when the camera tracks between pages.
const wireSpan=()=>W*(.962-.038);
const wirePoleY=j=>H*.427+(j-(base.length-1)/2)*gap;
function wireY(x,j,offset=0){
 const span=wireSpan();if(!span)return wirePoleY(j);
 const phase=(x-W*.038-offset)/span,t=phase-Math.floor(phase);
 return wirePoleY(j)+gap*(flat?.32:.49)*4*t*(1-t)
}
const X=i=>L+(R-L)*i/(N-1),Y=(i,j)=>wireY(X(i),j);
function hint(msg){$('hint').classList.toggle('show',!!msg);clearTimeout(timer);$('hint').textContent=msg||'点电线添一只　·　拖动换音　·　长按调音高　·　拖远放飞';if(msg)timer=setTimeout(()=>hint(),4300)}
function wake(){document.body.classList.remove('quiet');clearTimeout(idle);idle=setTimeout(()=>{if(!dlg.open&&!drag&&!document.activeElement.matches('button:focus-visible'))document.body.classList.add('quiet')},8500)}
function snap(x,y){
 const pad=(R-L)/(N-1)*.5;if(x<L-pad||x>R+pad)return null;
 let i=Math.max(0,Math.min(N-1,Math.round((x-L)*(N-1)/(R-L)))),j=Math.round((y-wireY(x,0))/gap);
 return j>=0&&j<base.length?[i,j]:null
}
function pick(x,y){return birds.find(([i,j])=>Math.abs(x-X(i))<=Math.min((R-L)/(2*N-2),Math.max(14,25*S))&&Math.abs(y-Y(i,j)+16*S)<Math.min(gap*.49,Math.max(15,21*S)))}
const state=()=>({wires:base.slice(),lower,upper,birds,other,pageIndex,city,weather,voice,bpm,flat,N}),copy=()=>JSON.parse(JSON.stringify(state()));
function remember(){historyList.push(copy());if(historyList.length>50)historyList.shift()}
function apply(a){stop();clearSeek();flight=0;if(a.lower===undefined){for(let v of [a.birds,...(a.other||[])].flat())if(v.length===3)v.push([69,67,64,62,60][v[1]])}if(a.wires){base=a.wires.slice();syncBounds()}else tune(a.lower??0,a.upper??4);city=a.city??city;other=a.other||[];pageIndex=a.pageIndex||0;birds=a.birds;flip(pageIndex);weather=a.weather;voice=a.voice;bpm=a.bpm;flat=a.flat;N=a.N;resize();air()}
function valid(a){return a&&(a.wires!==undefined?Array.isArray(a.wires)&&a.wires.length>=5&&a.wires.length<=12&&a.wires.every((k,i)=>degrees.includes(k)&&(!i||k<a.wires[i-1])):Number.isInteger(a.lower??0)&&Number.isInteger(a.upper??4)&&(a.lower??0)>=-7&&(a.upper??4)<=11&&(a.upper??4)-(a.lower??0)>=4&&(a.upper??4)-(a.lower??0)<12)&&Number.isInteger(a.city??0)&&locations[a.city??0]&&Array.isArray(a.other??[])&&(a.other??[]).length<16&&Number.isInteger(a.pageIndex??0)&&(a.pageIndex??0)>=0&&(a.pageIndex??0)<=(a.other??[]).length&&[a.birds,...(a.other??[])].every(birds=>validPart({...a,birds}))}
function validPart(a){return a&&[8,16,24,32].includes(a.N)&&Number.isInteger(a.weather)&&climates[a.weather]&&Number.isInteger(a.voice)&&a.voice>=-1&&a.voice<5&&Number.isInteger(a.bpm)&&a.bpm>=40&&a.bpm<=160&&typeof a.flat==='boolean'&&Array.isArray(a.birds)&&a.birds.length<=(a.wires?.length??((a.upper??4)-(a.lower??0)+1))*a.N&&a.birds.every(v=>Array.isArray(v)&&(v.length===3||v.length===4&&v[3]>=48&&v[3]<84)&&v.every(Number.isInteger)&&v[0]>=0&&v[0]<a.N&&v[1]>=0&&v[1]<(a.wires?.length??((a.upper??4)-(a.lower??0)+1))&&v[2]>=0&&v[2]<5)&&new Set(a.birds.map(v=>v[0]*12+v[1])).size===a.birds.length}
const sceneBase=document.createElement('canvas');let wireBackdropKey='';
function refreshWireBackdrop(force=false){
 const key=(pageIndex===0?'start':'mid')+':'+(pageIndex===other.length?'end':'mid');
 if(!force&&key===wireBackdropKey)return;
 if(!W||!H||sceneBase.width!==bg.width)return;
 b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(sceneBase,0,0);b.restore();
 wires(b,[0],wireBounds());wireBackdropKey=key
}
function shadeBackdrop(k){let shade=k.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#10183342');shade.addColorStop(.28,'#10183300');shade.addColorStop(.76,'#10183300');shade.addColorStop(1,'#080e2177');box(k,0,0,W,H,shade)}
function resize(){
W=innerWidth;H=innerHeight;seed=73;let d=Math.min(devicePixelRatio,2);for(let k of [b,c]){k.canvas.width=W*d;k.canvas.height=H*d;k.scale(d,d);k.lineCap='round'}cv.style.width=W+'px';cv.style.height=H+'px';
gap=Math.min(H*.052,H*.344/(base.length+1.75),86);L=guide?Math.max(W*.095,Math.min(64,W*.16)):W*.087;R=W-L;S=Math.min(gap/39,(R-L)/(N-1)/52,1.7);
topbar();windowsLit=[];if(flat)flatSky();else skyPlate();
if(weather===2||weather===3||flat&&weather){let a=b.createLinearGradient(0,0,0,H);[0,.56,.82,1].forEach((v,i)=>a.addColorStop(v,[[],['#521c5380','#ff9471be','#ffb15777','#8f3b1d22'],['#1e3247bf','#6a8399cc','#78869a66','#14244266'],['#9db9d177','#ecf7ffd9','#dae4ef99','#53667b22'],['#010720e6','#122047cc','#12224577','#040d2466']][weather][i]));box(b,0,0,W,H,a)}
if(flat&&weather===4){for(let i=0;i<320;i++)dot(b,rand()*W,rand()*H*.52,rand()*1.1,'#fffbe9ab')}
if(!flat){let x=W*(W<600?.887:.787),y=H*.198;if(weather===0||weather===4){glow(b,x,y,H*.058,'#fffadd63');dot(b,x,y,H*.012,'#fffae4')}}
sceneBase.width=bg.width;sceneBase.height=bg.height;const sc=sceneBase.getContext('2d');sc.drawImage(bg,0,0);sc.scale(d,d);shadeBackdrop(sc);
refreshWireBackdrop(true);draw(performance.now(),true)
}





