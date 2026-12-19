// The self-hosted copy (GitHub Pages, or a local server while testing) has no Claude: no account, no AI, no Claude downloads.
// Loaded first so app.js can read window.KitaOffline. Inside claude.ai (window.claude exists) this does nothing.
(function () {
  if (typeof document === 'undefined') return;
  var hosted = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  window.KitaOffline = hosted && !window.claude;
  if (!window.KitaOffline) return;
  // Ask, the AI tools and every link into them need Claude: hide them. The AI course itself stays readable.
  var s = document.createElement('style');
  s.textContent = ['#ask', '#tool-coach', '#tool-plan', '#tool-check', '#tool-quiz', '#tool-chart'].map(function (h) { return 'a[href="' + h + '"]'; }).concat('.askcard').join(',') + '{display:none!important}';
  document.head.appendChild(s);
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
