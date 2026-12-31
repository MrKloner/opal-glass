// SPDX-License-Identifier: GPL-3.0-or-later
export function mountMedia({get,set,media}) {
    const root=document.documentElement;
    const ru=(root.lang||navigator.language).toLowerCase().startsWith('ru');
    const t=(r,e)=>ru?r:e;
    const key='opal.media.source.v1';
    const make=(tag,cls,parent,text)=>{
        const el=document.createElement(tag);el.className=cls;
        if(parent)parent.append(el);
        if(text)el.textContent=text;
        return el;
    };
    const field=make('label','og-row og-source',null,t('Источник','Source'));
    const select=make('select','',field);
    const modes={auto:t('Авто','Auto'),spotify:'Spotify',motly:'MotlySCL',web:'SoundCloud / Web'};
    for(const [id,title] of Object.entries(modes))select.add(new Option(title,id));
    document.querySelector('#og-studio [name=music]')?.parentElement.after(field);
    const box=make('section','',null);box.id='og-media';
    box.setAttribute('aria-label',t('Мини-плеер','Music player'));
    const head=make('div','og-song',box);
    const disc=make('div','og-record',head);
    const cover=make('img','',disc);cover.alt='';cover.hidden=true;
    const info=make('div','og-track',head);
    const label=make('div','og-service',info);
    const title=make('strong','',info);
    const artist=make('div','og-artist',info);
    const bar=make('div','og-timeline',box);
    const elapsed=make('span','',bar);
    const range=make('input','',bar);range.type='range';range.min='0';range.step='0.1';
    range.setAttribute('aria-label',t('Позиция в треке','Playback position'));
    const total=make('span','',bar);
    const buttons=make('div','og-transport',box);
    const icons={
        prev:'M5 5h2v14H5zM19 5v14L8 12z',next:'M17 5h2v14h-2zM5 5v14l11-7z',
        play:'M7 4.7Q7 3.4 8.3 4.2L20 11.4Q21 12 20 12.6L8.3 19.8Q7 20.6 7 19.3Z',
        pause:'M6 5h4v14H6zM14 5h4v14h-4z'
    };
    const names={prev:t('Предыдущий трек','Previous'),next:t('Следующий трек','Next'),play:t('Играть','Play'),pause:t('Пауза','Pause')};
    function symbol(btn,id){
        if(btn.dataset.action===id)return;
        btn.dataset.action=id;btn.title=names[id];btn.setAttribute('aria-label',names[id]);
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
        const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',icons[id]);
        svg.append(path);btn.replaceChildren(svg);
    }
    const controls=['prev','play','next'].map(id=>{
        const b=make('button','',buttons);b.type='button';symbol(b,id);
        b.onclick=()=>command(b.dataset.action);return b;
    });
    let mode='auto',track=null,lastPlay=0,timer,disposed=false,scrub=false,busy=false,pending=null,edited=false;
    const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    function progress(s){
        range.value=String(s);elapsed.textContent=clock(s);
        range.style.setProperty('--played',(100*s/Number(range.max))+'%');
        range.setAttribute('aria-valuetext',clock(s)+' / '+total.textContent);
    }
    range.oninput=()=>{scrub=true;progress(+range.value)};
    range.onchange=()=>{scrub=false;command('seek',Math.round(+range.value*1000))};
    range.onblur=range.onpointercancel=()=>{scrub=false};
    function hide(){
        box.remove();delete root.dataset.ogExternal;
        track=null;scrub=false;cover.removeAttribute('src');cover.hidden=true;lastPlay=0;
    }
    function render(data){
        const panels=document.querySelector('#app-mount [class^="panels_"]');
        const spotify=document.querySelector('#vc-spotify-player');
        const spotifyPlaying=spotify?.querySelector('svg[aria-label="pause"]');
        if(!panels||!data?.title||!root.dataset.og?.split(' ').includes('music'))return hide();
        const same=track&&track.generation===data.generation&&track.revision===data.revision;
        if(mode==='auto'&&(spotifyPlaying||(!data.playing&&(!same||Date.now()-lastPlay>300000))))return hide();
        if(data.playing)lastPlay=Date.now();
        if(!same){
            scrub=false;
            title.textContent=title.title=data.title;artist.textContent=artist.title=data.artist;
            label.textContent=data.source==='motly'?'MotlySCL':data.source==='soundcloud'?'SoundCloud':'Web';
            cover.hidden=!data.art;
            if(data.art)cover.src=data.art;else cover.removeAttribute('src');
        }
        track=data;
        box.dataset.playing=String(data.playing);
        symbol(controls[1],data.playing?'pause':'play');
        controls[0].disabled=!data.prev;controls[1].disabled=!data.toggle;controls[2].disabled=!data.next;
        bar.hidden=!(data.duration>0);
        if(!bar.hidden&&!scrub){
            range.disabled=!data.seek;range.max=String(data.duration);
            total.textContent=clock(data.duration);progress(data.position);
        }
        if(box.parentElement!==panels)panels.prepend(box);
        root.dataset.ogExternal=data.source;
    }
    function command(action,ms=0){
        if(!track)return;
        pending={action,ms,revision:track.revision,generation:track.generation};
        poll();
    }
    async function poll(){
        if(busy||disposed)return;
        clearTimeout(timer);
        const requested=mode;
        const enabled=root.dataset.og?.split(' ').includes('music');
        select.disabled=!enabled;
        let delay=1100;
        busy=true;
        const action=pending;pending=null;
        try{
            if(!enabled||mode==='spotify'){hide();return}
            if(document.hidden&&!action){delay=5000;return}
            if(action){
                await media(mode,action.action,action.revision,action.ms,action.generation);
                delay=170;
            }else{
                const data=await media(mode,'read',track?.revision||0,0,track?.generation||0);
                if(!disposed&&requested===mode)render(data);
                if(data?.playing)delay=850;
                if(!data)delay=1800;
            }
        }catch{hide();delay=5000}
        finally{
            busy=false;
            if(!disposed)timer=setTimeout(poll,pending||requested!==mode?0:delay);
        }
    }
    function change(){
        mode=select.value;edited=true;pending=null;hide();
        set(key,mode).catch(()=>{});poll();
    }
    select.onchange=change;
    const observer=new MutationObserver(poll);
    observer.observe(root,{attributes:true,attributeFilter:['data-og']});
    document.addEventListener('visibilitychange',poll);
    get(key).then(value=>{
        if(!disposed&&!edited&&Object.hasOwn(modes,value))mode=select.value=value;
    }).catch(()=>{}).finally(poll);
    return ()=>{
        disposed=true;clearTimeout(timer);observer.disconnect();
        document.removeEventListener('visibilitychange',poll);
        field.remove();hide();
    };
}
