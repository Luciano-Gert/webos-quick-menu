/* Puts the menu on the TV and takes it off again, for people without SSH. The work is done by project/install.sh,
   which Homebrew Channel runs. */
(function () {
  'use strict';
  var PT = /^pt/i.test(navigator.language), DE = /^de/i.test(navigator.language), RU = /^ru/i.test(navigator.language), W = PT ? {
    checking: 'Verificando…', working: 'Só um momento…', none: 'Ainda não está instalado', on: 'Instalado', version: 'versão ', root: 'O Homebrew Channel não tem acesso root nesta TV. Abra o Homebrew Channel, confira nas configurações dele se "Root status" está ok e reinicie a TV.', failed: 'Não funcionou',
    full: 'Instalar com Glasshouse', fullText: 'O menu rápido e o painel completo, o visual da tela inicial do Glasshouse, telas pretas com o logo ao trocar de entrada, e sem o aviso de entrada da LG.', needs: 'O Glasshouse não está instalado nesta TV. Escolha a opção sem ele.',
    alone: 'Instalar sem Glasshouse', aloneText: 'O menu rápido e o painel completo, telas pretas com o logo ao trocar de entrada, e sem o aviso de entrada da LG.\n\nNão precisa do Glasshouse. Se ele estiver instalado, não é alterado.',
    safe: '\n\nSuas configurações da TV não mudam, e nada da LG é apagado. Depois, aperte o botão de configurações do controle.', done: 'Pronto. Aperte o botão de configurações do controle.',
    update: 'Atualizar', updateText: 'Instala a versão deste aplicativo. Seus logos e as configurações do menu ficam.',
    logos: 'Seus logos', logosText: 'Troque o nome e o logo de cada entrada pelo celular ou computador. Aperte OK para abrir a página.', scan: 'Aponte a câmera do celular para o código, ou abra este endereço na mesma rede. A página funciona enquanto esta tela estiver aberta.',
    remove: 'Remover', removeText: 'Traz de volta o menu da LG e desfaz todo o resto. Faça isto antes de desinstalar este aplicativo.', sure: 'Aperte OK de novo para remover', removed: 'Removido. O menu da LG está de volta.',
    report: 'Relatar um problema', reportText: 'Mostra um código para o seu celular com o que precisamos saber para corrigir: modelo da TV, versões e o registro da última instalação.', send: 'Aponte a câmera do celular para o código. Ele abre um relato no GitHub já preenchido, e você confere tudo antes de enviar. Sem GitHub? Mande uma foto desta tela.',
    unfit: 'Nesta TV, só por SSH', unfitText: 'Nesta TV o menu rápido da LG faz parte do sistema e não é um aplicativo, então este app não pode substituí-lo. Nada foi alterado.\n\nPara TVs assim existe uma versão com menos recursos, instalada por SSH a partir de um computador. Aperte OK para ver onde está o guia.',
    guide: 'Como instalar', guideScan: 'Aponte a câmera do celular para o código, ou abra este endereço no computador. O guia está em inglês e mostra cada passo.'
  } : DE ? {
    checking: 'Wird geprüft…', working: 'Einen Moment…', none: 'Noch nicht installiert', on: 'Installiert', version: 'Version ', root: 'Der Homebrew Channel hat auf diesem TV keinen Root-Zugriff. Öffne den Homebrew Channel, prüfe in seinen Einstellungen, ob „Root status“ auf ok steht, und starte den TV neu.', failed: 'Das hat nicht geklappt',
    full: 'Mit Glasshouse installieren', fullText: 'Das Schnellmenü und die komplette Einstellungsansicht, das neue Design für die Glasshouse-Startseite, ein schwarzer Bildschirm mit Logo beim Wechsel des Eingangs und keine Eingangsanzeige von LG mehr.', needs: 'Glasshouse ist auf diesem TV nicht installiert. Wähle die Option ohne Glasshouse.',
    alone: 'Ohne Glasshouse installieren', aloneText: 'Das Schnellmenü und die komplette Einstellungsansicht, ein schwarzer Bildschirm mit Logo beim Wechsel des Eingangs und keine Eingangsanzeige von LG mehr.\n\nGlasshouse wird nicht benötigt. Falls es installiert ist, bleibt es unverändert.',
    safe: '\n\nDeine TV-Einstellungen bleiben, wie sie sind, und nichts von LG wird gelöscht. Drücke danach die Einstellungstaste der Fernbedienung.', done: 'Fertig. Drücke die Einstellungstaste der Fernbedienung.',
    update: 'Aktualisieren', updateText: 'Installiert die Version aus dieser App. Deine Logos und die Einstellungen des Menüs bleiben erhalten.',
    logos: 'Deine Logos', logosText: 'Ändere Name und Logo jedes Eingangs mit dem Handy oder Computer. Drücke OK, um die Seite zu öffnen.', scan: 'Richte die Handykamera auf den Code oder öffne diese Adresse im selben Netzwerk. Die Seite funktioniert, solange diese Ansicht geöffnet ist.',
    remove: 'Entfernen', removeText: 'Holt das Menü von LG zurück und macht auch alles andere rückgängig. Tu das, bevor du diese App deinstallierst.', sure: 'Zum Entfernen noch einmal OK drücken', removed: 'Entfernt. Das Menü von LG ist zurück.',
    report: 'Problem melden', reportText: 'Zeigt einen Code für dein Handy mit allem, was wir zur Behebung brauchen: TV-Modell, Versionen und das Protokoll der letzten Installation.', send: 'Richte die Handykamera auf den Code. Er öffnet eine ausgefüllte Meldung auf GitHub, die du vor dem Absenden prüfen kannst. Kein GitHub? Schick ein Foto von diesem Bildschirm.',
    unfit: 'Auf diesem TV nur per SSH', unfitText: 'Auf diesem TV ist das Schnellmenü von LG Teil des Systems und keine App. Deshalb kann diese App es nicht ersetzen. Es wurde nichts geändert.\n\nFür solche TVs gibt es eine Version mit weniger Funktionen, die vom Computer aus per SSH installiert wird. Drücke OK, um zur Anleitung zu kommen.',
    guide: 'So wird es installiert', guideScan: 'Richte die Handykamera auf den Code oder öffne diese Adresse am Computer. Die Anleitung ist auf Englisch und zeigt jeden Schritt.'
  } : RU ? {
    checking: 'Проверка…', working: 'Подождите…', none: 'Меню пока не установлено', on: 'Меню установлено', version: 'версия ', root: 'У Homebrew Channel нет прав root на этом ТВ. Откройте настройки Homebrew Channel, убедитесь, что в поле «Root status» указано «ok», и перезагрузите ТВ.', failed: 'Не удалось выполнить операцию',
    full: 'Установить с Glasshouse', fullText: 'Быстрое меню и полная панель настроек, новое оформление главного экрана Glasshouse и чёрный экран с логотипом при смене входа. Баннер LG с названием входа будет скрыт.', needs: 'На этом ТВ нет Glasshouse. Выберите установку без него.',
    alone: 'Установить без Glasshouse', aloneText: 'Быстрое меню и полная панель настроек, чёрный экран с логотипом при смене входа. Баннер LG с названием входа будет скрыт.\n\nGlasshouse не требуется. Если он уже установлен, ничего в нём не изменится.',
    safe: '\n\nНастройки ТВ и файлы LG сохранятся. После установки нажмите кнопку настроек на пульте.', done: 'Готово. Нажмите кнопку настроек на пульте.',
    update: 'Обновить', updateText: 'Установит версию меню из этого приложения. Логотипы и настройки меню сохранятся.',
    logos: 'Ваши логотипы', logosText: 'Измените название и логотип каждого входа с телефона или компьютера. Нажмите OK, чтобы открыть страницу.', scan: 'Наведите камеру телефона на код или откройте адрес в той же сети. Страница доступна, пока открыт этот экран.',
    remove: 'Удалить', removeText: 'Вернёт меню LG и отменит остальные изменения. Выполните этот шаг перед удалением приложения.', sure: 'Для удаления нажмите OK ещё раз', removed: 'Меню удалено. Меню LG восстановлено.',
    report: 'Сообщить о проблеме', reportText: 'На экране появится код для телефона. В отчёт войдут модель ТВ, версии ПО и журнал последней установки.', send: 'Наведите камеру телефона на код. На GitHub откроется готовый отчёт. Проверьте его перед отправкой. Нет аккаунта на GitHub? Пришлите фото этого экрана.',
    unfit: 'На этом ТВ установка только по SSH', unfitText: 'На этом ТВ быстрое меню LG встроено в систему. Приложение не может его заменить. Ничего не изменилось.\n\nДля таких ТВ есть версия с меньшим набором функций. Её устанавливают с компьютера по SSH. Нажмите OK, чтобы открыть ссылку на инструкцию.',
    guide: 'Как установить', guideScan: 'Наведите камеру телефона на код или откройте этот адрес на компьютере. Инструкция на английском языке, в ней показан каждый шаг.'
  } : {
    checking: 'Checking…', working: 'One moment…', none: 'Not installed yet', on: 'Installed', version: 'version ', root: 'Homebrew Channel has no root access on this TV. Open Homebrew Channel, check in its settings that "Root status" is ok, and restart the TV.', failed: 'That did not work',
    full: 'Install with Glasshouse', fullText: 'The quick menu and the full panel, the Glasshouse Home design, black screens with a logo when you change inputs, and no more input banner from LG.', needs: 'Glasshouse is not installed on this TV. Choose the option without it.',
    alone: 'Install without Glasshouse', aloneText: 'The quick menu and the full panel, black screens with a logo when you change inputs, and no more input banner from LG.\n\nGlasshouse is not needed. If you have it, it is not changed.',
    safe: '\n\nYour TV\'s settings stay as they are, and nothing of LG\'s is deleted. Afterwards, press the Settings button of your remote.', done: 'Done. Press the Settings button of your remote.',
    update: 'Update', updateText: 'Installs the version that came with this app. Your logos and the menu\'s settings stay.',
    logos: 'Your logos', logosText: 'Change the name and the logo of each input from your phone or computer. Press OK to open the page.', scan: 'Point your phone\'s camera at the code, or open this address on the same network. The page works while this screen is open.',
    remove: 'Remove', removeText: 'Brings LG\'s menu back and undoes everything else. Do this before you uninstall this app.', sure: 'Press OK again to remove', removed: 'Removed. LG\'s menu is back.',
    report: 'Report a problem', reportText: 'Shows a code for your phone with what we need to fix it: the TV\'s model, the versions and the log of the last installation.', send: 'Point your phone\'s camera at the code. It opens a filled-in report on GitHub, and you check it before you send it. No GitHub? Send a photo of this screen.',
    unfit: 'Only over SSH on this TV', unfitText: 'On this TV, LG\'s quick menu is part of the system and not an app, so this app cannot replace it. Nothing was changed.\n\nFor such TVs there is a version with fewer features, installed over SSH from a computer. Press OK to see where the guide is.',
    guide: 'How to install it', guideScan: 'Point your phone\'s camera at the code, or open this address on your computer. The guide shows every step.'
  };
  function $(id) { return document.getElementById(id); }
  var DIR = decodeURI(location.pathname).replace(/[^\/]*$/, '') + 'project', HOME = '/var/lib/webos-quick-menu/install.sh', GUIDE = 'github.com/Luciano-Gert/webos-quick-menu#older-tvs';
  var tv = {}, busy = false, page = false, sure = false, alive = 0;

  function ask(uri, params, then) {
    var b = new PalmServiceBridge();
    b.onservicecallback = function (m) { var r = {}; try { r = JSON.parse(m); } catch (e) {} then(r); };
    b.call('luna://' + uri, JSON.stringify(params));
  }
  function run(command, then) {
    ask('org.webosbrew.hbchannel.service/exec', { command: command }, function (r) { then(r.returnValue !== false && !r.errorText, String(r.stdoutString || ''), String(r.stderrString || r.errorText || '')); });
  }
  // Homebrew Channel calls it an error when the last part of a command says no, and on a TV without the menu it does: so "true" ends it.
  function check(then) {
    run("id -u; [ -d /usr/palm/applications/com.webos.app.quicksettings ] && echo fits; [ -f /var/lib/tvweb/lib/home.js ] && echo glasshouse; cat '" + DIR + "/VERSION' | sed 's/^/mine: /'; [ -f " + HOME + " ] && sh " + HOME + ' status; true', function (ok, out, err) {
      function line(name) { return (new RegExp('^' + name + ': (.*)$', 'm').exec(out) || [])[1] || ''; }
      tv = { root: /^0\n/.test(out), why: err || 'id ' + out.split('\n')[0], fits: /^fits$/m.test(out), glasshouse: /^glasshouse$/m.test(out), parts: line('parts').trim(), version: line('version'), mine: line('mine'), menu: line('menu') };
      then();
    });
  }
  function install(what) {
    return function () {
      work("sh '" + DIR + "/install.sh' " + what, function (ok, out, err) { return ok && tv.parts && !(/menu/.test(tv.parts) && /^off/.test(tv.menu)) ? W.done : failure(out, err); });
    };
  }
  // Runs one command, looks at the TV again, and says how it went.
  function work(command, words) {
    busy = true; say(W.working);
    run(command + ' 2>&1', function (ok, out, err) { check(function () {
      busy = false; draw(); var said = words(ok, out, err), all = document.querySelectorAll('#list button');
      if (said.indexOf(W.failed) === 0) all[all.length - 1].focus();   // the report
      say(said);
    }); });
  }
  // Why the menu was refused, or what the installer said last. Homebrew Channel's own words are only "Command failed" and the whole command.
  function failure(out, err) { return W.failed + ': ' + ((/^menu: (?!on$).+/m.exec(out) || [])[0] || out.trim().split('\n').pop() || err).slice(0, 200); }
  function say(t) { $('state').textContent = t; }

  function options() {
    var report = { name: W.report, text: W.reportText, press: openReport };
    if (!tv.root) return [report];
    if (!tv.fits) return [{ name: W.guide, text: W.unfitText, press: openGuide }, report];
    if (!tv.parts) return [
      { name: W.full, text: tv.glasshouse ? W.fullText + W.safe : W.needs, off: !tv.glasshouse, press: install('all') },
      { name: W.alone, text: W.aloneText + W.safe, press: install('no-glasshouse') },
      report
    ];
    return [
      { name: W.logos, text: W.logosText, press: openPage },
      { name: W.update, text: W.updateText + '\n\n' + tv.version + ' → ' + tv.mine, off: tv.version === tv.mine, press: install(tv.parts) },
      { name: W.remove, text: W.removeText, press: function () {
        if (!sure) { sure = true; return say(W.sure); }
        work('sh ' + HOME + ' remove', function (ok, out, err) { return tv.parts ? failure(out, err) : W.removed; });
      } },
      report
    ];
  }
  function draw() {
    var list = $('list'); list.innerHTML = '';
    options().forEach(function (o) {
      var b = document.createElement('button');
      b.textContent = o.name; b.className = o.off ? 'off' : '';
      b.onfocus = function () { sure = false; closePage(); $('title').textContent = o.name; $('text').textContent = o.text; };
      b.onmouseenter = function () { b.focus(); };
      b.onclick = function () { if (!busy && !o.off) o.press(); };
      list.appendChild(b);
    });
    var first = list.querySelector('button:not(.off)'); if (first) first.focus();
    say(!tv.root ? W.failed : !tv.fits ? W.unfit : tv.parts ? W.on + ' · ' + W.version + tv.version : W.none);
    if (!tv.root) { $('title').textContent = 'Homebrew Channel'; $('text').textContent = W.root + '\n\n(' + tv.why.slice(0, 200) + ')'; }
  }

  function openPage() {
    if (page) return;
    busy = page = true; say(W.working);
    run('sh ' + HOME + ' page app', function (ok, out) {
      busy = false;
      var url = (/^http:\S+/.exec(out) || [])[0];
      if (!url) { page = false; return say(W.failed + ': ' + out); }
      if (!page) return run('sh ' + HOME + ' page off', function () {});   // left in the meantime
      say(W.on + ' · ' + W.version + tv.version);
      $('text').textContent = W.scan; $('url').textContent = url;
      alive = setInterval(function () { new Image().src = url + '&t=' + Date.now(); }, 5000);   // see alone.js
      drawCode(url, 348);
    });
  }
  function openGuide() { $('text').textContent = W.guideScan; $('url').textContent = GUIDE; drawCode('https://' + GUIDE, 348); }
  function drawCode(url, size) {
    var c = $('code'), g = c.getContext('2d'), m = qr(url), z = Math.floor(size / (m.length + 8));   // four empty squares around it, as phones expect
    c.width = c.height = z * (m.length + 8); c.hidden = false;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) g.fillRect((x + 4) * z, (y + 4) * z, z, z); }); });
  }

  // The report as a code for the phone and as text on the screen. Nothing is sent from here.
  function openReport() {
    var was = $('state').textContent; busy = true; say(W.working);
    run("sh '" + DIR + "/install.sh' report 2>&1", function (ok, out, err) {
      if (out) return show(out);
      // Homebrew Channel refuses to run anything. The TV itself still says which one it is.
      ask('com.webos.service.tv.systemproperty/getSystemInfo', { keys: ['modelName', 'firmwareVersion', 'sdkVersion'] }, function (r) {
        show('No answer: ' + (err || tv.why) + (r.modelName ? '\nTV ' + r.modelName.split('.')[0] + ', webOS ' + r.sdkVersion + ', firmware ' + r.firmwareVersion : ''));
      });
    });
    function show(out) {
      busy = false; say(was);
      var lines = out.replace(/[^\x20-\x7e\n]/g, '?').trim().split('\n'), url;
      // What is too long for a code loses the beginning of the log
      while ((url = 'https://github.com/Luciano-Gert/webos-quick-menu/issues/new?title=' + encodeURIComponent('[TV] ' + (/^TV (.*), firmware/m.exec(out) || [0, 'installation'])[1]) + '&body=' + encodeURIComponent('What went wrong?\n\n\n\n```\n' + lines.join('\n') + '\n```')).replace(/%20/g, '+').length > 1200 && lines.length > 6) lines.splice(5, 1);
      $('text').textContent = W.send; drawCode(url.replace(/%20/g, '+').slice(0, 1270), 500); document.querySelector('aside').className = 'report';
      do $('log').textContent = lines.join('\n'); while ($('log').getBoundingClientRect().bottom > 1030 && lines.length > 6 && lines.splice(5, 1));
    }
  }
  function closePage() {
    $('code').hidden = true; $('url').textContent = $('log').textContent = document.querySelector('aside').className = '';
    if (!page) return;
    page = false; clearInterval(alive);
    if (!busy) run('sh ' + HOME + ' page off', function () {});
  }

  document.addEventListener('keydown', function (e) {
    var all = [].slice.call(document.querySelectorAll('#list button')), at = all.indexOf(document.activeElement);
    if (e.keyCode === 38 || e.keyCode === 40) { e.preventDefault(); if (!busy && all.length) all[Math.max(0, Math.min(all.length - 1, at + (e.keyCode === 38 ? -1 : 1)))].focus(); }
    else if (e.keyCode === 461 || e.keyCode === 27) { e.preventDefault(); closePage(); setTimeout(function () { window.close(); }, 150); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { closePage(); var f = document.activeElement; if (f && f.onfocus) f.onfocus(); } });
  document.documentElement.lang = PT ? 'pt-BR' : DE ? 'de' : RU ? 'ru' : 'en';
  say(W.checking); check(draw);
})();
