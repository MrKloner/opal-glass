// SPDX-License-Identifier: GPL-3.0-or-later
import { mountIdentity } from './identity';
// No account or message data is needed. A style code is a bounded list of integers.
const key = 'opal.glass.discord.v1';
const fields = [
    ['panel','Основной фон','Main panel',95,75,'%'],
    ['side','Боковая панель','Sidebar',95,75,'%'],
    ['control','Кнопки и плеер','Controls & player',95,55,'%'],
    ['input','Строка ввода','Message box',95,55,'%'],
    ['message','Фон сообщений','Message backgrounds',95,94,'%'],
    ['blur','Размытие элементов','Control blur',28,16,' px'],
    ['radius','Скругление','Corners',36,24,' px'],
    ['hue','Цвет бликов','Accent hue',360,253,'°']
];
const switches = [
    ['voice','Подсветка говорящего','Speaker glow',1],
    ['slide','Плавный выбор канала','Channel transitions',1],
    ['notify','Стеклянные уведомления','Glass notifications',1],
    ['music','Мини-плеер','Music player',1],
    ['spin','Вращение обложки','Spinning artwork',1],
    ['games','Упрощать эффекты в играх','Reduce effects in games',1],
    ['lite','Всегда экономить ресурсы','Always reduce effects',0]
];
const schema = [...fields.map(([id,,,max,val])=>[id,max,val]),...switches.map(([id,,,val])=>[id,1,val])];
function decode(value){
    const parts=String(value).trim().split('-');
    if(parts[0]!=='OD1'||parts.length!==schema.length+1)throw Error('code');
    return Object.fromEntries(schema.map(([name,max],i)=>{
        const v=parts[i+1];
        if(!/^\d{1,3}$/.test(v)||+v>max)throw Error('range');
        return [name,+v];
    }));
}
const code=cfg=>'OD1-'+schema.map(([k])=>cfg[k]).join('-');
const initial=Object.fromEntries(schema.map(([name,,v])=>[name,v]));
const styles=[
    ['Opal',initial],
    ['Arctic',{...initial,panel:85,side:84,control:68,input:68,message:95,radius:30,hue:186,blur:20}],
    ['Ink',{...initial,panel:40,side:37,control:24,input:24,message:84,radius:16,hue:226,blur:6}]
];
export function mountOpal(storage) {
    const root=document.documentElement;
    const ru=(root.lang||navigator.language).toLowerCase().startsWith('ru');
    const t=(r,en)=>ru?r:en;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let config={...initial},profiles=[],games=false,low=false,disposed=false,edited=false,saveTimer;
    const cleanup=new AbortController();
    const on=(el,event,handler,opts={})=>el.addEventListener(event,handler,{...opts,signal:cleanup.signal});
    function node(tag,parent,cls='',text=''){
        const el=document.createElement(tag);
        if(cls)el.className=cls;
        if(text)el.textContent=text;
        parent?.append(el);return el;
    }
    const button=(parent,text,action,cls='')=>{
        const el=node('button',parent,cls,text);
        el.type='button';el.onclick=action;return el;
    };
    const orb=parent=>node('span',parent,'og-orb').setAttribute('aria-hidden','true');
    const opener=button(null,'',openPanel);opener.id='og-opener';orb(opener);
    opener.title=t('Оформление Opal Glass','Opal Glass settings');opener.setAttribute('aria-label',opener.title);
    opener.setAttribute('aria-haspopup','dialog');
    const dialog=node('dialog',document.body);dialog.id='og-studio';
    dialog.setAttribute('aria-label','Opal Glass');
    const top=node('div',dialog,'og-row og-head');
    orb(top);node('strong',top,'','Opal Glass');
    const mode=node('span',top,'og-mode');
    button(top,'×',()=>dialog.close(),'og-close').setAttribute('aria-label',t('Закрыть','Close'));
    const tabs=node('div',dialog,'og-tabs');
    const views=[],nav=[];
    for(const name of [t('Стекло','Glass'),t('Эффекты','Effects'),t('Профили','Profiles'),'Home']){
        const index=views.length;
        nav.push(button(tabs,name,()=>show(index)));
        views.push(node('div',dialog,'og-view'));
    }
    function show(i){
        views.forEach((v,j)=>{v.hidden=i!==j;nav[j].setAttribute('aria-pressed',String(i===j))});
        const video=views[3]?.querySelector('video');
        if(video){if(i===3)video.play().catch(()=>{});else video.pause()}
        place();
    }
    const chips=node('div',views[0],'og-styles');
    const presets=styles.map(([name,values])=>button(chips,name,()=>{
        for(const [id] of fields)config[id]=values[id];
        changed();
    }));
    const sliders={},toggles={};
    for(const [id,r,en,max,,unit] of fields){
        const label=node('label',views[0],'og-row og-range');
        node('span',label,'',t(r,en));
        const el=node('input',label);el.type='range';el.min=0;el.max=max;el.name=id;
        const out=node('output',label);
        sliders[id]={el,out,unit};
        el.oninput=()=>{config[id]=+el.value;changed()};
    }
    for(const [id,r,en] of switches){
        const label=node('label',views[1],'og-row og-check');
        node('span',label,'',t(r,en));
        const el=node('input',label);el.type='checkbox';el.name=id;
        toggles[id]=el;el.onchange=()=>{config[id]=+el.checked;changed()};
    }
    const musicInfo=node('p',views[1],'og-note');
    const title=node('input',null);title.maxLength=32;title.placeholder=t('Название профиля','Profile name');
    title.setAttribute('aria-label',title.placeholder);
    const saveRow=node('div',views[2],'og-row');
    saveRow.append(title);
    button(saveRow,t('Сохранить','Save'),()=>{
        const name=title.value.trim();
        if(!name)return title.focus();
        const index=profiles.findIndex(p=>p.name===name);
        if(index<0&&profiles.length>=16)return report(t('Можно сохранить 16 профилей','Up to 16 profiles'));
        if(index>=0)profiles[index].code=code(config);else profiles.push({name,code:code(config)});
        title.value='';list();changed();report(t('Профиль сохранён','Profile saved'));
    },'og-primary');
    const listRoot=node('div',views[2],'og-list');
    const share=node('div',views[2],'og-row og-share');
    const paste=node('input',share);
    paste.maxLength=76;paste.placeholder=t('Вставь код OD1','Paste an OD1 code');paste.setAttribute('aria-label',paste.placeholder);
    button(share,t('Применить','Apply'),()=>{
        try{config=decode(paste.value);paste.value='';changed();report(t('Стиль применён','Style applied'))}
        catch{report(t('Проверь код OD1','Check the OD1 code'))}
    });
    button(views[2],t('Скопировать код стиля','Copy style code'),async()=>{
        const str=code(config);
        try{await storage.copy(str);report(t('Код скопирован','Copied'))}
        catch{paste.value=str;paste.select();report(t('Нажми Ctrl+C','Press Ctrl+C'))}
    },'og-copy');
    node('p',views[2],'og-note',t('Код содержит только настройки Discord. GIF и личные данные остаются у тебя.','Only the Discord settings are shared. Your GIF and personal data stay local.'));
    function list(){
        listRoot.replaceChildren();
        if(!profiles.length)node('p',listRoot,'og-note',t('Сохрани текущий вид, чтобы вернуться к нему в один клик.','Save this look to switch back in one click.'));
        for(const p of profiles){
            const row=node('div',listRoot,'og-row');
            const load=button(row,p.name,()=>{config=decode(p.code);changed()},'og-load');
            load.style.setProperty('--swatch',decode(p.code).hue);
            const del=button(row,'×',()=>{
                if(del.dataset.confirm!=='yes'){
                    del.dataset.confirm='yes';del.textContent=t('Удалить?','Delete?');
                    setTimeout(()=>{del.dataset.confirm='';del.textContent='×'},3000);return;
                }
                profiles=profiles.filter(x=>x!==p);list();changed();
            });
            del.setAttribute('aria-label',t('Удалить ','Remove ')+p.name);
        }
    }
    const foot=node('div',dialog,'og-row og-foot');
    button(foot,t('Сбросить','Reset'),()=>{config={...initial};changed()});
    const note=node('span',foot);note.setAttribute('role','status');
    button(foot,t('Готово','Done'),()=>dialog.close(),'og-primary');
    function report(text){note.textContent=text}
    function sync(){
        for(const [id,{el,out,unit}] of Object.entries(sliders)){
            el.value=config[id];out.textContent=config[id]+unit;
        }
        for(const [id,input] of Object.entries(toggles))input.checked=!!config[id];
        toggles.spin.disabled=!config.music;
        presets.forEach((el,i)=>el.setAttribute('aria-pressed',String(fields.every(([k])=>config[k]===styles[i][1][k]))));
        musicInfo.textContent=t('Spotify, MotlySCL и SoundCloud Web. Windows может показывать другие сайты как Web. Только в твоём окне Discord.','Spotify, MotlySCL and SoundCloud Web. Windows may show other sites as Web. Visible only in your Discord window.');
    }
    const theme=node('style',document.head);
    function apply(){
        low=!!(config.lite||games&&config.games||motion.matches||document.hidden);
        const c=config;
        const alpha=k=>((100-c[k])/100).toFixed(2);
        // Keep QuickCSS and the local icon intact. Only override design tokens.
        theme.textContent='html:root[data-og]{--opal-surface:'+alpha('panel')+'!important;--opal-control:'+alpha('control')+
          '!important;--opal-side:'+alpha('side')+'!important;--opal-input:'+alpha('input')+'!important;--opal-message:'+alpha('message')+
          '!important;--opal-hue:'+c.hue+'!important;--opal-radius:'+c.radius+'px!important;--og-blur:'+(low?0:c.blur)+'px!important}';
        root.dataset.og=switches.filter(([k])=>c[k]).map(([k])=>k).concat(low?['low']:[]).join(' ');
        mode.textContent=low?t('Экономия','Lite'):t('Активно','Active');
    }
    async function flush(){
        clearTimeout(saveTimer);
        try{await storage.set(key,{code:code(config),profiles:profiles.map(p=>({...p}))})}
        catch{report(t('Ошибка сохранения','Save failed'))}
    }
    function changed(){
        edited=true;apply();sync();report('');clearTimeout(saveTimer);saveTimer=setTimeout(flush,170);
    }
    function place(){
        if(!dialog.open)return;
        const r=opener.getBoundingClientRect();
        dialog.style.left=Math.max(10,Math.min(innerWidth-dialog.offsetWidth-10,r.right-dialog.offsetWidth))+'px';
        dialog.style.top=Math.max(10,Math.min(innerHeight-dialog.offsetHeight-10,r.top-dialog.offsetHeight-14))+'px';
    }
    function openPanel(){
        if(dialog.open)return dialog.close();
        sync();dialog.showModal();place();
        if(!views[3].hidden)views[3].querySelector('video')?.play().catch(()=>{});
    }
    dialog.onclose=()=>{if(edited)flush()};
    dialog.onclick=e=>{
        const b=dialog.getBoundingClientRect();
        if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
    };
    on(dialog,'keydown',e=>e.stopPropagation());
    on(window,'resize',place);
    on(document,'visibilitychange',apply);
    on(motion,'change',apply);
    // The outer sidebar renders before the account controls and can outlive them.
    function attach(){
        if(opener.isConnected&&opener.nextElementSibling)return;
        const panels=document.querySelector('#app-mount [class^="panels_"]');
        if(!panels)return;
        const gear=panels.querySelector('[aria-label="User Settings" i],[aria-label="Настройки пользователя"],[aria-label="Настройки"]')
          ||[...panels.querySelectorAll('[class*="buttons_"] :is(button,[role=button])')].filter(el=>el!==opener&&!el.closest('#vc-spotify-player')).at(-1);
        if(!gear)return;
        let target=gear;
        if(gear.parentElement?.childElementCount===1&&gear.parentElement!==panels&&gear.parentElement.parentElement?.childElementCount>1)
            target=gear.parentElement;
        target.before(opener);
    }
    const timer=setInterval(attach,1100);
    on(window,'keydown',e=>{
        if(e.ctrlKey&&e.altKey&&e.code==='KeyO'&&!e.repeat){e.preventDefault();openPanel()}
    });
    on(document,'pointerdown',e=>{
        if(low||!config.slide||e.button!==0)return;
        const dest=e.target.closest?.('[data-list-item-id^="channels___"],[data-list-item-id^="private-channels-"]');
        if(!dest)return;
        const parent=dest.closest('nav,[role="tree"],[class^="scroller_"]');
        const prev=parent?.querySelector('[aria-selected=true],[class*="modeSelected_"],[class*="selected_"]');
        if(!prev||prev.contains(dest)||dest.contains(prev))return;
        const a=prev.getBoundingClientRect(),b=dest.getBoundingClientRect();
        if(!b.width||b.height>75||Math.abs(a.y-b.y)>innerHeight)return;
        const drop=node('div',document.body,'og-drop');
        drop.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px';
        const motion=drop.animate([{transform:'translateY('+(a.y-b.y)+'px)',opacity:.4},{opacity:1,offset:.7},{transform:'none',opacity:0}],{duration:245,easing:'cubic-bezier(.16,.76,.32,1)'});
        motion.onfinish=motion.oncancel=()=>drop.remove();
    },{passive:true,capture:true});
    show(0);list();sync();apply();attach();
    const removeIdentity=mountIdentity({storage,t,node,button,view:views[3],report});
    on(dialog,'close',()=>views[3].querySelector('video')?.pause());
    storage.get(key).then(data=>{
        if(!data||disposed||edited)return;
        config=decode(data.code);
        profiles=(Array.isArray(data.profiles)?data.profiles:[]).slice(0,16).filter(p=>{
            try{decode(p.code);return typeof p.name==='string'&&p.name.length<=32}catch{return false}
        });
        apply();sync();list();
    }).catch(()=>report(t('Профиль недоступен','Profile unavailable')));
    return {
        open:openPanel,
        setPlayingGame(value){games=value;apply()},
        dispose(){
            disposed=true;removeIdentity();cleanup.abort();clearInterval(timer);clearTimeout(saveTimer);
            if(edited)flush();
            delete root.dataset.og;opener.remove();dialog.remove();theme.remove();
        }
    };
}
