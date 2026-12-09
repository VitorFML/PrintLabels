// =====================================================
// APP — navegação (sidebar), eventos e inicialização
// (carregado por último)
// =====================================================

const VIEWS = {
  criar: { sec: 'viewCriar', titulo: 'Criar etiqueta' },
  imprimir: { sec: 'viewImprimir', titulo: 'Imprimir etiqueta' },
  serializadas: { sec: 'viewSerializadas', titulo: 'Etiquetas da produção' }
};
const viewDoHash = () => (VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'criar');

let view = viewDoHash();
const route = () => view;

function go(v) {
  view = VIEWS[v] ? v : 'criar';
  try { history.replaceState(null, '', '#' + view); } catch (e) { /* ambiente sem history */ }
  showRoute();
}

function showRoute() {
  const r = route();
  Object.keys(VIEWS).forEach(k => { $(VIEWS[k].sec).hidden = k !== r; });
  document.querySelectorAll('.side-nav a[data-view]').forEach(a => a.classList.toggle('active', a.dataset.view === r));
  document.title = 'EMOTORS · ' + VIEWS[r].titulo;
  menuMobile(false);
  reanimar($(VIEWS[r].sec), 'enter');
  window.scrollTo({ top: 0 });
  if (r === 'criar') focusCell(state.r, state.c);
  else if (r === 'imprimir') { renderLista(); renderSelecao(); }
}

// ---------- Sidebar ----------
function setCollapsed(v) {
  $('app').classList.toggle('collapsed', v);
  $('btnCollapse').title = v ? 'Expandir menu' : 'Recolher menu';
  store.set('sidebar', v ? '1' : '0');
}

function menuMobile(abrir) {
  $('app').classList.toggle('menu-open', abrir);
}

function bindEventos() {
  // navegação
  document.querySelectorAll('.side-nav a[data-view]').forEach(a =>
    a.addEventListener('click', (e) => { e.preventDefault(); go(a.dataset.view); }));
  window.addEventListener('hashchange', () => { if (viewDoHash() !== view) go(viewDoHash()); });
  $('btnCollapse').addEventListener('click', () => setCollapsed(!$('app').classList.contains('collapsed')));
  $('btnMenu').addEventListener('click', () => menuMobile(true));
  $('scrim').addEventListener('click', () => menuMobile(false));

  // criar
  $('btnNovo').addEventListener('click', limpar);
  $('btnSalvar').addEventListener('click', salvar);
  $('descricao').addEventListener('input', () => markDirty(true));

  // imprimir
  $('btnImprimir').addEventListener('click', imprimir);
  $('btnExcluir').addEventListener('click', excluir);
  $('btnEditar').addEventListener('click', () => { const et = etiquetaSelecionada(); if (et) editar(et); });
  document.querySelectorAll('#sizeOpts .opt').forEach(b => b.addEventListener('click', () => setSize(b.dataset.size)));
  $('qtyMenos').addEventListener('click', () => setQtd(Number($('quantidade').value) - 1));
  $('qtyMais').addEventListener('click', () => setQtd(Number($('quantidade').value) + 1));
  $('quantidade').addEventListener('change', () => setQtd($('quantidade').value));
  $('busca').addEventListener('input', () => { clearTimeout(buscaTimer); buscaTimer = setTimeout(loadLista, 300); });
  initImpressoras();

  // serializadas
  initSerializadas();

  // atalhos
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') menuMobile(false);
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 's' && route() === 'criar') { e.preventDefault(); salvar(); }
    if (k === 'p' && route() === 'imprimir') { e.preventDefault(); imprimir(); }
    if (k === 'p' && route() === 'serializadas') { e.preventDefault(); imprimirSerial(); }
  });

  // aviso ao sair com alterações não salvas
  window.addEventListener('beforeunload', (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });
}

// ---------- Início ----------
setCollapsed(store.get('sidebar') === '1');
buildGrid();
markDirty(false);
setSize(store.get('size') || 'm');
bindEventos();
showRoute();
loadImpressoras();
loadLista();
