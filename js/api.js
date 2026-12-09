// =====================================================
// API — comunicação com o Node-RED
// Os POST vão como text/plain (JSON no corpo) para evitar
// o preflight de CORS, que o "http in" do Node-RED não atende.
// =====================================================

function setConn(ok) {
  $('connDot').className = $('connDotM').className = 'dot ' + (ok ? 'on' : 'off');
  $('connText').textContent = ok ? 'Conectado' : 'Sem conexão';
}

async function api(path, body) {
  const opts = body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(body)
  };

  let res;
  try { res = await fetch(API_BASE + path, opts); }
  catch (e) { setConn(false); throw new Error('Sem conexão com o servidor.'); }
  setConn(true);

  let data = null;
  try { data = await res.json(); } catch (e) { /* resposta não-JSON */ }
  if (!res.ok || !data || data.success === false) {
    throw new Error((data && data.message) || `Erro ${res.status} no servidor.`);
  }
  return data;
}

async function loadImpressoras() {
  try {
    const data = await api('/impressoras');
    state.impressoras = data.impressoras || [];
    const salva = Number(store.get('impressora'));
    if (state.impressoras.some(p => p.id === salva)) state.impId = salva;
  } catch (e) {
    state.impressoras = [];
  }
  renderImpressoras();
  updateLayoutName();
  updateStats();
}

let buscaTimer = null;
async function loadLista() {
  const busca = $('busca').value.trim();
  try {
    const data = await api('/lista' + (busca ? '?busca=' + encodeURIComponent(busca) : ''));
    state.lista = data.etiquetas || [];
    if (!busca) state.totalEtq = state.lista.length;
  } catch (e) {
    state.lista = [];
    if (route() === 'imprimir') toast(e.message, 'err');
  }
  state.carregando = false;
  renderLista();
  renderSelecao();
  updateStats();
}
