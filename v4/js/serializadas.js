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

// Etiquetas gerais: o mesmo Next Number para todos os clientes (sem prefixo)
const etiquetasGerais = {
  PNEU_DIANTEIRO: 'EMPNEUD001',
  PNEU_TRASEIRO: 'EMPNEUT001'
};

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
  { v: 'PNEU_DIANTEIRO', nome: 'Pneu dianteiro', ic: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>' },
  { v: 'PNEU_TRASEIRO', nome: 'Pneu traseiro', ic: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>' },
  { v: 'MOTOR_BIGTRI', nome: 'Motor Big Tri', ic: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4v5.5M12 14.5V20M4 12h5.5M14.5 12H20"/>' }
];

const ICON_TAG = '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>';
const svgIc = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const serial = { cliente: null, tipo: null };

function gerarNextNumberName(cliente, tipoEtiqueta) {
  // A etiqueta de Casamento da Ignição não utiliza Next Number do JEMS.
  // O valor especial "IGNICAO" faz o Node-RED desviar a solicitação
  // para o contador sequencial local, sem alterar as etiquetas existentes.
  if (tipoEtiqueta === 'CASAMENTO_IGNICAO') return 'IGNICAO';

  if (etiquetasGerais[tipoEtiqueta]) return etiquetasGerais[tipoEtiqueta];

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
  atualizarResumo();
}

function setTipo(v) {
  serial.tipo = v;
  document.querySelectorAll('#tipoOpts .opt').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  atualizarResumo();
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
  setResumo('rTipo', tipo && tipo.nome);
  setResumo('rQtd', String(qtd));
  setResumo('rImp', imp && 'Nº ' + imp);

  const falta = [];
  if (!serial.cliente) falta.push('cliente');
  if (!serial.tipo) falta.push('etiqueta');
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
    : `${tipo.nome} · ${nomeCliente(serial.cliente)}`;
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
  if (isNaN(numberOfResults) || numberOfResults <= 0) return alertar('rowEnvio', 'Informe uma quantidade válida.', $('serialQtd'));
  if (isNaN(printerNumber) || printerNumber <= 0) return alertar('rowEnvio', 'Informe o número da impressora.', $('serialImp'));

  const nextNumberName = gerarNextNumberName(customerName, tipoEtiqueta);
  if (!nextNumberName) { toast('Combinação de cliente e etiqueta inválida.', 'err'); return; }

  const payload = { customerName, nextNumberName, numberOfResults, printerNumber };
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
    toast(`Enviado! ${numberOfResults} etiqueta(s) de ${tipoInfo(tipoEtiqueta).nome} para a impressora ${printerNumber}.`, 'ok');
  });
}

function initSerializadas() {
  renderSerialOpts();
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
