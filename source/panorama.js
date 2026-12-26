// Camera movement is visual only. The Web Audio transport never inserts pauses
// or changes its beat times. Distant skyline stays still; nearby poles, the
// two scores and the bus slide in a continuous foreground tracking shot.
let cameraMoving=false;
const cameraEase=u=>u*u*(3-2*u);
function cameraCue(local){
 const active=start!==null,total=other.length+1,lap=Math.max(0,Math.floor(playPosition/N)),stride=wireSpan();
 let x=active?X(local):(seekCenter()??Math.max(X(-.28),flat?Math.min(H/800,W/650,1.5)*73:busWidth()*.51));
 let travel=lap*stride+x;
 if(!active||waitingForStart||reduced||local<0||total<2||pageIndex+1>=total)return {moving:false,x,travel};
 let first=N-Math.min(3.2,.72/beat());if(lap===Math.floor(playStartSlot/N))first=Math.max(first,playStartSlot%N);let duration=N-first;
 if(local<=first)return {moving:false,x,travel};
 let u=Math.max(0,Math.min(1,(local-first)/duration)),slide=stride*cameraEase(u);
 let next=(pageIndex+1)%total;
 // Between the last note and the first note of the next page the vehicle
 // continues along the global road; its wheels use absolute travel.
 let worldX=local<=N-1?X(local):R+(stride+L-R)*(local-(N-1));
 return {moving:true,old:-slide,incoming:stride-slide,x:worldX-slide,travel:lap*stride+worldX,next,list:pages()[next],u};
}
function cameraY(x,j,offset=0){return wireY(x,j,offset)}
function pageBirds(list,offset,pg,activePage){
 list.forEach((a,n)=>{let [i,j,r]=a,x=X(i)+offset;if(x<-80||x>W+80)return;
 let y=cameraY(x,j,offset);crow(x,y,pg*512+n,r,activePage&&step===i);if(a.length===4)pitchTag(x,y+Math.min(12,gap*.45),label(a[3]),true);
 });
}
function movingGuides(pan){
 if(!guide)return;
 for(let off of [pan.old,pan.incoming])for(let j=0;j<base.length;j++)for(let i=0;i<N;i++){let x=X(i)+off;if(x>=0&&x<=W)dot(c,x,cameraY(x,j,off),i%4?2:3,i===step&&off===pan.old?'#ffe799':'#fff9')}
}
cv.addEventListener('pointerdown',e=>{if(cameraMoving){e.preventDefault();e.stopImmediatePropagation()}},true);

