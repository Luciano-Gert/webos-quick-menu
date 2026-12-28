/* Packs the app for Homebrew Channel, on a computer: node tools/ipk.js
   Writes dist/<app>.ipk, for a release on GitHub, and docs/tv.json, the address people add in Homebrew Channel.
   The app's page there is docs/description.html, written by hand. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), REPO = 'https://github.com/Luciano-Gert/webos-quick-menu', T = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ipk-'));
const version = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim(), info = Object.assign(JSON.parse(fs.readFileSync(path.join(ROOT, 'tv-app/appinfo.json'))), { version }), id = info.id;
const app = path.join(T, 'data/usr/palm/applications', id), pkg = path.join(T, 'data/usr/palm/packages', id), name = `${id}_${version}_all.ipk`;

fs.cpSync(path.join(ROOT, 'tv-app'), app, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'app/icon.png'), path.join(app, 'icon.png'));
fs.writeFileSync(path.join(app, 'appinfo.json'), JSON.stringify(info, null, 2));
// Only what the project itself has in git, without what the TV does not need
for (const f of execFileSync('git', ['ls-files', 'app', 'glasshouse', 'logo-page', 'tools', 'tweaks', 'webos5', 'splash/presets', 'install.sh', 'quick-menu.sh', 'LICENSE', 'VERSION'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n'))
  if (!/^tools\/(ipk|speed)\.js$/.test(f)) { const to = path.join(app, 'project', f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); }
fs.mkdirSync(pkg, { recursive: true });
fs.writeFileSync(path.join(pkg, 'packageinfo.json'), JSON.stringify({ app: id, id, loc_name: info.title, package_format_version: 2, vendor: info.vendor, version }));
fs.mkdirSync(path.join(T, 'control'));
fs.writeFileSync(path.join(T, 'control/control'), `Package: ${id}\nVersion: ${version}\nSection: misc\nPriority: optional\nArchitecture: all\nInstalled-Size: 2000000\nMaintainer: N/A <nobody@example.com>\nDescription: ${info.title}\nwebOS-Package-Format-Version: 2\nwebOS-Packager-Version: x.y.x\n`);
// The tar of Linux has other words for it than the one of a Mac
const ROOTS = /GNU/.test(execFileSync('tar', ['--version'], { encoding: 'utf8' })) ? ['--owner=root:0', '--group=root:0'] : ['--uid', '0', '--gid', '0', '--uname', 'root', '--gname', 'root'];
const tar = d => execFileSync('tar', ['--format', 'ustar', ...ROOTS, '-czf', '-', ...fs.readdirSync(path.join(T, d))], { cwd: path.join(T, d), maxBuffer: 1e8, env: { ...process.env, COPYFILE_DISABLE: '1' } });
fs.writeFileSync(path.join(T, 'debian-binary'), '2.0\n'); for (const d of ['control', 'data']) fs.writeFileSync(path.join(T, d + '.tar.gz'), tar(d));
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
execFileSync(process.execPath, [path.join(ROOT, 'webos5/ipk.js'), path.join(ROOT, 'dist', name), ...['debian-binary', 'control.tar.gz', 'data.tar.gz'].map(f => path.join(T, f))]);
const ipk = fs.readFileSync(path.join(ROOT, 'dist', name)); fs.rmSync(T, { recursive: true });

const iconUri = 'https://raw.githubusercontent.com/Luciano-Gert/webos-quick-menu/main/app/icon.png', text = 'A fast, black quick menu for the Settings button of your remote. Open the app after installing it.';
fs.writeFileSync(path.join(ROOT, 'docs/tv.json'), JSON.stringify({ paging: { page: 1, count: 1, maxPage: 1, itemsTotal: 1 }, packages: [{ id, title: info.title, iconUri, shortDescription: text, fullDescriptionUrl: 'https://luciano-gert.github.io/webos-quick-menu/description.html', manifest: {
  id, version, type: 'web', title: info.title, appDescription: text, iconUri, sourceUrl: REPO, rootRequired: true,
  ipkUrl: `${REPO}/releases/download/v${version}/${name}`, ipkHash: { sha256: require('crypto').createHash('sha256').update(ipk).digest('hex') } } }] }, null, 2) + '\n');
console.log(name, Math.round(ipk.length / 1024) + ' KB');
