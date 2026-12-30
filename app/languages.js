/* The languages. Each is one file in languages/, with the texts of the menu, the installer app and the logo page.
   To add one: copy languages/en.js, translate it, and put it in this list. What it leaves out is shown in English.
   Only English and the language in use are loaded. Then run the tests: they find every text that does not fit. */
(function (root) {
  // As each one calls itself, in the order of the menu
  var NAMES = { cs: 'Čeština', de: 'Deutsch', el: 'Ελληνικά', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', nl: 'Nederlands', pl: 'Polski', pt: 'Português', ru: 'Русский', tr: 'Türkçe' };
  var HERE = document.currentScript.src.replace(/[^\/]*$/, 'languages/');
  root.TEXTS = {};
  // Which file "it-IT" means. Without a wish, or with 'auto': the language of the TV, or of the phone.
  function find(wanted) {
    if (!wanted || wanted === 'auto') wanted = (root.webOSSystem || root.PalmSystem || {}).locale || navigator.language || '';
    var id = String(wanted).slice(0, 2).toLowerCase();
    return NAMES[id] ? id : 'en';
  }
  root.Languages = {
    names: NAMES, find: find,
    // While the page loads: there before the next script runs
    write: function (wanted) {
      var id = find(wanted);
      (id === 'en' ? ['en'] : ['en', id]).forEach(function (x) { document.write('<script src="' + HERE + x + '.js"><\/script>'); });
    },
    // Later, when another one is chosen
    load: function (id, then) {
      var s = document.createElement('script');
      s.src = HERE + id + '.js'; s.onload = then; document.head.appendChild(s);
    },
    part: function (name) { return Object.assign({}, TEXTS.en[name], TEXTS[find()][name]); }
  };
})(window);
