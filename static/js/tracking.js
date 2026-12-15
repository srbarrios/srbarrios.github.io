/*
 * GA4 tracking for oscarbarrios.tech (shared by the Jekyll pages and static/assets/cv.html).
 *
 * Runs only after the visitor grants "analytics" in consent.js (window.OBConsent).
 * Needs, before it loads:  window.OB_GA_ID = 'G-XXXX';  window.OB_PAGE = { type: 'home|post|blog_index|cv|talk|other', title: '...' }
 *
 * What it records
 *  - Who: a "for" campaign tag (?for=acme or ?utm_source=acme&utm_medium=application) kept first-touch in
 *    localStorage and sent as target_company (event param + user property), plus new/returning visitor.
 *  - What: page_view with page_type, section_view (home), cv_view / cv_read / cv_print / cv_download,
 *    scroll_depth, time_on_page, page_exit, contact/project/blog/outbound clicks.
 *  - Never: bots/headless browsers, or the owner (?notrack=1 once per browser, ?notrack=0 to undo).
 * gtag.js itself is injected after the first interaction (or after 6 s visible) to keep the page fast,
 * but commands are queued in dataLayer right away so the order js -> config -> events is preserved.
 */
(function () {
  'use strict';

  var ID = window.OB_GA_ID;
  if (!ID) { return; }

  var ua = navigator.userAgent || '';
  if (navigator.webdriver || /HeadlessChrome|PhantomJS|Lighthouse|bot|crawl|spider|slurp|python|curl|wget|java\//i.test(ua)) { return; }

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  // The owner can opt out once per browser: /?notrack=1 (undo with ?notrack=0). Needs no consent: it only stops tracking.
  try {
    var q0 = new URLSearchParams(location.search);
    if (q0.get('notrack') === '1') { localStorage.setItem('ob_internal', '1'); }
    if (q0.get('notrack') === '0') { localStorage.removeItem('ob_internal'); }
  } catch (e) { /* ignore */ }

  // Nothing below runs (no cookies, no storage, no request to Google) until the visitor grants "analytics".
  function start() {
  var qs;
  try { qs = new URLSearchParams(location.search); } catch (e) { qs = { get: function () { return null; } }; }

  if (store.get('ob_internal') === '1') { return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  function slug(v) {
    return (v || '').toString().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }

  // ---- Who is looking: company tag (first touch), visitor type ------------------------------------
  var company = slug(qs.get('for') || qs.get('company') ||
    (/^(application|recruiter|referral|email|message)$/i.test(qs.get('utm_medium') || '') ? qs.get('utm_source') : ''));
  if (company) { store.set('ob_for', company); } else { company = store.get('ob_for') || ''; }

  var visits = parseInt(store.get('ob_visits') || '0', 10) || 0;
  if (!session.get('ob_counted')) { visits += 1; store.set('ob_visits', String(visits)); session.set('ob_counted', '1'); }
  var visitorType = visits > 1 ? 'returning' : 'new';

  // ---- Page ---------------------------------------------------------------------------------------
  var page = window.OB_PAGE || {};
  var path = location.pathname;
  var type = page.type || (/\/cv\.html$/.test(path) ? 'cv' : (path === '/' ? 'home' : 'other'));
  var isCv = type === 'cv';

  // Where the visitor jumped from (first page of the visit only; later pages keep the entry origin).
  var refHost = '';
  try { refHost = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) { refHost = ''; }
  if (refHost === location.hostname.replace(/^www\./, '')) { refHost = ''; }
  function originOf(h) {
    if (!h) { return 'direct'; }
    if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(h)) { return 'linkedin'; }
    if (/(^|\.)github\.(com|io)$/.test(h)) { return 'github'; }
    if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo)\./.test(h)) { return 'search'; }
    if (/(^|\.)(t\.co|x\.com|twitter\.com|mastodon\.|bsky\.app)/.test(h)) { return 'social'; }
    if (/(^|\.)testops\.tech$/.test(h)) { return 'testops_blog'; }
    if (/mail\.|outlook\.|gmail\./.test(h)) { return 'email'; }
    return 'other';
  }
  var origin = session.get('ob_origin');
  if (!origin) {
    origin = originOf(refHost);
    // A tagged link (?utm_source=linkedin&utm_medium=profile) beats the referrer: LinkedIn and email clients
    // often strip it. Application links (?utm_medium=application) carry a company in utm_source, not a site.
    var uSrc = slug(qs.get('utm_source') || '');
    if (uSrc) {
      if (/^(application|recruiter|referral|email|message)$/i.test(qs.get('utm_medium') || '')) { if (origin === 'direct') { origin = slug(qs.get('utm_medium')); } }
      else { origin = uSrc; }
    }
    session.set('ob_origin', origin);
    session.set('ob_origin_host', refHost);
  }
  refHost = session.get('ob_origin_host') || refHost;

  var config = { page_type: type, content_group: type, visit_number: visits, traffic_origin: origin, referrer_host: refHost || 'direct',
    allow_google_signals: false, allow_ad_personalization_signals: false };
  if (company) { config.target_company = company; }
  if (qs.get('ga_debug') === '1') { config.debug_mode = true; }

  gtag('js', new Date());
  var userProps = { visitor_type: visitorType };
  if (company) { userProps.target_company = company; }
  gtag('set', 'user_properties', userProps);
  gtag('config', ID, config);

  var loaded = false;
  var wake = ['scroll', 'mousemove', 'touchstart', 'keydown', 'click'];
  function loadLib() {
    if (loaded) { return; }
    loaded = true;
    wake.forEach(function (e) { removeEventListener(e, loadLib, true); });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }
  wake.forEach(function (e) { addEventListener(e, loadLib, { capture: true, passive: true }); });
  setTimeout(function () { if (document.visibilityState === 'visible') { loadLib(); } }, 6000);

  function track(name, params) {
    params = params || {};
    params.transport_type = 'beacon';
    gtag('event', name, params);
  }

  // ---- CV page: the signal that matters ------------------------------------------------------------
  if (isCv) { track('cv_view', { traffic_origin: origin, referrer_host: refHost || 'direct' }); }
  addEventListener('beforeprint', function () { if (isCv) { track('cv_print'); } });

  // ---- Home sections ------------------------------------------------------------------------------
  if (type === 'home' && 'IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var big = en.intersectionRect && en.intersectionRect.height >= window.innerHeight * 0.4;
        if (en.isIntersecting && (en.intersectionRatio >= 0.4 || big) && en.target.id && !seen[en.target.id]) {
          seen[en.target.id] = true;
          track('section_view', { section_id: en.target.id });
          io.unobserve(en.target);
        }
      });
    }, { threshold: [0.1, 0.25, 0.4, 0.6, 0.9] });
    var secs = document.querySelectorAll('section[id]');
    for (var i = 0; i < secs.length; i++) { io.observe(secs[i]); }
  }

  // ---- Scroll depth, engaged time, exit -------------------------------------------------------------
  var maxScroll = 0, sent = {}, steps = [25, 50, 75, 90, 100];
  function scrollPct() {
    var d = document.documentElement;
    var h = Math.max(d.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
    return h <= 0 ? 100 : Math.min(100, Math.round((window.pageYOffset || d.scrollTop) / h * 100));
  }
  var ticking = false;
  addEventListener('scroll', function () {
    if (ticking) { return; }
    ticking = true;
    setTimeout(function () {
      ticking = false;
      var p = scrollPct();
      if (p > maxScroll) { maxScroll = p; }
      steps.forEach(function (s) {
        if (maxScroll >= s && !sent[s]) { sent[s] = true; track('scroll_depth', { percent: s }); }
      });
    }, 200);
  }, { passive: true });

  var visible = 0, marks = [15, 30, 60, 120, 300], cvRead = false;
  setInterval(function () {
    if (document.visibilityState !== 'visible') { return; }
    visible += 1;
    if (marks.indexOf(visible) !== -1) { track('time_on_page', { seconds: visible }); }
    if (isCv && !cvRead && visible >= 45 && maxScroll >= 50) { cvRead = true; track('cv_read', { seconds: visible, percent: maxScroll }); }
  }, 1000);

  var exited = false;
  function exit() {
    if (exited || visible < 1) { return; }
    exited = true;
    track('page_exit', { engaged_seconds: visible, max_scroll: maxScroll });
  }
  addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { exit(); } });
  addEventListener('pagehide', exit);
  addEventListener('pageshow', function () { exited = false; });

  // ---- Clicks -------------------------------------------------------------------------------------
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) { return; }
    var href = a.getAttribute('href') || '';
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var base = { link_url: a.href, from_page: type };

    function send(name, extra) {
      var p = { link_url: base.link_url, from_page: base.from_page };
      for (var k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) { p[k] = extra[k]; } }
      track(name, p);
    }

    if (/\/cv\.pdf$/i.test(url.pathname)) {
      send('cv_download', { file_name: 'cv.pdf' });
    } else if (/\/cv\.html$/i.test(url.pathname)) {
      send('cv_link_click', { file_name: 'cv.html' });
    } else if (href.indexOf('mailto:') === 0) {
      send('contact_click', { method: 'email' });
    } else if (href.indexOf('tel:') === 0) {
      send('contact_click', { method: 'phone' });
    } else if (url.hostname.indexOf('linkedin.com') !== -1) {
      send('contact_click', { method: 'linkedin' });
    } else if (url.hostname === 'github.com' || url.hostname === 'gitlab.com') {
      var parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) { send('project_click', { project_name: parts[0] + '/' + parts[1], host: url.hostname }); }
      else { send('contact_click', { method: url.hostname.split('.')[0] }); }
    } else if (url.hostname === 'testops.tech') {
      send('blog_click', { destination: url.pathname });
    } else if (url.hostname && url.hostname !== location.hostname) {
      send('outbound_click', { link_domain: url.hostname });
    }
  }, true);
  }

  if (!window.OBConsent) { return; }
  var started = false;
  window.OBConsent.onChange(function (c) {
    if (c && c.analytics && !started) { started = true; start(); }
  });
})();
