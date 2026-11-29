// Efeitos do site (25/11/2026), usados por todas as páginas. Carregar no fim do <body>.
// Cada efeito só roda se a página tiver o elemento dele. Com "reduzir movimento", tudo fica parado.
// Depoimentos: os cartões sobem um depois do outro quando a seção entra na tela.
(function () {
  var grade = document.querySelector('.depo-grade');
  if (!grade) return;
  if (!('IntersectionObserver' in window)) { grade.classList.add('visivel'); return; }
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.isIntersecting) { grade.classList.add('visivel'); observador.disconnect(); }
    });
  }, { threshold: 0.2 });
  observador.observe(grade);
})();

// Efeitos da página (25/11/2026). Quem pede "reduzir movimento" no aparelho vê tudo parado.
(function () {
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temIO = 'IntersectionObserver' in window;

  // (Tema claro/escuro e botão sol/lua: ver tema.js)

  // Palavra que troca no título (purificadores / bebedouros). A largura fica fixa na maior palavra, para o título não pular.
  var troca = document.querySelector('.troca');
  if (troca && !calmo) {
    var palavras = troca.getAttribute('data-palavras').split('|'), qual = 0;
    var dentro = document.createElement('span');
    dentro.className = 'troca-palavra';
    dentro.textContent = palavras[0];
    troca.textContent = '';
    troca.appendChild(dentro);
    var mede = function () {
      var maior = 0;
      palavras.forEach(function (p) { dentro.textContent = p; maior = Math.max(maior, dentro.offsetWidth); });
      dentro.textContent = palavras[qual];
      troca.style.minWidth = maior + 'px';
    };
    mede();
    addEventListener('resize', mede);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mede);
    setInterval(function () {
      if (document.hidden) return;
      dentro.classList.add('saindo');
      setTimeout(function () {
        qual = (qual + 1) % palavras.length;
        dentro.textContent = palavras[qual];
        dentro.classList.remove('saindo');
        dentro.classList.add('entrando');
        void dentro.offsetWidth;
        dentro.classList.remove('entrando');
      }, 280);
    }, 3200);
  }

  // Grifo de marca-texto nas três respostas da primeira tela, um depois do outro
  var respostas = document.querySelector('.respostas');
  if (respostas) {
    respostas.querySelectorAll('dd strong').forEach(function (s, i) {
      var g = document.createElement('span');
      g.className = 'grifo';
      g.style.setProperty('--n', i);
      while (s.firstChild) g.appendChild(s.firstChild);
      s.appendChild(g);
    });
    if (calmo || !temIO) respostas.classList.add('grifado');
    else new IntersectionObserver(function (en, o) {
      if (en[0].isIntersecting) { respostas.classList.add('grifado'); o.disconnect(); }
    }, { threshold: 0.5 }).observe(respostas);
  }

  // Bolhas subindo na faixa "A gente avisa a hora de trocar"
  var aviso = document.querySelector('.aviso');
  if (aviso && !calmo) {
    var bolhas = document.createElement('div'), hb = '';
    bolhas.className = 'bolhas';
    bolhas.setAttribute('aria-hidden', 'true');
    for (var b = 0; b < 12; b++) {
      var tam = 8 + (b * 7) % 18;
      hb += '<i style="left:' + ((b * 8.3 + 4) % 100).toFixed(1) + '%;width:' + tam + 'px;height:' + tam + 'px;animation-duration:' + (7 + (b * 5) % 7) + 's;animation-delay:-' + ((b * 1.7) % 9).toFixed(1) + 's"></i>';
    }
    bolhas.innerHTML = hb;
    aviso.insertBefore(bolhas, aviso.firstChild);
  }

  // Linha de água na lateral, que se desenha conforme a página rola (só em tela larga)
  if (!calmo && window.matchMedia && matchMedia('(min-width: 1240px)').matches) {
    var d = 'M20 0';
    for (var k = 0; k < 8; k++) { var y0 = k * 125; d += 'C36 ' + (y0 + 42) + ' 4 ' + (y0 + 83) + ' 20 ' + (y0 + 125); }
    var caixaFio = document.createElement('div');
    caixaFio.className = 'fio-caixa';
    caixaFio.setAttribute('aria-hidden', 'true');
    caixaFio.innerHTML = '<svg viewBox="0 0 40 1000" preserveAspectRatio="none"><path class="fio-trilho" d="' + d + '"/><path class="fio" pathLength="1" d="' + d + '"/></svg><span class="fio-gota"></span>';
    document.body.appendChild(caixaFio);
    var fio = caixaFio.querySelector('.fio'), gota = caixaFio.querySelector('.fio-gota'), total = fio.getTotalLength(), pedido = false;
    var desenha = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      fio.style.strokeDashoffset = 1 - p;
      var pt = fio.getPointAtLength(total * p), r = caixaFio.getBoundingClientRect();
      gota.style.left = (pt.x / 40 * r.width) + 'px';
      gota.style.top = (pt.y / 1000 * r.height) + 'px';
      pedido = false;
    };
    addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(desenha); } }, { passive: true });
    addEventListener('resize', desenha);
    desenha();
  }

  // Marcas em esteira: a lista passa devagar e para quando o mouse ou o dedo está em cima.
  // Com "reduzir movimento", fica a lista parada, com todas as marcas à vista.
  var marcas = document.querySelector('.marcas-lista');
  if (marcas && !calmo) {
    var esteira = document.createElement('div');
    esteira.className = 'marcas-esteira';
    marcas.parentNode.insertBefore(esteira, marcas);
    esteira.appendChild(marcas);
    var copia = marcas.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    esteira.appendChild(copia);
  }

  // 1. Linhas de água no fundo da primeira tela
  var ondas = document.querySelector('.hero-ondas');
  if (ondas) {
    var html = '';
    for (var k = 0; k < 2; k++) {
      var lado = k ? 1 : -1;
      for (var i = 0; i < 26; i++) {
        var x = i * 5 * lado, y = i * 6;
        var d = 'M-' + (380 - x) + ' -' + (189 + y) + 'C-' + (380 - x) + ' -' + (189 + y) + ' -' + (312 - x) + ' ' + (216 - y) + ' ' + (152 - x) + ' ' + (343 - y) +
                'C' + (616 - x) + ' ' + (470 - y) + ' ' + (684 - x) + ' ' + (875 - y) + ' ' + (684 - x) + ' ' + (875 - y);
        var dur = 20 + ((i * 7 + k * 11) % 14);
        html += '<path pathLength="1" d="' + d + '" stroke-width="' + (0.6 + i * 0.035).toFixed(2) + '" stroke-opacity="' + (0.04 + i * 0.007).toFixed(3) +
                '" style="animation-duration:' + dur + 's;animation-delay:-' + ((i * 1.3) % dur).toFixed(1) + 's"/>';
      }
    }
    ondas.innerHTML = html;
  }

  // Menu marca a seção atual
  var links = {};
  document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if (temIO) {
    var visiveis = {};
    var espiao = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { visiveis[e.target.id] = e.isIntersecting; });
      var atual = null;
      Object.keys(links).forEach(function (id) { if (!atual && visiveis[id]) atual = id; });
      Object.keys(links).forEach(function (id) { links[id].classList.toggle('ativo', id === atual); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) espiao.observe(s); });
  }

  // Ondinha de água ao tocar nos botões do WhatsApp
  if (!calmo) {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('a[href*="wa.me"].btn, .zap-flutuante');
      if (!b) return;
      var r = b.getBoundingClientRect(), lado = Math.max(r.width, r.height) * 2.2;
      var o = document.createElement('span');
      o.className = 'onda-toque';
      o.style.width = o.style.height = lado + 'px';
      o.style.left = (e.clientX - r.left - lado / 2) + 'px';
      o.style.top = (e.clientY - r.top - lado / 2) + 'px';
      b.appendChild(o);
      setTimeout(function () { o.remove(); }, 750);
    });
  }

  // Botão flutuante do WhatsApp (computador): aparece depois da primeira tela e some na chamada final
  var flutuante = document.querySelector('.zap-flutuante');
  if (flutuante && temIO) {
    var elHero = document.querySelector('.hero'), elFinal = document.querySelector('.final');
    var noHero = !!elHero, noFinal = false;
    function mostra() { flutuante.classList.toggle('visivel', !noHero && !noFinal); }
    if (elHero) new IntersectionObserver(function (en) { noHero = en[0].isIntersecting; mostra(); }).observe(elHero);
    if (elFinal) new IntersectionObserver(function (en) { noFinal = en[0].isIntersecting; mostra(); }).observe(elFinal);
    mostra();
  }

  // Perguntas em formato de conversa: ao abrir, a loja "digita" e a resposta chega
  document.querySelectorAll('.perguntas details').forEach(function (d) {
    var p = d.querySelector('p');
    if (!p) return;
    var balao = document.createElement('div');
    balao.className = 'chat-loja';
    p.parentNode.insertBefore(balao, p);
    balao.appendChild(p);
    var dig = document.createElement('span');
    dig.className = 'digitando';
    dig.setAttribute('aria-hidden', 'true');
    dig.innerHTML = '<i></i><i></i><i></i>';
    balao.parentNode.insertBefore(dig, balao);
    d.addEventListener('toggle', function () {
      if (!d.open || calmo) { d.classList.remove('esperando'); return; }
      d.classList.add('esperando');
      clearTimeout(d._t);
      d._t = setTimeout(function () { d.classList.remove('esperando'); }, 650);
    });
  });

  if (calmo || !temIO) return;
  document.documentElement.classList.add('fx');

  // 3. Cartões e blocos que surgem ao rolar (os do mesmo grupo entram um depois do outro)
  var alvos = document.querySelectorAll('#servicos .card, .trilha, #garantia .card, .aviso-grade, .info, .foto-loja, .perguntas, .revela');
  alvos.forEach(function (el) {
    el.classList.add('rv');
    var irmaos = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.tagName === el.tagName; });
    el.style.setProperty('--ordem', Math.max(0, irmaos.indexOf(el)) % 3);
  });
  var surge = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); surge.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  alvos.forEach(function (el) { surge.observe(el); });

  // 4. Número que sobe
  var conta = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (!e.isIntersecting) return;
      conta.unobserve(e.target);
      var el = e.target, fim = +el.getAttribute('data-conta'), t0 = null;
      function passo(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / 1400);
        el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(passo);
      }
      el.textContent = '0';
      requestAnimationFrame(passo);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-conta]').forEach(function (el) { conta.observe(el); });
})();
