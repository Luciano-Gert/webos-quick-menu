// install.sh on a TV whose quick menu is part of the system: the real scripts, with a pretend TV around them. No browser.
import fs from 'fs'; import os from 'os'; import path from 'path'; import {execFileSync, spawnSync} from 'child_process';
const HERE=path.join(import.meta.dirname,'..'), T=fs.mkdtempSync(path.join(os.tmpdir(),'older-')), P=T+'/project', ID='io.github.lucianogert.quickmenu', APPS=T+'/media/developer/apps/usr/palm/applications';
let bad=0; const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x))};
for(const f of ['app','webos5','install.sh','quick-menu.sh','VERSION'])fs.cpSync(HERE+'/'+f,P+'/'+f,{recursive:true});
fs.mkdirSync(T+'/bin'); fs.mkdirSync(APPS,{recursive:true}); fs.mkdirSync(T+'/var/lib/webosbrew/init.d',{recursive:true}); fs.mkdirSync(T+'/usr/lib/qt5/qml/QuickSettings',{recursive:true}); fs.mkdirSync(T+'/tmp');
for(const f of [P+'/install.sh',P+'/webos5/install.sh'])fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/(?<![\w$}\/.])\/(var\/lib|media\/developer|home\/root|usr\/palm|usr\/lib|tmp)\b/g,T+'/$1'));
const bin=(n,s)=>{fs.writeFileSync(T+'/bin/'+n,'#!/bin/sh\n'+s);fs.chmodSync(T+'/bin/'+n,0o755)};
bin('id','echo 0'); bin('ar','exec /usr/bin/ar "$@"'); bin('setsid','exec sleep 30'); bin('sleep','[ "$1" = 30 ] && exec /bin/sleep 30; exit 0'); // the bridge itself is not started
// LG's app installer: unpacks what it is given, and removes by id
bin('luna-send',`for a in "$@"; do case $a in luna:*) U=$a;; {*) J=$a;; esac; done
I=$(echo "$J" | sed -n 's/.*"id":"\\([^"]*\\)".*/\\1/p'); echo "$U $J" >> ${T}/calls
case $U in */dev/remove) rm -rf "${APPS}/$I";; */dev/install) F=$(echo "$J" | sed -n 's/.*"ipkUrl":"\\([^"]*\\)".*/\\1/p'); mkdir -p ${T}/un && cd ${T}/un && ar x "$F" && tar xzf data.tar.gz && cp -R usr/palm/applications/. ${APPS}/ ;;
*/listApps) for d in ${APPS}/*; do echo "\\"id\\":\\"$(basename $d)\\""; done;; */getSystemInfo) echo '{"modelName":"OLED55B9SLA","sdkVersion":"4.10.0","firmwareVersion":"05.50.00"}';; esac`);
const run=(...a)=>{const r=spawnSync('sh',[P+'/install.sh',...a],{encoding:'utf8',env:{...process.env,PATH:T+'/bin:'+process.env.PATH}});return{out:(r.stdout+r.stderr).trim(),code:r.status}}, keys=()=>JSON.parse(fs.readFileSync(T+'/home/root/.config/lginputhook/keybinds.json','utf8'));
let r=run('report'); ok('a report before installing',/^Quick Menu .*\nTV OLED55B9SLA, webOS 4\.10\.0/.test(r.out)&&r.code===0,r); r=run('status'); ok('status before installing',r.out==='not installed',r);
fs.mkdirSync(APPS+'/'+ID+'/project',{recursive:true}); fs.mkdirSync(T+'/home/root/.config/lginputhook',{recursive:true}); fs.writeFileSync(T+'/home/root/.config/lginputhook/keybinds.json','{"5":{"action":"launch","id":"other"}}');
r=run(); ok('installs',/^on$/m.test(r.out)&&r.code===0,r); ok('under an id of its own',fs.existsSync(APPS+'/'+ID+'.panel/index.html')&&JSON.parse(fs.readFileSync(APPS+'/'+ID+'.panel/appinfo.json')).id===ID+'.panel'); ok('the installer app stays',fs.existsSync(APPS+'/'+ID+'/project'));
ok('the Settings button opens it, other buttons stay',keys()[139]?.id===ID+'.panel'&&keys()[5]?.id==='other',keys()); ok('the page knows the bridge',/QM_BRIDGE=\{port:1843,token:"[0-9a-f]{32}"/.test(fs.readFileSync(APPS+'/'+ID+'.panel/mine/bridge.js','utf8')));
r=run('status'); ok('status',/^version: \d.*\nparts: panel\nmenu: on, bridge on$/.test(r.out),r); r=run('report'); ok('the report has the installation',/installed: panel \d/.test(r.out)&&/ended with 0/.test(r.out),r);
r=run('splash'); ok('other parts are refused',r.code===1&&/only the menu itself/.test(r.out),r); ok('and nothing is broken by that',/menu: on/.test(run('status').out));
// what the first version of the pull request left behind: the menu itself under the installer app's id
fs.rmSync(APPS+'/'+ID,{recursive:true}); fs.mkdirSync(APPS+'/'+ID); run(); ok('the menu under the old id goes away',!fs.existsSync(APPS+'/'+ID)&&fs.existsSync(APPS+'/'+ID+'.panel'));
fs.renameSync(T+'/bin/ar',T+'/bin/ar.off'); fs.writeFileSync(T+'/bin/ar','#!/bin/sh\nexit 1'); fs.chmodSync(T+'/bin/ar',0o755); r=run(); ok('an installation that fails says so',/installation failed/.test(r.out)&&r.code===1,r); fs.rmSync(T+'/bin/ar'); fs.renameSync(T+'/bin/ar.off',T+'/bin/ar'); run(); fs.mkdirSync(APPS+'/'+ID+'/project',{recursive:true}); r=run('remove'); ok('remove',r.out==='off'&&!fs.existsSync(APPS+'/'+ID+'.panel')&&!keys()[139]&&keys()[5]&&!fs.existsSync(T+'/var/lib/webosbrew/init.d/50-quick-menu'),r); ok('remove leaves the installer app',fs.existsSync(APPS+'/'+ID+'/project')); ok('status after it',run('status').out==='not installed');
fs.mkdirSync(T+'/usr/palm/applications/com.webos.app.quicksettings',{recursive:true}); fs.writeFileSync(T+'/calls',''); r=run('status'); ok('a TV with the app does not come here',r.out==='not installed'&&!fs.readFileSync(T+'/calls','utf8'),r);
fs.rmSync(T,{recursive:true}); console.log(bad?bad+' PROBLEMS':'OLDER OK'); process.exit(bad?1:0);
