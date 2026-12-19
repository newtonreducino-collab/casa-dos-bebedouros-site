// Links do Facebook no celular (19/12/2026, Newton e Bárbara testaram): no Android, o aplicativo do Facebook pega o link
// facebook.com/casadosbebedouros e abre o feed, não a Página. Aqui, no celular, o toque abre o aplicativo já na Página
// (endereço fb://facewebmodal, que o aplicativo entende). Sem o aplicativo, o Android cai no endereço normal; no iPhone,
// se o aplicativo não abrir em 1,5 s, vai para o endereço normal. No computador nada muda.
(function () {
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var iphone = /iPhone|iPad|iPod/i.test(ua);
  if (!android && !iphone) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="facebook.com/"]');
    if (!a) return;
    var web = a.href;
    var app = 'fb://facewebmodal/f?href=' + encodeURIComponent(web);
    e.preventDefault();
    if (android) {
      location.href = 'intent://facewebmodal/f?href=' + encodeURIComponent(web) +
        '#Intent;scheme=fb;package=com.facebook.katana;S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
      return;
    }
    var saiu = false;
    var marcar = function () { saiu = true; };
    document.addEventListener('visibilitychange', marcar, { once: true });
    window.addEventListener('pagehide', marcar, { once: true });
    location.href = app;
    setTimeout(function () { if (!saiu && !document.hidden) location.href = web; }, 1500);
  });
})();
