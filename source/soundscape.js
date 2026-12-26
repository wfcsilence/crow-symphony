// A lightweight, entirely offline sound-effects engine for the city's street.
// No recordings, melodies or borrowed music. The music mixer and exports are separate.
const soundscape = (() => {
  const profiles = [
    {name:'北京',wind:1.03,traffic:1.16,road:190,engine:54,electric:.14,rain:.88,bus:[14,24],call:[26,46],pan:.76},
    {name:'哈尔滨',wind:1.43,traffic:.64,road:140,engine:49,electric:.06,rain:.76,bus:[23,39],call:[30,58],pan:.83},
    {name:'上海',wind:.91,traffic:1.23,road:220,engine:68,electric:.70,rain:1.09,bus:[13,23],call:[28,50],pan:.69},
    {name:'西安',wind:1.22,traffic:.79,road:167,engine:51,electric:.39,rain:.79,bus:[18,32],call:[22,45],pan:.84},
    {name:'广州',wind:.68,traffic:1.03,road:205,engine:73,electric:.83,rain:1.34,bus:[15,27],call:[25,48],pan:.73}
  ];
  // Each weather has wind, far-road traffic, rain and an acoustic brightness modifier.
  const climatesFX=[
    {wind:.87,traffic:1.0,rain:0,bright:1},
    {wind:.70,traffic:.94,rain:0,bright:1.06},
    {wind:1.14,traffic:.84,rain:1,bright:.89},
    {wind:1.33,traffic:.46,rain:0,bright:.68},
    {wind:.58,traffic:.35,rain:0,bright:.78}
  ];
  let ctx=null,graph=null,timer=0,config={enabled:false,city:0,weather:0,volume:.55,playing:false};
  let timeNext={bus:Infinity,call:Infinity,drop:Infinity},events=new Set(),eventCounts={bus:0,call:0,drop:0};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),between=(a,b)=>a+(b-a)*Math.random();
  const finite=(v,d)=>Number.isFinite(+v)?+v:d;
  function makeBuffer(context,pink=false){
    const rate=context.sampleRate,d=context.createBuffer(1,Math.ceil(rate*11),rate),data=d.getChannelData(0);
    let z0=0,z1=0,z2=0,z3=0,z4=0,z5=0,z6=0,state=pink?194307:8539;
    for(let i=0;i<data.length;i++){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const white=state/2147483648-1;
      if(!pink){data[i]=white*.64;continue}
      z0=.99886*z0+white*.0555179;z1=.99332*z1+white*.0750759;
      z2=.969*z2+white*.153852;z3=.8665*z3+white*.3104856;
      z4=.55*z4+white*.5329522;z5=-.7616*z5-white*.016898;
      data[i]=(z0+z1+z2+z3+z4+z5+z6+white*.5362)*.11;z6=white*.115926;
    }
    // Fade only the tiny wrap joint; avoid discontinuity clicks when sources loop.
    const join=Math.min(1024,Math.round(rate*.022));
    const original=data.slice(0,join),tail=data.slice(data.length-join);
    for(let i=0;i<join;i++){
      const a=i/(join-1);
      data[i]=(tail[i]*(1-a)+original[i]*a);
    }
    data[data.length-1]=data[0];
    return d
  }
  let buffers=null;
  function rack(context){
    if(!buffers||buffers.ctx!==context)buffers={ctx:context,pink:makeBuffer(context,true),white:makeBuffer(context,false)};
    const out=context.createGain(),duck=context.createGain(),level=context.createGain(),limit=context.createDynamicsCompressor();
    out.gain.value=1;duck.gain.value=1;level.gain.value=0;limit.threshold.value=-24;limit.knee.value=12;limit.ratio.value=2;limit.attack.value=.02;limit.release.value=.28;
    out.connect(duck).connect(level).connect(limit).connect(context.destination);
    return {out,duck,level,limit,buffers,sources:[],nodes:[out,duck,level,limit]}
  }
  function filter(g,type,f,q=.707) {
    const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=clamp(f,15,ctx.sampleRate*.42);n.Q.value=q;g.nodes.push(n);return n
  }
  function layer(g,buffer,filters){
    const src=ctx.createBufferSource(),amp=ctx.createGain();
    src.buffer=buffer;src.loop=true;let last=src;
    for(const n of filters){last.connect(n);last=n}
    last.connect(amp).connect(g.out);amp.gain.value=0;
    src.start(ctx.currentTime,between(0,buffer.duration-.01));g.sources.push(src);g.nodes.push(src,amp);
    return {src,amp,filters}
  }
  function modulation(g,param,rate,depth){
    const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.value=rate;a.gain.value=depth;o.connect(a).connect(param);o.start();g.sources.push(o);g.nodes.push(o,a);return a
  }
  function createGraph(){
    const g=rack(ctx);
    g.wind=layer(g,g.buffers.pink,[filter(g,'highpass',64),filter(g,'lowpass',960),filter(g,'peaking',330,.8)]);
    g.wind.filters[2].gain.value=2.4;
    // Two slow non-periodic gust patterns, deliberately below audible pitch.
    g.windLFO=modulation(g,g.wind.amp.gain,.17,.0065);
    g.windLFO2=modulation(g,g.wind.filters[1].frequency,.09,110);
    g.traffic=layer(g,g.buffers.pink,[filter(g,'highpass',43),filter(g,'bandpass',190,.6),filter(g,'lowpass',630)]);
    g.rain=layer(g,g.buffers.white,[filter(g,'highpass',860),filter(g,'lowpass',6200),filter(g,'peaking',2400,.8)]);
    g.rain.filters[2].gain.value=1.8;
    g.rainLFO=modulation(g,g.rain.amp.gain,.22,.003);
    return g
  }
  function smooth(param,value,t=.25){param.cancelScheduledValues(ctx.currentTime);param.setTargetAtTime(value,ctx.currentTime,t)}
  function tune(){
    if(!graph)return;
    const p=profiles[config.city],w=climatesFX[config.weather],g=graph;
    smooth(g.wind.amp.gain,.096*p.wind*w.wind,.35);
    smooth(g.windLFO.gain,.009*p.wind*w.wind,.35);
    smooth(g.wind.filters[1].frequency,940*w.bright*(.83+.18*p.wind),.4);
    smooth(g.traffic.amp.gain,.075*p.traffic*w.traffic,.35);
    smooth(g.traffic.filters[1].frequency,p.road,.35);
    smooth(g.traffic.filters[2].frequency,(550+80*p.traffic)*w.bright,.35);
    smooth(g.rain.amp.gain,.068*p.rain*w.rain,.45);
    smooth(g.rainLFO.gain,.004*w.rain,.3);
    smooth(g.rain.filters[0].frequency,config.city===4?730:1100,.4)
  }
  function mix(){
    if(!graph)return;
    smooth(graph.level.gain,config.enabled?.56*config.volume:0,.065);
    smooth(graph.duck.gain,config.playing?.51:1,.15)
  }
  function deactivate(){
    if(timer){clearInterval(timer);timer=0}
    timeNext={bus:Infinity,call:Infinity,drop:Infinity};
    if(!graph)return;
    const old=graph,t=ctx.currentTime;graph=null;
    old.level.gain.cancelScheduledValues(t);old.level.gain.setTargetAtTime(0,t,.045);
    for(const e of [...events])finishEvent(e,true);
    for(const s of old.sources){try{s.stop(t+.20)}catch(_){}}
    setTimeout(()=>{old.nodes.forEach(n=>{try{n.disconnect()}catch(_){}})},360)
  }
  function makeEvent(t,d,pan){
    const amp=ctx.createGain();amp.gain.value=0;
    const stereo=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
    if(stereo.pan)stereo.pan.value=clamp(pan,-1,1);
    amp.connect(stereo).connect(graph.out);
    const e={ctx,amp,stereo,t,end:t+d,parts:[],nodes:[amp,stereo],finished:false};
    events.add(e);return e
  }
  function audioPart(e,n){e.parts.push(n);e.nodes.push(n);return n}
  function eff(e,type,f,q){
    const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=clamp(f,15,ctx.sampleRate*.42);n.Q.value=q??.7;e.nodes.push(n);return n
  }
  function gainPart(e,v){
    const n=ctx.createGain();n.gain.value=v;e.nodes.push(n);return n
  }
  function noisePart(e,buffer,t,d,params){
    const src=audioPart(e,ctx.createBufferSource());src.buffer=buffer;src.loop=true;
    let prev=src;
    params.forEach(a=>{const f=eff(e,...a);prev.connect(f);prev=f});
    src.start(t,between(0,buffer.duration-.02));src.stop(t+d);
    return {src,tail:prev}
  }
  function tonePart(e,type,f,t,d){
    const o=audioPart(e,ctx.createOscillator());o.type=type;o.frequency.value=f;o.start(t);o.stop(t+d);
    return o
  }
  function finishEvent(e,early=false){
    if(!events.delete(e))return;
    if(early){const now=e.ctx.currentTime;
      e.amp.gain.cancelScheduledValues(now);e.amp.gain.setTargetAtTime(0,now,.035);
      e.parts.forEach(n=>{try{n.stop(now+.15)}catch(_){}});
    }
    setTimeout(()=>e.nodes.forEach(n=>{try{n.disconnect()}catch(_){}}),early?200:20)
  }
  function scheduleEnd(e){
    // Stop/disconnect even after a long idle tab. No per-frame node churn.
    const check=()=>{if(!events.has(e))return;if(e.ctx.currentTime>=e.end+.045)finishEvent(e);else setTimeout(check,Math.min(1000,Math.max(80,(e.end+0.05-e.ctx.currentTime)*1000)))};
    setTimeout(check,Math.max(60,(e.end+.05-e.ctx.currentTime)*1000))
  }
  function bus(t){
    const p=profiles[config.city],w=climatesFX[config.weather],d=between(3.8,5.9),dir=Math.random()<.5?1:-1;
    const e=makeEvent(t,d,-dir*p.pan);
    if(e.stereo.pan){e.stereo.pan.setValueAtTime(-dir*p.pan,t);e.stereo.pan.linearRampToValueAtTime(dir*p.pan,t+d)}
    const a=e.amp.gain,peak=(.25+.037*p.traffic)*Math.sqrt(w.traffic);
    a.setValueAtTime(0,t);a.linearRampToValueAtTime(.025,t+.48);a.linearRampToValueAtTime(peak,t+d*.50);
    a.linearRampToValueAtTime(.025,t+d*.91);a.linearRampToValueAtTime(0,t+d);
    const tire=noisePart(e,graph.buffers.pink,t,d,[['highpass',80],['lowpass',1050+w.rain*420],['bandpass',300,.65]]);
    const tg=gainPart(e,.65+w.rain*.25);tire.tail.connect(tg).connect(e.amp);
    const mech=noisePart(e,graph.buffers.white,t,d,[['lowpass',550],['bandpass',p.road*.66,.85]]);
    const mg=gainPart(e,.31);mech.tail.connect(mg).connect(e.amp);
    // Low, soft motor excitation and Doppler. No horn or alert sound.
    const motor=tonePart(e,'sawtooth',p.engine*1.18,t,d),mf=eff(e,'lowpass',p.engine*(2.4+p.electric*1.3),.6),m=gainPart(e,.075*(1-p.electric*.53));
    motor.frequency.linearRampToValueAtTime(p.engine*1.03,t+d*.49);motor.frequency.linearRampToValueAtTime(p.engine*.86,t+d);
    motor.connect(mf).connect(m).connect(e.amp);
    if(p.electric>.3){
      const whine=noisePart(e,graph.buffers.pink,t,d,[['bandpass',620+p.electric*280,3.2],['lowpass',1750]]);
      const wg=gainPart(e,.15*p.electric);whine.tail.connect(wg).connect(e.amp);
    }
    // Small breath of pneumatic tyres/brakes near the middle on diesel routes.
    if(p.electric<.4){
      const brake=noisePart(e,graph.buffers.white,t+d*.42,d*.24,[['highpass',1550],['lowpass',3700]]);
      const bg=gainPart(e,0);bg.gain.setValueAtTime(0,t+d*.42);bg.gain.linearRampToValueAtTime(.045,t+d*.48);bg.gain.linearRampToValueAtTime(0,t+d*.66);
      brake.tail.connect(bg).connect(e.amp)
    }
    eventCounts.bus++;scheduleEnd(e)
  }
  function oneCaw(e,t,scale,pitch){
    // A rough, two-band corvid croak. Irregular pulses and rasp, not a sung pitch.
    const d=between(.22,.37),shape=gainPart(e,0),rattle=gainPart(e,.67);
    shape.gain.setValueAtTime(0,t);shape.gain.linearRampToValueAtTime(scale,t+.035);
    shape.gain.setTargetAtTime(scale*.54,t+d*.45,.05);shape.gain.linearRampToValueAtTime(0,t+d);
    const n=noisePart(e,graph.buffers.white,t,d,[['highpass',500],['bandpass',1250*pitch,1.2],['lowpass',3100]]);
    n.tail.connect(rattle).connect(shape);
    const voice=tonePart(e,'sawtooth',between(170,220)*pitch,t,d);
    voice.frequency.linearRampToValueAtTime(130*pitch,t+d*.69);voice.frequency.linearRampToValueAtTime(155*pitch,t+d);
    const formant=eff(e,'bandpass',720*pitch,1.4),rough=gainPart(e,.22);voice.connect(formant).connect(rough).connect(shape);
    const trem=tonePart(e,'triangle',between(22,33),t,d),depth=gainPart(e,.26);trem.connect(depth).connect(rattle.gain);
    const softened=eff(e,'lowpass',2600,.7);shape.connect(softened).connect(e.amp);
    return d
  }
  function call(t){
    const w=climatesFX[config.weather],n=Math.random()<.4?2:Math.random()<.55?1:3,d=1.4;
    const e=makeEvent(t,d,between(-.86,.86)),p=between(.83,1.17);
    const a=e.amp.gain;a.setValueAtTime(0,t);a.linearRampToValueAtTime(config.weather===2?.24:config.weather===4?.16:.29,t+.04);
    a.setValueAtTime(config.weather===2?.24:config.weather===4?.16:.29,t+d-.13);a.linearRampToValueAtTime(0,t+d);
    for(let i=0;i<n;i++)oneCaw(e,t+.04+i*.39,.75-i*.1,p*between(.93,1.06));
    eventCounts.call++;scheduleEnd(e)
  }
  function drop(t){
    const p=profiles[config.city],d=between(.065,.15);
    const e=makeEvent(t,d,between(-.72,.72)),noise=noisePart(e,graph.buffers.white,t,d,[['bandpass',between(1320,3850),between(.7,1.7)],['lowpass',5600]]);
    const a=e.amp.gain;a.setValueAtTime(0,t);a.linearRampToValueAtTime(between(.021,.052)*p.rain,t+.006);a.exponentialRampToValueAtTime(.00004,t+d);
    noise.tail.connect(e.amp);eventCounts.drop++;scheduleEnd(e)
  }
  function schedule(reset=false){
    const p=profiles[config.city],w=climatesFX[config.weather],now=ctx.currentTime;
    if(reset){
      // Prime the street gently; after the first pass, use naturally sparse, irregular intervals.
      timeNext.bus=now+between(2.4,4.8)*(config.weather===4?1.6:1);
      timeNext.call=now+between(6,10)*(config.weather===4?1.7:1);
      timeNext.drop=w.rain?now+between(.12,.38):Infinity;
      return
    }
    if(ctx.state!=='running'||!config.enabled||!graph)return;
    if(now+.13>=timeNext.bus){bus(Math.max(now+.035,timeNext.bus));timeNext.bus=now+between(...p.bus)*(config.weather===4?2.25:config.weather===3?1.55:1)}
    if(now+.13>=timeNext.call){call(Math.max(now+.035,timeNext.call));timeNext.call=now+between(...p.call)*(config.weather===4?1.8:config.weather===2?1.4:1)}
    if(w.rain&&now+.13>=timeNext.drop){drop(Math.max(now+.025,timeNext.drop));timeNext.drop=now+between(.28,1.05)/p.rain}
    if(!w.rain)timeNext.drop=Infinity
  }
  function update(context,opts={}){
    if(!context)return;
    const next={enabled:!!opts.enabled,city:clamp(Math.round(finite(opts.city,config.city)),0,4),weather:clamp(Math.round(finite(opts.weather,config.weather)),0,4),volume:clamp(finite(opts.volume,config.volume),0,1),playing:!!opts.playing};
    const contextChanged=ctx!==context,sceneChanged=next.city!==config.city||next.weather!==config.weather;
    const mixChanged=next.volume!==config.volume||next.playing!==config.playing||next.enabled!==config.enabled;
    if(contextChanged){deactivate();ctx=context;buffers=null}
    config=next;
    if(!next.enabled){if(graph)deactivate();return}
    if(!graph){
      graph=createGraph();tune();mix();schedule(true);
      timer=setInterval(()=>schedule(false),125);
    }else{
      if(sceneChanged){for(const e of [...events])finishEvent(e,true);tune();schedule(true)}
      if(mixChanged)mix()
    }
  }
  function setVolume(v){if(!Number.isFinite(+v))return;const next=clamp(+v,0,1);if(config.volume!==next){config={...config,volume:next};mix()}}
  function stop(){config={...config,enabled:false};deactivate()}
  function diagnostics(){return {enabled:config.enabled,active:!!graph,city:profiles[config.city].name,weather:config.weather,volume:config.volume,playing:config.playing,events:events.size,counts:{...eventCounts},loopSources:graph?.sources.length??0,gains:graph?{wind:graph.wind.amp.gain.value,traffic:graph.traffic.amp.gain.value,rain:graph.rain.amp.gain.value,level:graph.level.gain.value,duck:graph.duck.gain.value}:null,next:{...timeNext}}}
  return {update,setVolume,stop,diagnostics}
})();
