(async()=>{
  const check=(v,name)=>{if(!v)throw Error(name)};
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  document.body.innerHTML='<div id="main"><div class="Root__top-container"><div id="history"><div class="spicetify-topbar-button"><button aria-label="LiquidMusic settings"></button></div></div><div style="width:390px;margin:12px 15px 0 auto" class="Root__right-sidebar"><div style="aspect-ratio:1" data-testid="cover-art-slot" class="main-nowPlayingView-coverArtContainer"><div class="main-nowPlayingView-coverArtVisualEnhancement"><img width="390" height="390" data-testid="cover-art-image"></div></div></div></div></div>';
  const img=document.querySelector('img');
  img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="390" height="390"><defs><linearGradient id="h" x2="1" y2="1"><stop stop-color="#f8a"/><stop offset="1" stop-color="#148"/></linearGradient></defs><rect width="390" height="390" fill="url(#h)"/><circle cx="185" cy="130" r="63" fill="#ffffdd"/><path d="M0 210L160 150L390 300V390H0Z" fill="#224"/></svg>');
  const events={};
  let stream;
  window.EventSource=class {
    constructor(){stream=this}
    close(){this.closed=true}
  };
  let playing=true,analysisRequests=0;
  let nativeState=false,writes=0,notify;
  let preset={key:'custom',filters:[60,150,400,1000,2400,15000].map((frequency,i)=>({frequency,key:'freq'+i,gain:i-2}))};
  const nativeEQ={
    getActivePreset:()=>preset,getFilters:async()=>preset.filters,
    subscribeToEnabledState(f){notify=f;notify(nativeState)},
    setEnabledState(v){nativeState=v;notify(v);writes++},
    setActivePreset(obj){preset=obj;writes++}
  };
  window.Spicetify={
    Platform:{EqualizerAPI:nativeEQ},
    Topbar:{Button:class{constructor(label,icon,click){
      this.element=document.createElement('div');this.element.innerHTML='<button>'+icon+'</button>';
      this.element.firstChild.onclick=click;document.querySelector('#history').append(this.element);
    }}},
    Player:{isPlaying:()=>playing,getProgress:()=>performance.now(),addEventListener:(name,f)=>events[name]=f,data:{item:{uri:'spotify:track:demo'}}},
    getAudioData:async()=>{analysisRequests++;return {beats:[{start:0,duration:.5}]}}
  };
  const errors=[];
  const glass=[];
  window.cancelEsperantoCall=name=>name==='ctewh'?{
    query:()=>({isDwmEnabled:true,hwAccelerated:true,options:{transparentrendering:true,showframe:false}}),
    setTransparent:on=>glass.push('transparent:'+on),
    setBackdrop:kind=>glass.push(kind),
    extendFrame:()=>glass.push('opaque frame')
  }:null;
  // Headless Chrome can suspend compositor frames when Windows locks.
  // Keep the mock player on an explicit clock for the meter tests.
  window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);
  window.cancelAnimationFrame=clearTimeout;
  window.addEventListener('error',event=>errors.push(event.message));
  const s=document.createElement('script');s.textContent=window.extensionCode;document.head.append(s);
  await wait(210);
  const slot=document.querySelector('[data-testid="cover-art-slot"]');
  check(glass.join(',')==='transparent:true,acrylic','enable transparency before acrylic');
  check(getComputedStyle(document.documentElement).backgroundImage==='none','clear CEF surface');
  check(getComputedStyle(document.documentElement).getPropertyValue('--opal-tint').trim()==='0.05','light tint');
  check(!analysisRequests,'no redundant audio analysis before live connection');
  check(document.documentElement.dataset.opalQuality==='balanced','balanced default');
  check(slot.classList.contains('opal-turn'),'turn');
  check(slot.classList.contains('opal-ambient')&&slot.style.getPropertyValue('--opal-aura').startsWith('rgb('),'artwork glow');
  const firstCover=img.src;
  img.src=firstCover.replace('148','4a7');
  await img.decode();await wait(30);
  check(slot.querySelector('.opal-outgoing')?.src===firstCover,'outgoing record');
  check(!getComputedStyle(slot,'::after').backgroundImage.includes('2.4%'),'no spindle');
  const deliver=(pulse,n)=>stream.onmessage({data:JSON.stringify([pulse,...Array(32).fill(n)])});
  deliver(90,80);await wait(65);
  check(+slot.style.getPropertyValue('--opal-hit')>.7,'bass glow');
  check(+slot.style.getPropertyValue('--opal-impact')>1.02,'real bass response '+JSON.stringify([errors,slot.className,slot.style.cssText,document.hidden,document.querySelector('#opal-settings small').textContent]));
  check(document.querySelector('#opal-settings small').dataset.live==='true','meter status');
  deliver(0,0);await wait(60);check(+slot.style.getPropertyValue('--opal-impact')===1,'silent');
  const dock=document.createElement('div');
  dock.className='Root__now-playing-bar';
  document.querySelector('.Root__top-container').append(dock);
  for(const name of ['progress','volume']){
    const slider=document.createElement('input');slider.type='range';dock.append(slider);
    check(slider.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})),name+' input not cancelled');
    check(getComputedStyle(dock).backdropFilter==='none',name+' lightweight dock');
    for(let i=0;i<100;i++){
      slider.value=i;
      slider.dispatchEvent(new PointerEvent('pointermove',{bubbles:true}));
      deliver(95,60);
    }
    check(slider.value==='99'&&+slot.style.getPropertyValue('--opal-impact')===1,name+' no extra scaling during drag');
    slider.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
    deliver(95,60);await wait(65);
    check(!dock.classList.contains('opal-drag')&&+slot.style.getPropertyValue('--opal-impact')>1.02,name+' recovered');
    deliver(0,0);await wait(65);
  }
  const canvas=slot.querySelector('canvas');
  check(canvas.width===390&&canvas.getContext('2d').getImageData(0,0,390,390).data.some(x=>x),'wave');
  check(getComputedStyle(img).animationPlayState==='running','spin');
  document.querySelector('.Root__right-sidebar').dispatchEvent(new Event('scroll'));
  check(!slot.classList.contains('opal-turn')&&getComputedStyle(dock).backdropFilter==='none','scroll lite');
  await wait(190);
  check(slot.classList.contains('opal-turn')&&!document.documentElement.classList.contains('opal-scroll'),'scroll resume');
  check(!analysisRequests,'live feed skips metadata');
  check(!slot.querySelector('.opal-outgoing'),'record removed');
  check(getComputedStyle(document.querySelector('.spicetify-topbar-button')).display==='none','duplicate');
  playing=false;events.onplaypause();
  check(stream.closed&&!slot.style.getPropertyValue('--opal-impact'),'release meter');
  check(getComputedStyle(img).animationPlayState==='paused','pause');
  document.querySelector('#opal-opener button').click();
  const d=document.querySelector('#opal-settings');
  check(d.open&&d.dataset.view==='glass'&&d.querySelector('details').hidden,'settings');
  const [eco,balanced,full]=d.querySelectorAll('.opal-quality button');
  eco.click();
  check(canvas.width===360&&getComputedStyle(dock).backdropFilter==='none','eco budget');
  full.click();
  check(canvas.width===390&&full.getAttribute('aria-pressed')==='true','full resolution');
  balanced.click();
  check(balanced.getAttribute('aria-pressed')==='true'&&getComputedStyle(dock).backdropFilter.includes('7px'),'balanced glass');
  d.close();
  document.querySelector('#opal-waves button').click();
  check(d.open&&d.dataset.view==='waves'&&d.querySelector('details').open,'waves button');
  const fields=d.querySelectorAll('input');
  fields[0].click();check(!slot.classList.contains('opal-disc'),'square');
  fields[0].click();fields[3].value=96;fields[3].dispatchEvent(new Event('input'));
  check(getComputedStyle(img).scale==='0.962','scale');
  fields[2].click();check(slot.querySelector('canvas').hidden,'disable waves');
  d.querySelector('footer button').click();
  playing=true;events.onplaypause();await wait(120);
  check(slot.querySelectorAll('canvas').length===1,'canvas count');
  const change=(name,n)=>{
    const slider=d.querySelector('input[name="'+name+'"]');
    slider.value=n;slider.dispatchEvent(new Event('input'));
  };
  d.querySelector('details').open=true;
  const [soft,club,punch]=d.querySelectorAll('details button');
  const scale=()=>+slot.style.getPropertyValue('--opal-impact');
  const pixels=()=>slot.querySelector('canvas').getContext('2d').getImageData(0,0,390,390).data.filter((x,i)=>i%4===3&&x>30).length;
  soft.click();deliver(55,45);await wait(60);
  const mild=scale(),low=pixels();
  punch.click();await wait(60);
  check(scale()>mild+.035&&pixels()>low*1.15,'punch boost');
  change('sensitivity',25);check(scale()<mild,'sensitivity');
  change('pulse',0);check(scale()===1,'zero pulse');
  change('waveHeight',0);check(slot.querySelector('canvas').hidden,'zero height');
  change('waveHeight',250);change('pulse',250);change('sensitivity',200);
  for(const size of [78,92,98]){
    change('size',size);deliver(100,100);await wait(65);
    check(scale()*size<=100.51&&scale()>1.02,'bounded scale');
    const g=slot.querySelector('canvas').getContext('2d');
    for(const box of [[0,0,390,1],[0,389,390,1],[0,0,1,390],[389,0,1,390]])
      check(!g.getImageData(...box).data.some(x=>x),'wave clipping');
  }
  deliver(0,0);await wait(65);check(scale()===1,'silent at maximum');
  change('size',92);club.click();deliver(70,50);await wait(90);
  check(d.scrollWidth<=d.clientWidth,'dialog width');
  check(club.getAttribute('aria-pressed')==='true','preset state');
  d.close();document.querySelector('#opal-equalizer button').click();await wait(80);
  const eq=d.querySelector('#opal-eq');
  check(d.dataset.view==='eq'&&!eq.hidden&&writes===0,'no writes on open');
  const sliders=eq.querySelectorAll('.eq-plot input[type=range]');
  check(sliders.length===6&&+sliders[0].value===-2&&!sliders[0].disabled,'read EQ');
  eq.querySelectorAll('button')[1].click();
  const mix=eq.querySelector('.eq-mix input'),on=eq.querySelector('input[type=checkbox]');
  const setMix=n=>{mix.value=n;mix.dispatchEvent(new Event('input'));mix.dispatchEvent(new Event('change'))};
  const readCurve=()=>preset.filters.map(f=>f.gain).join(',');
  check(nativeState&&mix.value==='65'&&readCurve()==='1,0.1,-0.5,0,0.1,0.3','gentle bass preset');
  on.click();check(!nativeState,'bypass');on.click();check(nativeState,'compare');
  setMix(100);check(readCurve()==='1.6,0.2,-0.8,0,0.2,0.4','full preset');
  setMix(0);check(!nativeState&&preset.filters.every(f=>f.gain===0),'true bypass');
  setMix(65);check(nativeState&&preset.filters[0].gain===1,'restore from zero');
  for(const b of eq.querySelectorAll('.eq-modes button')){
    b.click();setMix(100);check(preset.filters.every(f=>Math.abs(f.gain)<=1.6),'preset bound');
  }
  sliders[2].value=3.5;sliders[2].dispatchEvent(new Event('input'));
  await wait(100);check(preset.filters[2].gain===3.5,'slider');
  sliders[2].dispatchEvent(new MouseEvent('dblclick'));check(preset.filters[2].gain===0,'zero');
  d.querySelector('footer button').click();
  check(!nativeState&&preset.filters[0].gain===-2&&preset.filters[2].gain===0,'native undo');
  eq.querySelectorAll('button')[1].click();setMix(55);
  const count=writes;
  d.close();document.querySelector('#opal-equalizer button').click();await wait(100);
  check(writes===count&&mix.value==='55'&&preset.filters[0].gain===.9,'reopen with no changes');
  check(d.scrollWidth<=d.clientWidth,'EQ width');
  check(glass.join(',')==='transparent:true,acrylic,acrylic','no frame reset after navigation');
  return 'PASS deck';
})()
