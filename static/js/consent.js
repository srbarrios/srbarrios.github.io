/*
 * Cookie / storage consent (GDPR + Spanish LSSI art. 22.2) shared by oscarbarrios.tech and testops.tech.
 *
 * Categories
 *   necessary    always on: only remembers this choice (localStorage "ob_consent").
 *   analytics    Google Analytics 4 (tracking.js). Nothing is loaded or stored before "analytics" is granted.
 *   thirdparty   embedded content that contacts other companies: YouTube, Google Docs viewer, Microsoft Office
 *                viewer and Disqus comments. Iframes keep their address in data-consent-src until granted.
 *
 * Rules followed: no pre-ticked boxes, "Reject all" as prominent as "Accept all", choice can be changed at any time
 * from the "Privacy & cookies" link, choice expires after 12 months, withdrawing analytics removes GA cookies.
 *
 * API: window.OBConsent = { get(), has(cat), onChange(fn), open() }
 * Optional globals: OB_PRIVACY_URL (default /privacy/), OB_DISQUS (Disqus shortname).
 */
(function () {
  'use strict';

  var KEY = 'ob_consent', VERSION = 1, MAX_AGE = 365 * 24 * 3600 * 1000;
  var PRIVACY = window.OB_PRIVACY_URL || '/privacy/';
  var es = /^es/i.test(navigator.language || '');

  var T = es ? {
    title: 'Tu privacidad',
    text: 'Esta web usa Google Analytics para medir las visitas y puede mostrar contenido de terceros (vídeos, presentaciones y comentarios). No se activa nada hasta que elijas.',
    reject: 'Rechazar todo', accept: 'Aceptar todo', custom: 'Configurar', save: 'Guardar mi elección',
    nec: 'Necesarias', necTxt: 'Guardan tu elección. Siempre activas.',
    ana: 'Analítica', anaTxt: 'Google Analytics: páginas vistas, origen de la visita y ciudad aproximada. Cookies _ga durante un máximo de 14 meses.',
    thp: 'Contenido de terceros', thpTxt: 'YouTube, visor de Google Docs, visor de Microsoft Office y comentarios de Disqus. Estas empresas reciben tu IP y pueden instalar cookies.',
    more: 'Política de privacidad y cookies', link: 'Privacidad y cookies',
    ph: 'Este contenido lo sirve un tercero (%s). Al cargarlo, esa empresa recibirá tu IP y podrá instalar cookies.',
    load: 'Cargar contenido de terceros', cmt: 'Los comentarios los gestiona Disqus.'
  } : {
    title: 'Your privacy',
    text: 'This site uses Google Analytics to measure visits and may show third-party content (videos, slides and comments). Nothing is enabled until you choose.',
    reject: 'Reject all', accept: 'Accept all', custom: 'Customize', save: 'Save my choice',
    nec: 'Necessary', necTxt: 'Remember your choice. Always on.',
    ana: 'Analytics', anaTxt: 'Google Analytics: page views, where the visit came from and approximate city. _ga cookies for up to 14 months.',
    thp: 'Third-party content', thpTxt: 'YouTube, Google Docs viewer, Microsoft Office viewer and Disqus comments. These companies receive your IP and may set cookies.',
    more: 'Privacy and cookie policy', link: 'Privacy & cookies',
    ph: 'This content is served by a third party (%s). Loading it lets that company receive your IP and set cookies.',
    load: 'Load third-party content', cmt: 'Comments are provided by Disqus.'
  };

  // ---- state --------------------------------------------------------------------------------------
  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!s || s.v !== VERSION || !s.ts || Date.now() - s.ts > MAX_AGE) { return null; }
      return { analytics: !!s.analytics, thirdparty: !!s.thirdparty };
    } catch (e) { return null; }
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ts: Date.now(), analytics: !!c.analytics, thirdparty: !!c.thirdparty })); } catch (e) { /* private mode */ }
  }

  var state = read(), listeners = [];
  function emit() { listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* listener error */ } }); }

  function wipeAnalytics() {
    try { localStorage.removeItem('ob_for'); localStorage.removeItem('ob_visits'); sessionStorage.removeItem('ob_counted'); sessionStorage.removeItem('ob_origin'); sessionStorage.removeItem('ob_origin_host'); } catch (e) { /* ignore */ }
    var host = location.hostname.split('.'), domains = [location.hostname];
    for (var i = 1; i < host.length - 1; i++) { domains.push(host.slice(i).join('.')); }
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name.indexOf('_gat') === 0) {
        domains.forEach(function (d) { document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d; });
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  function set(next) {
    var before = state;
    state = { analytics: !!next.analytics, thirdparty: !!next.thirdparty };
    write(state);
    if (before && before.analytics && !state.analytics) { wipeAnalytics(); location.reload(); return; }
    if (before && before.thirdparty && !state.thirdparty) { location.reload(); return; }
    hideBanner();
    emit();
  }

  // ---- UI -----------------------------------------------------------------------------------------
  var css = '' +
    '#ob-cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;background:#fff;color:#222;' +
    'border:1px solid #c9ced6;border-radius:10px;box-shadow:0 6px 28px rgba(0,0,0,.28);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:16px}' +
    '#ob-cc h2{font-size:16px;margin:0 0 6px;color:#111}#ob-cc p{margin:0 0 10px;color:#333}#ob-cc a{color:#0b57d0;text-decoration:underline}' +
    '#ob-cc .ob-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}' +
    '#ob-cc button,.ob-ph button{flex:1 1 120px;padding:9px 12px;border-radius:6px;border:1px solid #1a1a1a;background:#fff;color:#111;font:600 14px system-ui,sans-serif;cursor:pointer}' +
    '#ob-cc button:focus-visible,.ob-ph button:focus-visible,#ob-link:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}' +
    '#ob-cc label{display:flex;gap:10px;align-items:flex-start;margin:8px 0;color:#222}#ob-cc input{margin-top:3px;width:18px;height:18px}' +
    '#ob-cc small{display:block;color:#555}#ob-opts{display:none;margin-top:6px}' +
    '#ob-link{position:fixed;left:8px;bottom:8px;z-index:2147482000;background:rgba(255,255,255,.92);color:#333;border:1px solid #c9ced6;border-radius:14px;' +
    'padding:2px 10px;font:12px system-ui,sans-serif;text-decoration:none}#ob-link:hover{background:#fff;text-decoration:underline}' +
    '.ob-ph{border:1px dashed #8a93a1;border-radius:8px;padding:18px;margin:12px 0;background:rgba(127,127,127,.08);color:inherit;font:14px/1.45 system-ui,sans-serif;text-align:center}' +
    '.ob-ph p{margin:0 0 10px}.ob-ph button{flex:none;background:#1a1a1a;color:#fff}' +
    '@media print{#ob-cc,#ob-link{display:none!important}}';

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { e.setAttribute(k, attrs[k]); } }
    if (html) { e.innerHTML = html; }
    return e;
  }

  var banner = null;
  function hideBanner() { if (banner && banner.parentNode) { banner.parentNode.removeChild(banner); } banner = null; }

  function showBanner(expanded) {
    hideBanner();
    var cur = state || { analytics: false, thirdparty: false };
    banner = el('div', { id: 'ob-cc', role: 'dialog', 'aria-labelledby': 'ob-cc-t', 'aria-describedby': 'ob-cc-d' });
    banner.innerHTML =
      '<h2 id="ob-cc-t">' + T.title + '</h2>' +
      '<p id="ob-cc-d">' + T.text + ' <a href="' + PRIVACY + '">' + T.more + '</a></p>' +
      '<div id="ob-opts">' +
        '<label><input type="checkbox" checked disabled> <span><b>' + T.nec + '</b><small>' + T.necTxt + '</small></span></label>' +
        '<label><input type="checkbox" id="ob-ana"' + (cur.analytics ? ' checked' : '') + '> <span><b>' + T.ana + '</b><small>' + T.anaTxt + '</small></span></label>' +
        '<label><input type="checkbox" id="ob-thp"' + (cur.thirdparty ? ' checked' : '') + '> <span><b>' + T.thp + '</b><small>' + T.thpTxt + '</small></span></label>' +
      '</div>' +
      '<div class="ob-row">' +
        '<button type="button" id="ob-rej">' + T.reject + '</button>' +
        '<button type="button" id="ob-cus">' + (expanded ? T.save : T.custom) + '</button>' +
        '<button type="button" id="ob-acc">' + T.accept + '</button>' +
      '</div>';
    document.body.appendChild(banner);
    var opts = banner.querySelector('#ob-opts');
    if (expanded) { opts.style.display = 'block'; }
    banner.querySelector('#ob-rej').onclick = function () { set({ analytics: false, thirdparty: false }); };
    banner.querySelector('#ob-acc').onclick = function () { set({ analytics: true, thirdparty: true }); };
    banner.querySelector('#ob-cus').onclick = function () {
      if (opts.style.display !== 'block') { opts.style.display = 'block'; this.textContent = T.save; return; }
      set({ analytics: banner.querySelector('#ob-ana').checked, thirdparty: banner.querySelector('#ob-thp').checked });
    };
    banner.querySelector('#ob-rej').focus();
  }

  function init() {
    document.head.appendChild(el('style', {}, css));
    var link = el('a', { id: 'ob-link', href: PRIVACY, 'aria-label': T.link }, T.link);
    link.addEventListener('click', function (e) { e.preventDefault(); showBanner(true); });
    document.body.appendChild(link);
    if (!state || !state.analytics) { wipeAnalytics(); } // clean leftovers from visits before the banner existed
    if (!state) { showBanner(false); }
    gateEmbeds();
  }

  // ---- third-party embeds -------------------------------------------------------------------------
  function hostName(u) { try { return new URL(u, location.href).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }

  function gateEmbeds() {
    var frames = document.querySelectorAll('iframe[data-consent-src]');
    for (var i = 0; i < frames.length; i++) { gateFrame(frames[i]); }
    gateDisqus();
  }

  function loadButton() {
    var b = el('button', { type: 'button' }, T.load);
    b.onclick = function () { set({ analytics: state ? state.analytics : false, thirdparty: true }); };
    return b;
  }

  function gateFrame(f) {
    if (f.getAttribute('data-ob-done')) { return; }
    if (state && state.thirdparty) {
      f.setAttribute('data-ob-done', '1');
      f.setAttribute('src', f.getAttribute('data-consent-src'));
      f.style.display = '';
      return;
    }
    if (f.getAttribute('data-ob-ph')) { return; }
    f.setAttribute('data-ob-ph', '1');
    f.style.display = 'none';
    var ph = el('div', { 'class': 'ob-ph' }, '<p>' + T.ph.replace('%s', hostName(f.getAttribute('data-consent-src'))) + '</p>');
    ph.appendChild(loadButton());
    if (f.parentNode) { f.parentNode.insertBefore(ph, f); }
  }

  var disqusLoaded = false;
  function gateDisqus() {
    var name = window.OB_DISQUS;
    if (!name) { return; }
    var thread = document.getElementById('disqus_thread');
    if (state && state.thirdparty) {
      if (disqusLoaded) { return; }
      disqusLoaded = true;
      if (thread) {
        thread.innerHTML = '';
        (document.head || document.body).appendChild(el('script', { src: '//' + name + '.disqus.com/embed.js', 'data-timestamp': String(+new Date()) }));
      }
      if (document.querySelector('.disqus-comment-count')) {
        document.body.appendChild(el('script', { id: 'dsq-count-scr', src: '//' + name + '.disqus.com/count.js', async: '' }));
      }
    } else if (thread && !thread.getAttribute('data-ob-ph')) {
      thread.setAttribute('data-ob-ph', '1');
      var ph = el('div', { 'class': 'ob-ph' }, '<p>' + T.cmt + ' ' + T.ph.replace('%s', 'disqus.com') + '</p>');
      ph.appendChild(loadButton());
      thread.appendChild(ph);
    }
  }

  // Frames added after load (e.g. PDF fallbacks injected by scripts)
  if ('MutationObserver' in window) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        for (var j = 0; j < muts[i].addedNodes.length; j++) {
          var n = muts[i].addedNodes[j];
          if (n.nodeType !== 1) { continue; }
          if (n.matches && n.matches('iframe[data-consent-src]')) { gateFrame(n); }
          else if (n.querySelectorAll) {
            var inner = n.querySelectorAll('iframe[data-consent-src]');
            for (var k = 0; k < inner.length; k++) { gateFrame(inner[k]); }
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  listeners.push(function () { gateEmbeds(); });

  window.OBConsent = {
    get: function () { return state; },
    has: function (cat) { return !!(state && state[cat]); },
    onChange: function (fn) { listeners.push(fn); if (state) { try { fn(state); } catch (e) { /* ignore */ } } },
    open: function () { showBanner(true); }
  };

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
