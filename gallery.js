// gallery.js — filters and larger view for the couples gallery (EN + ES). Added Dec 29, 2026.
(function () {
  var grid = document.getElementById('galGrid'), dlg = document.getElementById('galDlg');
  if (!grid || !dlg) return;
  var ES = document.documentElement.lang === 'es';
  var items = Array.prototype.slice.call(grid.children), buttons = document.querySelectorAll('.gal-filters button');
  var count = document.getElementById('galCount'), img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption'), at = 0, opener = null;
  function shown() { return items.filter(function (li) { return !li.hidden; }); }
  function track(n, p) { try { if (window.posthog && posthog.capture) posthog.capture(n, p); } catch (e) {} }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      items.forEach(function (li) { li.hidden = f !== 'all' && li.dataset.type !== f; });
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var n = shown().length; count.textContent = ES ? 'Mostrando ' + n + ' fotos' : 'Showing ' + n + ' photos';
      track('gallery_filter', { filter: f });
    });
  });
  function show(i) {
    var list = shown(); at = (i + list.length) % list.length;
    var b = list[at].querySelector('.gal-item'), th = b.querySelector('img');
    img.src = b.dataset.full; img.alt = th.alt; opener = b;
    cap.textContent = b.querySelector('.cap').textContent + (ES ? ' \u00b7 Foto ' + (at + 1) + ' de ' : ' \u00b7 Photo ' + (at + 1) + ' of ') + list.length;
  }
  items.forEach(function (li) {
    li.querySelector('.gal-item').addEventListener('click', function () {
      show(shown().indexOf(li)); dlg.showModal(); document.body.style.overflow = 'hidden';
      track('gallery_photo_open', { type: li.dataset.type });
    });
  });
  dlg.querySelector('[data-prev]').addEventListener('click', function () { show(at - 1); });
  dlg.querySelector('[data-next]').addEventListener('click', function () { show(at + 1); });
  dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { document.body.style.overflow = ''; if (opener) opener.focus(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
})();
