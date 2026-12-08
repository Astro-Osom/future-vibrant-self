// Our own visit counter for the homepage, /movie/ and /beta (Frank, Dec 8): visited, played a movie, signed up, and the link code
// (?r=, one per ad or post). No name, no email, no IP, no cookies, no outside tracker: one random id per page visit.
// The page must work the same when this file is blocked, so pages call it as window.fvsCount?.play('trailer').
(function () {
  var TRACK = 'https://tffhhfbuwahtavaghugj.supabase.co/functions/v1/site-track';
  var page = document.currentScript.getAttribute('data-page');
  var r = '';
  try { r = (new URLSearchParams(location.search).get('r') || '').toLowerCase(); } catch (e) {}
  if (!/^[a-z0-9]{6,16}$/.test(r)) r = '';
  var sid = '', abc = 'abcdefghijklmnopqrstuvwxyz0123456789', buf = new Uint8Array(20);
  try { crypto.getRandomValues(buf); } catch (e) { for (var i = 0; i < 20; i++) buf[i] = Math.floor(Math.random() * 256); }
  for (var j = 0; j < 20; j++) sid += abc[buf[j] % 36];
  var tz = '', q = 0, played = [], signed = false;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}

  function send() {
    q += 1;
    var body = JSON.stringify({ v: 1, sid: sid, r: r, page: page, q: q, played: played, signed: signed, ua: navigator.userAgent,
      vw: window.innerWidth, vh: window.innerHeight, tz: tz, lang: navigator.language || '', ref: document.referrer || '' });
    try { if (navigator.sendBeacon && navigator.sendBeacon(TRACK, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(TRACK, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (e) {}
  }
  window.fvsCount = {
    play: function (name) { if (played.indexOf(name) < 0) { played.push(name); send(); } },
    signup: function () { if (!signed) { signed = true; send(); } }
  };
  // keep the link code when a visitor goes between the homepage and the movie page
  if (r) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="/movie/"], a[href="/"], a[href^="/#"]');
    if (!a) return;
    var u = new URL(a.href);
    if (!u.searchParams.has('r')) { u.searchParams.set('r', r); a.href = u.href; }
  }, true);
  send();
})();
