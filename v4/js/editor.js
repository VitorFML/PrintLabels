// =====================================================
// EDITOR — grid 4x15 da tela Criar e ações de salvar
// =====================================================

const cells = [];   // cells[linha][coluna] -> <input>
const rowEls = [];  // elementos das linhas

function buildGrid() {
  const frame = $('frame');
  for (let r = 0; r < ROWS; r++) {
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.n = r + 1;
    cells[r] = [];
    for (let c = 0; c < COLS; c++) {
      const inp = document.createElement('input');
      inp.className = 'cell';
      inp.type = 'text';
      inp.placeholder = '·';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.tabIndex = (r === 0 && c === 0) ? 0 : -1;
      inp.setAttribute('autocapitalize', 'off');
      inp.setAttribute('aria-label', `Linha ${r + 1}, coluna ${c + 1}`);
      inp.addEventListener('focus', () => setPos(r, c));
      inp.addEventListener('keydown', onKey);
      inp.addEventListener('input', (e) => onInput(e, r, c));
      inp.addEventListener('paste', onPaste);
      inp.addEventListener('animationend', (e) => {
        if (e.animationName === 'pop') { inp.classList.remove('pop'); inp.style.animationDelay = ''; }
      });
      row.appendChild(inp);
      cells[r][c] = inp;
    }
    frame.appendChild(row);
    rowEls[r] = row;
  }
}

// ---------- Cursor ----------
function setPos(r, c) {
  cells[state.r][state.c].tabIndex = -1;
  state.r = r; state.c = c;
  cells[r][c].tabIndex = 0;
  rowEls.forEach((el, i) => el.classList.toggle('active', i === r));
  $('pos').innerHTML = `Linha <b>${r + 1}</b> · Coluna <b>${c + 1}</b>`;
}

function focusCell(r, c) {
  r = Math.max(0, Math.min(ROWS - 1, r));
  c = Math.max(0, Math.min(COLS - 1, c));
  cells[r][c].focus({ preventScroll: true });
  setPos(r, c);
}

const prev = (r, c) => c > 0 ? [r, c - 1] : r > 0 ? [r - 1, COLS - 1] : [r, c];
const next = (r, c) => c < COLS - 1 ? [r, c + 1] : r < ROWS - 1 ? [r + 1, 0] : [r, c];

// ---------- Conteúdo ----------
// Espaços no início são mantidos (posicionamento); no fim são removidos.
function lineText(r) {
  return cells[r].map(i => i.value || ' ').join('').replace(/\s+$/, '');
}
function getLinhas() { return [0, 1, 2, 3].map(lineText); }

function pop(el, delay) {
  el.classList.remove('pop');
  void el.offsetWidth;
  el.style.animationDelay = delay ? delay + 'ms' : '';
  el.classList.add('pop');
}

function setLinhas(arr, animar) {
  let i = 0;
  for (let r = 0; r < ROWS; r++) {
    const s = String((arr && arr[r]) || '').padEnd(COLS).slice(0, COLS);
    for (let c = 0; c < COLS; c++) {
      const v = s[c] === ' ' ? '' : s[c];
      cells[r][c].value = v;
      if (animar && v) pop(cells[r][c], (i++) * 18);
    }
  }
}

function setChar(r, c, ch) {
  const v = ch === ' ' ? '' : ch;
  if (cells[r][c].value !== v) {
    cells[r][c].value = v;
    if (v) pop(cells[r][c]);
    markDirty(true);
  }
}

// ---------- Teclado ----------
function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const { r, c } = state;
  let target = null;
  switch (e.key) {
    case 'ArrowLeft': target = prev(r, c); break;
    case 'ArrowRight': target = next(r, c); break;
    case 'ArrowUp': target = [r - 1, c]; break;
    case 'ArrowDown': target = [r + 1, c]; break;
    case 'Home': target = [r, 0]; break;
    case 'End': target = [r, Math.min(lineText(r).length, COLS - 1)]; break;
    case 'Enter': target = [Math.min(r + 1, ROWS - 1), 0]; break;
    case 'Backspace':
      if (cells[r][c].value) setChar(r, c, '');
      else { target = prev(r, c); setChar(target[0], target[1], ''); }
      break;
    case 'Delete': setChar(r, c, ''); break;
    default:
      if (e.key.length !== 1) return; // Tab, Esc, teclas mortas etc.
      setChar(r, c, e.key);
      if (c < COLS - 1) target = [r, c + 1];
  }
  e.preventDefault();
  if (target) focusCell(target[0], target[1]);
}

// Escreve um texto a partir de (r, c), quebrando linha no \n
function escrever(text, r, c) {
  for (const ch of text.replace(/\r/g, '')) {
    if (ch === '\n') { r++; c = 0; if (r >= ROWS) break; continue; }
    if (c < COLS) { setChar(r, c, ch === '\t' ? ' ' : ch); c++; }
  }
  focusCell(Math.min(r, ROWS - 1), Math.min(c, COLS - 1));
}

// Fallback para teclados virtuais, acentos e IME que não passam pelo keydown
function onInput(e, r, c) {
  const text = e.data != null ? e.data : e.target.value;
  e.target.value = '';
  if (text && !String(e.inputType).startsWith('delete')) escrever(text, r, c);
  else setChar(r, c, '');
  markDirty(true);
}

function onPaste(e) {
  e.preventDefault();
  escrever((e.clipboardData || window.clipboardData).getData('text') || '', state.r, state.c);
}

// ---------- Status ----------
function markDirty(v) {
  state.dirty = v;
  $('editorTitle').textContent = state.editId ? `Etiqueta #${state.editId}` : 'Nova etiqueta';
  const badge = $('editorBadge');
  badge.hidden = !v && !state.editId;
  badge.textContent = v ? 'Não salva' : 'Salva';
  badge.className = 'badge ' + (v ? 'warn' : 'ok');
}

function confirmaDescartar() {
  return !state.dirty || confirm('Há alterações não salvas. Deseja descartá-las?');
}

// ---------- Ações ----------
function limpar() {
  if (!confirmaDescartar()) return;
  setLinhas([]);
  $('descricao').value = '';
  state.editId = null;
  markDirty(false);
  focusCell(0, 0);
}

function editar(et) {
  const trocar = et.id !== state.editId || state.dirty;
  if (trocar && !confirmaDescartar()) return;
  go('criar');
  if (trocar) {
    setLinhas([et.linha1, et.linha2, et.linha3, et.linha4], true);
    $('descricao').value = et.descricao || '';
    state.editId = et.id;
    markDirty(false);
  }
}

function carimbo() {
  const s = document.createElement('div');
  s.className = 'stamp';
  s.innerHTML = ICON.check;
  $('editorStage').appendChild(s);
  setTimeout(() => s.remove(), 1400);
}

async function salvar() {
  const linhas = getLinhas();
  if (linhas.every(l => l.trim() === '')) { toast('Digite pelo menos uma linha.', 'warn'); focusCell(0, 0); return; }
  await comBotao($('btnSalvar'), async () => {
    const data = await api('/salvar', { id: state.editId, descricao: $('descricao').value.trim(), linhas });
    state.editId = data.etiqueta.id;
    markDirty(false);
    carimbo();
    await loadLista();
    const id = state.editId;
    toast(data.message, 'ok', { texto: 'Imprimir', acao: () => { state.selId = id; go('imprimir'); } });
  });
}
