// Links do Facebook no celular Android (19/12/2026). O link normal (facebook.com/casadosbebedouros) aberto pelo
// navegador fazia o aplicativo do Facebook mostrar o feed, não a Página (Newton e Bárbara testaram). Tentativas que
// falharam: fb://facewebmodal (janela sem login, "conteúdo não disponível") e fb://profile/<número> (tela carregando).
// O que funcionou no teste do Newton: entregar o mesmo endereço ao aplicativo por intent:// (opção 3 da página de
// teste). Sem o aplicativo, o Android abre o endereço normal no navegador. iPhone e computador: link normal, nada muda.
(function () {
  if (!/Android/i.test(navigator.userAgent || '')) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="facebook.com/"]');
    if (!a) return;
    var web = a.href;
    e.preventDefault();
    location.href = 'intent://' + web.replace(/^https?:\/\//, '') +
      '#Intent;scheme=https;package=com.facebook.katana;S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
  });
})();
