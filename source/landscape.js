// A single sky behind independent alpha layers. Landmark positions are defined in source coordinates.
const skyColors=[
 ['#304caa','#506fcd','#8595e5','#b9b2e5','#f4b4ab','#ffd59c'],
 ['#534891','#8660ac','#da7b98','#ff9e70','#ffbc7b','#ffe2ad'],
 ['#354961','#586e86','#7992a7','#99adbd','#bdc5ce','#d6d4d6'],
 ['#5d7194','#8399bc','#b1c6d9','#cedfe8','#e8eff4','#ffeedb'],
 ['#080f28','#0f1c41','#223867','#384f80','#506497','#6f81a8']];
function skyPlate(){
let ramp=b.createLinearGradient(0,0,0,H*.84);skyColors[weather].forEach((v,i)=>ramp.addColorStop([0,.25,.51,.73,.9,1][i],v));box(b,0,0,W,H,ramp);
if(weather===4){for(let j=0;j<240;j++)dot(b,rand()*W,rand()*H*.54,rand()*.96,'#fffeefab')}if(weather===1){let g=b.createRadialGradient(W*.27,H*.78,2,W*.27,H*.78,H*.72);g.addColorStop(0,'#ffe79594');g.addColorStop(1,'#ff813800');box(b,0,0,W,H,g)}
// Subtle, deterministic dithering suppresses visible bands in long twilight gradients.
let noiseSeed=547,noise=()=>((noiseSeed=Math.imul(noiseSeed,1664525)+1013904223>>>0)/4294967296);
let pix=b.getImageData(0,0,bg.width,Math.floor(bg.height*.829)),d=pix.data;
for(let i=0;i<d.length;i+=4){let q=(noise()+noise()-1)*3;d[i]+=q;d[i+1]+=q;d[i+2]+=q}
b.putImageData(pix,0,0);
// The entire skyline is ONE independent transparent panorama per city.
// Use a uniform scale, crop with the landmark centred on narrow screens,
// and always cover the viewport width. No mirrored, shared or tiled areas.
let img=tiles[7+city],twig=tiles[13],road=tiles[city];if(!img.naturalWidth||!twig.naturalWidth||!road.naturalWidth)return;
let street=H*.824,baseY=H*.799,curb=[848,858,829,863,874][city];
const extents=[[352,723],[378,723],[307,723],[491,723],[324,723]];
const [sy,ey]=extents[city],sh=ey-sy+1;
const landmark=[.51,.482,.49,.5,.514][city];
const targetHeight=H*[.228,.222,.245,.178,.232][city];
const scale=Math.max((W+4)/img.naturalWidth,targetHeight/sh);
const span=img.naturalWidth*scale,height=sh*scale;
const center=W*(W/H<1?.5:.51);
const left=Math.min(-2,Math.max(W+2-span,center-landmark*span));
let dusk=weather===1,night=weather===4;
b.save();b.imageSmoothingQuality='high';
b.filter=night?'brightness(.70) contrast(1.12) saturate(.92)':dusk?'brightness(1.06) saturate(1.12)':'none';
b.drawImage(img,0,sy,img.naturalWidth,sh,left,baseY-height,span,height);
let rail=[34,41,44,40,43][city];
b.drawImage(road,0,curb-rail,1672,rail,0,baseY-1,W,street-baseY+2);
paintWeatherRoad(b,road,curb,street);
b.restore();

}




