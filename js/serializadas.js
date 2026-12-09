// =====================================================
// SERIALIZADAS — etiquetas da produção (Next Number do JEMS)
// Regras e payload idênticos ao sistema anterior; só a interface mudou.
// =====================================================

// Cliente -> prefixo do Next Number
const prefixosClientes = {
  GAZIN: 'GZ',
  MOTOCHEFE: 'MC',
  YADEA: 'YD',
  LEVAMOTORS: 'LM',
  BRANCA: 'MC'
};

// Tipo -> código do Next Number
const codigosEtiquetas = {
  BATERIA: 'BTRS001',
  CONTROLADORA: 'CTRL001',
  KIT: 'KIT001',
  CARREGADOR: 'CHRG001',
  VCU: 'VCU001',
  PNEU: 'PNEU001',
  MOTOR_BIGTRI: 'BIGTRI',
  CASAMENTO_IGNICAO: 'IGNICAO'
};

// =====================================================
// PNEUS — ao escolher a etiqueta "Pneu" o operador informa
// Tipo, Modelo e Cor do modelo.
// - Link Packout: a mesma etiqueta de sempre (<prefixo do cliente>PNEU001).
// - Dianteiro / Traseiro: o Next Number vem da tabela PNEU_MODELOS.
// =====================================================
const PNEU_TIPOS = [
  { v: 'LINK_PACKOUT', nome: 'Link Packout' },
  { v: 'DIANTEIRO', nome: 'Dianteiro' },
  { v: 'TRASEIRO', nome: 'Traseiro' }
];

// PARA CADASTRAR UM PNEU NOVO: acrescente uma linha aqui (uma por
// cliente + modelo + tipo + cor). O Next Number precisa existir no JEMS e
// terminar em PNEUD001 (dianteiro) ou PNEUT001 (traseiro): é por esse
// final que o Node-RED escolhe o layout (MES_PNEUD / MES_PNEUT).
// "material" é só referência (Material no JEMS); não é enviado.
// A cor é impressa na etiqueta em maiúsculas (ex.: VERMELHO).
// Use exatamente COR_GENERICA quando o modelo não tiver cor específica:
// nesse caso a etiqueta imprime "Cor Generica".
const COR_GENERICA = 'Cor genérica';

const PNEU_MODELOS = [
  { cliente: 'YADEA', modelo: 'HL26',  tipo: 'DIANTEIRO', cor: 'Vermelho',     material: 'YD2000472', nextNumber: 'HL26VMPNEUD001' },
  { cliente: 'YADEA', modelo: 'HL26',  tipo: 'TRASEIRO',  cor: 'Vermelho',     material: 'YD2000473', nextNumber: 'HL26VMPNEUT001' },
  { cliente: 'YADEA', modelo: 'HL26',  tipo: 'DIANTEIRO', cor: 'Cor genérica', material: 'YD2000470', nextNumber: 'HL26NPNEUD001' },
  { cliente: 'YADEA', modelo: 'HL26',  tipo: 'TRASEIRO',  cor: 'Cor genérica', material: 'YD2000471', nextNumber: 'HL26NPNEUT001' },
  { cliente: 'GAZIN', modelo: 'SPEED', tipo: 'DIANTEIRO', cor: 'Cor genérica', material: 'GZ2000112', nextNumber: 'SPEEDPNEUD001' },
  { cliente: 'GAZIN', modelo: 'SPEED', tipo: 'TRASEIRO',  cor: 'Cor genérica', material: 'GZ2000113', nextNumber: 'SPEEDPNEUT001' },
  // GFX: material ainda não informado (campo só de referência, não é enviado)
  { cliente: 'YADEA', modelo: 'GFX',   tipo: 'DIANTEIRO', cor: 'Cor genérica', material: '',          nextNumber: 'GFXNPNEUD001' },
  { cliente: 'YADEA', modelo: 'GFX',   tipo: 'TRASEIRO',  cor: 'Cor genérica', material: '',          nextNumber: 'GFXNPNEUT001' },
  // PREMIUM: dianteiro separado por cor (C = cinza, P = preto); traseiro é comum às duas cores.
  // Material ainda não informado (campo só de referência, não é enviado)
  { cliente: 'GAZIN', modelo: 'PREMIUM', tipo: 'DIANTEIRO', cor: 'Cinza',        material: '', nextNumber: 'PREMIUMCPNEUD001' },
  { cliente: 'GAZIN', modelo: 'PREMIUM', tipo: 'DIANTEIRO', cor: 'Preto',        material: '', nextNumber: 'PREMIUMPPNEUD001' },
  { cliente: 'GAZIN', modelo: 'PREMIUM', tipo: 'TRASEIRO',  cor: 'Cor genérica', material: '', nextNumber: 'PREMIUMPNEUT001' }
];

