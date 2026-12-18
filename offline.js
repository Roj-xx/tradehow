// Offline app support for the self-hosted copy (GitHub Pages). Does nothing inside claude.ai.
(function () {
  if (typeof document === 'undefined') return;
  var hosted = /github\.io$/.test(location.hostname);
  if (!hosted) return;
  // Ask, the AI tools and "Ask about this card" need Claude, which the self-hosted copy doesn't have: hide them.
  var s = document.createElement('style');
  s.textContent = ['#ask', '#tool-coach', '#tool-plan', '#tool-check', '#tool-quiz', '#tool-chart'].map(function (h) { return 'a[href="' + h + '"]'; }).concat('.askcard').join(',') + '{display:none!important}';
  document.head.appendChild(s);
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
