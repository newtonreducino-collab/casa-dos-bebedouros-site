// Medição de acessos do site (08/12/2026, tarefa T37): Google Analytics 4, conta newton.marcos.mail.
// Carregar no <head> de todas as páginas, logo depois do tema.js.
// - Conta visitas, horários, cidades e de onde a pessoa veio (Google, Instagram, WhatsApp, QR do adesivo).
// - Eventos próprios: clique_whatsapp (tipo contato), aviso_abriu e aviso_enviou (passo do aviso de troca),
//   play_video (vídeos das dicas) e qr_adesivo (página /aviso/, o QR do adesivo de troca).
// - Sem propaganda: sinais de anúncio desligados. O Analytics não guarda o IP completo.
// - Aviso pequeno no rodapé da tela: "Entendi" esconde o aviso; "Não quero" desliga a medição neste navegador
//   (guardado em localStorage, chave "medicao"). Mudar de ideia: link na política de privacidade.
// - No servidor de teste (localhost) nada é enviado ao Google: os eventos aparecem só no console.
//   Para testar o envio de verdade, ?medir no endereço.
(function () {
  var ID = 'G-865NTC16VZ';
  var q = location.search;
  var teste = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]medir\b/.test(q);
  var escolha = null;
  try { escolha = localStorage.getItem('medicao'); } catch (e) {}
  var ligado = escolha !== 'nao' && ID !== 'G-PENDENTE' && !teste;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  if (ligado) {
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  // medir(nome, dados, depois): envia um evento. "depois" roda quando o envio sai, ou em até 1,2 s.
  function medir(nome, dados, depois) {
    var feito = false;
    function fim() { if (!feito) { feito = true; if (depois) depois(); } }
    dados = dados || {};
    if (!ligado) {
      if (teste && window.console) console.log('[medicao]', nome, dados);
      fim();
      return;
    }
    if (depois) { dados.event_callback = fim; dados.event_timeout = 1200; setTimeout(fim, 1300); }
    gtag('event', nome, dados);
  }
  window.medir = medir;

  function curto(t) { return (t || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

  // Cliques nos links do WhatsApp. Os do aviso de troca abrem o passo (aviso.js): contam como aviso_abriu.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (!/wa\.me\/|api\.whatsapp\.com/.test(h)) return;
    if (/aviso%20de%20troca/i.test(h) && !/adesivo/i.test(h)) {
      medir('aviso_abriu', { link_text: curto(a.innerText || a.textContent) });
    } else {
      medir('clique_whatsapp', { link_text: curto(a.innerText || a.textContent), tipo: /adesivo/i.test(h) ? 'adesivo' : 'contato' });
    }
  }, true);

  // Envio do passo do aviso de troca: conta só que foi enviado. As respostas (marca, mês, cidade) não vão ao
  // Analytics, porque o passo promete que o site não guarda nem envia nenhum dado.
  document.addEventListener('submit', function (e) {
    if (e.target.closest && e.target.closest('.aviso-passo')) medir('aviso_enviou');
  }, true);

  // Play nos vídeos das dicas (uma vez por vídeo em cada visita).
  document.addEventListener('play', function (e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO' || v.dataset.medido) return;
    v.dataset.medido = '1';
    var fonte = v.currentSrc || (v.querySelector('source') || {}).src || '';
    medir('play_video', { video: fonte.split('/').pop().replace(/\.\w+$/, '') });
  }, true);

  // Aviso pequeno sobre a medição (não aparece na página do QR, que sai na hora para o WhatsApp).
  function aviso() {
    if (escolha || /\/aviso\/?$/.test(location.pathname)) return;
    var css = document.createElement('style');
    css.textContent =
      '.medicao-aviso{position:fixed;left:12px;right:12px;bottom:12px;z-index:20;max-width:560px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;' +
      'background:var(--tinta,#1F3322);color:#fff;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.45;box-shadow:0 8px 24px -8px rgba(0,0,0,.45)}' +
      '.medicao-aviso p{margin:0;flex:1 1 240px}.medicao-aviso a{color:#fff;text-decoration:underline}' +
      '.medicao-aviso button{font:inherit;font-weight:800;border-radius:999px;padding:7px 14px;cursor:pointer;border:1px solid #fff}' +
      '.medicao-ok{background:#fff;color:var(--tinta,#1F3322)}.medicao-nao{background:transparent;color:#fff}' +
      '[data-tema="escuro"] .medicao-aviso{background:var(--e-sup2,#1B2A1F);border:1px solid var(--e-borda,#2C3D2F)}';
    document.head.appendChild(css);
    var caixa = document.createElement('div');
    caixa.className = 'medicao-aviso';
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Aviso sobre a contagem de visitas');
    caixa.innerHTML = '<p>Contamos as visitas deste site com o Google Analytics, sem propaganda, para melhorar o atendimento. <a href="/privacidade.html#este-site">Saiba mais</a></p>' +
      '<button type="button" class="medicao-ok">Entendi</button><button type="button" class="medicao-nao">Não quero</button>';
    document.body.appendChild(caixa);
    // No celular, fica acima da barra fixa do WhatsApp.
    var barra = document.querySelector('.barra-fixa');
    if (barra && barra.offsetHeight) caixa.style.bottom = (barra.offsetHeight + 10) + 'px';
    function guarda(v) {
      try { localStorage.setItem('medicao', v); } catch (e) {}
      caixa.remove();
      if (v === 'nao') {
        ligado = false;
        if (ID !== 'G-PENDENTE') window['ga-disable-' + ID] = true;
      }
    }
    caixa.querySelector('.medicao-ok').addEventListener('click', function () { guarda('ok'); });
    caixa.querySelector('.medicao-nao').addEventListener('click', function () { guarda('nao'); });
  }

  // Botões da política de privacidade para mudar de ideia (elementos com data-medicao="sim" ou "nao").
  function botoesDaPolitica() {
    var estado = document.querySelector('[data-medicao-estado]');
    if (estado) estado.textContent = escolha === 'nao' ? 'Neste navegador, a contagem está desligada.' : 'Neste navegador, a contagem está ligada.';
    document.querySelectorAll('[data-medicao]').forEach(function (b) {
      b.style.display = (b.getAttribute('data-medicao') === 'nao') === (escolha === 'nao') ? 'none' : '';
      b.addEventListener('click', function () {
        try { localStorage.setItem('medicao', b.getAttribute('data-medicao') === 'nao' ? 'nao' : 'ok'); } catch (e) {}
        location.reload();
      });
    });
  }

  function iniciar() { aviso(); botoesDaPolitica(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
