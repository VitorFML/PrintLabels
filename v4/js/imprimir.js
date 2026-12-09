// =====================================================
// IMPRIMIR — lista de etiquetas salvas, pré-visualização e impressão
// =====================================================

function etiquetaSelecionada() {
  return state.lista.find(et => et.id === state.selId) || null;
}

// ---------- Lista ----------
function renderLista() {
  const box = $('lista');
  box.textContent = '';

  if (state.carregando) {
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('div');
      s.className = 'sk';
      box.appendChild(s);
    }
    return;
  }

  if (!state.lista.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.innerHTML = ICON.search;
    empty.append($('busca').value.trim() ? 'Nenhuma etiqueta encontrada.' : 'Nenhuma etiqueta salva ainda.');
    box.appendChild(empty);
    return;
  }

  state.lista.forEach((et, i) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'item' + (et.id === state.selId ? ' active' : '');
    item.dataset.id = et.id;
    item.style.animationDelay = Math.min(i, 12) * 40 + 'ms';

    const top = document.createElement('div');
    top.className = 'item-top';
    const id = document.createElement('span');
    id.className = 'item-id';
    id.textContent = '#' + et.id;
    const desc = document.createElement('span');
    desc.className = 'item-desc';
    desc.textContent = et.descricao || et.linha1 || et.linha2 || 'Sem descrição';
    top.append(id, desc);

    const lines = document.createElement('div');
    lines.className = 'item-lines';
    lines.textContent = [et.linha1, et.linha2, et.linha3, et.linha4].filter(l => l && l.trim()).join('  ·  ');

    item.append(top, lines);
    item.addEventListener('click', () => selecionar(et.id));
    box.appendChild(item);
  });
}

function selecionar(id) {
  if (state.selId === id) return;
  state.selId = id;
  document.querySelectorAll('#lista .item').forEach(el => el.classList.toggle('active', Number(el.dataset.id) === id));
  renderSelecao();
}

// ---------- Pré-visualização ----------
function renderSelecao() {
  const et = etiquetaSelecionada();
  $('semSelecao').hidden = !!et;
  $('selecao').hidden = !et;
  $('selActions').hidden = !et;
  if (!et) return;

  $('selDesc').textContent = et.descricao || 'Sem descrição';
  $('selId').textContent = '#' + et.id;

  const frame = $('preview');
  frame.textContent = '';
  let i = 0;
  for (const linha of [et.linha1, et.linha2, et.linha3, et.linha4]) {
    const row = document.createElement('div');
    row.className = 'row';
    const s = String(linha || '').padEnd(COLS).slice(0, COLS);
    for (const ch of s) {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = ch;
      if (ch !== ' ') span.style.animationDelay = (i++) * 14 + 'ms';
      row.appendChild(span);
    }
    frame.appendChild(row);
  }
  updateLayoutName();
}

// ---------- Tamanho / layout ----------
function setSize(s) {
  state.size = s === 'g' ? 'g' : 'm';
  $('previewWrap').dataset.size = state.size;
  document.querySelectorAll('#sizeOpts .opt').forEach(b => b.classList.toggle('active', b.dataset.size === state.size));
  store.set('size', state.size);
  updateLayoutName();
}

// Ex.: EMOTORS_ETQm_200 (tamanho + DPI da impressora)
function updateLayoutName() {
  const imp = impressoraSelecionada();
  $('layoutName').textContent = imp ? `EMOTORS_ETQ${state.size}_${imp.dpi}` : 'Selecione a impressora';
}

// ---------- Quantidade ----------
function setQtd(n) {
  const q = Math.max(1, Math.min(500, Math.round(Number(n) || 1)));
  $('quantidade').value = q;
}

// ---------- Ações ----------
function animarImpressao() {
  const wrap = $('previewWrap');
  const fim = (e) => {
    if (e.target !== wrap) return;
    if (wrap.classList.contains('printing')) {
      wrap.classList.remove('printing');
      wrap.classList.add('print-in');
    } else {
      wrap.classList.remove('print-in');
      wrap.removeEventListener('animationend', fim);
    }
  };
  wrap.addEventListener('animationend', fim);
  wrap.classList.add('printing');
}

async function imprimir() {
  const et = etiquetaSelecionada();
  if (!et) { toast('Selecione uma etiqueta.', 'warn'); return; }

  const imp = impressoraSelecionada();
  if (!imp) {
    toast('Selecione a impressora.', 'warn');
    const combo = $('impCombo');
    reanimar(combo, 'alerta', 500);
    combo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const quantidade = Number($('quantidade').value);
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 500) {
    toast('Quantidade deve ser entre 1 e 500.', 'warn');
    $('quantidade').focus();
    return;
  }

  await comBotao($('btnImprimir'), async () => {
    const data = await api('/imprimir', {
      id: et.id,
      linhas: [et.linha1, et.linha2, et.linha3, et.linha4],
      tamanho: state.size,
      impressoraId: imp.id,
      quantidade
    });
    animarImpressao();
    toast(data.message, 'ok');
  });
}

async function excluir() {
  const et = etiquetaSelecionada();
  if (!et) return;
  if (!confirm(`Excluir a etiqueta #${et.id}${et.descricao ? ' (' + et.descricao + ')' : ''}?`)) return;
  try {
    const data = await api('/excluir', { id: et.id });
    if (state.editId === et.id) { state.editId = null; markDirty(true); }
    state.selId = null;
    toast(data.message, 'ok');
    await loadLista();
  } catch (e) { toast(e.message, 'err'); }
}
