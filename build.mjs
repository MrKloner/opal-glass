import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const src = file => read('src/'+file,'utf8').replaceAll('\r\n','\n');
const source = {script:src('spotify.js'),spotify:src('spotify.css'),discord:src('discord.css')};
const core = src('render.js');
const {renderOpal,presets} = vm.runInNewContext(core+'\n;({renderOpal,presets})');
const theme = renderOpal(source,presets.Opal);
for(const c of Object.values(presets)){
  const result = renderOpal(source,c);
  new vm.Script(result['opal-glass.js']);
  assert(result['Opal.theme.css'].includes('--opal-surface: '+((100-c.panel)/100).toFixed(2)));
  assert(!result['opal-glass.js'].includes('/*CSS*/'));
  assert.equal(result['opal-glass.js'].includes('const effects = true;'),c.effects);
}
assert.throws(()=>renderOpal(source,presets.Opal,'javascript:alert(1)'));
assert.throws(()=>renderOpal(source,{...presets.Opal,hue:-10}));
assert(renderOpal(source,presets.Opal,'data:image/gif;base64,R0lGODlh')['Opal.theme.css'].includes('guildsnav___home'));
assert(!theme['Opal.theme.css'].includes('data:image/'));
const editor=src('editor.html').replace('/*RENDER*/',()=>core).replace('/*SOURCE*/',()=>JSON.stringify(source).replaceAll('<','\\u003c'));
new vm.Script(editor.split('<script>')[1].split('</script>')[0]);
mkdirSync('dist',{recursive:true});
for(const [file,data] of Object.entries({...theme,'Opal.html':editor}))write('dist/'+file,data);
console.log('3 presets, local icon, input checks, JS syntax OK');
