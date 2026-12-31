// season.js — seasonal banner + menu link, English and Spanish (added Dec 29, 2026).
// Loaded right after </header> on every page so the banner is there before the page paints.
// To run the next holiday (March 17), add another entry to SEASONS. Each one turns itself on and off.
(function () {
  var SEASONS = [{
    id: 'valentines-2027',
    from: '2027-01-02T00:00:00-08:00',
    until: '2027-02-15T00:00:00-08:00',
    en: { label: "Valentine's announcement", nav: "Valentine's", navHref: '/services.html#valentines',
          lead: "Valentine's Day is a Sunday", body: 'Ceremonies from $175 on Feb 14. Regular prices Feb 12 and 13.', cta: 'Grab your time', href: '/book.html#bkVal' },
    es: { label: 'Anuncio de San Valent\u00edn', nav: 'San Valent\u00edn', navHref: '/oficiante-de-bodas-en-espanol.html#san-valentin',
          lead: 'San Valent\u00edn cae en domingo', body: 'Ceremonias desde $175 el 14 de febrero. Precios regulares el 12 y el 13.', cta: 'Reserven su hora', href: '/book.html?idioma=es#bkVal' }
  }];
  var now = Date.now(), s = null;
  SEASONS.forEach(function (x) { if (now >= Date.parse(x.from) && now < Date.parse(x.until)) s = x; });
  window.MIM_SEASON = s;
  var header = document.querySelector('.site-header');
  if (!s || !header) return;
  var lang = (document.documentElement.lang === 'es' || new URLSearchParams(location.search).get('idioma') === 'es') ? 'es' : 'en';
  var t = s[lang];
  function track(where) { try { if (window.posthog && posthog.capture) posthog.capture('season_click', { season: s.id, where: where, page: location.pathname }); } catch (e) {} }

  var heart = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 21.6C5.4 16.2 1.5 12.6 1.5 8.4 1.5 5.4 3.9 3 6.9 3c1.9 0 3.7 1 5.1 2.6C13.4 4 15.2 3 17.1 3c3 0 5.4 2.4 5.4 5.4 0 4.2-3.9 7.8-10.5 13.2Z"/></svg>';
  var bar = document.createElement('aside');
  bar.className = 'season-bar'; bar.lang = lang; bar.setAttribute('aria-label', t.label);
  bar.innerHTML = '<p>' + heart + '<span><strong>' + t.lead + '.</strong> ' + t.body + ' <a href="' + t.href + '">' + t.cta + '</a></span>' + heart + '</p>';
  header.parentNode.insertBefore(bar, header);
  bar.querySelector('a').addEventListener('click', function () { track('banner'); });

  var links = document.getElementById('navLinks');
  if (links) {
    var a = document.createElement('a');
    a.href = t.navHref; a.textContent = t.nav; a.className = 'nav-season'; a.lang = lang;
    a.addEventListener('click', function () { track('menu'); });
    var after = links.querySelector('[data-nav="gallery"]');
    links.insertBefore(a, after ? after.nextSibling : links.firstChild);
  }
})();
