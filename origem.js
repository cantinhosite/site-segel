/* Origem do contato: troca "vim pelo site da Segel" no texto do WhatsApp
   conforme de onde a pessoa chegou (anúncio Google, busca Google, Instagram, Facebook).
   Sem essa informação, o texto continua "vim pelo site da Segel". */
(function(){
  var K = 'segel_origem', DIAS = 30, BASE = 'vim pelo site da Segel';
  var FRASES = {
    anuncio:   'vim pelo anúncio da Segel no Google',
    perfil:    'vi a Segel no Google Maps',
    google:    'achei a Segel no Google',
    instagram: 'vim pelo Instagram da Segel',
    facebook:  'vim pelo Facebook da Segel'
  };
  function detecta(){
    var q = new URLSearchParams(location.search), h = '';
    try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch(e){}
    var o = (q.get('origem') || '').toLowerCase();
    if (FRASES[o]) return o;
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || /cpc|ads|paid/i.test(q.get('utm_medium') || '')) return 'anuncio';
    if (/(^|\.)instagram\.com$/.test(h)) return 'instagram';
    if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(h)) return 'facebook';
    if (/(^|\.)google\.[a-z.]+$/.test(h)) return 'google';
    return null;
  }
  var origem = null;
  try {
    origem = detecta();
    if (origem) localStorage.setItem(K, JSON.stringify({o: origem, t: Date.now()}));
    else {
      var s = JSON.parse(localStorage.getItem(K) || 'null');
      if (s && FRASES[s.o] && Date.now() - s.t < DIAS * 864e5) origem = s.o;
    }
  } catch(e){}
  window.segelTexto = function(t){ return origem ? t.replace(BASE, FRASES[origem]) : t; };
  function ajusta(a){
    var h = a.getAttribute('href') || '', i = h.indexOf('?text=');
    if (!origem || h.indexOf('wa.me') < 0 || i < 0) return;
    var t = decodeURIComponent(h.slice(i + 6)), n = window.segelTexto(t);
    if (n !== t) a.setAttribute('href', h.slice(0, i + 6) + encodeURIComponent(n));
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a) ajusta(a);
  }, true);
  document.addEventListener('DOMContentLoaded', function(){
    [].forEach.call(document.querySelectorAll('a[href*="wa.me"]'), ajusta);
  });
})();
