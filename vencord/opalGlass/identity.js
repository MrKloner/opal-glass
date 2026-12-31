// SPDX-License-Identifier: GPL-3.0-or-later
export function mountIdentity({storage,t,node,button,view,report}){
    const key='opal.home.v1';
    const target='[data-list-item-id="guildsnav___home"] :is([class*="childWrapper_"],[class*="childWrapperNoHoverBg_"])';
    const active='[class*="avatarSpeaking_"],[class*="avatar_"][class*="peaking_"],[class*="border_"][class*="speaking_"]';
    const root=document.documentElement;
    const valid=s=>typeof s==='string'&&s.length<8400000&&/^data:(?:image\/(?:gif|webp|jpeg|png)|video\/mp4);base64,[A-Za-z0-9+/]+=*$/.test(s);
    let disposed=false,version=0,chosen='',icon,host;
    const preview=node('div',view,'og-icon-preview');
    const desc=node('p',view,'og-note',t('Вставь ссылку на GIF или публичный пин. Можно выбрать файл до 6 МБ.','Paste a GIF link or a public Pinterest pin, or pick a file up to 6 MB.'));
    const input=node('input',view,'og-url');input.type='url';input.placeholder='https://…';input.maxLength=2048;
    input.setAttribute('aria-label',t('Ссылка на иконку','Icon URL'));
    const controls=node('div',view,'og-styles');
    const file=node('input',view);file.type='file';file.accept='image/gif,image/webp,image/jpeg,image/png';file.hidden=true;
    const load=button(controls,t('Загрузить','Load'),()=>take(async()=>{
        const url=new URL(input.value.trim());
        if(url.protocol!=='https:'||url.password||url.username)throw Error();
        const data=await storage.homeAsset?.(url.href);
        if(data)return data;
        // Generic direct links are subject to Discord CSP and browser CORS.
        if(!/\.(gif|png|jpe?g|webp)$/i.test(url.pathname)||url.port||!/[a-z]+\.[a-z]+$/i.test(url.hostname))throw Error();
        const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(9000)});
        if(!res.ok||Number(res.headers.get('content-length'))>6291456||!res.body)throw Error();
        const dataReader=res.body.getReader(), chunks=[];
        let size=0;
        for(;;){
            const r=await dataReader.read();if(r.done)break;
            if((size+=r.value.length)>6291456){await dataReader.cancel();throw Error()}
            chunks.push(r.value);
        }
        return asData(new Blob(chunks,{type:res.headers.get('content-type')?.split(';')[0]}));
    }));
    button(controls,t('Из файла','From file'),()=>file.click());
    const apply=button(controls,t('Применить','Apply'),()=>save(chosen),'og-primary');apply.disabled=true;
    const reset=button(view,t('Вернуть исходную иконку','Restore original icon'),()=>save(''),'og-copy');
    node('p',view,'og-note',t('Иконка хранится локально и не входит в код профиля. Если сайт блокирует ссылку, выбери файл.','The icon stays local and is excluded from profile codes. Use a file if a host blocks the link.'));
    file.onchange=()=>{const f=file.files[0];file.value='';if(f)take(()=>asData(f))};
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();load.click()}};
    function asData(blob){
        if(!blob||blob.size>6291456||!/^image\/(gif|png|jpeg|webp)$/.test(blob.type))throw Error();
        return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob)});
    }
    function make(src){
        const video=src.startsWith('data:video/');
        const el=document.createElement(video?'video':'img');el.className='og-home-art';
        el.setAttribute('aria-hidden','true');
        if(video){el.muted=true;el.defaultMuted=true;el.loop=true;el.playsInline=true;el.autoplay=true}
        else el.alt='';
        el.src=src;return el;
    }
    function show(src){
        preview.replaceChildren();
        if(src){
            const el=make(src);preview.append(el);
            if(view.hidden||!view.closest('dialog')?.open){el.autoplay=false;el.pause?.()}
        }else preview.textContent='✦';
    }
    async function take(get){
        const rev=++version;apply.disabled=true;load.disabled=true;
        report(t('Загрузка…','Loading…'));
        try{
            const src=await get();
            if(!valid(src))throw Error();
            const check=make(src);
            if(check.tagName==='VIDEO'){
                await new Promise((ok,no)=>{
                    const timer=setTimeout(()=>no(Error()),7000);
                    check.onloadedmetadata=()=>{clearTimeout(timer);ok()};
                    check.onerror=()=>{clearTimeout(timer);no(Error())};
                });
                check.pause();
                if(!Number.isFinite(check.duration)||check.duration>30)throw Error();
            }else await check.decode();
            if(disposed||rev!==version)return;
            chosen=src;show(src);apply.disabled=false;report(t('Предпросмотр','Preview'));
        }catch{if(rev===version)report(t('Проверь ссылку или выбери файл','Check link or choose a file'))}
        finally{if(!disposed)load.disabled=false}
    }
    function install(src){
        icon?.remove();host?.removeAttribute('data-og-home');host=null;
        icon=src?make(src):null;chosen=src;show(src);attach();
    }
    async function save(src){
        const rev=++version;apply.disabled=reset.disabled=true;
        try{
            await storage.set(key,src);
            if(disposed||rev!==version)return;
            input.value='';install(src);report(t('Готово','Saved'));
        }catch{report(t('Ошибка сохранения','Save failed'));apply.disabled=!chosen}
        finally{reset.disabled=false}
    }
    storage.get(key).then(src=>{if(!disposed&&!version)install(valid(src)?src:'')}).catch(()=>{});
    function attach(){
        if(!icon||icon.isConnected)return;
        const next=document.querySelector(target);
        if(!next)return;
        host=next;host.dataset.ogHome='';host.append(icon);
    }
    // Read a tiny sample once per avatar. No microphone or voice data.
    const cache=new Map(),sampled=new WeakMap();
    function color(el){
        const box=el.matches('[class*="border_"]')?el.parentElement:el;
        const img=box?.querySelector('img');
        const src=img?.currentSrc||img?.src||getComputedStyle(box).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
        if(!src||sampled.get(el)===src||!/^https:\/\/(?:cdn\.discordapp\.com|media\.discordapp\.net|cdn\.discord\.com)\//.test(src))return;
        sampled.set(el,src);el.style.removeProperty('--og-voice');
        const paint=c=>{if(!disposed&&sampled.get(el)===src)el.style.setProperty('--og-voice',c)};
        if(cache.has(src)){paint(cache.get(src));return}
        const im=new Image();im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';
        im.onload=()=>{
            try{
                const c=document.createElement('canvas');c.width=c.height=12;
                const g=c.getContext('2d');g.drawImage(im,0,0,12,12);
                const px=g.getImageData(0,0,12,12).data;
                let red=0,green=0,blue=0,sum=0;
                for(let i=0;i<px.length;i+=4){
                    const r=px[i],g=px[i+1],b=px[i+2];
                    const w=px[i+3]*(Math.max(r,g,b)-Math.min(r,g,b))**2;
                    red+=w*r;green+=w*g;blue+=w*b;sum+=w;
                }
                if(!sum)return;
                const result='rgb('+[red,green,blue].map(n=>Math.round(65+.74*n/sum)).join(' ')+')';
                if(cache.size>=80)cache.delete(cache.keys().next().value);
                cache.set(src,result);paint(result);
            }catch{}
        };
        im.src=src;
    }
    function scan(){
        attach();
        if(!root.dataset.og?.includes('voice')||root.dataset.og.includes('low')||document.hidden)return;
        for(const el of document.querySelectorAll(active))color(el);
    }
    // Only react to speaking class changes, never walk message contents.
    const observer=new MutationObserver(records=>{
        if(!root.dataset.og?.includes('voice')||root.dataset.og.includes('low')||document.hidden)return;
        for(const {target:el} of records)if(typeof el.className==='string'&&el.className.includes('peaking_')&&el.matches(active))color(el);
    });
    const mount=document.querySelector('#app-mount');
    if(mount)observer.observe(mount,{attributes:true,subtree:true,attributeFilter:['class']});
    const tick=setInterval(()=>{if(!document.hidden)attach()},1400);
    scan();
    return ()=>{disposed=true;clearInterval(tick);observer.disconnect();icon?.remove();host?.removeAttribute('data-og-home');preview.replaceChildren();cache.clear()};
}
