// Aviso de troca do refil (26/11/2026): passo curto antes do WhatsApp.
// Quem toca em um link do aviso escolhe a marca e o mês da última troca; o WhatsApp abre com a mensagem pronta.
// O site não guarda nada: os dados vão só dentro da mensagem que o próprio cliente envia.
// Sem JavaScript, ou em navegador sem <dialog>, o link continua indo direto para o WhatsApp.
// Cidade (29/11/2026): o aviso é só para quem retira no balcão. Quem escolhe "Outra cidade" não vai ao WhatsApp:
// vê uma frase com o link da dica do prazo de troca.
// A mensagem sempre começa com "Quero receber o aviso de troca do refil" (o robô da loja reconhece essa frase).
(function () {
  var links = document.querySelectorAll('a[href*="aviso%20de%20troca"]');
  if (!links.length || !('HTMLDialogElement' in window)) return;

  var NUMERO = '5511975571555';
  var FRASE = 'Quero receber o aviso de troca do refil';
  var MARCAS = ['IBBL', 'Electrolux', 'Consul', 'Colormaq', 'Latina', 'Europa', 'Soft Everest', 'Esmaltec', 'Cânovas'];
  var CIDADES = ['Salto', 'Itu', 'Indaiatuba', 'Elias Fausto', 'Cabreúva'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function opcao(valor, texto) {
    var o = document.createElement('option');
    o.value = valor; o.textContent = texto;
    return o;
  }

  var caixa = document.createElement('dialog');
  caixa.className = 'aviso-passo';
  caixa.setAttribute('aria-labelledby', 'aviso-passo-titulo');
  caixa.innerHTML =
    '<form method="dialog" novalidate>' +
      '<button type="button" class="aviso-passo-fechar" aria-label="Fechar">&times;</button>' +
      '<h2 id="aviso-passo-titulo">Aviso de troca do refil</h2>' +
      '<p class="aviso-passo-apoio">Responda três perguntas. O WhatsApp abre com a mensagem pronta e você só toca em enviar.</p>' +
      '<label for="aviso-marca">Qual é a marca do seu purificador?</label>' +
      '<select id="aviso-marca"></select>' +
      '<label for="aviso-modelo">Modelo <span>(se souber)</span></label>' +
      '<input id="aviso-modelo" type="text" maxlength="40" autocomplete="off" placeholder="Exemplo: FR600">' +
      '<label for="aviso-mes">Quando você trocou o refil pela última vez?</label>' +
      '<select id="aviso-mes"></select>' +
      '<label for="aviso-cidade">Em qual cidade você mora?</label>' +
      '<select id="aviso-cidade"></select>' +
      '<p class="aviso-passo-fora" role="status" hidden>O aviso é para quem retira o refil no balcão da loja, em Salto. Para saber a hora de trocar, veja a dica <a href="/dicas/quando-trocar-o-refil/">Por que o refil dura 6 meses</a>.</p>' +
      '<button type="submit" class="btn aviso-passo-ir">Abrir o WhatsApp</button>' +
      '<p class="aviso-passo-nota">O site não guarda nenhum dado. Tudo vai na sua mensagem.</p>' +
    '</form>';
  document.body.appendChild(caixa);

  var marca = caixa.querySelector('#aviso-marca');
  var modelo = caixa.querySelector('#aviso-modelo');
  var mes = caixa.querySelector('#aviso-mes');
  var cidade = caixa.querySelector('#aviso-cidade');
  var fora = caixa.querySelector('.aviso-passo-fora');
  var ir = caixa.querySelector('.aviso-passo-ir');

  cidade.appendChild(opcao('', 'Escolha a cidade'));
  CIDADES.forEach(function (c) { cidade.appendChild(opcao(c, c)); });
  cidade.appendChild(opcao('outra', 'Outra cidade'));
  function conferirCidade() {
    var deFora = cidade.value === 'outra';
    fora.hidden = !deFora;
    ir.hidden = deFora;
  }
  cidade.addEventListener('change', conferirCidade);

  marca.appendChild(opcao('', 'Escolha a marca'));
  MARCAS.forEach(function (m) { marca.appendChild(opcao(m, m)); });
  marca.appendChild(opcao('outra', 'Outra marca'));
  marca.appendChild(opcao('nao-sei', 'Não sei'));

  // Mês atual e os 11 anteriores, depois "mais de um ano" e "não lembro".
  var hoje = new Date();
  mes.appendChild(opcao('', 'Escolha o mês'));
  for (var i = 0; i < 12; i++) {
    var d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    var nome = MESES[d.getMonth()] + ' de ' + d.getFullYear();
    mes.appendChild(opcao(nome, i === 0 ? 'Este mês (' + nome + ')' : nome.charAt(0).toUpperCase() + nome.slice(1)));
  }
  mes.appendChild(opcao('mais-de-um-ano', 'Faz mais de um ano'));
  mes.appendChild(opcao('nao-lembro', 'Não lembro'));

  function mensagem() {
    var partes = [FRASE + '.'];
    var mod = modelo.value.replace(/\s+/g, ' ').trim();
    if (marca.value === 'nao-sei') partes.push(mod ? 'Purificador: ' + mod + ' (não sei a marca).' : 'Não sei a marca do purificador.');
    else if (marca.value === 'outra') partes.push(mod ? 'Purificador: ' + mod + '.' : 'Purificador de outra marca.');
    else if (marca.value) partes.push('Purificador: ' + marca.value + (mod ? ' ' + mod : '') + '.');
    else if (mod) partes.push('Purificador: ' + mod + '.');
    if (mes.value === 'mais-de-um-ano') partes.push('Última troca: faz mais de um ano.');
    else if (mes.value === 'nao-lembro') partes.push('Não lembro quando troquei o refil.');
    else if (mes.value) partes.push('Última troca: ' + mes.value + '.');
    if (cidade.value && cidade.value !== 'outra') partes.push('Cidade: ' + cidade.value + '.');
    return partes.join(' ');
  }
  caixa.mensagem = mensagem; // usado nos testes

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      caixa.showModal();
    });
  });

  caixa.querySelector('.aviso-passo-fechar').addEventListener('click', function () { caixa.close(); });
  // Toque fora da caixa fecha.
  caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
  caixa.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (cidade.value === 'outra') return;
    var url = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(mensagem());
    caixa.close();
    var aba = window.open(url, '_blank', 'noopener');
    if (!aba) location.href = url;
  });
})();
