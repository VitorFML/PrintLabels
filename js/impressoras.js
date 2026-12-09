// =====================================================
// IMPRESSORAS — dropdown com pesquisa
// =====================================================

let impFiltradas = [];
let impHi = 0; // índice destacado na lista filtrada

function impressoraSelecionada() {
  return state.impressoras.find(p => p.id === state.impId) || null;
}

// Escreve o texto destacando o trecho pesquisado (sem innerHTML com dados do servidor)
function destacar(el, texto, q) {
  const s = String(texto);
  const i = q ? s.toLowerCase().indexOf(q) : -1;
  if (i < 0) { el.textContent = s; return; }
  const m = document.createElement('mark');
  m.textContent = s.slice(i, i + q.length);
  el.append(s.slice(0, i), m, s.slice(i + q.length));
}

// Selo com o número do ID (o que o pessoal conhece)
function idChip(p, q) {
  const chip = document.createElement('span');
  chip.className = 'id-chip';
  const lbl = document.createElement('small');
  lbl.textContent = 'ID';
  const num = document.createElement('b');
  destacar(num, p.id, q);
  chip.append(lbl, num);
  return chip;
}

function infoImpressora(p, q) {
  const txt = document.createElement('span');
  const titulo = document.createElement('b');
  titulo.append('ID ');
  const id = document.createElement('span');
  destacar(id, p.id, q);
  titulo.append(id, ' ');
  const dpi = document.createElement('span');
  dpi.className = 'dpi';
  destacar(dpi, p.dpi + ' dpi', q);
  titulo.appendChild(dpi);
  const nome = document.createElement('small');
  destacar(nome, p.nome, q);
  txt.append(titulo, nome);
  return txt;
}

// Relevância da busca: ID exato > ID começa com > ID contém > nome/DPI contém
function pontuar(p, q) {
  if (!q) return 3;
  const id = String(p.id);
  if (id === q) return 0;
  if (id.startsWith(q)) return 1;
  if (id.includes(q)) return 2;
  if (`${p.nome} ${p.dpi} dpi`.toLowerCase().includes(q)) return 3;
  return -1;
}

// Botão fechado (mostra a impressora escolhida)
function renderImpressoras() {
  const p = impressoraSelecionada();
  const btn = $('impBtn');
  btn.classList.toggle('has', !!p);
  const ic = btn.querySelector('.opt-ic, .id-chip');
  const val = $('impVal');
  val.textContent = '';
  if (p) {
    ic.replaceWith(idChip(p, ''));
    val.appendChild(infoImpressora(p, ''));
  } else {
    const vazio = document.createElement('span');
    vazio.className = 'opt-ic';
    vazio.innerHTML = ICON.printer;
    ic.replaceWith(vazio);
    const ph = document.createElement('span');
    ph.className = 'ph';
    ph.textContent = state.impressoras.length ? 'Selecione o ID da impressora' : 'Nenhuma impressora disponível';
    val.appendChild(ph);
  }
  if (!$('impPanel').hidden) renderImpOpts();
}

// Lista do painel aberto
function renderImpOpts() {
  const q = $('impBusca').value.trim().toLowerCase();
  impFiltradas = state.impressoras
    .map(p => ({ p, s: pontuar(p, q) }))
    .filter(x => x.s >= 0)
    .sort((a, b) => a.s - b.s || a.p.id - b.p.id)
    .map(x => x.p);
  impHi = Math.max(0, Math.min(impHi, impFiltradas.length - 1));

  const box = $('impOpts');
  box.textContent = '';
  if (!impFiltradas.length) {
    const empty = document.createElement('div');
    empty.className = 'combo-empty';
    empty.textContent = 'Nenhuma impressora encontrada.';
    box.appendChild(empty);
    return;
  }

  impFiltradas.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.tabIndex = -1;
    b.setAttribute('role', 'option');
    b.className = 'combo-opt' + (i === impHi ? ' hi' : '') + (p.id === state.impId ? ' sel' : '');
    b.style.animationDelay = Math.min(i, 10) * 25 + 'ms';

    const chk = document.createElement('span');
    chk.className = 'chk';
    chk.textContent = '✓';
    b.append(idChip(p, q), infoImpressora(p, q), chk);

    b.addEventListener('mousedown', (e) => e.preventDefault()); // mantém o foco na pesquisa
    b.addEventListener('mousemove', () => { if (impHi !== i) { impHi = i; marcarHi(); } });
    b.addEventListener('click', () => escolherImp(p.id));
    box.appendChild(b);
  });
}

function marcarHi() {
  const opts = $('impOpts').querySelectorAll('.combo-opt');
  opts.forEach((o, i) => o.classList.toggle('hi', i === impHi));
  if (opts[impHi]) opts[impHi].scrollIntoView({ block: 'nearest' });
}

function abrirCombo() {
  const combo = $('impCombo');
  if (combo.classList.contains('open')) return;
  combo.classList.add('open');
  $('impPanel').hidden = false;
  $('impBtn').setAttribute('aria-expanded', 'true');
  $('impBusca').value = '';
  impHi = 0;
  renderImpOpts();
  impHi = Math.max(0, impFiltradas.findIndex(p => p.id === state.impId));

  // abre para cima se não houver espaço embaixo
  const rect = $('impBtn').getBoundingClientRect();
  const topo = $('mtop').offsetHeight + 12; // topo do celular (0 no desktop)
  combo.classList.toggle('up', window.innerHeight - rect.bottom < 340 && rect.top - topo > 340);

  $('impBusca').focus();
  marcarHi();
}

function fecharCombo(focarBotao) {
  const combo = $('impCombo');
  if (!combo.classList.contains('open')) return;
  combo.classList.remove('open');
  $('impPanel').hidden = true;
  $('impBtn').setAttribute('aria-expanded', 'false');
  if (focarBotao) $('impBtn').focus();
}

function escolherImp(id) {
  state.impId = id;
  store.set('impressora', id);
  fecharCombo(true);
  renderImpressoras();
  updateLayoutName();
}

function onImpBuscaKey(e) {
  const n = impFiltradas.length;
  if (e.key === 'ArrowDown') { e.preventDefault(); if (n) { impHi = (impHi + 1) % n; marcarHi(); } }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) { impHi = (impHi - 1 + n) % n; marcarHi(); } }
  else if (e.key === 'Enter') { e.preventDefault(); if (impFiltradas[impHi]) escolherImp(impFiltradas[impHi].id); }
  else if (e.key === 'Escape') { e.preventDefault(); fecharCombo(true); }
  else if (e.key === 'Tab') fecharCombo(false);
}

function initImpressoras() {
  $('impBtn').addEventListener('click', () => ($('impCombo').classList.contains('open') ? fecharCombo(true) : abrirCombo()));
  $('impBtn').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); abrirCombo(); }
  });
  $('impBusca').addEventListener('input', () => { impHi = 0; renderImpOpts(); });
  $('impBusca').addEventListener('keydown', onImpBuscaKey);
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#impCombo')) fecharCombo(false); });
}
