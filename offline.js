// Offline app support for the self-hosted copy (GitHub Pages). Does nothing inside claude.ai.
(function () {
  if (typeof document === 'undefined') return;
  var hosted = /github\.io$/.test(location.hostname);
  if (!hosted) return;
  // Ask needs Claude, which the self-hosted copy doesn't have: hide it.
  var s = document.createElement('style');
  s.textContent = 'a[href="#ask"]{display:none!important}';
  document.head.appendChild(s);
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
