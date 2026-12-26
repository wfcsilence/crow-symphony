let master,room,queued=0,playPosition=-1,ambientVolume=.55,playStartSlot=0,waitingForStart=false;
const beat=()=>30/bpm,instrument=()=>voice<0?weather:voice;
function unlock(){if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=volume;let comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);air()}ac.resume()}
function air(){if(ac&&typeof soundscape!=='undefined')soundscape.update(ac,{enabled:amb,city,weather,volume:ambientVolume,playing:start!==null})}
function setAmbientVolume(v){ambientVolume=Math.max(0,Math.min(1,Number(v)||0));if(typeof soundscape!=='undefined')soundscape.setVolume(ambientVolume);air()}
function tone(ctx,out,j,role,t,key=base[j]){
let v=instrument(),f=440*2**((key-69)/12),dur=[1.85,1.48,2.36,2.72,1.94][v]*[1,1.65,.28,.85,1.24][role];
let env=ctx.createGain();env.connect(out);let echo=ctx.createDelay(),wet=ctx.createGain();echo.delayTime.value=.145;wet.gain.value=.105;env.connect(echo).connect(wet).connect(out);env.gain.value=(role===1?.53:role===2?.62:.86)*(j>=base.length-2?.78:1);
if(role===3){let lfo=ctx.createOscillator(),g=ctx.createGain();lfo.frequency.value=7;g.gain.value=.45;lfo.connect(g).connect(env.gain);lfo.start(t);lfo.stop(t+dur)}
let parts=[[[2,1],[4,.41],[5.99,.21],[8.14,.095],[11.1,.08],[2.006,.23]],[[1,1],[2,.54],[3.004,.26],[4.01,.13],[6,.05],[.5,.21]],[[2,1],[2.007,.55],[4.6,.16],[6.2,.06]],[[1,1],[2.76,.24],[5.4,.13],[8.9,.05]],[[1,1],[1.004,.45],[2,.3],[3,.09]]][v];
if(role===4)parts=[[2,1],[3,.65],[4,.25],[6,.16]];
parts.forEach(([m,a],i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),d=dur/(1+i*.38);o.frequency.value=f*m/([0,2].includes(v)||role===4?2:1);o.connect(g).connect(env);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.145,t+(v===2?.035:.008));g.gain.exponentialRampToValueAtTime(.00003,t+d);o.start(t);o.stop(t+d+.01)})}
function hear(a){unlock();tone(ac,master,a[1],a[2],ac.currentTime,a[3]);flash=a;setTimeout(()=>{if(flash===a)flash=null},400)}
function stop(){if(room){room.gain.setTargetAtTime(0,ac.currentTime,.03);room=null}start=null;step=-1;playPosition=-1;waitingForStart=false;air();icon('play');updateSeekLabel()}
function play(){
 if(start!==null){setSeekFromAbsolute(Math.max(playStartSlot,Math.floor(playPosition)));return stop()}
 hint();if(!sequence().length)return hint('点一下电线，让乌鸦落下来');
 const mark=currentSeek();playStartSlot=mark?mark.page*N+mark.slot:0;
 flip(Math.floor(playStartSlot/N));unlock();flight=0;room=ac.createGain();room.connect(master);
 start=ac.currentTime+.18-playStartSlot*beat();queued=playStartSlot;playPosition=playStartSlot;waitingForStart=true;
 air();ac.resume().then(()=>{if(start!==null)tick()});icon('play','M6 6H18V18H6Z');$('play').setAttribute('aria-label','停止');$('play').title='停止'
}
function tick(){
 if(start===null){playPosition=-1;waitingForStart=false;return -.28}
 let p=(ac.currentTime-start)/beat();waitingForStart=p<playStartSlot;playPosition=Math.max(playStartSlot,p);
 if(p>=lengthSteps()&&!loop){clearSeek();stop();return -.28}
 if(queued<p-1)queued=Math.max(playStartSlot,Math.ceil(p));
 while(queued<=p+.1/beat()&&(loop||queued<lengthSteps())){for(let [i,j,r,k] of pages()[Math.floor(queued/N)%pages().length])if(i===queued%N)tone(ac,room,j,r,Math.max(ac.currentTime,start+queued*beat()),k);queued++}
 let pg=Math.floor(Math.max(playStartSlot,p)/N)%pages().length;if(pg!==pageIndex){drag=null;flip(pg)}
 step=waitingForStart?-1:Math.floor(p%N);return waitingForStart?playStartSlot%N:p%N
}
async function wav(){
let rate=44100,ctx=new OfflineAudioContext(1,Math.ceil(rate*(lengthSteps()*beat()+5)),rate);let mix=ctx.createGain();mix.gain.value=volume;mix.connect(ctx.destination);
for(let [i,j,r,k] of sequence())tone(ctx,mix,j,r,i*beat()+.05,k);
let data=(await ctx.startRendering()).getChannelData(0),size=data.length*2,buf=new ArrayBuffer(44+size),v=new DataView(buf),s=(i,w)=>[...w].forEach((ch,k)=>v.setUint8(i+k,ch.charCodeAt(0)));
s(0,'RIFF');s(8,'WAVEfmt ');s(36,'data');for(let [i,x] of [[4,36+size],[16,16],[24,rate],[28,rate*2],[40,size]])v.setUint32(i,x,true);
for(let [i,x] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,x,true);
data.forEach((x,i)=>v.setInt16(44+i*2,32767*Math.tanh(x),true));download(new Blob([buf],{type:'audio/wav'}),'乌鸦交响曲.wav')}
function midi(){let tracks=[[0,[255,81,3,...num(Math.round(60000000/bpm),3)]],[0,[192,[10,0,14,9,4][instrument()]]]];
function num(n,l){return Array.from({length:l},(_,i)=>n>>8*(l-i-1)&255)}
for(let [i,j,r,k] of sequence()){let key=(k??base[j]),n=r===3?3:1;for(let k=0;k<n;k++){let t=i*240+k*80;tracks.push([t,[144,key,88]],[t+[190,238,60,59,200][r],[128,key,0]])}}
tracks.push([lengthSteps()*240,[255,47,0]]);let a=[],prev=0;for(let [t,ev] of tracks.sort((a,b)=>a[0]-b[0])){let delta=t-prev;prev=t;if(delta>16383)a.push(128+(delta>>14));if(delta>127)a.push(128+((delta>>7)&127));a.push(delta&127,...ev)}
download(new Blob([Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,...num(a.length,4),...a])],{type:'audio/midi'}),'乌鸦交响曲.mid')}


