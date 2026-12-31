// Lens for Spicetify. Only backdrop pixels enter the displacement filter.
(() => {
  if (document.getElementById('opal-style')) return;
  const style = document.createElement('style');
  style.id = 'opal-style';
  style.textContent = String.raw`:root {
  --opal-surface: 0.25;
  --opal-control: 0.45;
  --opal-radius: 24px;
  --opal-hue: 253;
  --opal-side: 0.25;
  --opal-input: 0.45;
  --opal-message: 0.06;
  --opal-art: 14px;
  --opal-info: 0.32;
  --opal-edge: 0.3;
}
/* Opal Glass / Spotify. The same base covers every gap, including the caption. */
html:root {
 --opal-base: radial-gradient(ellipse at 4% 12%,hsl(var(--opal-hue) 25% 35%),transparent 58%),linear-gradient(145deg,#191923,#172832);
 --opal-rim: inset 0 1px 1px #ffffff75,inset 1px 0 1px #daecff32,inset -1px -1px 1px #dcefff3d,inset 0 0 0 3px #ffffff05,0 6px 20px #02061729;
 --opal-panel: linear-gradient(132deg,hsl(var(--opal-hue) 85% 92% / .08),transparent 36%,transparent 77%,#d1eaff0b),rgba(8,10,19,var(--opal-surface));
 background:var(--opal-base)!important;
}
/* The Marketplace canvas otherwise covers DWM with a solid black WebGL layer. */
html:root body #lm-backdrop { display:none!important; }
/* Keep the CEF root clear. Put the adjustable tint on an inner layer only. */
html:root[data-opal="acrylic"],html:root[data-opal="acrylic"] body {
 background:transparent!important;
}
html:root[data-opal="acrylic"] body #main {
 background:linear-gradient(115deg,rgba(13,15,24,var(--opal-tint,.05)),rgba(8,12,22,calc(var(--opal-tint,.05) + .03)))!important;
}
html:root[data-opal] body #main .main-globalNav-searchInputText{
 color:#f5f6ff!important;
}
html:root[data-opal] body #main .main-globalNav-searchInputText::placeholder{
 color:#e7e9f4!important;
}
html:root body,html:root body #main,html:root body #main .Root,
html:root body #main :is(.Root__top-container,.Root__globalNav,.main-yourLibraryX-entryPoints,.main-nowPlayingView-container,.main-view-container__mh-footer-container,.Root__right-sidebar > div:first-child,.main-view-container__scroll-node) {
 background:transparent!important;
}
html body #main {
 --spice-subtext:#d5d9e3!important;
 --text-subdued:#d5d9e3!important;
}
html body #main :is(.Root__main-view,.main-yourLibraryX-library,.Root__right-sidebar:not(.Root__right-sidebar-collapsed)) {
 background:var(--opal-panel)!important;
 border-radius:var(--opal-radius)!important;
 box-shadow:var(--opal-rim)!important;
 border:none!important;
}
html body #main :is(.main-globalNav-searchInputText,.Root__now-playing-bar) {
 background:radial-gradient(ellipse 180px 45px at var(--shine,22%) 0%,#ffffff30,transparent),linear-gradient(168deg,#ffffff12,transparent 58%),rgba(12,14,24,var(--opal-control))!important;
 box-shadow:var(--opal-rim),0 10px 24px #02021738!important;
 backdrop-filter:blur(19px) saturate(155%) var(--lens-filter,brightness(1))!important;
 border-radius:60px!important;
 border:none!important;
}
html body #main .Root__now-playing-bar :is(footer,.main-nowPlayingBar-nowPlayingBar) {
 background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;
}
html body #main :is([data-testid="tracklist-row"],[data-encore-id="card"],[data-testid="now-playing-widget"]) {
 --text-subdued:#dddde9!important;--spice-subtext:#dddde9!important;
}
html body #main :is([data-testid="tracklist-row"],[data-encore-id="card"]) {
 border-radius:16px!important;
 transition:background-color .16s,box-shadow .16s;
}
html body #main :is([data-testid="tracklist-row"],[data-encore-id="card"]):hover {
 background-color:#dbe4ff18!important;box-shadow:inset 0 1px 1px #ffffff60,inset 0 0 0 1px #ffffff1a;
}
html body #main .Root__now-playing-bar {text-shadow:0 1px 3px #000b}
/* Keep the player compositor simple, especially during scrubbing. */
html body #main .Root__now-playing-bar{
 backdrop-filter:blur(11px) saturate(130%)!important;
 isolation:isolate;
}
html body #main .Root__now-playing-bar.opal-drag{
 backdrop-filter:none!important;background-color:#171927eb!important;transition:none!important;
}
/* Keep the original artwork, dimensions, play buttons and artist portraits. */
html body #main .Root__main-view :is(.main-cardImage-imageWrapper,.main-cardImage-image):not(.main-cardImage-circular):not(:has(.main-cardImage-circular)):not(.main-cardImage-circular *) {
 border-radius:var(--opal-art)!important;
}
html body #main .Root__main-view :is(.main-cardImage-imageWrapper,[data-encore-id="card"] [data-encore-id="image"]):not(.main-cardImage-circular):not(:has(.main-cardImage-circular)) {
 box-shadow:0 6px 16px #03061a50,0 1px 3px #03061a33!important;
 outline:1px solid rgba(255,255,255,var(--opal-edge));
 outline-offset:-1px;
 transition:box-shadow .22s ease,outline-color .22s ease;
}
html body #main .Root__main-view :is(.main-card-card,[data-encore-id="card"]):is(:hover,:focus-within) :is(.main-cardImage-imageWrapper,[data-encore-id="image"]) {
 box-shadow:0 9px 22px #04051966,0 0 18px hsl(var(--opal-hue) 85% 78% / .22)!important;
 outline-color:rgba(255,255,255,calc(var(--opal-edge) * 1.65));
}
html body #main .Root__right-sidebar .main-nowPlayingView-panel {
 --section-background-base:rgba(12,15,28,var(--opal-info));
 --section-border-radius:calc(var(--opal-art) + 4px);
}
html body #main .Root__right-sidebar .main-nowPlayingView-coverArtContainer:not(:has(video)) {
 border-radius:calc(var(--opal-art) + 4px)!important;
 outline:1px solid rgba(255,255,255,var(--opal-edge));
 outline-offset:-1px;
 box-shadow:0 10px 24px #02041555,0 0 26px hsl(var(--opal-hue) 85% 72% / .12)!important;
}
html body #main .Root__right-sidebar :is(.main-nowPlayingView-section,.main-nowPlayingView-aboutArtist):not(:has(video)) {
 border-radius:calc(var(--opal-art) + 4px)!important;
 background-color:rgba(12,15,28,var(--opal-info))!important;
 box-shadow:inset 0 1px 1px #ffffff38,0 4px 14px #02051b21!important;
 outline:1px solid #ffffff1f;
 outline-offset:-1px;
}
html body #main .Root__right-sidebar .main-nowPlayingView-aboutArtist:not(:has(video)) {
 overflow:clip;
 --section-background-base:transparent;
}
html body #main .Root__right-sidebar .main-nowPlayingView-sectionHeader {letter-spacing:-.02em}
@media(prefers-reduced-motion:reduce){
 html body #main :is(.main-cardImage-imageWrapper,[data-encore-id="image"],[data-encore-id="card"],[data-testid="tracklist-row"]){transition:none!important}
}
/* A record inside Spotify's existing cover slot. Keep links and menus stationary. */
html body #main .Root__right-sidebar [data-testid="cover-art-slot"].opal-disc:not(:has(video)),
html body #main .Root__right-sidebar .main-nowPlayingView-coverArtContainer.opal-disc:not(:has(video)){
 position:relative!important;isolation:isolate;
 border-radius:50%!important;outline:none!important;overflow:visible!important;
 background:radial-gradient(circle closest-side,hsl(var(--opal-hue) 65% 62% / .32) 80%,transparent 100%)!important;
 box-shadow:none!important;
}
.opal-disc>.main-nowPlayingView-coverArtVisualEnhancement{
 clip-path:circle(calc(var(--opal-diameter) / 2) at center)!important;
}
html body #main .Root__right-sidebar .opal-disc.opal-ambient::before{
 content:"";position:absolute;inset:-14%;pointer-events:none;z-index:-1;
 background:radial-gradient(circle closest-side,var(--opal-aura,hsl(var(--opal-hue) 92% 70%)) 54%,transparent 99%);
 opacity:calc(.29 + var(--opal-hit,0) * .54);transition:opacity 85ms linear;
}
html[data-opal-quality="eco"] body #main .Root__right-sidebar .opal-disc.opal-ambient::before{opacity:.27;transition:none}
html body #main .Root__right-sidebar .opal-disc>img.opal-outgoing{
 position:absolute!important;inset:calc((100% - var(--opal-diameter)) / 2)!important;
 width:var(--opal-diameter)!important;height:var(--opal-diameter)!important;
 z-index:4;pointer-events:none;border-radius:50%!important;object-fit:cover!important
}
@media(prefers-reduced-motion:reduce){
 html body #main .Root__right-sidebar .opal-disc.opal-ambient::before{opacity:.28;transition:none}
}
.opal-disc>.main-nowPlayingView-coverArtVisualEnhancement,
html body #main .Root__right-sidebar .opal-disc::after{
 scale:var(--opal-impact,1);transform-origin:center;transition:scale 34ms linear;
}
#opal-settings header small{font:500 12px "Segoe UI",sans-serif;color:#d4d1e4;letter-spacing:0;margin-left:auto}
#opal-settings header small[data-live=true]{color:#a7fce0}
#opal-settings header small[data-live=true]::before{content:"● ";font-size:10px}
@keyframes opal-revolve{to{rotate:1turn}}
html body #main .Root__right-sidebar .opal-disc :is(img[data-testid="cover-art-image"],.main-nowPlayingView-coverArtVisualEnhancement img){
 border-radius:50%!important;object-fit:cover!important;transform-origin:center;
 scale:calc(var(--opal-scale, .92) + .002);
 animation:opal-revolve var(--opal-period) linear infinite paused!important;
}
html body #main .Root__right-sidebar .opal-disc.opal-turn :is(img[data-testid="cover-art-image"],.main-nowPlayingView-coverArtVisualEnhancement img){
 animation-play-state:running!important;
}
html body #main .Root__right-sidebar .opal-disc::after{
 content:"";pointer-events:none;position:absolute;inset:calc((100% - var(--opal-diameter)) / 2);
 border-radius:50%;z-index:2;
 background:radial-gradient(circle closest-side,transparent 94%,#10102244 99%,#fff5 100%),
 conic-gradient(from 25deg,transparent 0deg,#fff2 32deg,transparent 59deg 174deg,#fff2 209deg,transparent 245deg);
 box-shadow:inset 0 0 0 1px #ffffff94,inset 0 0 0 4px #130e252b,0 6px 19px #03020b57;
}
html body #main .Root__right-sidebar .opal-disc>.opal-wave{
 pointer-events:none;position:absolute;inset:-2%;width:104%;height:104%;max-width:none;z-index:3;
}
html:has(#opal-opener) .spicetify-topbar-button:has(> button[aria-label^="LiquidMusic" i]) {display:none!important}
/* Single glass layer. Keep refraction and blur off the moving parts. */
html[data-opal-quality] body #main .Root__now-playing-bar :is(.main-nowPlayingBar-container,.progress-bar__slider,.volume-bar__slider-container),
html[data-opal-quality] body #main .main-globalNav-searchInputContainer::before{
 backdrop-filter:none!important;
}
html[data-opal-quality] body #main .Root__now-playing-bar .progress-bar__slider{
 scale:1!important;transition:none!important;
}
html[data-opal-quality="balanced"] body #main .main-globalNav-searchInputText{
 backdrop-filter:blur(8px) saturate(125%)!important;
}
html[data-opal-quality="balanced"] body #main .Root__now-playing-bar:not(.opal-drag){
 backdrop-filter:blur(7px) saturate(120%)!important;
}
html[data-opal-quality="eco"] body #main :is(.Root__now-playing-bar,.Root__nav-bar,.main-globalNav-searchInputText,.main-globalNav-historyButtons,.main-globalNav-link-icon,.custom-navlinks-scrollable_container),
html[data-opal-quality].opal-scroll body #main .Root__now-playing-bar:not(.opal-drag){
 backdrop-filter:none!important;
}
html[data-opal-quality="eco"] body #main .Root__now-playing-bar:not(.opal-drag),
html[data-opal-quality].opal-scroll body #main .Root__now-playing-bar:not(.opal-drag){
 background-color:rgba(15,18,31,.65)!important;
}
html[data-opal-quality]:not([data-opal-quality="full"]) body #main .Root__right-sidebar .opal-disc>.main-nowPlayingView-coverArtVisualEnhancement{
 transition:none!important;
}
html[data-opal-quality]:not([data-opal-quality="full"]) body #main .Root__right-sidebar .opal-disc::after{transition:none!important}
html[data-opal-quality] body #main .Root__right-sidebar .opal-disc>.opal-wave{contain:strict}
html[data-opal-quality] body #main .Root__right-sidebar .opal-turn>.main-nowPlayingView-coverArtVisualEnhancement{will-change:scale}
html[data-opal-quality="eco"] body #main :is([data-encore-id="card"],[data-testid="tracklist-row"],.main-cardImage-imageWrapper){
 transition:none!important;box-shadow:none!important;
}
#opal-opener button{display:grid;place-items:center}
#opal-opener button:hover svg{filter:drop-shadow(0 0 5px #b9b1ffbb)}
body #opal-settings{
 position:fixed;margin:0;inset:auto;width:min(392px,calc(100vw - 20px));max-height:calc(100vh - 24px);
 box-sizing:border-box;overflow:auto;padding:20px 21px;color:#faf9ff;
 background:linear-gradient(142deg,hsl(var(--opal-hue) 58% 72% / .17), transparent 49%),#10121cee;
 border:1px solid #fff3;border-radius:25px;box-shadow:var(--opal-rim),0 20px 55px #0006;
 font:14px/1.35 "Segoe UI",sans-serif;color-scheme:dark;--jewel:hsl(var(--opal-hue) 93% 82%);
 -webkit-app-region:no-drag;backdrop-filter:blur(25px) saturate(150%);
}
#opal-settings::backdrop{background:#080b181e}
#opal-settings :is(header,footer,label){display:flex;align-items:center;gap:10px;justify-content:space-between}
#opal-settings :is(header,footer){height:auto;min-height:0;margin:0;padding:0;position:static;background:none}
#opal-settings header{font-size:20px;letter-spacing:-.6px;margin-bottom:12px}
#opal-settings label{min-height:39px;font-size:14px;cursor:pointer}
#opal-settings label:has(input:disabled){opacity:.42}
#opal-settings label span{margin-right:auto}
#opal-settings input{accent-color:var(--jewel);cursor:pointer;margin:0}
#opal-settings input[type=range]{width:32%;min-width:60px}
#opal-settings input[type=checkbox]{appearance:none;width:38px;height:22px;border-radius:20px;background:#ffffff24;padding:3px}
#opal-settings input[type=checkbox]::before{content:"";display:block;width:16px;height:16px;background:white;border-radius:50%;box-shadow:0 1px 5px #0005}
#opal-settings input:checked{background:var(--jewel)}
#opal-settings input:checked::before{translate:16px 0;background:#201e2e}
#opal-settings output{font-variant-numeric:tabular-nums;width:42px;text-align:right;color:var(--jewel);white-space:nowrap}
#opal-settings hr{border:0;border-top:1px solid #ffffff20;margin:10px 0}
#opal-settings footer{margin-top:17px}
#opal-settings button{font:600 14px "Segoe UI",sans-serif;background:#fff1;border:none;color:white;padding:9px 16px;border-radius:21px;cursor:pointer}
#opal-settings header button{font-size:20px;padding:0;width:32px;height:32px}
#opal-settings footer button:last-child{background:var(--jewel);color:#171522}
#opal-settings button:hover{filter:brightness(1.16)}
#opal-settings .opal-quality{margin-top:12px;padding:13px;border-radius:17px;background:#ffffff0b;box-shadow:inset 0 1px 1px #fff3}
#opal-settings .opal-quality strong{font:600 14px "Segoe UI",sans-serif}
#opal-settings .opal-quality div{display:flex;gap:4px;padding:3px;background:#09091961;border-radius:14px;margin:9px 0}
#opal-settings .opal-quality button{flex:1;min-width:0;background:transparent;border-radius:11px;padding:7px 2px;font-size:13px}
#opal-settings .opal-quality button[aria-pressed=true]{color:#171525;background:var(--jewel);box-shadow:inset 0 1px 2px #fff8,0 2px 6px #0003}
#opal-settings .opal-quality small{display:block;color:#d4d1e4;font:12px/1.45 "Segoe UI",sans-serif;min-height:35px}
#opal-settings details{border-radius:16px;background:#ffffff09;box-shadow:inset 0 1px 1px #fff2;margin-top:8px;padding:0 12px}
#opal-settings summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;min-height:42px;font-weight:600}
#opal-settings summary::after{content:"";width:6px;height:6px;transform:rotate(45deg);border:solid var(--jewel);border-width:0 1.5px 1.5px 0;margin:-3px 4px 0 2px}
#opal-settings details[open] summary::after{transform:rotate(225deg);margin-top:3px}
#opal-settings summary small{color:var(--jewel);font-weight:500;font-size:12px;margin-left:auto}
#opal-settings details[open]{padding-bottom:7px}
#opal-settings details div{display:flex;gap:6px;margin:2px 0 8px}
#opal-settings details button{flex:1;padding:7px 3px;font-size:13px}
#opal-settings details button[aria-pressed=true]{color:#14141e;background:var(--jewel)}
#opal-settings details button:disabled{opacity:.42}
#opal-settings details label{font-size:13px;min-height:34px}
#opal-settings details label span{line-height:1.15}
@media(max-height:720px){
 #opal-settings{padding-block:14px}
 #opal-settings label{min-height:32px}
 #opal-settings footer{margin-top:9px}
 #opal-settings header{margin-bottom:5px}
}
#opal-settings [hidden]{display:none!important}
#opal-settings[data-view=waves]{--jewel:#ffabc5}
#opal-settings[data-view=eq]{--jewel:#8deddd;width:min(428px,calc(100vw - 20px))}
:is(#opal-waves,#opal-equalizer){display:grid;place-items:center;flex-shrink:0}
:is(#opal-waves,#opal-equalizer) button{
 display:grid!important;place-items:center;border-radius:50%!important;
 box-shadow:inset 0 1px 1px #fff3,inset 0 0 0 1px #ffffff18!important;
}
#opal-waves button{background-color:#ff8baa13!important}
#opal-equalizer button{background-color:#75ecda13!important}
:is(#opal-waves,#opal-equalizer) button:hover{filter:brightness(1.3)}
#opal-settings #opal-eq{display:block;width:100%;margin:0;padding:0}
#opal-settings .eq-modes{display:flex;gap:6px;margin:10px 0 16px}
#opal-settings .eq-modes button{flex:1;padding:8px 0;font-size:13px;min-width:0}
#opal-settings #opal-eq .eq-mix{margin:0 0 9px;min-height:32px}
#opal-settings #opal-eq .eq-mix input{width:48%}
#opal-settings #opal-eq .eq-mix span{font-size:13px}
#opal-settings .eq-modes [aria-pressed=true]{color:#102422;background:var(--jewel)}
#opal-settings .eq-plot{
 position:relative;display:grid;grid-template-columns:repeat(6,1fr);gap:0;isolation:isolate;
 background:#080d1890;border-radius:16px;box-shadow:inset 0 0 0 1px #fff1;margin-bottom:12px;
}
#opal-settings .eq-plot canvas{position:absolute;inset:33px 0 auto;width:100%;height:150px;pointer-events:none;z-index:-1}
#opal-settings .eq-plot::before{content:"";position:absolute;inset:108px 5% auto;height:1px;background:#ffffff25;box-shadow:0 -65px #fff1,0 65px #fff1;z-index:-1}
#opal-settings .eq-plot label{display:grid;justify-items:center;justify-content:center;gap:0;grid-template-rows:33px 150px 33px;min-width:0}
#opal-settings .eq-plot output{width:auto;text-align:center;font-size:12px}
#opal-settings .eq-plot b{font-weight:600;font-size:12px;color:#edf0f9}
#opal-settings .eq-plot input[type=range]{
 writing-mode:vertical-lr;direction:rtl;appearance:none;width:32px;min-width:0;height:150px;background:transparent;
}
#opal-settings .eq-plot input::-webkit-slider-runnable-track{width:3px;background:#ffffff30;border-radius:12px}
#opal-settings .eq-plot input::-webkit-slider-thumb{
 appearance:none;height:17px;width:17px;margin-left:-7px;border-radius:50%;background:var(--jewel);
 box-shadow:inset 0 1px 2px #fff,0 0 0 3px #162834,0 0 12px #80ffe866;
}
#opal-settings #opal-eq small{display:block;font:12px/1.5 "Segoe UI",sans-serif;color:#c0c5d6;text-align:center}
#opal-settings button:disabled{opacity:.52}
`;
  document.head.append(style);
  // Keep the entire surface opaque until the window compositor is ready.
  const page = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = true;
  let attempts = 0;
  function material(){
    try {
      let api;
      for (const name of ['cancelEsperantoCall', 'cancelCosmosRequest']) {
        try { api = window[name]?.('ctewh'); } catch { continue; }
        if (typeof api?.setBackdrop === 'function') break;
      }
      if (api?.setBackdrop) {
        const info = api.query();
        if (info?.isDwmEnabled && info.options?.transparentrendering && info.hwAccelerated!==false) {
          // CTE's setTransparent already extends the entire frame. Calling
          // extendFrame after it turns native frame painting back on.
          if(!info.options.showframe&&typeof api.setTransparent==='function'){
            api.setTransparent(true);
          }else api.extendFrame?.(-1,-1,-1,-1);
          api.setBackdrop('acrylic');
          page.dataset.opal='acrylic';
          // A first navigation can reset the material. Never reset the frame here.
          setTimeout(()=>{try{api.setBackdrop('acrylic')}catch{}},1600);
          return;
        }
      }
    } catch (e) { if (!attempts) console.warn('Opal window material:',e); }
    if (++attempts < 12) setTimeout(material, 650);
    else page.dataset.opal='fallback';
  }
  material();
  // The Opal controls are independent of the optional refraction effect.
  function startDeck() {
    const api=window.Spicetify, player=api?.Player;
    if(!api?.Topbar?.Button || !player?.addEventListener || !document.body) {
      setTimeout(startDeck,500);
      return;
    }
    const key='opal-glass.deck.v1';
    const base=getComputedStyle(page);
    const defaults={tint:5,quality:effects?1:0,disc:true,spin:!reduced.matches,waves:!reduced.matches,glow:true,swap:!reduced.matches,size:92,period:20,
      pulse:reduced.matches?0:135,waveHeight:135,sensitivity:110,
      panel:Math.round(100-100*Number(base.getPropertyValue('--opal-surface'))),
      controls:Math.round(100-100*Number(base.getPropertyValue('--opal-control'))),
      hue:Number(base.getPropertyValue('--opal-hue'))};
    const ranges={tint:[0,45],quality:[0,2],pulse:[0,250],waveHeight:[0,250],sensitivity:[25,200],size:[78,98],period:[6,60],panel:[0,95],controls:[0,95],hue:[0,360]};
    const prefs={...defaults};
    try {
      const saved=JSON.parse(localStorage.getItem(key)||'{}');
      for(const [k,v] of Object.entries(saved)){
        if(!Object.hasOwn(defaults,k))continue;
        if(ranges[k] ? Number.isInteger(v)&&v>=ranges[k][0]&&v<=ranges[k][1] : typeof v==='boolean') prefs[k]=v;
      }
    }catch{}
    let slot,canvas,ctx,raf=0,visible=false,playing=false,track='',beats=[],segments=[];
    let feed=null,active=false,lastSignal=-Infinity,retryAfter=0,mode='',fallback=0,dragging=false,ink;
    const levels=new Float32Array(32),smooth=new Float32Array(32);
    let impact=1,lastBass=0,lastSound=-Infinity,connectedAt=0,failures=0;
    let lastFrame=-Infinity,queuedBass=0,stopped=true,dirty=false,saveTimer=0;
    let watchdog=0,offlineTimer=0,interactionTimer=0,pausedByScroll=false;
    const qualityNames=['eco','balanced','full'];
    function setQuality(){
      const name=qualityNames[prefs.quality];
      if(page.dataset.opalQuality!==name){
        page.dataset.opalQuality=name;
        page.dispatchEvent(new Event('opal-quality'));
      }
      // The Marketplace background is covered by the native glass. Stop its
      // hidden animation via the theme API, preserving the choice for Full.
      try{
        const lm=window.LiquidMusic;
        if(typeof lm?.background!=='function')return;
        const bg=localStorage.getItem('lm-background');
        const previous=localStorage.getItem('opal.glass.originalBackground');
        if(name!=='full'&&['animated','static'].includes(bg)){
          localStorage.setItem('opal.glass.originalBackground',bg);
          lm.background('classic');
        }else if(name==='full'&&['animated','static'].includes(previous)){
          if(bg==='classic')lm.background(previous);
          localStorage.removeItem('opal.glass.originalBackground');
        }
      }catch{}
    }
    const observe=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.target===slot){
        visible=entry.isIntersecting;
        if(visible){coverChanged();paint(true)}
      }
      refresh();
    });
    const resize=new ResizeObserver(()=>{if(visible&&!document.hidden)paint(true)});
    // Four mirrored arcs. Bass towards the diagonals where the ring has more room.
    const bars=Array.from({length:144},(_,i)=>{
      const a=i*Math.PI/72, f=Math.abs((i%36)-18)/18;
      const band=f*31;
      const x=Math.cos(a),y=Math.sin(a);
      return {x,y,j:Math.floor(band),mix:band%1,limit:Math.min(1.235,1.021/Math.max(Math.abs(x),Math.abs(y)))};
    });
    function status(kind){
      if(mode===kind)return;
      mode=kind;
      signal.textContent=({live:tr('Live · Spotify','Звук Spotify'),silent:tr('No signal','Нет сигнала'),metadata:tr('Track analysis','Разметка трека'),
        quiet:tr('Waiting for sound','Ждём звук'),off:tr('Paused','Пауза')})[kind];
      signal.dataset.live=String(kind==='live');
    }
    function clearLevels(){
      levels.fill(0);smooth.fill(0);
      lastBass=queuedBass=0;impact=1;lastFrame=-Infinity;dirty=false;
      slot?.style.removeProperty('--opal-impact');
      slot?.style.removeProperty('--opal-hit');
    }
    function setImpact(bass){
      lastBass=bass;
      // Sensitivity lifts softer attacks without turning silence into movement.
      // Bound the disc by the available space, even with all sliders at maximum.
      const attack=Math.pow(Math.min(1,Math.max(0,bass)),100/prefs.sensitivity);
      if(prefs.glow&&prefs.quality!==0)slot.style.setProperty('--opal-hit',String(Math.round(attack*24)/24));
      const travel=Math.min(.046*prefs.pulse/100,100.5/prefs.size-1);
      const next=1+travel*attack;
      if(Math.abs(next-impact)<.00025&&next!==1)return;
      impact=next;
      const formatted=impact.toFixed(4);
      if(slot.style.getPropertyValue('--opal-impact')!==formatted)slot.style.setProperty('--opal-impact',formatted);
    }
    function update(bass){
      if(!active||!slot||dragging||pausedByScroll)return;
      queuedBass=Math.max(queuedBass,bass);
      if(!raf)raf=requestAnimationFrame(frame);
    }
    function frame(now){
      raf=0;
      if(!active||dragging||pausedByScroll||!slot)return;
      const interval=[63,30,0][prefs.quality];
      if(now-lastFrame<interval){raf=requestAnimationFrame(frame);return}
      lastFrame=now;
      const oldImpact=impact;
      setImpact(queuedBass);queuedBass=0;
      if(!prefs.waves||!prefs.waveHeight)return;
      let changed=dirty;
      for(let i=0;i<32;i++){
        const d=levels[i]-smooth[i];
        if(Math.abs(d)<.003)continue;
        changed=true;
        smooth[i]+=d*(d>0?.81:.31);
      }
      if(changed||oldImpact!==impact)paint();
      dirty=false;
    }
    function connect(){
      if(feed||performance.now()<retryAfter||!window.EventSource)return;
      try{
        const stream=new EventSource('http://127.0.0.1:48763/opal/v1');
        feed=stream;connectedAt=performance.now();lastSound=-Infinity;
        stream.onmessage=event=>{
          if(!active||feed!==stream||event.data.length>150)return;
          if(dragging||pausedByScroll){lastSignal=performance.now();return}
          let data;
          try{data=JSON.parse(event.data)}catch{return}
          if(!Array.isArray(data)||data.length!==33||!data.every(n=>Number.isInteger(n)&&n>=0&&n<=100))return;
          lastSignal=performance.now();failures=0;
          if(offlineTimer){clearTimeout(offlineTimer);offlineTimer=0}
          if(fallback){clearInterval(fallback);fallback=0}
          if(data.some(x=>x>0))lastSound=lastSignal;
          status(lastSignal-lastSound<650?'live':'silent');
          for(let i=0;i<32;i++)levels[i]=data[i+1]*.01;
          update(data[0]*.01);
        };
        stream.onerror=()=>{
          stream.close();
          if(feed!==stream)return;
          feed=null;retryAfter=performance.now()+Math.min(30000,1200*2**Math.min(5,failures++));
          offline();
        };
      }catch{retryAfter=performance.now()+8000}
    }
    function offline(){
      if(!active||performance.now()-lastSignal<550)return;
      timing();
      if(!beats.length&&!segments.length){
        if(mode!=='quiet'){status('quiet');clearLevels();paint()}
        return;
      }
      if(fallback)return;
      status('metadata');
      fallback=setInterval(()=>{
        if(!active||dragging||pausedByScroll)return;
        let t;
        try{t=player.getProgress()/1000}catch{return}
        const b=latest(beats,t),seg=latest(segments,t);
        const hit=b?Math.exp(-14*(t-b.start))*Math.min(1,b.confidence??.5):0;
        const energy=seg?Math.max(0,Math.min(1,1+(seg.loudness_max??-60)/40)):0;
        for(let i=0;i<32;i++)levels[i]=Math.min(1,(seg?.pitches?.[i%12]??0)*energy+hit*.3);
        update(hit*.7);
      },prefs.quality===0?80:50);
    }
    function latest(list,t){
      let a=0,b=list.length;
      while(a<b){const m=(a+b)>>1;if(list[m].start<=t)a=m+1;else b=m}
      return list[a-1];
    }
    function timing(){
      const uri=player.data?.item?.uri||'';
      if(uri===track)return;
      track=uri;beats=[];segments=[];
      if(!uri.startsWith('spotify:track:')||!api.getAudioData)return;
      // Timing metadata only. No microphone or system audio capture.
      Promise.resolve().then(()=>api.getAudioData(uri)).then(data=>{
        if(uri!==track)return;
        if(Array.isArray(data?.beats))beats=data.beats;
        if(Array.isArray(data?.segments))segments=data.segments;
        if(active&&performance.now()-lastSignal>550)offline();
      }).catch(()=>{});
    }
    function paint(still=false){
      if(!slot||!canvas||!ctx||!prefs.waves||!prefs.waveHeight||document.hidden)return;
      if(still){
        const w=Math.min([360,540,900][prefs.quality],Math.round(slot.clientWidth*Math.min(devicePixelRatio,2)));
        if(!w)return;
        if(canvas.width!==w)canvas.width=canvas.height=w;
      }
      const half=canvas.width/2,r=prefs.size*.01*impact;
      ctx.setTransform(half/1.04,0,0,half/1.04,half,half);
      ctx.clearRect(-1.05,-1.05,2.1,2.1);
      if(!ink||still){
        ink=ctx.createLinearGradient(-.9,-.35,.9,.35);
        ink.addColorStop(0,'hsl('+((prefs.hue+305)%360)+' 95% 78%)');
        ink.addColorStop(.46,'#fff9ff');
        ink.addColorStop(1,'hsl('+((prefs.hue+34)%360)+' 100% 80%)');
      }
      ctx.strokeStyle=ink;ctx.lineWidth=.014;ctx.lineCap='round';
      ctx.beginPath();
      const start=r+.011;
      const gain=prefs.waveHeight*.01;
      const contrast=2**((135-prefs.waveHeight)/150);
      for(let i=0;i<bars.length;i+=prefs.quality===0?2:1){
        const {x,y,j,mix,limit}=bars[i];
        const value=smooth[j]*(1-mix)+smooth[Math.min(31,j+1)]*mix;
        const height=Math.min(1,gain*.78*Math.pow(value,contrast));
        const end=start+.003+Math.min(.25,limit-start-.003)*height;
        ctx.moveTo(start*x,start*y);ctx.lineTo(end*x,end*y);
      }
      ctx.stroke();
    }
    function refresh(){
      try {playing=!!player.isPlaying()}catch{playing=false}
      const moving=!!slot&&visible&&!document.hidden&&playing;
      slot?.classList.toggle('opal-turn',moving&&prefs.spin&&!dragging&&!pausedByScroll);
      active=!!(moving&&((prefs.waves&&prefs.waveHeight)||prefs.pulse||(prefs.glow&&prefs.quality&&!reduced.matches)));
      if(active){
        stopped=false;
        if(feed&&performance.now()-Math.max(connectedAt,lastSignal)>3500){
          feed.close();feed=null;
        }
        connect();
        if(performance.now()-lastSignal>550&&!offlineTimer){
          if(feed&&performance.now()-connectedAt<600){
            offlineTimer=setTimeout(()=>{offlineTimer=0;offline()},650);
          }else offline();
        }
      }else{
        if(stopped&&mode==='off')return;
        stopped=true;clearTimeout(offlineTimer);offlineTimer=0;
        feed?.close();feed=null;lastSignal=-Infinity;
        clearInterval(fallback);fallback=0;
        cancelAnimationFrame(raf);raf=0;
        clearLevels();status('off');
        if(visible&&!document.hidden)paint(true);
      }
    }
    let artwork='',artRev=0,oldRecord,incoming,coverTimer;
    function finishSwap(){
      oldRecord?.remove();oldRecord=null;
      incoming?.cancel();incoming=null;
    }
    function sampleArt(src,pic,rev){
      function sample(image){
        if(rev!==artRev||!slot||!prefs.glow)return;
        const c=document.createElement('canvas');c.width=c.height=14;
        const g=c.getContext('2d');g.drawImage(image,0,0,14,14);
        const p=g.getImageData(0,0,14,14).data;
        let r=0,b=0,y=0,sum=0;
        for(let i=0;i<p.length;i+=4){
          const hi=Math.max(p[i],p[i+1],p[i+2]),lo=Math.min(p[i],p[i+1],p[i+2]);
          const w=(hi-lo)**2*p[i+3];
          r+=p[i]*w;y+=p[i+1]*w;b+=p[i+2]*w;sum+=w;
        }
        if(sum>50000)slot.style.setProperty('--opal-aura','rgb('+[r,y,b].map(n=>Math.round(30+.87*n/sum)).join(' ')+')');
      }
      try{sample(pic)}catch{
        if(!/^https:\/\/(?:i\.scdn\.co|image-cdn-[\w-]+\.spotifycdn\.com)\//i.test(src))return;
        const clean=new Image();clean.crossOrigin='anonymous';clean.referrerPolicy='no-referrer';
        clean.onload=()=>{try{sample(clean)}catch{}};clean.src=src;
      }
    }
    function coverChanged(){
      if(!slot||!visible||document.hidden)return;
      const pic=slot.querySelector('img:not(.opal-outgoing)');
      if(!pic?.complete||!pic.naturalWidth)return;
      const src=pic.currentSrc||pic.src;
      if(!src||src===artwork)return;
      const previous=artwork;artwork=src;const rev=++artRev;
      finishSwap();
      slot.style.removeProperty('--opal-aura');
      if(prefs.glow)sampleArt(src,pic,rev);
      if(!previous||!prefs.swap||!prefs.quality||reduced.matches||dragging||pausedByScroll)return;
      const layer=pic.closest('.main-nowPlayingView-coverArtVisualEnhancement')||pic;
      const ghost=document.createElement('img');ghost.className='opal-outgoing';
      ghost.alt='';ghost.setAttribute('aria-hidden','true');ghost.src=previous;
      slot.append(ghost);oldRecord=ghost;
      const out=ghost.animate([{transform:'translateX(0) scale(1)',opacity:1},{transform:'translateX(-22%) scale(.83) rotate(-16deg)',opacity:0}],{duration:320,easing:'ease-out',fill:'forwards'});
      out.onfinish=out.oncancel=()=>{ghost.remove();if(oldRecord===ghost)oldRecord=null};
      incoming=layer.animate([{translate:'19% 0',opacity:0},{translate:'0 0',opacity:1}],{duration:400,easing:'cubic-bezier(.16,.76,.32,1)'});
    }
    function onCoverLoad(e){if(e.target.tagName==='IMG'&&!e.target.classList.contains('opal-outgoing'))coverChanged()}
    function mount(){
      const side=prefs.disc&&document.querySelector('.Root__right-sidebar');
      const next=side?side.querySelector(':is([data-testid="cover-art-slot"],.main-nowPlayingView-coverArtContainer):has(img):not(:has(video))'):null;
      if(slot!==next||slot&&!canvas?.isConnected){
        finishSwap();artRev++;
        slot?.removeEventListener('load',onCoverLoad,true);
        slot?.classList.remove('opal-ambient');slot?.style.removeProperty('--opal-aura');
        observe.disconnect();resize.disconnect();
        clearLevels();ink=null;slot?.classList.remove('opal-disc','opal-turn');canvas?.remove();
        visible=false;slot=next;canvas=ctx=null;
        if(slot){
          slot.classList.add('opal-disc');
          slot.addEventListener('load',onCoverLoad,true);
          canvas=document.createElement('canvas');
          canvas.className='opal-wave';canvas.setAttribute('aria-hidden','true');
          slot.append(canvas);ctx=canvas.getContext('2d');
          observe.observe(slot);resize.observe(slot);dirty=true;
        }
      }
      slot?.classList.toggle('opal-ambient',prefs.glow);
      if(slot&&visible&&!document.hidden)coverChanged();
      if(canvas)canvas.hidden=!prefs.waves||!prefs.waveHeight;
      refresh();
    }
    function savePrefs(){
      clearTimeout(saveTimer);
      saveTimer=setTimeout(flushPrefs,150);
    }
    function flushPrefs(){
      clearTimeout(saveTimer);saveTimer=0;
      try{
        localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(prefs).filter(([k,v])=>v!==defaults[k]))));
      }catch{}
    }
    function applyResponse(){
      savePrefs();
      if(!slot)return;
      if(canvas)canvas.hidden=!prefs.waves||!prefs.waveHeight;
      refresh();setImpact(lastBass);paint(true);
    }
    function apply(save){
      setQuality();
      for(const [name,value] of Object.entries({
        diameter:prefs.size+'%',scale:prefs.size/100,period:prefs.period+'s',hue:prefs.hue,
        surface:((100-prefs.panel)/100).toFixed(2),control:((100-prefs.controls)/100).toFixed(2),tint:(prefs.tint/100).toFixed(2)
      }))if(page.style.getPropertyValue('--opal-'+name)!==String(value))page.style.setProperty('--opal-'+name,value);
      if(save)savePrefs();
      if(slot)setImpact(lastBass);
      mount();paint(true);
    }
    const ru=navigator.language.startsWith('ru')||document.documentElement.lang.startsWith('ru');
    const tr=(en,rus)=>ru?rus:en;
    const dialog=document.createElement('dialog');
    dialog.id='opal-settings';dialog.setAttribute('aria-label','Opal Glass');
    document.body.append(dialog);
    function node(tag,parent,txt){
      const el=document.createElement(tag);parent.append(el);if(txt)el.textContent=txt;return el;
    }
    const head=node('header',dialog);
    const heading=node('strong',head,'Opal Glass');
    const signal=node('small',head);
    const close=node('button',head,'×');close.onclick=()=>dialog.close();
    close.setAttribute('aria-label',tr('Close','Закрыть'));
    const inputs={},modes=[];
    const waveKeys=['disc','spin','waves','size','period','waveHeight','pulse','sensitivity','glow','swap'];
    function draw(){
      qualityButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===prefs.quality)));
      qualityNote.textContent=[
        tr('Lighter glass and fewer waves. Rotation and bass stay on.','Лёгкое стекло и меньше волн. Вращение и бас остаются.'),
        tr('Full wave ring. Effects rest while you scroll or seek.','Полное кольцо волн. Эффекты на паузе при прокрутке и перемотке.'),
        tr('High resolution waves and refractive search glass.','Волны высокого разрешения и преломление в поиске.')
      ][prefs.quality];
      for(const [k,{input,out,unit}] of Object.entries(inputs)){
        if(out){input.value=prefs[k];out.textContent=prefs[k]+unit}
        else input.checked=prefs[k];
        input.disabled=(!prefs.disc&&['size','spin','period','waves','pulse','waveHeight','sensitivity','glow','swap'].includes(k))||
          (!prefs.spin&&k==='period')||(!prefs.waves&&k==='waveHeight')||(!prefs.pulse&&k==='sensitivity');
      }
      modeName.textContent=tr('Custom','Вручную');
      for(const {button,values} of modes){
        const selected=Object.entries(values).every(([k,v])=>prefs[k]===v);
        button.disabled=!prefs.disc;
        button.setAttribute('aria-pressed',String(selected));
        if(selected)modeName.textContent=button.textContent;
      }
    }
    function row(k,label,unit,parent=dialog){
      const el=node('label',parent);node('span',el,label);
      const input=node('input',el);
      input.name=k;
      let out;
      if(ranges[k]){
        input.type='range';[input.min,input.max]=ranges[k];out=node('output',el);
      }else input.type='checkbox';
      inputs[k]={input,out,unit};
      if(parent===dialog)el.dataset.group=waveKeys.includes(k)?'waves':'glass';
      input.oninput=()=>{
        prefs[k]=out?+input.value:input.checked;
        if(k==='glow'||k==='disc')artwork='';
        if(k==='swap'&&!prefs.swap)finishSwap();
        if(['panel','controls','hue','tint'].includes(k)){
          const value=k==='hue'?prefs.hue:((k==='tint'?prefs.tint:100-prefs[k])/100).toFixed(2);
          page.style.setProperty('--opal-'+({panel:'surface',controls:'control',hue:'hue',tint:'tint'})[k],value);
          if(k==='hue'){ink=null;dirty=true;if(visible&&!active)paint()}
          savePrefs();
        }else if(parent===dialog)apply(true);else applyResponse();
        draw();
      };
    }
    row('disc',tr('Record cover','Обложка-диск'));
    row('spin',tr('Rotation','Вращение'));
    row('waves',tr('Wave ring','Волны по краю'));
    row('size',tr('Disc size','Размер диска'),'%');
    row('period',tr('One turn','Один оборот'),tr(' s',' с'));
    const reaction=node('details',dialog);
    const summary=node('summary',reaction,tr('Waves & bass','Волны и бас'));
    const modeName=node('small',summary);
    const choices=node('div',reaction);
    for(const [name,waveHeight,pulse,sensitivity] of [
      [tr('Soft','Мягко'),75,55,80],
      [tr('Club','Клуб'),135,135,110],
      [tr('Punch','Удар'),190,230,145]
    ]){
      const button=node('button',choices,name);
      const values={waveHeight,pulse,sensitivity};
      modes.push({button,values});
      button.onclick=()=>{Object.assign(prefs,values);applyResponse();draw()};
    }
    row('waveHeight',tr('Wave height','Высота волн'),'%',reaction);
    row('pulse',tr('Bass pulse','Сила удара'),'%',reaction);
    row('sensitivity',tr('Bass sensitivity','Чувствительность'),'%',reaction);
    reaction.dataset.group='waves';
    row('glow',tr('Ambient glow','Свечение обложки'));
    row('swap',tr('Record transition','Смена пластинки'));
    row('panel',tr('Panel transparency','Прозрачность фона'),'%');
    row('controls',tr('Player transparency','Прозрачность плеера'),'%');
    row('tint',tr('Glass tint','Затемнение стекла'),'%');
    row('hue',tr('Accent hue','Цвет бликов'),'°');
    const qualityBox=node('section',dialog);
    qualityBox.className='opal-quality';qualityBox.dataset.group='glass';
    node('strong',qualityBox,tr('Performance','Производительность'));
    const qualityList=node('div',qualityBox);
    const qualityButtons=[tr('Eco','Экономия'),tr('Balanced','Баланс'),tr('Full','Максимум')].map((name,i)=>{
      const b=node('button',qualityList,name);
      b.onclick=()=>{
        if(prefs.quality===i)return;
        prefs.quality=i;clearInterval(fallback);fallback=0;
        apply(true);draw();
      };
      return b;
    });
    const qualityNote=node('small',qualityBox);
    const eqPanel=node('section',dialog);
    eqPanel.id='opal-eq';eqPanel.dataset.group='eq';
    const eqToggle=node('label',eqPanel);
    node('span',eqToggle,tr('Enable equalizer','Включить эквалайзер'));
    const enabled=node('input',eqToggle);enabled.type='checkbox';
    const eqModes=node('div',eqPanel);eqModes.className='eq-modes';
    const eqPlot=node('div',eqPanel);eqPlot.className='eq-plot';
    const plot=node('canvas',eqPlot);plot.width=720;plot.height=300;
    const mixRow=node('label',eqPanel);
    mixRow.className='eq-mix';
    const mixLabel=node('span',mixRow,tr('Strength','Сила эффекта'));
    const mix=node('input',mixRow);
    mix.type='range';mix.min=0;mix.max=100;mix.step=5;
    const mixValue=node('output',mixRow);
    const hint=node('small',eqPanel);
    // dB in Spotify's native band order. Keep the low shelf separate from the mid-bass.
    const presetsEQ=[
      [tr('Flat','Ровно'),[0,0,0,0,0,0]],
      [tr('Bass','Бас'),[1.6,.2,-.8,0,.2,.4]],
      [tr('Clean','Чисто'),[0,-.4,-.9,0,.4,.3]],
      [tr('Voice','Вокал'),[-1,-.7,-.3,.6,1,-.2]],
      [tr('Air','Воздух'),[0,-.2,-.4,0,.3,1.2]]
    ];
    const freqs=[60,150,400,1000,2400,15000];
    let eq=null,filters=[],gains=[0,0,0,0,0,0],previous=null,eqTimer=0,eqReady=false,stateKnown=false,eqRev=0;
    let fullCurve=gains.slice(),strength=100,profile=-1,sessionMix;
    const mixKey='opal-glass.eq.mix.v2';
    const sameGains=(a,b)=>a.every((v,k)=>Math.abs(v-b[k])<.051);
    const blend=(values,amount)=>values.map(v=>Math.round(v*amount/10)/10);
    function recallMix(){
      fullCurve=gains.slice();strength=100;
      profile=presetsEQ.findIndex(([,values])=>sameGains(gains,values));
      try{
        const saved=sessionMix??JSON.parse(localStorage.getItem(mixKey));
        if(!Array.isArray(saved?.curve)||saved.curve.length!==6||
          !saved.curve.every(v=>Number.isFinite(v)&&Math.abs(v)<=12)||
          !Number.isInteger(saved.amount)||saved.amount<0||saved.amount>100||
          !sameGains(gains,blend(saved.curve,saved.amount)))return;
        fullCurve=saved.curve;strength=saved.amount;
        profile=presetsEQ.findIndex(([,values])=>sameGains(fullCurve,values));
      }catch{}
    }
    function queueEQ(){
      renderEQ();clearTimeout(eqTimer);eqTimer=setTimeout(()=>commitEQ(),75);
    }
    function editBand(i,value){
      gains[i]=value;fullCurve=gains.slice();strength=100;profile=-1;
      queueEQ();
    }
    mix.oninput=()=>{
      strength=+mix.value;
      gains=blend(fullCurve,strength);
      queueEQ();
    };
    mix.onchange=()=>{if(eqTimer)commitEQ()};
    const bands=freqs.map((hz,i)=>{
      const cell=node('label',eqPlot);
      const output=node('output',cell);
      const slider=node('input',cell);
      slider.type='range';slider.min=-12;slider.max=12;slider.step=.1;
      slider.setAttribute('aria-label',hz+' Hz');
      node('b',cell,hz<1000?String(hz):(hz/1000)+'k');
      slider.oninput=()=>editBand(i,+slider.value);
      slider.onchange=()=>{if(eqTimer)commitEQ()};
      slider.ondblclick=()=>{editBand(i,0);commitEQ()};
      return {output,slider};
    });
    const eqButtons=presetsEQ.map(([name,values],i)=>{
      const button=node('button',eqModes,name);
      button.onclick=()=>{
        strength=i===0?100:profile>0&&strength>0?strength:65;
        profile=i;fullCurve=values.slice();gains=blend(fullCurve,strength);
        commitEQ();
      };
      return button;
    });
    const foot=node('footer',dialog);
    const reset=node('button',foot,tr('Reset','Сбросить'));
    function renderEQ(){
      const ready=eqReady&&stateKnown;
      enabled.disabled=!ready;
      reset.disabled=!ready||!previous;
      mix.disabled=!ready||fullCurve.every(v=>Math.abs(v)<.05);
      mix.value=strength;mixValue.textContent=strength+'%';
      mixLabel.textContent=profile<0?tr('Custom strength','Сила настройки'):tr('Strength','Сила эффекта');
      eqToggle.firstChild.textContent=enabled.checked?tr('EQ on','Эквалайзер включён'):tr('Original sound','Исходный звук');
      if(ready)hint.textContent=tr('Double-click a band to reset it  ·  Toggle EQ to compare','Двойной клик обнулит полосу  ·  Переключатель для сравнения');
      eqButtons.forEach((b,i)=>{
        b.disabled=!ready;b.setAttribute('aria-pressed',String(profile===i));
      });
      bands.forEach(({output,slider},i)=>{
        const n=Math.round(gains[i]*10)/10;
        slider.disabled=!ready;slider.value=n;
        output.textContent=(n>0?'+':'')+n;
        slider.setAttribute('aria-valuetext',output.textContent+' dB');
      });
      const g=plot.getContext('2d');g.clearRect(0,0,720,300);
      g.beginPath();
      const y=i=>150-11*gains[i];
      g.moveTo(0,y(0));g.lineTo(60,y(0));
      for(let i=1;i<6;i++)g.bezierCurveTo(i*120,y(i-1),i*120,y(i),i*120+60,y(i));
      g.lineTo(720,y(5));g.lineWidth=4;g.strokeStyle=enabled.checked?'#86f3e7':'#a2acbf';g.stroke();
      g.lineTo(720,300);g.lineTo(0,300);g.closePath();
      const color=g.createLinearGradient(0,0,0,300);
      color.addColorStop(0,'#6ff6e477');color.addColorStop(1,'#6ff6e403');g.fillStyle=color;g.fill();
    }
    function eqError(){
      eqReady=false;renderEQ();
      hint.textContent=tr('Equalizer unavailable. Check Spotify settings.','Эквалайзер недоступен. Проверь настройки Spotify.');
    }
    function commitEQ(restore=false){
      clearTimeout(eqTimer);eqTimer=0;
      if(!eqReady||!stateKnown)return;
      try{
        const on=restore?previous.enabled:gains.some(g=>Math.abs(g)>=.05);
        const preset=restore?previous.preset:{key:'custom',displayName:tr('Manual','Вручную'),
          filters:filters.map((f,i)=>({...f,gain:gains[i]}))};
        if(!on&&enabled.checked){eq.setEnabledState(false);enabled.checked=false}
        Promise.resolve(eq.setActivePreset(preset)).catch(eqError);
        if(on&&!enabled.checked){eq.setEnabledState(true);enabled.checked=true}
        sessionMix={curve:fullCurve.slice(),amount:strength};
        try{localStorage.setItem(mixKey,JSON.stringify(sessionMix))}catch{}
        renderEQ();
      }catch{eqError()}
    }
    enabled.onchange=()=>{
      try{
        const desired=enabled.checked;
        if(eqTimer)commitEQ();
        eq.setEnabledState(desired);enabled.checked=desired;renderEQ();
      }catch{eqError()}
    };
    async function readEQ(){
      const rev=++eqRev;
      eqReady=false;previous=null;renderEQ();hint.textContent=tr('Reading Spotify…','Читаю настройки Spotify…');
      try{
        if(!eq){
          const native=api.Platform?.EqualizerAPI??api._platform?.getEqualizerAPI?.();
          if(!native||native.isSupported?.()===false)throw Error();
          native.subscribeToEnabledState(value=>{
            enabled.checked=!!value;stateKnown=true;
            if(previous&&previous.enabled===null)previous.enabled=enabled.checked;
            if(dialog.dataset.view==='eq')renderEQ();
          });
          eq=native;
        }
        const preset=eq.getActivePreset();
        const bandsNow=await eq.getFilters();
        if(rev!==eqRev||dialog.dataset.view!=='eq')return;
        if(bandsNow.length!==6||!bandsNow.every((f,i)=>f.frequency===freqs[i]&&Number.isFinite(f.gain)))throw Error();
        filters=bandsNow.map(f=>({...f}));gains=filters.map(f=>f.gain);
        recallMix();
        previous={enabled:stateKnown?enabled.checked:null,preset:{...preset,filters:filters.map(f=>({...f}))},
          fullCurve:fullCurve.slice(),strength,profile};
        eqReady=true;renderEQ();
      }catch{eqError()}
    }
    reset.onclick=()=>{
      if(dialog.dataset.view==='eq'){
        if(previous){
          gains=previous.preset.filters.map(f=>f.gain);fullCurve=previous.fullCurve.slice();
          strength=previous.strength;profile=previous.profile;commitEQ(true);
        }
        return;
      }
      for(const k of Object.keys(defaults))if(waveKeys.includes(k)===(dialog.dataset.view==='waves'))prefs[k]=defaults[k];
      draw();apply(true);
    };
    const done=node('button',foot,tr('Done','Готово'));done.onclick=()=>dialog.close();
    dialog.onclick=e=>{
      const b=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
    };
    const icon='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="opal-jewel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bdfaff"/><stop offset=".5" stop-color="#b7a3ff"/><stop offset="1" stop-color="#ffb5eb"/></linearGradient></defs><circle cx="12" cy="12" r="9" stroke="url(#opal-jewel)" stroke-width="1.7"/><path d="M12 5Q12.7 11 19 12Q12.7 12.7 12 19Q11.3 12.7 5 12Q11.3 11 12 5" fill="url(#opal-jewel)"/></svg>';
    let anchor;
    function positionMenu(){
      if(!dialog.open)return;
      const b=anchor.getBoundingClientRect();
      dialog.style.left=Math.max(8,Math.min(innerWidth-dialog.offsetWidth-12,b.left-12))+'px';
      dialog.style.top=Math.max(8,Math.min(innerHeight-dialog.offsetHeight-10,b.bottom+12))+'px';
    }
    reaction.ontoggle=positionMenu;
    window.addEventListener('resize',positionMenu);
    const waveIcon='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#ff9fbc" stroke-width="2.1" stroke-linecap="round"><path d="M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 10v4"/></svg>';
    const eqIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8deddd" stroke-width="1.8" stroke-linecap="round"><path d="M5 3v9m0 5v4M12 3v3m0 5v10M19 3v11m0 5v2"/><circle cx="5" cy="14.5" r="2.3"/><circle cx="12" cy="8.5" r="2.3"/><circle cx="19" cy="16.5" r="2.3"/></svg>';
    const openers=[
      ['glass','opal-opener','Opal Glass',icon],
      ['waves','opal-waves',tr('Waves & bass','Волны и бас'),waveIcon],
      ['eq','opal-equalizer',tr('Equalizer','Эквалайзер'),eqIcon]
    ].map(([view,id,title,glyph])=>{
      const top=new api.Topbar.Button(title,glyph,()=>{
        if(dialog.open)return dialog.close();
        if(eqTimer)commitEQ();
        anchor=top.element;dialog.dataset.view=view;
        dialog.setAttribute('aria-label',title);heading.textContent=title;
        for(const child of dialog.querySelectorAll('[data-group]'))child.hidden=child.dataset.group!==view;
        signal.hidden=view!=='waves';
        reset.disabled=false;
        reset.textContent=view==='eq'?tr('Undo','Отменить'):tr('Reset','Сбросить');
        if(view==='eq')readEQ();
        else {reaction.open=view==='waves';draw()}
        dialog.showModal();positionMenu();
      });
      top.element.id=id;
      return top.element;
    });
    dialog.addEventListener('close',()=>{if(eqTimer)commitEQ();if(saveTimer)flushPrefs()});
    function placeOpal(){
      const links=document.querySelector('.custom-navlinks-scrollable_container .spicetify-sc-scroller > div');
      if(!links||openers.every(el=>links.contains(el)))return;
      for(const el of openers){
        el.querySelector('button').classList.add('main-globalNav-navLink','main-globalNav-link-icon','custom-navlink','link-subtle');
        links.append(el);
      }
    }
    placeOpal();
    player.addEventListener('onplaypause',refresh);
    player.addEventListener('songchange',()=>{
      track='';beats=[];segments=[];
      clearTimeout(coverTimer);
      coverTimer=setTimeout(()=>{if(!document.hidden)mount()},250);
      clearInterval(fallback);fallback=0;clearLevels();mount();
    });
    function rest(){
      cancelAnimationFrame(raf);raf=0;queuedBass=0;
      slot?.classList.remove('opal-turn');
    }
    function release(){
      if(!dragging)return;
      dragging=false;document.querySelector('.opal-drag')?.classList.remove('opal-drag');
      refresh();
    }
    document.addEventListener('pointerdown',e=>{
      const dock=e.target.closest?.('.Root__now-playing-bar');
      if(dock){dragging=true;dock.classList.add('opal-drag');rest()}
    },{capture:true,passive:true});
    document.addEventListener('scroll',e=>{
      if(prefs.quality===2||document.hidden||dialog.open||!e.target.closest?.('.Root__main-view,.Root__right-sidebar,.Root__nav-bar'))return;
      if(!pausedByScroll){pausedByScroll=true;page.classList.add('opal-scroll');rest()}
      clearTimeout(interactionTimer);
      interactionTimer=setTimeout(()=>{
        pausedByScroll=false;page.classList.remove('opal-scroll');refresh();
      },145);
    },{capture:true,passive:true});
    for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,release,true);
    window.addEventListener('pagehide',()=>{feed?.close();clearTimeout(watchdog);if(saveTimer)flushPrefs()});
    function reconcile(){
      clearTimeout(watchdog);
      if(document.hidden){refresh();return}
      placeOpal();mount();
      watchdog=setTimeout(reconcile,active?1750:3200);
    }
    document.addEventListener('visibilitychange',reconcile);
    let lmAttempts=0;
    function lateTheme(){
      if(window.LiquidMusic?.background){setQuality();return}
      if(++lmAttempts<8)setTimeout(lateTheme,1000);
    }
    apply(false);
    lateTheme();reconcile();
  }
  startDeck();
  if (!effects || !window.ResizeObserver) return;
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    const n = document.createElementNS(ns, tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.append(n);
    return n;
  }
  const filters = svg('svg',{width:0,height:0,'aria-hidden':'true'},document.body);
  filters.style.position='absolute';
  const defs = svg('defs',{},filters);
  // A rounded capsule with a 13px curved lip, neutral at its centre.
  function lens(el, id) {
    const f=svg('filter',{id,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'},defs);
    const map=svg('feImage',{result:'normals',preserveAspectRatio:'none',width:'100%',height:'100%'},f);
    svg('feDisplacementMap',{in:'SourceGraphic',in2:'normals',scale:32,xChannelSelector:'R',yChannelSelector:'G'},f);
    let timer,previous='';
    function build(){
      const w=el.offsetWidth,h=el.offsetHeight;
      if(w<20 || h<16 || w*h>400000||previous===w+'x'+h)return;
      previous=w+'x'+h;
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const g=c.getContext('2d'),img=g.createImageData(w,h),p=img.data;
      const r=Math.min(w,h)/2;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const dx=x-Math.max(r,Math.min(w-r,x)),dy=y-h/2;
        const d=Math.hypot(dx,dy),depth=Math.max(0,Math.min(1,(r-d)/Math.min(r,14)));
        const bend=112*Math.pow(1-depth,2)/Math.max(d,1);
        const i=(y*w+x)*4;
        p[i]=127.5-dx*bend;p[i+1]=127.5-dy*bend;p[i+3]=255;
      }
      g.putImageData(img,0,0);
      map.setAttribute('href',c.toDataURL());
      el.style.setProperty('--lens-filter','url(#'+id+')');
    }
    const observer=new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(build,120)});
    observer.observe(el);build();
    return ()=>{clearTimeout(timer);observer.disconnect();el.style.removeProperty('--lens-filter');f.remove()};
  }
  const slots=[['.main-globalNav-searchInputText','opal-search']];
  function sync(){
    const root=document.querySelector('.Root__top-container');
    for(const slot of slots){
      const el=root?.querySelector(slot[0]);
      if(el===slot[2])continue;
      slot[3]?.();slot[2]=el;slot[3]=el?lens(el,slot[1]):null;
    }
  }
  let timer;
  function visibility() {
    clearInterval(timer);
    if(page.dataset.opalQuality!=='full'){
      for(const s of slots){s[3]?.();s[2]=s[3]=undefined}
    }else if (!document.hidden) {
      sync();
      timer=setInterval(sync, 3000);
    }
  }
  visibility();
  page.addEventListener('opal-quality',visibility);
  document.addEventListener('visibilitychange',visibility);
})();
