// The bus is a physical playhead. Dragging it changes only the transport,
// never the musical notes, tempo, postcard data or draft history.
let seekMarker=null,seekDrag=null,seekBusX=null;
const seekClamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function currentSeek(){return seekMarker&&seekMarker.page===pageIndex&&seekMarker.slot>=0&&seekMarker.slot<N?seekMarker:null}
function seekCenter(){return seekDrag?seekDrag.x:currentSeek()?X(seekMarker.slot):null}
function updateSeekLabel(){
 if(start!==null)return;
 const el=$('play');if(!el)return;const m=currentSeek(),text=m?'从第 '+(m.page+1)+' 乐章第 '+(m.slot+1)+' 格播放':'播放全曲';
 el.title=text;el.setAttribute('aria-label',text)
}
function clearSeek(){seekMarker=null;seekDrag=null;updateSeekLabel()}
function setSeekFromAbsolute(abs){
 const len=lengthSteps(),n=loop?((Math.floor(abs)%len)+len)%len:seekClamp(Math.floor(abs),0,len-1);
 const pg=Math.floor(n/N);if(pg!==pageIndex)flip(pg);
 seekMarker={page:pg,slot:n%N};updateSeekLabel()
}
function setSeekAtX(x){
 seekMarker={page:pageIndex,slot:seekClamp(Math.round((x-L)*(N-1)/(R-L)),0,N-1)};updateSeekLabel()
}
function seekBusRect(){
 const s=flat?Math.min(H/800,W/650,1.5):busWidth()/1024;
 const width=flat?136*s:busWidth(),height=flat?45*s:(fleet[city][1]-fleet[city][0]+1)*s;
 const foot=H*(flat?.827:.878),x=seekBusX??(seekCenter()??Math.max(X(-.28),width*.51));
 return {x,w:width,h:height,foot}
}
function busHit(e){
 const r=seekBusRect(),extra=Math.max(8,Math.min(14,W*.025));
 return Math.abs(e.clientX-r.x)<r.w*.5+extra&&e.clientY>=r.foot-r.h-extra&&e.clientY<=r.foot+extra
}
function drawSeekMarker(){
 const m=currentSeek();if(!m)return;
 let x=X(m.slot),y1=Y(m.slot,0),y2=Y(m.slot,base.length-1);
 c.save();c.setLineDash([4,5]);line(c,x,y1-Math.min(gap*.6,18),x,y2+Math.min(gap*.5,18),1.3,'#ffe7a9c9');c.setLineDash([]);
 dot(c,x,y2+Math.min(gap*.5,18),2.3,'#ffe7a9');c.restore();
 pitchTag(seekClamp(x,35,W-35),Math.min(H*.72,y2+Math.min(gap*1.2,32)),'起播 · '+(m.slot+1),true)
}
function suppress(e){e.preventDefault();e.stopImmediatePropagation()}
cv.addEventListener('pointerdown',e=>{
 if(cameraMoving||!e.isPrimary||e.button!==0||dlg.open||!busHit(e))return;
 suppress(e);wake();let x=seekBusRect().x,wasPlaying=start!==null;
 if(wasPlaying){stop();setSeekAtX(x)}
 seekDrag={id:e.pointerId,origin:e.clientX,grab:e.clientX-x,x:seekClamp(x,L,R),moved:false,previous:currentSeek()};
 cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';hint('拖动公交车选择起播位置')
},true);
cv.addEventListener('pointermove',e=>{
 if(seekDrag&&seekDrag.id===e.pointerId){
  suppress(e);wake();seekDrag.moved=seekDrag.moved||Math.abs(e.clientX-seekDrag.origin)>3;
  if(seekDrag.moved){seekDrag.x=seekClamp(e.clientX-seekDrag.grab,L,R);setSeekAtX(seekDrag.x)}
  cv.style.cursor='grabbing';return
 }
 if(!cameraMoving&&!drag&&busHit(e)){e.stopImmediatePropagation();wake();cv.style.cursor='grab'}
},true);
cv.addEventListener('pointerup',e=>{
 if(!seekDrag||seekDrag.id!==e.pointerId)return;
 suppress(e);let d=seekDrag;seekDrag=null;
 if(d.moved){setSeekAtX(d.x);hint('从第 '+(pageIndex+1)+' 乐章第 '+(seekMarker.slot+1)+' 格起播 · 点播放');}
 else if(d.previous){seekMarker=d.previous;updateSeekLabel()}
 if(cv.hasPointerCapture(e.pointerId))cv.releasePointerCapture(e.pointerId);cv.style.cursor='grab'
},true);
cv.addEventListener('pointercancel',e=>{if(!seekDrag||seekDrag.id!==e.pointerId)return;e.stopImmediatePropagation();let m=seekDrag.previous;seekDrag=null;seekMarker=m;updateSeekLabel();cv.style.cursor='default'},true);
