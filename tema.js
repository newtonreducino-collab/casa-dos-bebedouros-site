// Tema claro/escuro do site (25/11/2026), usado por todas as páginas.
// Carregar no <head>, sem defer, para a página já abrir na cor certa.
// - Sem escolha: segue o modo do celular ou do computador.
// - Botão sol/lua (.tema-botao): fixa a escolha, guardada neste navegador (localStorage, chave "tema").
// - Para testar: ?tema=escuro ou ?tema=claro no endereço força um dos dois.
(function () {
  var raiz = document.documentElement;

  function temaEscolhido() {
    try { var t = localStorage.getItem('tema'); return (t === 'escuro' || t === 'claro') ? t : null; } catch (e) { return null; }
  }

  function aplicarTema() {
    var q = location.search, escolha = temaEscolhido(), escuro;
    if (/[?&]tema=escuro\b/.test(q)) escuro = true;
    else if (/[?&]tema=claro\b/.test(q)) escuro = false;
    else if (escolha) escuro = escolha === 'escuro';
    else escuro = !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    if (escuro) raiz.setAttribute('data-tema', 'escuro');
    else raiz.removeAttribute('data-tema');
    return escuro;
  }

  aplicarTema();

  // Logo do topo em branco e ícones em verde claro no escuro (e de volta no claro).
  // Funciona em qualquer pasta do site (img/... ou ../img/...).
  function trocaImagens(escuro) {
    document.querySelectorAll('.marca img, img.logo').forEach(function (logo) {
      var s = logo.getAttribute('src') || '';
      logo.setAttribute('src', s.replace(/logo-horizontal(-branco)?\.svg$/, escuro ? 'logo-horizontal-branco.svg' : 'logo-horizontal.svg'));
    });
    document.querySelectorAll('img').forEach(function (im) {
      var s = im.getAttribute('src') || '';
      if (!/(^|\/)img\/icone-[a-z-]+\.svg$/.test(s) || /-branco\.svg$/.test(s) || im.closest('.btn-branco')) return;
      var base = s.replace(/-claro\.svg$/, '.svg');
      im.setAttribute('src', escuro ? base.replace(/\.svg$/, '-claro.svg') : base);
    });
  }

  function iniciar() {
    var botao = document.querySelector('.tema-botao');
    function mostra(escuro) {
      trocaImagens(escuro);
      if (botao) {
        var texto = escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro';
        botao.setAttribute('aria-label', texto);
        botao.setAttribute('title', texto);
      }
    }
    mostra(raiz.getAttribute('data-tema') === 'escuro');

    // Mudou o modo do aparelho: o site acompanha, a não ser que a pessoa tenha escolhido no botão
    if (window.matchMedia) {
      var modo = matchMedia('(prefers-color-scheme: dark)');
      var mudou = function () { mostra(aplicarTema()); };
      if (modo.addEventListener) modo.addEventListener('change', mudou); else if (modo.addListener) modo.addListener(mudou);
    }

    if (botao) botao.addEventListener('click', function () {
      var vaiEscuro = raiz.getAttribute('data-tema') !== 'escuro';
      try { localStorage.setItem('tema', vaiEscuro ? 'escuro' : 'claro'); } catch (e) {}
      var sem = location.search.replace(/([?&])tema=(escuro|claro)&?/, '$1').replace(/[?&]$/, '');
      if (sem !== location.search && history.replaceState) history.replaceState(null, '', location.pathname + sem + location.hash);
      raiz.classList.add('trocando-tema');
      mostra(aplicarTema());
      setTimeout(function () { raiz.classList.remove('trocando-tema'); }, 400);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
