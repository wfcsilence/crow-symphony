const locations=['北京','哈尔滨','上海','西安','广州'],tiles=ASSET_ARRAY.map(src=>{let im=new Image();im.src='data:image/webp;base64,'+src;return im});
let city=0,windowsLit=[],other=[],pageIndex=0;
const pages=()=>{let list=other.slice();list.splice(pageIndex,0,birds);return list},lengthSteps=()=>N*(other.length+1),sequence=()=>pages().flatMap((a,k)=>a.map(([i,...rest])=>[k*N+i,...rest]));
function flip(index,all=pages()){if(start===null&&index!==pageIndex&&typeof clearSeek==='function')clearSeek();pageIndex=index;birds=all[index];other=all.filter((_,n)=>n!==index);$('index').textContent='乐章 '+(index+1)+'/'+all.length;$('index').title='管理乐章 · 新增、复制、删除';$('index').setAttribute('aria-label','管理乐章，第 '+(index+1)+' 共 '+all.length+' 段');$('prev').disabled=index===0;$('next').disabled=index===all.length-1}
const names=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'],label=k=>names[k%12]+(Math.floor(k/12)-1);
function edit(a){
let key=a[3]??base[a[1]],r=a[2];panel('音高与唱法','<div class="meta">选择音高后，上下拖动会恢复电线默认音。左右移动保留音高。</div><label>音区<select id="oct">'+options(['低音 · 3','中音 · 4','高音 · 5'],Math.floor(key/12)-4)+'</select></label>'+nav(names.map((v,i)=>btn('key'+i,v,key%12===i)))+nav(roles.map((v,i)=>btn('role'+i,v,r===i)))+nav([btn('natural','跟随电线'),btn('remove','放飞'),btn('ok','完成',true)]));
function listen(){hear([a[0],a[1],r,key]);names.forEach((_,i)=>$('key'+i).classList.toggle('active',key%12===i));roles.forEach((_,i)=>$('role'+i).classList.toggle('active',r===i))}
$('oct').onchange=()=>{key=48+$('oct').selectedIndex*12+key%12;listen()};
names.forEach((_,i)=>on('key'+i,()=>{key=key-key%12+i;listen()}));roles.forEach((_,i)=>on('role'+i,()=>{r=i;listen()}));
on('natural',()=>{key=base[a[1]];$('oct').selectedIndex=Math.floor(key/12)-4;listen()});on('ok',()=>{remember();a[2]=r;a.length=3;if(key!==base[a[1]])a.push(key);dlg.close()});on('remove',()=>{remember();birds=birds.filter(b=>b!==a);dlg.close()})
}
function book(){
 stop();
 let all=pages(),count=all.length,here=pageIndex;
 panel('乐章管理','<p class="meta">当前第 '+(here+1)+' / '+count+' 乐章 · '+birds.length+' 只乌鸦 · 共 '+(lengthSteps()*beat()).toFixed(1)+' 秒</p><p>选中一个乐章即可管理；新增、复制、移动和删除都可撤回。</p>'+
 nav([btn('leftBlank','＋ 左侧新增'),btn('blank','＋ 右侧新增',true),btn('dup','复制本段')])+
 nav([btn('moveBefore','前移'),btn('moveAfter','后移'),btn('drop','删除当前乐章')])+
 '<h3>选择乐章</h3><div class="chapter-list">'+all.map((p,i)=>btn('p'+i,'第 '+(i+1)+' 乐章 · '+p.length+' 音',i===here)).join('')+'</div>'+
 '<p class="meta">'+(count===1?'至少保留一段；可在编曲台清空所有音符。':count===16?'已达 16 乐章上限，可先删除一段。':'默认从头播放，拖动公交可选起播位置；导出始终是完整曲目。')+'</p>'+nav([btn('enterChapter','返回乐章',true)]));
 for(let id of ['leftBlank','blank','dup'])$(id).disabled=count>=16;
 $('drop').disabled=count<=1;$('moveBefore').disabled=here===0;$('moveAfter').disabled=here===count-1;$('drop').classList.add('danger-soft');
 all.forEach((_,i)=>on('p'+i,()=>{if(i!==pageIndex){clearSeek();flip(i)}book()}));on('enterChapter',()=>dlg.close());
 function change(mode){
  let list=pages(),i=pageIndex;
  if((['leftBlank','blank','dup'].includes(mode)&&list.length>=16)||(mode==='drop'&&list.length<=1))return;
  if(mode==='moveBefore'&&i===0||mode==='moveAfter'&&i===list.length-1)return;
  stop();remember();clearSeek();
  if(mode==='drop'){list.splice(i,1);i=Math.min(i,list.length-1)}
  else if(mode==='moveBefore'||mode==='moveAfter'){let j=i+(mode==='moveBefore'?-1:1);[list[i],list[j]]=[list[j],list[i]];i=j}
  else {let at=mode==='leftBlank'?i:i+1;list.splice(at,0,mode==='dup'?structuredClone(birds):[]);i=at}
  flip(i,list);dlg.close();hint((mode==='drop'?'已删除乐章，可撤回':mode.startsWith('move')?'已调整顺序，可撤回':'已新增乐章 · 点底部「乐章」可删除或调整')+' · '+list.length+' 段')
 }
 for(let id of ['leftBlank','blank','dup','moveBefore','moveAfter'])on(id,()=>change(id));
 on('drop',()=>{if(!birds.length)return change('drop');panel('删除第 '+(pageIndex+1)+' 乐章？','<p>本乐章有 '+birds.length+' 只乌鸦，删除只会影响这一段。其他乐章保留，操作后可撤回。</p>'+nav([btn('cancelChapter','取消'),btn('confirmChapterDelete','确认删除',true)]));on('cancelChapter',book);on('confirmChapterDelete',()=>change('drop'))})
}
const icons={shuffle:['惊飞鸟群','M2 7 Q8 6 12 12 Q16 4 22 4 Q17 8 13 17 L10 18 Q10 11 2 7Z'],undo:['撤回','M9 4 3 10 9 16 M4 10H14Q21 10 21 17V19'],play:['播放全曲','M7 4 20 12 7 20Z'],music:['编曲','M4 7H9 M13 7H20 M4 17H13 M17 17H20 M9 4V10H13V4Z M13 14V20H17V14Z'],post:['音乐明信片','M2 5H22V19H2Z M2 6 12 13 22 6']};
function icon(id,d){let el=$(id);el.title=icons[id][0];el.setAttribute('aria-label',el.title);el.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+(d||icons[id][1])+'"/></svg>'}
function init(){
$('index').setAttribute('aria-label','分段乐谱');
Object.keys(icons).forEach(id=>icon(id));flip(0);on('prev',()=>{stop();flip(pageIndex-1)});on('next',()=>{stop();flip(pageIndex+1)});on('index',book);
on('place',()=>choose('城市漫游',locations,i=>{city=i;flat=false;resize()},flat?-1:city));
}

