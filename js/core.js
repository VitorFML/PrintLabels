// =====================================================
// CORE — estado compartilhado e utilitários de interface
// =====================================================

const ROWS = 4;   // LINHA1..LINHA4
const COLS = 15;  // caracteres por linha

const $ = (id) => document.getElementById(id);

const state = {
  // editor
  r: 0, c: 0,
  editId: null,
  dirty: false,
  // dados
  lista: [],
  impressoras: [],
  totalEtq: 0,
  carregando: true,
  // impressão
  selId: null,
  size: 'm',
  impId: null
};

// localStorage protegido (pode não existir em navegação privada)
const store = {
  get(k) { try { return localStorage.getItem('emotors_etq_' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('emotors_etq_' + k, v); } catch (e) { /* sem storage */ } }
};

const ICON = {
  printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7.5"/></svg>'
};

// ---------- Avisos ----------
function toast(msg, type, action) {
  const dur = action ? 6000 : (type === 'err' ? 5000 : 3200);
  const t = document.createElement('div');
  t.className = 'toast ' + (type || '');

  const ic = document.createElement('span');
  ic.className = 't-ic';
  ic.textContent = type === 'ok' ? '✓' : type === 'err' ? '!' : 'i';
  const span = document.createElement('span');
  span.textContent = msg;
  t.append(ic, span);

  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.texto;
    b.addEventListener('click', () => { t.remove(); action.acao(); });
    t.appendChild(b);
  }

  const bar = document.createElement('i');
  bar.className = 'bar-t';
  bar.style.animationDuration = dur + 'ms';
  t.appendChild(bar);

  $('toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, dur);
}

// ---------- Botão com carregamento ----------
async function comBotao(btn, fn) {
  if (btn.disabled) return;
  btn.disabled = true;
  btn.classList.add('busy');
  try { await fn(); } catch (e) { toast(e.message, 'err'); }
  finally { btn.disabled = false; btn.classList.remove('busy'); }
}

// ---------- Número com contagem animada ----------
function contar(el, to) {
  const from = Number(el.dataset.v || 0);
  el.dataset.v = to;
  if (from === to) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 700;
  const passo = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

function updateStats() {
  document.querySelectorAll('.statEtq').forEach(el => contar(el, state.totalEtq));
  contar($('statImp'), state.impressoras.length);
}

// ---------- Reinicia uma animação CSS ----------
function reanimar(el, classe, ms) {
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
  if (ms) setTimeout(() => el.classList.remove(classe), ms);
}

// ---------- Efeito "ripple" nos botões ----------
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.btn, .opt');
  if (!el || el.disabled) return;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const rip = document.createElement('span');
  rip.className = 'ripple';
  rip.style.width = rip.style.height = size + 'px';
  rip.style.left = (e.clientX - rect.left - size / 2) + 'px';
  rip.style.top = (e.clientY - rect.top - size / 2) + 'px';
  el.appendChild(rip);
  setTimeout(() => rip.remove(), 650);
});
