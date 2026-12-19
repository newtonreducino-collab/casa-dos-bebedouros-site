// Links do Facebook no celular (19/12/2026): no Android, o aplicativo do Facebook pega o link
// facebook.com/casadosbebedouros e abre o feed, não a Página (Newton e Bárbara testaram). A primeira tentativa
// (fb://facewebmodal) abriu uma janela sem login com "Este conteúdo não está disponível". Agora o toque abre o
// aplicativo direto no perfil da Página pelo número dela (fb://profile/100066888557477). Sem o aplicativo, o Android
// cai no endereço normal; no iPhone, se o aplicativo não abrir em 1,5 s, vai para o endereço normal. No computador nada muda.
(function () {
  var ID = '100066888557477'; // número do perfil da Página (formato novo); 311755268946838 é o número antigo e deixava a tela carregando
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var iphone = /iPhone|iPad|iPod/i.test(ua);
  if (!android && !iphone) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="facebook.com/"]');
    if (!a) return;
    var web = a.href;
    e.preventDefault();
    if (android) {
      location.href = 'intent://profile/' + ID + '#Intent;scheme=fb;package=com.facebook.katana;S.browser_fallback_url=' +
        encodeURIComponent(web) + ';end';
      return;
    }
    var saiu = false;
    var marcar = function () { saiu = true; };
    document.addEventListener('visibilitychange', marcar, { once: true });
    window.addEventListener('pagehide', marcar, { once: true });
    location.href = 'fb://profile/' + ID;
    setTimeout(function () { if (!saiu && !document.hidden) location.href = web; }, 1500);
  });
})();
