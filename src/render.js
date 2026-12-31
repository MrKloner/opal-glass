// Shared by the offline editor and the command-line build.
function renderOpal(source, config, icon = '') {
  const valid = (value, min, max) => {
    if (!Number.isInteger(value) || value < min || value > max) throw Error('Invalid setting');
    return value;
  };
  const alpha = key => ((100-valid(config[key],0,95))/100).toFixed(2);
  const vars = [
    ':root {',
    '  --opal-surface: '+alpha('panel')+';',
    '  --opal-control: '+alpha('control')+';',
    '  --opal-radius: '+valid(config.radius,0,36)+'px;',
    '  --opal-hue: '+valid(config.hue,0,360)+';',
    '  --opal-side: '+alpha('side')+';',
    '  --opal-input: '+alpha('input')+';',
    '  --opal-message: '+alpha('message')+';',
    '  --opal-art: '+valid(config.art,0,28)+'px;',
    '  --opal-info: '+alpha('info')+';',
    '  --opal-edge: '+valid(config.edge,0,80)/100+';',
    '}'
  ].join('\n');
  const header = [
    '/**',
    ' * @name Opal Glass',
    ' * @author MrKloner',
    ' * @version 0.2.0',
    ' * @source https://github.com/MrKloner/opal-discord',
    ' * @description Glass panels for Vencord, built on Translucence by CapnKitten.',
    ' */',
    '@import url("https://capnkitten.github.io/BetterDiscord/Themes/Translucence/css/source.css");',
  ].join('\n');
  let discord = [header, vars, source.discord].join('\n');
  if (icon) {
    if (!/^data:image\/(gif|png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(icon) || icon.length > 4200000) throw Error('Invalid icon');
    const target = '#app-mount [data-list-item-id="guildsnav___home"] :is([class*="childWrapper_"],[class*="childWrapperNoHoverBg_"])';
    discord += '\n'+target+' {background:#131325 url("'+icon+'") center/cover no-repeat!important;overflow:hidden}\n'+target+' > svg {opacity:0!important}\n';
  }
  const low = config.effects ? '' : '\nhtml body #main :is(.main-globalNav-searchInputText,.Root__now-playing-bar) {backdrop-filter:none!important}\n';
  if (!config.effects) discord += '\n#app-mount :is([class^="itemCard_"],[class^="panels_"],[class^="channelTextArea_"],[class^="searchBarComponent_"]) {backdrop-filter:none!important}\n';
  const js = source.script.replace('/*CSS*/', () => vars+'\n'+source.spotify+low)
    .replace('/*EFFECTS*/true',String(!!config.effects));
  return {'Opal.theme.css':discord, 'opal-glass.js':js};
}
const presets = {
  Opal:{panel:75,control:55,radius:24,hue:253,effects:true,side:75,input:55,message:94,art:14,info:68,edge:30},
  Arctic:{panel:85,control:68,radius:30,hue:186,effects:true,side:85,input:68,message:95,art:18,info:76,edge:42},
  Ink:{panel:40,control:24,radius:16,hue:226,effects:false,side:40,input:24,message:84,art:10,info:38,edge:18}
};