const ICON_PNEU = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>';
const ICON_MODELO = '<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h7M15.5 17l-2-9h-3M13.5 8h3.5l1.5 6"/>';
const ICON_COR = '<path d="M12 3s6 6.3 6 11a6 6 0 0 1-12 0c0-4.700 6-11 6-11z"/>';

// O que aparece na tela (sem códigos: o operador só vê nomes)
const SERIAL_CLIENTES = [
  { v: 'GAZIN', nome: 'GAZIN', ini: 'G' },
  { v: 'YADEA', nome: 'YADEA', ini: 'Y' },
  { v: 'MOTOCHEFE', nome: 'MOTOCHEFE', ini: 'M' },
  { v: 'LEVAMOTORS', nome: 'LEVAMOTORS', ini: 'L' },
  { v: 'BRANCA', nome: 'LINHA BRANCA', ini: 'LB' }
];

const SERIAL_TIPOS = [
  { v: 'BATERIA', nome: 'Bateria', ic: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>' },
  { v: 'CONTROLADORA', nome: 'Controladora', ic: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>' },
  { v: 'KIT', nome: 'Kit', ic: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>' },
  { v: 'CARREGADOR', nome: 'Carregador', ic: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>' },
  { v: 'VCU', nome: 'VCU', ic: '<path d="M12 14l4-4"/><path d="M3.3 19a9 9 0 1 1 17.4 0z"/>' },
  { v: 'CASAMENTO_IGNICAO', nome: 'Casamento da ignição', ic: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>' },
  { v: 'PNEU', nome: 'Pneu', ic: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>' },
  { v: 'MOTOR_BIGTRI', nome: 'Motor Big Tri', ic: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4v5.5M12 14.5V20M4 12h5.5M14.5 12H20"/>' }
];

const ICON_TAG = '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>';
const svgIc = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const serial = { cliente: null, tipo: null, pneuTipo: null, pneuModelo: null, pneuCor: null };

// Linha da tabela PNEU_MODELOS que corresponde à seleção atual
function pneuSelecionado() {
  return PNEU_MODELOS.find(p =>
    p.cliente === serial.cliente && p.tipo === serial.pneuTipo &&
    p.modelo === serial.pneuModelo && p.cor === serial.pneuCor) || null;
}

function gerarNextNumberName(cliente, tipoEtiqueta) {
  // Pneu dianteiro/traseiro por modelo e cor: Next Number próprio.
  // Link Packout segue a regra normal (<prefixo>PNEU001), mais abaixo.
  if (tipoEtiqueta === 'PNEU' && serial.pneuTipo !== 'LINK_PACKOUT') {
    const pneu = pneuSelecionado();
    return pneu ? pneu.nextNumber : null;
  }

  // A etiqueta de Casamento da Ignição não utiliza Next Number do JEMS.
  // O valor especial "IGNICAO" faz o Node-RED desviar a solicitação
  // para o contador sequencial local, sem alterar as etiquetas existentes.
  if (tipoEtiqueta === 'CASAMENTO_IGNICAO') return 'IGNICAO';

  // Desvio: o Next Number LMCTRL001 foi criado com a serialização errada
  // no JEMS e não pode ser alterado; a LEVAMOTORS usa o LMCTRLS001.
  if (cliente === 'LEVAMOTORS' && tipoEtiqueta === 'CONTROLADORA') return 'LMCTRLS001';

  const prefixo = prefixosClientes[cliente];
  const codigoTipo = codigosEtiquetas[tipoEtiqueta];
  if (!prefixo || !codigoTipo) return null;
  return prefixo + codigoTipo;
}

const tipoInfo = (v) => SERIAL_TIPOS.find(t => t.v === v) || null;
const nomeCliente = (v) => (SERIAL_CLIENTES.find(c => c.v === v) || {}).nome || v;

// ---------- Cartões de opção ----------
function criarOpt(valor, icHtml, icClasse, titulo, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'opt';
  b.dataset.v = valor;
  const ic = document.createElement('span');
  ic.className = 'opt-ic' + (icClasse ? ' ' + icClasse : '');
  ic.innerHTML = icHtml;
  const t = document.createElement('b');
  t.textContent = titulo;
  b.append(ic, t);
  b.addEventListener('click', onClick);
  return b;
}

function renderSerialOpts() {
  SERIAL_CLIENTES.forEach(c => $('clienteOpts').appendChild(criarOpt(c.v, c.ini, 'ini', c.nome, () => setCliente(c.v))));
  SERIAL_TIPOS.forEach(t => $('tipoOpts').appendChild(criarOpt(t.v, svgIc(t.ic), '', t.nome, () => setTipo(t.v))));
}

function setCliente(v) {
  serial.cliente = v;
  document.querySelectorAll('#clienteOpts .opt').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  atualizarPneu();
  atualizarResumo();
}

function setTipo(v) {
  serial.tipo = v;
  document.querySelectorAll('#tipoOpts .opt').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  const pneu = v === 'PNEU';
  if ($('rowPneu').hidden === pneu) {
    $('rowPneu').hidden = !pneu;
    $('stepEnvio').textContent = pneu ? '4' : '3';
  }
  atualizarResumo();
}

// ---------- Lista fixa com pesquisa (Tipo / Modelo / Cor do pneu) ----------
// O operador só escolhe entre as opções cadastradas; a caixa de texto
// serve apenas para filtrar.
const combosAbertos = new Set();

function criarCombo(el, cfg) {
  let itens = [], valor = null, filtrados = [], hi = 0, phAtual = cfg.placeholder;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'combo-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  const ic = document.createElement('span');
  ic.className = 'opt-ic';
  ic.innerHTML = svgIc(cfg.icone);
  const val = document.createElement('span');
  val.className = 'combo-val';
  btn.append(ic, val);
  btn.insertAdjacentHTML('beforeend', '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>');

  const panel = document.createElement('div');
  panel.className = 'combo-panel';
  panel.hidden = true;
  const buscaBox = document.createElement('div');
  buscaBox.className = 'input-ic';
  buscaBox.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const busca = document.createElement('input');
  busca.className = 'input';
  busca.placeholder = cfg.buscaPh;
  busca.autocomplete = 'off';
  buscaBox.appendChild(busca);
  const lista = document.createElement('div');
  lista.className = 'combo-list';
  lista.setAttribute('role', 'listbox');
  panel.append(buscaBox, lista);
  el.append(btn, panel);

  function renderBtn() {
    const item = itens.find(i => i.v === valor);
    btn.classList.toggle('has', !!item);
    val.textContent = '';
    const t = document.createElement(item ? 'b' : 'span');
    if (!item) t.className = 'ph';
    t.textContent = item ? item.nome : phAtual;
    val.appendChild(t);
  }

  function marcar() {
    const opts = lista.querySelectorAll('.combo-opt');
    opts.forEach((o, i) => o.classList.toggle('hi', i === hi));
    if (opts[hi]) opts[hi].scrollIntoView({ block: 'nearest' });
  }

  function renderOpts() {
    const q = busca.value.trim().toLowerCase();
    filtrados = itens.filter(i => !q || i.nome.toLowerCase().includes(q));
    hi = Math.max(0, Math.min(hi, filtrados.length - 1));
    lista.textContent = '';
    if (!filtrados.length) {
      const vazio = document.createElement('div');
      vazio.className = 'combo-empty';
      vazio.textContent = 'Nenhuma opção encontrada.';
      lista.appendChild(vazio);
      return;
    }
    filtrados.forEach((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1;
      b.setAttribute('role', 'option');
      b.className = 'combo-opt' + (i === hi ? ' hi' : '') + (item.v === valor ? ' sel' : '');
      const oic = document.createElement('span');
      oic.className = 'opt-ic';
      oic.innerHTML = svgIc(cfg.icone);
      const nome = document.createElement('b');
      destacar(nome, item.nome, q);
      const chk = document.createElement('span');
      chk.className = 'chk';
      chk.textContent = '✓';
      b.append(oic, nome, chk);
      b.addEventListener('mousedown', (e) => e.preventDefault()); // mantém o foco na pesquisa
      b.addEventListener('mousemove', () => { if (hi !== i) { hi = i; marcar(); } });
      b.addEventListener('click', () => escolher(item.v));
      lista.appendChild(b);
    });
  }

  function abrir() {
    if (btn.disabled || el.classList.contains('open')) return;
    combosAbertos.forEach(f => f(false));
    el.classList.add('open');
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    busca.value = '';
    hi = Math.max(0, itens.findIndex(i => i.v === valor));
    renderOpts();
    const rect = btn.getBoundingClientRect();
    const topo = $('mtop').offsetHeight + 12; // topo do celular (0 no desktop)
    el.classList.toggle('up', window.innerHeight - rect.bottom < 340 && rect.top - topo > 340);
    combosAbertos.add(fechar);
    busca.focus();
    marcar();
  }

  function fechar(focarBotao) {
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    combosAbertos.delete(fechar);
    if (focarBotao) btn.focus();
  }

  function escolher(v) {
    valor = v;
    fechar(true);
    renderBtn();
    cfg.onChange(v);
  }

  btn.addEventListener('click', () => (el.classList.contains('open') ? fechar(true) : abrir()));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); abrir(); }
  });
  busca.addEventListener('input', () => { hi = 0; renderOpts(); });
  busca.addEventListener('keydown', (e) => {
    const n = filtrados.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (n) { hi = (hi + 1) % n; marcar(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) { hi = (hi - 1 + n) % n; marcar(); } }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtrados[hi]) escolher(filtrados[hi].v); }
    else if (e.key === 'Escape') { e.preventDefault(); fechar(true); }
    else if (e.key === 'Tab') fechar(false);
  });
  document.addEventListener('pointerdown', (e) => { if (!el.contains(e.target)) fechar(false); });

  renderBtn();

  return {
    // Troca as opções. Sem opções o campo fica bloqueado mostrando "aviso".
    setItens(novos, v, aviso) {
      itens = novos;
      valor = novos.some(i => i.v === v) ? v : null;
      btn.disabled = !novos.length;
      phAtual = novos.length ? cfg.placeholder : aviso;
      if (btn.disabled) fechar(false);
      renderBtn();
    }
  };
}

let comboPneuTipo, comboPneuModelo, comboPneuCor;

const unicos = (lista) => [...new Set(lista)].map(v => ({ v, nome: v }));

// Recalcula as opções de Modelo e Cor conforme cliente e tipo de pneu.
// Seleções que deixaram de existir são limpas; opção única já vem marcada.
function atualizarPneu() {
  const porModelo = serial.pneuTipo && serial.pneuTipo !== 'LINK_PACKOUT';
  const base = porModelo
    ? PNEU_MODELOS.filter(p => p.cliente === serial.cliente && p.tipo === serial.pneuTipo)
    : [];

  const modelos = unicos(base.map(p => p.modelo));
  if (!modelos.some(m => m.v === serial.pneuModelo)) serial.pneuModelo = modelos.length === 1 ? modelos[0].v : null;

  const cores = unicos(base.filter(p => p.modelo === serial.pneuModelo).map(p => p.cor));
  if (!cores.some(c => c.v === serial.pneuCor)) serial.pneuCor = cores.length === 1 ? cores[0].v : null;

  const aviso = !serial.pneuTipo ? 'Escolha o tipo primeiro'
    : !porModelo ? 'Não se aplica ao Link Packout'
    : !serial.cliente ? 'Escolha o cliente primeiro'
    : 'Nenhum modelo cadastrado para este cliente';

  comboPneuTipo.setItens(PNEU_TIPOS, serial.pneuTipo);
  comboPneuModelo.setItens(modelos, serial.pneuModelo, aviso);
  comboPneuCor.setItens(cores, serial.pneuCor, modelos.length && !serial.pneuModelo ? 'Escolha o modelo primeiro' : aviso);
}

function initPneu() {
  comboPneuTipo = criarCombo($('pneuTipo'), {
    icone: ICON_PNEU, placeholder: 'Selecione o tipo', buscaPh: 'Pesquisar tipo…',
    onChange: (v) => { serial.pneuTipo = v; atualizarPneu(); atualizarResumo(); }
  });
  comboPneuModelo = criarCombo($('pneuModelo'), {
    icone: ICON_MODELO, placeholder: 'Selecione o modelo', buscaPh: 'Pesquisar modelo…',
    onChange: (v) => { serial.pneuModelo = v; atualizarPneu(); atualizarResumo(); }
  });
  comboPneuCor = criarCombo($('pneuCor'), {
    icone: ICON_COR, placeholder: 'Selecione a cor', buscaPh: 'Pesquisar cor…',
    onChange: (v) => { serial.pneuCor = v; atualizarResumo(); }
  });
  atualizarPneu();
}

// O que ainda falta escolher na seção "Tipo de pneus" (null = completo)
function pneuFalta() {
  if (serial.tipo !== 'PNEU') return null;
  if (!serial.pneuTipo) return 'tipo de pneu';
  if (serial.pneuTipo === 'LINK_PACKOUT') return null;
  if (!serial.pneuModelo) return 'modelo';
  if (!serial.pneuCor) return 'cor do modelo';
  return null;
}

// Nome da etiqueta escolhida, como aparece no resumo e nos avisos
function nomeEtiqueta() {
  const tipo = tipoInfo(serial.tipo);
  if (!tipo) return '';
  if (serial.tipo !== 'PNEU' || !serial.pneuTipo) return tipo.nome;
  if (serial.pneuTipo === 'LINK_PACKOUT') return 'Pneu · Link Packout';
  return serial.pneuTipo === 'DIANTEIRO' ? 'Pneu dianteiro' : 'Pneu traseiro';
}

function setSerialQtd(n) {
  const q = Math.max(1, Math.min(9999, Math.round(Number(n) || 1)));
  $('serialQtd').value = q;
  atualizarResumo();
}

// ---------- Resumo ----------
function setResumo(id, valor) {
  const el = $(id);
  el.textContent = valor || '—';
  el.classList.toggle('vazio', !valor);
}

function atualizarResumo() {
  const qtd = Number($('serialQtd').value) || 1;
  const imp = $('serialImp').value.trim();
  const tipo = tipoInfo(serial.tipo);

  setResumo('rCliente', serial.cliente && nomeCliente(serial.cliente));
  setResumo('rTipo', nomeEtiqueta());
  setResumo('rQtd', String(qtd));
  setResumo('rImp', imp && 'Nº ' + imp);

  // Modelo e cor só fazem sentido para pneu dianteiro/traseiro
  const pneuPorModelo = serial.tipo === 'PNEU' && !!serial.pneuTipo && serial.pneuTipo !== 'LINK_PACKOUT';
  $('rPneuBox').hidden = !pneuPorModelo;
  setResumo('rPneu', [serial.pneuModelo, serial.pneuCor].filter(Boolean).join(' · '));

  const falta = [];
  if (!serial.cliente) falta.push('cliente');
  if (!serial.tipo) falta.push('etiqueta');
  if (pneuFalta()) falta.push(pneuFalta());
  if (!imp) falta.push('impressora');

  const icone = tipo ? tipo.ic : ICON_TAG;
  if ($('rIcone').dataset.v !== icone) {
    $('rIcone').dataset.v = icone;
    $('rIcone').innerHTML = svgIc(icone);
    reanimar($('rIcone').parentElement, 'set');
  }
  $('rTitulo').textContent = qtd + (qtd === 1 ? ' etiqueta' : ' etiquetas');
  $('rSub').textContent = falta.length
    ? 'Falta escolher: ' + falta.join(', ')
    : `${nomeEtiqueta()} · ${nomeCliente(serial.cliente)}`;
}

// ---------- Contador "impressas hoje" (só neste navegador) ----------
function hoje() { return new Date().toISOString().slice(0, 10); }

function lerHoje() {
  try {
    const h = JSON.parse(store.get('serialHoje') || 'null');
    return h && h.d === hoje() ? h.n : 0;
  } catch (e) { return 0; }
}

function somarHoje(qtd) {
  const n = lerHoje() + qtd;
  store.set('serialHoje', JSON.stringify({ d: hoje(), n }));
  contar($('statSerial'), n);
}

// ---------- Envio ----------
function alertar(rowId, msg, foco) {
  toast(msg, 'warn');
  const row = $(rowId);
  reanimar(row, 'alerta', 600);
  row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (foco) foco.focus({ preventScroll: true });
}

async function imprimirSerial() {
  const customerName = serial.cliente;
  const tipoEtiqueta = serial.tipo;
  const numberOfResults = parseInt($('serialQtd').value, 10);
  const printerNumber = parseInt($('serialImp').value, 10);

  if (!customerName) return alertar('rowCliente', 'Selecione o cliente.');
  if (!tipoEtiqueta) return alertar('rowTipo', 'Selecione a etiqueta.');
  if (pneuFalta()) return alertar('rowPneu', 'Selecione: ' + pneuFalta() + '.');
  if (isNaN(numberOfResults) || numberOfResults <= 0) return alertar('rowEnvio', 'Informe uma quantidade válida.', $('serialQtd'));
  if (isNaN(printerNumber) || printerNumber <= 0) return alertar('rowEnvio', 'Informe o número da impressora.', $('serialImp'));

  const nextNumberName = gerarNextNumberName(customerName, tipoEtiqueta);
  if (!nextNumberName) { toast('Combinação de cliente e etiqueta inválida.', 'err'); return; }

  const payload = { customerName, nextNumberName, numberOfResults, printerNumber };

  // Pneu dianteiro/traseiro: a etiqueta também imprime MODELO e COR.
  // Modelos sem cor específica imprimem o texto "Cor Generica".
  if (tipoEtiqueta === 'PNEU' && serial.pneuTipo !== 'LINK_PACKOUT') {
    payload.modelo = serial.pneuModelo;
    payload.cor = serial.pneuCor === COR_GENERICA ? 'Cor Generica' : serial.pneuCor.toUpperCase();
  }
  console.log('JSON enviado para o Node-RED:', JSON.stringify(payload, null, 2));

  store.set('serialImp', printerNumber);

  await comBotao($('btnSerial'), async () => {
    let res;
    try {
      res = await fetch(SERIAL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      throw new Error('Erro ao comunicar com o Node-RED.');
    }
    if (!res.ok) throw new Error('Erro HTTP: ' + res.status);

    somarHoje(numberOfResults);
    reanimar($('resumo'), 'sent', 900);
    toast(`Enviado! ${numberOfResults} etiqueta(s) de ${nomeEtiqueta()} para a impressora ${printerNumber}.`, 'ok');
  });
}

function initSerializadas() {
  renderSerialOpts();
  initPneu();
  contar($('statSerial'), lerHoje());

  const impSalva = store.get('serialImp');
  if (impSalva) $('serialImp').value = impSalva;

  $('serialImp').addEventListener('input', atualizarResumo);
  $('serialImp').addEventListener('keydown', (e) => { if (e.key === 'Enter') imprimirSerial(); });
  $('serialQtd').addEventListener('input', atualizarResumo);
  $('serialQtd').addEventListener('change', () => setSerialQtd($('serialQtd').value));
  $('sQtyMenos').addEventListener('click', () => setSerialQtd(Number($('serialQtd').value) - 1));
  $('sQtyMais').addEventListener('click', () => setSerialQtd(Number($('serialQtd').value) + 1));
  $('btnSerial').addEventListener('click', imprimirSerial);

  atualizarResumo();
}
