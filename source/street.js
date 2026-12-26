const fleet=[
[61,299,[[159,263,34],[235,263,34],[793,264,34]],888,122,1.22],
[344,615,[[236,573,41],[764,573,41]],887,402,1],
[633,953,[[251,909,43],[766,909,43]],927,737,1],
[977,1248,[[256,1206,41],[751,1206,41]],882,1036,1],
[1256,1534,[[276,1491,41],[754,1491,41]],925,1333,1]];
const busWidth=()=>Math.min(H*.327,W*.307,480)*fleet[city][5];
function coach(x,travel=x){
let img=tiles[5];if(!img.naturalWidth)return;
let [top,foot,wheels,sx,sy]=fleet[city],s=busWidth()/1024;
function body(){c.drawImage(img,0,top,1024,foot-top+1,0,top,1024,foot-top+1)}
c.save();c.translate(x,H*.878);c.scale(s,s);c.translate(-512,-foot);
c.save();c.translate(512,foot-3);c.scale(1,.046);glow(c,0,0,630,'#000000ed');c.restore();
c.save();c.translate(0,foot*2);c.scale(1,-.76);c.translate(0,foot*(1/.76-1));c.globalAlpha=weather===2?.24:weather===3?.035*(1-snowProgress()):0; if(c.globalAlpha>0)body();c.restore();
body();
for(let [cx,cy,r] of wheels){c.save();c.translate(cx,cy);c.rotate(travel/(r*s));c.beginPath();c.arc(0,0,r*.93,0,2*pi);c.clip();c.drawImage(img,cx-r,cy-r,2*r,2*r,-r,-r,2*r,2*r);line(c,0,-.36*r,0,-.62*r,r*.105,'#e6e2cc');c.restore()}
box(c,sx-45,sy-15,90,30,'#11121a');c.textAlign='center';c.fillStyle='#ffcd56';c.font='bold 34px Arial';c.fillText(routes[city],sx,sy+12);glow(c,971,foot-57,80,'#ffd68899');glow(c,34,foot-61,45,'#ff361d66');c.restore()
}
