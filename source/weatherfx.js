// Weather/environment overlays; all textures derive from the original photos or procedural grain.
// The cached dry surface preserves the actual painted lane markings while removing the long,
// warm vertical specular streaks of the original rain-wet photograph.
const dryRoads=new Map(), snowRoads=new Map(), puddleRoads=new Map();
let weatherFxPrevious=-1,weatherFxStart=0;
const wxClamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function wxHash(x,y,seed=0){
 let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(seed|0,2246822519);
 n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295
}
function wxNoise(x,y,seed=0){
 const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;
 fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 return (wxHash(ix,iy,seed)*(1-fx)+wxHash(ix+1,iy,seed)*fx)*(1-fy)
 +(wxHash(ix,iy+1,seed)*(1-fx)+wxHash(ix+1,iy+1,seed)*fx)*fy;
}
function dryRoadTexture(road,curb){
 if(dryRoads.has(city))return dryRoads.get(city);
 const w=1672,h=941-curb,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const t=canvas.getContext('2d',{willReadFrequently:true});
 t.drawImage(road,0,curb,w,h,0,0,w,h);
 const im=t.getImageData(0,0,w,h),d=im.data,lum=new Float32Array(w*h),sum=new Float64Array((w+1)*(h+1)),rowbase=new Float32Array(h);
 const stride=w+1;
 for(let y=0;y<h;y++){
  let row=0,hist=new Uint16Array(256);
  for(let x=0;x<w;x++){const i=y*w+x,z=4*i,Y=d[z]*.2126+d[z+1]*.7152+d[z+2]*.0722;lum[i]=Y;hist[Y|0]++;row+=Y;sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+row}
  let n=0,k=0;for(;k<255;k++){n+=hist[k];if(n>w*.39)break}rowbase[y]=k
 }
 const luma=(x,y)=>lum[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))];
 const mean=(x,y,rx,ry)=>{
  let x0=Math.max(0,x-rx),x1=Math.min(w,x+rx+1),y0=Math.max(0,y-ry),y1=Math.min(h,y+ry+1);
  return (sum[y1*stride+x1]-sum[y0*stride+x1]-sum[y1*stride+x0]+sum[y0*stride+x0])/((x1-x0)*(y1-y0))
 };
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=y*w+x,z=i*4,Y=lum[i],local=mean(x,y,24,5),vertical=(luma(x,y-4)+luma(x,y+4)+luma(x,y-7)+luma(x,y+7))*.25;
  let chroma=Math.max(d[z],d[z+1],d[z+2])-Math.min(d[z],d[z+1],d[z+2]);
  // Only narrow, elongated bright markings survive strongly; specular patches and warm
  // light reflections are slowly varying and retain just a trace of tonal variation.
  let stripe=wxClamp((Y-144)/45)*wxClamp((Y-vertical-25)/58)*wxClamp((74-chroma)/34);
  let grain=(wxHash(x,y,city+49)-.5)*5;
  let shade=53+rowbase[y]*.32+wxClamp((local-rowbase[y])*.075,-5,8)+wxClamp((Y-local)*.58,-19,22)+grain;
  let edge=y<7?(1-y/7)*.48:0;
  shade=shade*(1-edge)+Math.min(Y,112)*edge;
  let mark=Math.min(218,Math.max(155,Y*.91));
  d[z]=shade*(1-stripe)+mark*stripe;
  d[z+1]=(shade+2)*(1-stripe)+(mark+1)*stripe;
  d[z+2]=(shade+9)*(1-stripe)+(mark+10)*stripe;
  d[z+3]=255
 }
 t.putImageData(im,0,0);dryRoads.set(city,canvas);return canvas;
}
function paintWeatherRoad(ctx,road,curb,street){
 const h=H-street;if(weather===2){
  ctx.drawImage(road,0,curb,1672,941-curb,0,street,W,h);
  // The source surface is already wet; a trace of rough asphalt retains texture in dark lanes.
  ctx.save();ctx.globalAlpha=.08;ctx.drawImage(dryRoadTexture(road,curb),0,street,W,h);ctx.restore();
 }else{
  ctx.drawImage(dryRoadTexture(road,curb),0,street,W,h);
  // Dusk, snow and night keep the same dry-material texture, without false wet reflections.
  if(weather===1){let g=ctx.createLinearGradient(0,street,0,H);g.addColorStop(0,'#b2816424');g.addColorStop(1,'#745e6810');ctx.fillStyle=g;ctx.fillRect(0,street,W,h)}
  if(weather===3){ctx.fillStyle='#bcc3cf12';ctx.fillRect(0,street,W,h)}
 }
}
function snowRoadTexture(){
 const w=Math.max(320,Math.min(1366,Math.round(W))),h=Math.max(54,Math.min(200,Math.round(H*.176)));
 const key=city+':'+w+':'+h;
 if(snowRoads.has(key))return snowRoads.get(key);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const t=canvas.getContext('2d'),image=t.createImageData(w,h),d=image.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let p=y/(h-1),u=x/w,seed=city*23+319;
  // Wind-blown slush and patch boundaries are elongated in the direction of traffic.
  let wide=w/1100;
  let n=wxNoise(u*8*wide,p*8,seed)*.50+wxNoise(u*20*wide,p*18,seed+1)*.31+wxNoise(u*74*wide,p*41,seed+2)*.19;
  let edge=.86*Math.exp(-p*13)+.78*Math.exp(-(1-p)*10);
  let track=.31*Math.exp(-Math.pow((p-.31)/.085,2))+.25*Math.exp(-Math.pow((p-.67)/.095,2));
  let field=n*.9+edge+.12-track;
  let coverage=wxClamp((field-.49)/.27),grain=wxHash(x,y,seed+3);
  let alpha=coverage*(.75+.21*grain),brightness=211+25*n+(grain-.5)*23;
  let i=(y*w+x)*4;d[i]=brightness;d[i+1]=brightness+4;d[i+2]=brightness+10;d[i+3]=Math.min(235,alpha*243);
 }
 t.putImageData(image,0,0);
 // A softly uneven dusting at the curb, kept very thin to preserve perspective.
 t.fillStyle='#e4e9f0bc';t.beginPath();t.moveTo(0,0);
 for(let x=0;x<=w;x+=7)t.lineTo(x,2+wxHash(x,0,city+645)*4+2*wxNoise(x/72,1,city+101));
 t.lineTo(w,0);t.closePath();t.fill();
 if(snowRoads.size>=10)snowRoads.delete(snowRoads.keys().next().value);snowRoads.set(key,canvas);return canvas
}
function wxSync(now){
 if(weatherFxPrevious!==weather){weatherFxPrevious=weather;weatherFxStart=now}
}
function snowProgress(now=performance.now()/1000){
 if(weather!==3)return 0;if(reduced)return 1;
 wxSync(now);return wxClamp(.16+(now-weatherFxStart)/16);
}
function wetPuddleTexture(){
 const w=Math.max(320,Math.min(1366,Math.round(W))),h=Math.max(54,Math.min(200,Math.round(H*.176)));
 const key=city+':'+w+':'+h+':'+flat;
 if(puddleRoads.has(key))return puddleRoads.get(key);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const t=canvas.getContext('2d');
 for(let i=0;i<11;i++){
  let p=.16+.74*wxHash(i,3,city+41),x=(.035+.93*wxHash(i,9,city+28))*w,y=p*h;
  let rx=w*(.023+.050*wxHash(i,7,city+3))*(.65+p*.4),ry=Math.max(.65,h*(.008+.033*p));
  t.save();t.translate(x,y);t.scale(1,ry/rx);
  let g=t.createRadialGradient(0,0,rx*.06,0,0,rx);g.addColorStop(0,flat?'#6c869a55':'#111b2e66');g.addColorStop(.5,'#4c5d7542');g.addColorStop(.82,'#657d8f1c');g.addColorStop(1,'#37465d00');
  t.fillStyle=g;t.beginPath();t.arc(0,0,rx,0,Math.PI*2);t.fill();t.restore();
  // Low, irregular specular edge, kept thin and incomplete to read as shallow water.
  t.save();t.globalAlpha=.15;t.strokeStyle='#abc1ce';t.lineWidth=.48;t.beginPath();
  for(let k=0;k<=30;k++){let a=Math.PI*(.12+k/30),r=1+.065*Math.sin(k*.67+i)+.04*Math.sin(k*1.3+city),px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;k?t.lineTo(px,py):t.moveTo(px,py)}
  t.stroke();t.restore()
 }
 if(puddleRoads.size>=10)puddleRoads.delete(puddleRoads.keys().next().value);puddleRoads.set(key,canvas);return canvas
}
function roadRainFX(target,now,street){
 let h=H-street;target.save();target.drawImage(wetPuddleTexture(),0,street,W,h);
 if(!reduced)for(let i=0;i<47;i++){
  const phase=(now*(.72+.48*wxHash(i,4,city+55))+wxHash(i,7,city+111)*13)%1;
  if(phase>.74)continue;
  const life=Math.floor(now*(.72+.48*wxHash(i,4,city+55))+wxHash(i,7,city+111)*13);
  const x=wxHash(i,life,city+321)*W,p=.08+.88*wxHash(i,life,city+414),y=street+p*h;
  const rx=(1+phase*8)*(W/1366+.12)*(.5+p*.8),ry=Math.max(.24,rx*(.11+p*.12));
  target.globalAlpha=(1-phase/.74)*(.12+.15*p);target.strokeStyle='#c0d7e4';target.lineWidth=.62;
  target.beginPath();target.ellipse(x,y,rx,ry,0,0,Math.PI*2);target.stroke();
 }
 target.restore();
}
function drawWeatherUnderlay(target,now){
 wxSync(now);
 let street=H*(flat?.828:.824);
 if(weather===3){target.save();target.globalAlpha=snowProgress(now)*(flat?.7:1);target.drawImage(snowRoadTexture(),0,street,W,H-street);target.restore()}
 if(weather===2)roadRainFX(target,now,street);
 if(flat)return;
 const twig=tiles[13];if(!twig?.naturalWidth)return;
 const w=Math.min(H*.59,W*(W<H?.54:.401)),h=w*.66;
 const amp=[.008,.009,.029,.016,.006][weather],t=reduced?0:now;
 const wind=reduced?0:(Math.sin(t*.68+city*.7)*.62+Math.sin(t*1.47+city*1.3)*.27+Math.sin(t*.24+2.6)*.11)*amp;
 target.save();target.filter=weather===4?'brightness(.33)':weather===1?'brightness(.78)':weather===2?'brightness(.58)':'brightness(.68)';
 // Slight shear accompanies the rotation. The visible root at the top left does not drift.
 target.translate(-w*.12,-h*.24);target.rotate(wind);target.transform(1,wind*.12,-wind*.28,1,0,0);
 const col=city%2,row=Math.floor(city/2);
 target.drawImage(twig,col*630+2,row*417+1,619,404,0,0,w,h);target.restore()
}
