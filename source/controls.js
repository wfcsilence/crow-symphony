const lineIcons={
 arrow:'M6 9l6 6 6-6',
 dusk:'M20 14A8.7 8.7 0 0 1 10 4a8.6 8.6 0 1 0 10 10Z M17 3v6 M14 6h6',
 sunset:'M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2M21 7l-2 2',
 rain:'M6 14a4 4 0 1 1 .6-8 6 6 0 0 1 11 2 3 3 0 1 1 0 6M9 14l-2 5M14 14l-3 7M18 17l-1 3',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M7 19l1-4-4-1M17 5l-1 4 4 1',
 night:'M19 15a9 9 0 0 1-10-12 9.4 9.4 0 1 0 10 12ZM17 2v5M14.5 4.5h5M21 9v3M19.5 10.5h3',
 film:'M3 4h18v16H3zM7 4v16m10-16v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
 ink:'M14 13 21 4q1-2-1-2L9 11m5 2-5-2M3 21c5-1 9 1 10-5l-5-3c-5 1-1 5-5 8Z',
 help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM9 9a3 3 0 1 1 4 2.8q-1 .5-1 2.2M12 17v.25'};
function glyph(name,w=20){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+lineIcons[name]+'"/></svg>'}
function topbar(){let set=(id,html,name)=>{let el=$(id);el.innerHTML=html;el.title=name;el.setAttribute('aria-label',name)};
set('weather',glyph(['dusk','sunset','rain','snow','night'][weather]),'时段与天气 · '+climates[weather]);
set('style',glyph(flat?'ink':'film'),flat?'插画版 · 切至电影版':'电影版 · 切至插画版');
set('place',locations[city]+glyph('arrow',15),'城市漫游 · '+locations[city]);
set('help',glyph('help'),'抬头听一听')}
function help(){panel('抬头听一听','<p class="meta">'+locations[city]+' · '+climates[weather]+' · '+(flat?'插画':'电影')+'版 · '+base.length+' 根线</p><h3>换一片天空</h3><p>左上选城市或重听今日之歌。右上的天气图标可换时段与乐器，胶片和画笔图标切换电影与插画。</p><h3>让乌鸦唱歌</h3><p>点空位添鸟，点鸟试听。横向每格半拍，竖向越高音越高，同列合唱。拖离放飞。长按选唱法与音高，横移保留自选音，竖移跟随新线。编曲里可打开音位提示。</p><h3>编辑电线</h3><p>鼠标移到杆上，触屏先轻点一次。杆顶 ＋ 加高音，最下面线圈下方的 ＋ 加低音。点线圈的 − 删线，影响所有乐章。可保留 5 至 12 根，删掉的中间音可用 ＋ 补回。双击同一处杆身换四段新曲。</p><p>当前从低到高为 '+base.slice().reverse().map(label).join('、')+'。</p><h3>续写和保存</h3><p>杆底箭头在当前乐章左侧或右侧加空白段。点击底部「乐章」可以新增、复制、删除、调换顺序和切换。默认从第一段开始；拖动路上的公交车到指定音格，再按播放即可从那里起播，编曲台可恢复从头播放。底栏依次是换曲、撤回、播放、编曲和明信片。</p><p>编曲里可导出 WAV 或 MIDI，明信片可保存可重听的独立网页。创作会自动保存在当前浏览器，编曲台可查看简谱和草稿；跨设备请导出音乐明信片备份。空格播放，Ctrl / ⌘ + Z 撤回。</p>')}
let armed=-1,until=0,hover=null,poleChangeTime=-Infinity,poleChangeSide=-1;
function showPole(z,touch=false){hover=z;armed=z?Number(z.right):-1;until=touch?performance.now()+4200:Infinity}
function zone(x,y){let right=x>W/2,p=pole(right),u=Math.max(.54,Math.min(1.4,W/1100,H/660));
if(Math.abs(p.x-x)>Math.min(26,Math.max(14,20*u))||y<p.top-12||y>p.foot+5)return null;
let j=Math.round((y-p.first-3*u)/gap);
if(j>=0&&j<base.length&&Math.abs(y-(p.first+j*gap+3*u))<=Math.min(gap*.46,Math.max(8,9*u)))return {right,part:'cut',j};
return {right,part:y<p.first-4?'up':y<=p.end+9?'shake':y<p.add?'down':'insert'}}
function poleMarks(){
if(armed<0||performance.now()>until||dlg.open||document.body.classList.contains('quiet'))return;
let {x,top,first,end,foot,add}=pole(armed),u=Math.max(.54,Math.min(1.4,W/1100,H/660));
function mark(y,part,txt,j){let selected=hover?.part===part&&hover.j===j,r=Math.min(gap*.45,W<600?9:11);dot(c,x,y,r,selected?'#ffe6b1':'#121c36ef');c.fillStyle=selected?'#19223d':'#fff3d2';c.font='bold '+r*1.64+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.4)}
c.save();mark(top+6,'up','+');mark((end+9+add)/2,'down','+');mark((add+foot)/2,'insert',armed?'→':'←');
if(base.length>5)base.forEach((_,j)=>mark(first+j*gap+3*u,'cut','−',j));c.restore()}
function cutLine(j){
stop();if(base.length<=5)return hint('至少保留五根线');
let key=base[j],total=0,sections=[];
pages().forEach((list,k)=>{let n=list.filter(v=>v[1]===j).length;if(n)sections.push(k+1);total+=n});
function commit(){stop();remember();let all=pages().map(list=>list.filter(v=>v[1]!==j).map(v=>[v[0],v[1]-(v[1]>j?1:0),...v.slice(2)]));
base.splice(j,1);syncBounds();flip(pageIndex,all);showPole(null);resize();hint('已删除 '+label(key)+' · 可撤回')}
if(!total)return commit();
panel('删除 '+label(key)+' 这根线？','<p>第 '+sections.join('、')+' 乐章共有 '+total+' 只乌鸦站在这根线上，删线会同时放飞它们。其他音高保持不变。</p>'+nav([btn('keep','取消'),btn('deleteWire','删除这根线',true)]));
on('keep',()=>dlg.close());on('deleteWire',()=>{dlg.close();commit()})}
function syncBounds(){lower=degrees.indexOf(base.at(-1))-7;upper=degrees.indexOf(base[0])-7}
const degrees=Array.from({length:19},(_,k)=>pitch(k-7));
function extend(top){
if(base.length>=12)return hint('最多 12 根线');
let holes=degrees.filter(v=>v>base.at(-1)&&v<base[0]&&!base.includes(v));
let k=holes.length?(top?holes.at(-1):holes[0]):pitch(top?upper+1:lower-1);
if(!degrees.includes(k))return hint('已到音区边界，可从另一端添加');
stop();remember();base.push(k);base.sort((a,b)=>b-a);syncBounds();let j=base.indexOf(k);
pages().flat().forEach(v=>{if(v[1]>=j)v[1]++});resize();hear([0,j,0]);hint('已加 '+label(k)+' · 共 '+base.length+' 根 · 可撤回')}
function hit(z,touch){
 const time=performance.now(),previous=recentPole; if(time-poleChangeTime<180&&Number(z.right)===poleChangeSide)return;
 const armOnly=touch&&(armed!==Number(z.right)||time>until);
 showPole(z,touch);
 if(previous?.id)clearTimeout(previous.id);recentPole=null;
 if(z.part==='shake'){
  // A quick double-click is exclusively a neutral shaft gesture, never +/- or insert.
  if(previous?.part==='shake'&&previous.right===z.right&&time-previous.time<370){
   showPole(null);replaceSong((lastSong+1)%5);return
  }
  recentPole={...z,time,id:setTimeout(()=>{recentPole=null;if(!armOnly&&!dlg.open)hint('双击杆身换曲 · 点线圈删线')},370)};
  return
 }
 if(armOnly||dlg.open)return;poleChangeTime=time;poleChangeSide=Number(z.right);
 if(z.part==='cut')cutLine(z.j);else if(z.part==='insert')insertLeftRight(z.right);else extend(z.part==='up')
}
function pitchTag(x,y,text,lit=false){
let font=Math.max(9,Math.min(13,gap*.53));c.save();c.font='600 '+font+'px CrowSerif, Noto Serif SC, SimSun, serif';c.textAlign='center';c.textBaseline='middle';
let w=c.measureText(text).width+8,h=font+5;c.fillStyle=lit?'#ffebc0':'#101933ee';c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,5);c.fill();c.fillStyle=lit?'#192039':'#fff9e9';c.fillText(text,x,y+.4);c.restore()}
function guides(){
if(!guide)return;
let tx=(pole(false).x+X(0))*.5,ti=(tx-L)*(N-1)/(R-L);
for(let j=0;j<base.length;j++){
for(let i=0;i<N;i++)dot(c,X(i),Y(i,j),i%4?2:3,i===step?'#ffe799':'#fff9');
pitchTag(tx,Y(ti,j),label(base[j]),birds.some(v=>v[0]===step&&v[1]===j&&v.length===3))}
}




