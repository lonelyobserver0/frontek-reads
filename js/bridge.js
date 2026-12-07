/* Frontek Reads — bridge verso start.frontek.dev (vedi bridge.html) */
(function () {
  'use strict';
  var ALLOWED = 'https://start.frontek.dev';
  function subs() {
    try { return JSON.parse(localStorage.getItem('frss.subs') || '[]') || []; }
    catch (e) { return []; }
  }
  function send() {
    var list = subs().map(function (s) {
      return { title: s.title || '', feed: s.feed || '', site: s.site || '' };
    }).filter(function (s) { return s.feed; });
    try { parent.postMessage({ type: 'frss.subs', subs: list }, ALLOWED); } catch (e) {}
  }
  // invia all'avvio…
  send();
  // …e su richiesta esplicita del parent (solo se è start)
  window.addEventListener('message', function (ev) {
    if (ev.origin === ALLOWED && ev.data && ev.data.type === 'frss.subs.request') send();
  });
})();
