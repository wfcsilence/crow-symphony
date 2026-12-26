// Local-only drafts. Previewing or playing a received postcard never overwrites a draft.
const draftKey='crow-symphony:drafts:v1';
let draftData={active:'main',entries:{}},draftMode='main',draftReady=false,draftStorage=true,draftLast='',draftPreviewSong='',draftGiftTitle='',draftTimer;
function draftEsc(s){return String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))}
function draftPreferences(){return {volume,amb,guide,loop,ambientVolume:typeof ambientVolume==='number'?ambientVolume:.55}}
function draftSongSignature(){return JSON.stringify([base,N,pages().map(p=>p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]))])}
function draftSignature(){return JSON.stringify([draftSongSignature(),city,weather,voice,bpm,flat,draftPreferences()])}
function draftSeed(){return !!location.hash.startsWith('#579-')||!!JSON.parse($('gift').textContent||'null')}
function draftRead(){
 try{
  const raw=localStorage.getItem(draftKey);if(!raw)return;
  const saved=JSON.parse(raw),entries=Object.entries(saved.entries||{});let good={};
  for(const [id,d] of entries)if((id==='main'||/^(gift|draft)-[0-9a-z-]+$/.test(id))&&d&&valid(d.state)&&Number.isFinite(d.at))good[id]={state:d.state,prefs:d.prefs||{},name:String(d.name||'创作草稿').slice(0,80),at:d.at};
  draftData={active:Object.prototype.hasOwnProperty.call(good,saved.active)?saved.active:'main',entries:good};
 }catch(e){draftStorage=false}
}
function draftPersist(){
 try{localStorage.setItem(draftKey,JSON.stringify(draftData));draftStorage=true;return true}catch(e){draftStorage=false;return false}
}
function draftRestore(id){
 const d=draftData.entries[id];if(!d||!valid(d.state))return false;
 draftMode=id;draftData.active=id;const p=d.prefs||{};
 if(Number.isFinite(p.volume)){volume=Math.max(0,Math.min(1,p.volume));if(master)master.gain.value=volume}
 if(typeof p.amb==='boolean')amb=p.amb;
 if(typeof p.guide==='boolean')guide=p.guide;
 if(typeof p.loop==='boolean')loop=p.loop;
 if(Number.isFinite(p.ambientVolume)&&typeof setAmbientVolume==='function')setAmbientVolume(Math.max(0,Math.min(1,p.ambientVolume)));
 apply(structuredClone(d.state));historyList=[];draftLast=draftSignature();return true;
}
function draftStartContinuation(name=draftGiftTitle){
 draftMode='gift-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 draftData.active=draftMode;draftData.entries[draftMode]={state:copy(),prefs:draftPreferences(),name:'续写 · '+String(name||'音乐明信片').slice(0,60),at:Date.now()};
 historyList=[];draftLast='';draftFlush(true);
}
function draftProtectGift(a){
 if(draftReady&&draftMode!=='preview')draftFlush();
 historyList=[];draftMode='preview';draftGiftTitle=String(a?.title||'音乐明信片');draftPreviewSong='';
}
function draftPreviewBaseline(){draftPreviewSong=draftSongSignature()}
function draftFlush(force=false){
 if(!draftReady)return false;
 const sig=draftSignature();
 if(draftMode==='preview'){
  // Closing or listening to a received postcard is deliberately read-only for drafts.
  // A subsequent actual melody edit creates its own continuation automatically.
  if(!draftPreviewSong||draftSongSignature()===draftPreviewSong){return false}
  draftStartContinuation();return true;
 }
 if(!force&&sig===draftLast)return true;
 let s=copy();if(!valid(s))return false;
 const old=draftData.entries[draftMode];
 draftData.entries[draftMode]={state:s,prefs:draftPreferences(),name:old?.name||'我的旋律',at:Date.now()};draftData.active=draftMode;
 // Never silently evict saved work. A browser storage limit is reported instead.
 draftLast=sig;return draftPersist();
}
function draftInit(){
 draftRead();let gift=false;try{gift=draftSeed()}catch(e){}
 draftReady=true;if(!gift&&draftRestore(draftData.active)){hint('已恢复上次保存的旋律')}
 else if(gift){draftMode='preview';draftPreviewBaseline()}
 draftLast=draftSignature();
 draftTimer=setInterval(()=>draftFlush(),450);
 addEventListener('pagehide',()=>draftFlush());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)draftFlush()});
}
function draftStatus(){
 if(draftMode==='preview')return '正在试听明信片 · 原草稿不会被替换';
 if(!draftStorage)return '此浏览器暂不允许本地保存，建议导出备份';
 const e=draftData.entries[draftMode];return e?'草稿已保存 · '+new Date(e.at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}):'编辑旋律后将自动保存到此浏览器';
}
function draftPanel(){
 draftFlush();
 let records=Object.entries(draftData.entries).sort((a,b)=>a[0]==='main'?-1:b[0]==='main'?1:b[1].at-a[1].at);
 let html='<p class="meta" id="draftStatus">'+draftEsc(draftStatus())+'</p><p>草稿只保存在当前浏览器。在其他设备或清理浏览器数据后，需通过音乐明信片或导出文件恢复。</p>';
 html+=draftMode==='preview'?nav([btn('draftFork','另存为续写草稿',true)]):nav([btn('draftSave','现在保存',true),btn('draftNew','另存新草稿')])+(draftData.entries[draftMode]?nav([btn('draftRename','重命名当前草稿'),btn('draftDelete','删除当前草稿')]):'');
 html+=records.length?'<div class="draft-list">'+records.map(([id,d],i)=>'<button class="draft-entry'+(draftMode===id?' active':'')+'" id="draftOpen'+i+'"><span>'+draftEsc(d.name)+'</span><small>'+draftEsc(new Date(d.at).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))+' · '+(1+(d.state.other||[]).length)+' 段'+(draftMode===id?' · 当前':'')+'</small></button>').join('')+'</div>':'<p class="meta">尚无创作草稿</p>';
 panel('我的草稿',html+nav([btn('draftBack','返回编曲台')]));
 if($('draftFork'))on('draftFork',()=>{draftStartContinuation();draftPanel()});
 if($('draftSave'))on('draftSave',()=>{let ok=draftFlush(true);draftPanel();$('msg').textContent=ok?'已保存到当前浏览器':'无法持久化保存，请导出备份'});
 if($('draftNew'))on('draftNew',()=>draftNameDialog(false));if($('draftRename'))on('draftRename',()=>draftNameDialog(true));if($('draftDelete')){ $('draftDelete').classList.add('danger-soft');on('draftDelete',draftDeleteDialog)}
 records.forEach(([id],i)=>on('draftOpen'+i,()=>{draftFlush();if(draftMode!==id){if(draftRestore(id))draftPersist()}dlg.close();hint('已打开草稿')}));
 on('draftBack',music);
}
function draftNameDialog(rename){
 draftFlush();let old=draftData.entries[draftMode]?.name||'我的旋律';
 panel(rename?'重命名草稿':'另存新草稿','<label>草稿名称<input id="draftName" maxlength="60" value="'+draftEsc(rename?old:old+' · 副本')+'"></label><p class="meta">'+(rename?'仅修改名称，旋律不变。':'保留原草稿，当前旋律将保存为独立草稿。')+'</p>'+nav([btn('cancelDraftEdit','取消'),btn('commitDraftName','保存',true)]));
 on('cancelDraftEdit',draftPanel);
 on('commitDraftName',()=>{
  const name=$('draftName').value.trim().slice(0,60);if(!name){$('msg').textContent='请输入草稿名称';return}
  if(rename){if(!draftData.entries[draftMode])return draftPanel();draftData.entries[draftMode].name=name;draftData.entries[draftMode].at=Date.now();draftPersist()}
  else {draftMode='draft-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);draftData.active=draftMode;draftData.entries[draftMode]={state:copy(),prefs:draftPreferences(),name,at:Date.now()};historyList=[];draftLast='';draftFlush(true)}
  draftPanel();$('msg').textContent=draftStorage?'已保存':'浏览器存储失败，请导出音乐明信片备份'
 })
}
function draftDeleteDialog(){
 draftFlush();const id=draftMode,entry=draftData.entries[id];if(!entry)return draftPanel();
 panel('删除当前草稿？','<p>将从当前浏览器删除「'+draftEsc(entry.name)+'」。其他草稿不会受影响；如需备份，请先导出音乐明信片。</p>'+nav([btn('cancelDraftDelete','取消'),btn('confirmDraftDelete','确认删除',true)]));
 on('cancelDraftDelete',draftPanel);on('confirmDraftDelete',()=>{
  stop();delete draftData.entries[id];let next=Object.entries(draftData.entries).sort((a,b)=>b[1].at-a[1].at)[0];
  if(next)draftRestore(next[0]);else{draftMode='main';draftData.active='main';apply(today());historyList=[];draftLast=draftSignature()}
  const ok=draftPersist();draftPanel();$('msg').textContent=ok?'已删除草稿':'浏览器存储失败，无法确认删除已持久化'
 })
}
const numberedNames=['1','♯1','2','♯2','3','4','♯4','5','♯5','6','♯6','7'];
function numberedSymbol(midi){
 let n=numberedNames[(midi%12+12)%12],oct=Math.floor(midi/12)-5,dot='·'.repeat(Math.abs(oct)),name=label(midi);
 return '<span class="jn-note" title="'+name+'" aria-label="'+name+'"><span class="jn-above">'+(oct>0?dot:'')+'</span><span class="jn-digit">'+n+'</span><span class="jn-below">'+(oct<0?dot:'')+'</span></span>'
}
function numberedPreview(pg=pageIndex){
 const all=pages(),page=Math.max(0,Math.min(all.length-1,pg)),by=Array.from({length:N},()=>[]);
 all[page].forEach(([i,j,r,k])=>by[i].push(k??base[j]));
 let rows=[];
 for(let off=0;off<N;off+=8){
  let cells=by.slice(off,off+8).map((notes,index)=>{
   const grid=notes.sort((a,b)=>b-a),symbol=grid.length?grid.map(numberedSymbol).join(''):'<span class="jn-note jn-rest" title="休止" aria-label="半拍休止"><span class="jn-above"></span><span class="jn-digit">0</span><span class="jn-below"></span></span>';
   return '<div class="jn-slot'+(index%2?' jn-pair-end':'')+'" data-step="'+(off+index)+'"><span class="jn-symbols">'+symbol+'</span></div>'
  }).join('');
  rows.push('<div class="jn-row">'+cells+'</div>');
 }
 let html='<div class="jn-header"><span>1 = C</span><span>每格 ½ 拍</span><span>♩ = '+bpm+'</span></div><div class="jn-page"><button id="jnPrev" aria-label="上一乐章" '+(page===0?'disabled':'')+'>‹</button><strong>第 '+(page+1)+' / '+all.length+' 乐章</strong><button id="jnNext" aria-label="下一乐章" '+(page===all.length-1?'disabled':'')+'>›</button></div><div class="jn-score" aria-label="简谱起音网格">'+rows.join('')+'</div>';
 html+='<p class="meta">0 为该半拍无新音；纵向叠放代表同一时刻的和弦。高八度在数字上方加点，低八度在下方加点。每八格为四拍，横线表示半拍网格；余音由唱法与音色决定。</p>'+nav([btn('jnBack','返回编曲台')]);
 panel('电线上的简谱',html);
 on('jnPrev',()=>numberedPreview(page-1));on('jnNext',()=>numberedPreview(page+1));on('jnBack',music)
}
