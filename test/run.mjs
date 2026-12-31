// Run with Node 22+ and Chrome installed. Uses an empty, temporary Chrome profile.
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const chrome = process.env.CHROME || join(process.env.ProgramFiles || '/opt','Google','Chrome','Application','chrome.exe');
const child = spawn(chrome, ['--headless=new','--no-first-run','--disable-background-networking','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
  '--disable-extensions','--remote-debugging-pipe','--user-data-dir='+mkdtempSync(join(tmpdir(),'OpalTest-'))],
  {stdio:['ignore','ignore','ignore','pipe','pipe'],windowsHide:true});
let buffer='',id=0;
const pending = new Map();
child.stdio[4].setEncoding('utf8').on('data', chunk=>{
  const parts=(buffer+chunk).split('\0');
  buffer=parts.pop();
  for(const item of parts){
    const event=JSON.parse(item);
    pending.get(event.id)?.(event);
    pending.delete(event.id);
  }
});
function send(method,params={},sessionId){
  return new Promise((ok,no)=>{
    pending.set(++id,msg=>msg.error?no(Error(msg.error.message)):ok(msg.result));
    child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
const watchdog=setTimeout(()=>{child.kill();process.exitCode=1;console.error('Timeout')},20000);
try{
  for(const width of [1280,390]){
    const {targetId}=await send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
    const call=(method,params)=>send(method,params,sessionId);
    await call('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    const {frameTree}=await call('Page.getFrameTree');
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:readFileSync(new URL('../dist/Opal.html',import.meta.url),'utf8')});
    if(width===1280 && process.argv.includes('--screenshots')){
      for (const app of ['spotify','discord']){
        await call('Runtime.evaluate',{expression:"ru=false;current='"+(app==='spotify'?'Spotify':'Discord')+"';$('more').open=true;view()"});
        const {data}=await call('Page.captureScreenshot',{format:'png'});
        writeFileSync(new URL('../docs/'+app+'.png',import.meta.url),Buffer.from(data,'base64'));
      }
      await call('Runtime.evaluate',{expression:"$('more').open=false;view()"});
    }
    const result=await call('Runtime.evaluate',{expression:readFileSync(new URL('browser.js',import.meta.url),'utf8'),awaitPromise:true});
    assert(!result.exceptionDetails,JSON.stringify(result.exceptionDetails));
    const {result:{value}}=await call('Runtime.evaluate',{expression:'document.body.textContent.slice(0,100)'});
    console.log(value);
    assert.equal(value,'PASS '+width);
    if(width===1280){
      const js=readFileSync(new URL('../dist/opal-glass.js',import.meta.url),'utf8');
      const deck=await call('Runtime.evaluate',{expression:'window.extensionCode='+JSON.stringify(js)+';\n'+readFileSync(new URL('deck.js',import.meta.url),'utf8'),awaitPromise:true});
      if(deck.exceptionDetails)throw Error(deck.result.description);
      console.log(deck.result.value);
      assert.equal(deck.result.value,'PASS deck');
      if(process.argv.includes('--deck')){
        const {data}=await call('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1280,height:800,scale:1}});
        writeFileSync(new URL('../../deck-test.png',import.meta.url),Buffer.from(data,'base64'));
      }
    }
    const readFile=path=>readFileSync(new URL(path,import.meta.url),'utf8');
    const dcStyle=readFile('../src/discord.css')+readFile('../vencord/opalGlass/panel.css')+readFile('../vencord/opalGlass/media.css');
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:'<!doctype html><style>'+dcStyle+'</style><body></body>'});
    const dcCode=['identity','panel','media'].map(name=>readFile('../vencord/opalGlass/'+name+'.js').replace(/^import .*$/m,'').replace('export function','function')).join('\n');
    const checkDc=await call('Runtime.evaluate',{expression:'(()=>{'+dcCode+'\nreturn '+readFile('discord.js')+'})()',awaitPromise:true});
    if(checkDc.exceptionDetails)throw Error(checkDc.result.description);
    assert.equal(checkDc.result.value,'PASS Discord');console.log(checkDc.result.value,width);
    await send('Target.closeTarget',{targetId});
  }
}finally{
  const closed=once(child,'exit');
  await send('Browser.close');
  await closed;
  clearTimeout(watchdog);
}
