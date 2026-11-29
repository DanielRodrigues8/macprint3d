// MacPrint 3D — Incremento 1
// Caso de uso principal: Solicitar orçamento de peça personalizada (RF04, RF05, RF06)
// Persistência local (localStorage) com dados fictícios.

const CHAVE = 'macprint3d.solicitacoes';
const PAGAMENTO = 'Pix — 50% de sinal antes do início da produção';

const produtos = [ // catálogo fictício (RF02, somente leitura no incremento 1)
  { nome: 'Vaso decorativo geométrico', preco: 45, material: 'Filamento PLA', prazo: 5, icone: '🏺' },
  { nome: 'Luminária lua', preco: 89, material: 'Filamento PLA', prazo: 7, icone: '🌙' },
  { nome: 'Miniatura colecionável', preco: 120, material: 'Resina, pintada à mão', prazo: 10, icone: '🧸' },
  { nome: 'Porta-canetas personalizado', preco: 35, material: 'Filamento PLA', prazo: 4, icone: '✏️' }
];

// ---------- dados ----------
function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; }
}
function salvar(lista) { localStorage.setItem(CHAVE, JSON.stringify(lista)); }
function proximoId(lista) { return lista.reduce((m, s) => Math.max(m, s.id), 0) + 1; }
const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = iso => iso ? iso.split('-').reverse().join('/') : '—';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- telas ----------
function telaCatalogo() {
  return `
  <h1>Catálogo</h1>
  <p class="aviso"><b>Pagamento:</b> ${PAGAMENTO}.</p>
  <div class="grade">
    ${produtos.map(p => `
      <div class="card">
        <div class="foto">${p.icone}</div>
        <b>${p.nome}</b>
        <div class="meta">${p.material} · prazo ${p.prazo} dias</div>
        <div class="preco">${real(p.preco)}</div>
      </div>`).join('')}
  </div>
  <h2>Não achou o que queria?</h2>
  <a class="btn" href="#/orcamento">Pedir orçamento de peça personalizada</a>`;
}

function telaOrcamento() {
  return `
  <h1>Peça personalizada</h1>
  <p>Conte sua ideia e a vendedora responde com valor, prazo e forma de pagamento.</p>
  <form id="form-orc" novalidate>
    <label>Descreva sua ideia <span class="obrig">*</span>
      <textarea name="descricao" placeholder="Ex.: boneco do meu cachorro, estilo Funko"></textarea>
    </label>
    <label>Fotos de referência (1 a 5)
      <input type="file" name="fotos" accept="image/png,image/jpeg" multiple>
    </label>
    <div class="linha">
      <label>Tamanho aproximado <input name="tamanho" placeholder="Ex.: 10 cm"></label>
      <label>Cores <input name="cores" placeholder="Ex.: preto e branco"></label>
      <label>Para quando precisa? <span class="obrig">*</span><input type="date" name="dataDesejada"></label>
    </div>
    <div class="linha">
      <label>Seu nome <span class="obrig">*</span><input name="nome"></label>
      <label>WhatsApp <span class="obrig">*</span><input name="whatsapp" placeholder="(31) 9 9999-9999"></label>
    </div>
    <div class="erro" id="erro"></div>
    <div><button class="btn" type="submit">Pedir orçamento</button></div>
  </form>`;
}

function telaEnviado(id) {
  return `
  <div class="ok">
    <h1>Solicitação enviada!</h1>
    <p>Seu pedido de orçamento <b>#${id}</b> foi recebido. A vendedora vai responder com valor, prazo e forma de pagamento pelo WhatsApp.</p>
  </div>
  <p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
}

function telaPainel() {
  const lista = carregar();
  const pend = lista.filter(s => s.situacao === 'aguardando orçamento').sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  const resp = lista.filter(s => s.situacao === 'orçamento enviado').sort((a, b) => b.respondidoEm.localeCompare(a.respondidoEm));
  return `
  <h1>Painel da vendedora</h1>
  <h2>Orçamentos aguardando resposta (${pend.length})</h2>
  <div class="lista">${pend.length ? pend.map(cartaoPendente).join('') : '<p>Nenhuma solicitação pendente.</p>'}</div>
  <h2>Orçamentos enviados (${resp.length})</h2>
  <div class="lista">${resp.length ? resp.map(cartaoRespondido).join('') : '<p>Nenhum orçamento enviado ainda.</p>'}</div>`;
}

function cartaoPendente(s) {
  return `
  <div class="item pendente">
    <span class="tag pend">aguardando orçamento</span> <b>#${s.id} · ${esc(s.nome)}</b> · ${esc(s.whatsapp)}
    <p>${esc(s.descricao)}</p>
    ${s.fotos.length ? `<div class="miniaturas">${s.fotos.map(f => `<img src="${f}" alt="referência">`).join('')}</div>` : ''}
    <div class="meta">Tamanho: ${esc(s.tamanho) || '—'} · Cores: ${esc(s.cores) || '—'} · Para: ${dataBR(s.dataDesejada)}</div>
    <form class="form-resp" data-id="${s.id}" novalidate>
      <div class="linha">
        <label>Valor (R$) <input type="number" name="valor" min="0" step="0.01"></label>
        <label>Prazo de entrega <input type="date" name="prazo"></label>
        <label>Pagamento <input name="pagamento" value="${PAGAMENTO}"></label>
      </div>
      <div class="erro"></div>
      <button class="btn" type="submit">Enviar orçamento</button>
    </form>
  </div>`;
}

function cartaoRespondido(s) {
  const link = location.href.split('#')[0] + '#/ver/' + s.id;
  const msg = `Oi, ${s.nome}! O orçamento da sua peça (#${s.id}) está pronto: ${link}`;
  const num = s.whatsapp.replace(/\D/g, '');
  return `
  <div class="item">
    <span class="tag">orçamento enviado</span> <b>#${s.id} · ${esc(s.nome)}</b>
    <div class="meta">${real(s.valor)} · entrega até ${dataBR(s.prazo)} · ${esc(s.pagamento)}</div>
    <a class="btn sec" target="_blank" rel="noopener" href="https://wa.me/55${num}?text=${encodeURIComponent(msg)}">Enviar link pelo WhatsApp</a>
    <a class="btn sec" href="#/ver/${s.id}">Ver como o cliente</a>
  </div>`;
}

function telaVerOrcamento(id) { // passos 12 e 13 do diagrama de sequência
  const s = carregar().find(x => x.id === Number(id));
  if (!s) return `<h1>Orçamento não encontrado</h1><p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
  if (s.situacao !== 'orçamento enviado') return `<h1>Orçamento #${s.id}</h1><p class="aviso">Sua solicitação ainda está aguardando a resposta da vendedora.</p>`;
  return `
  <h1>Seu orçamento #${s.id}</h1>
  <div class="card">
    <p><b>Sua ideia:</b> ${esc(s.descricao)}</p>
    <p class="preco">${real(s.valor)}</p>
    <p><b>Entrega até:</b> ${dataBR(s.prazo)}</p>
    <p><b>Pagamento:</b> ${esc(s.pagamento)}</p>
  </div>
  <p><a class="btn sec" href="#/">Ver catálogo</a></p>`;
}

// ---------- ações ----------
function lerFotos(arquivos) {
  return Promise.all([...arquivos].slice(0, 5).map(f => new Promise(res => {
    const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f);
  })));
}

async function enviarSolicitacao(e) {
  e.preventDefault();
  const f = e.target, erro = document.getElementById('erro');
  const d = Object.fromEntries(new FormData(f));
  const faltando = [['descricao', 'a descrição da ideia'], ['dataDesejada', 'a data desejada'], ['nome', 'seu nome'], ['whatsapp', 'seu WhatsApp']]
    .filter(([k]) => !String(d[k] || '').trim()).map(([, n]) => n);
  if (faltando.length) { erro.textContent = 'Preencha: ' + faltando.join(', ') + '.'; return; }
  const lista = carregar();
  const s = {
    id: proximoId(lista), descricao: d.descricao.trim(), tamanho: d.tamanho.trim(), cores: d.cores.trim(),
    dataDesejada: d.dataDesejada, nome: d.nome.trim(), whatsapp: d.whatsapp.trim(),
    fotos: await lerFotos(f.fotos.files), situacao: 'aguardando orçamento', criadoEm: new Date().toISOString()
  };
  lista.push(s); salvar(lista);
  location.hash = '#/enviado/' + s.id;
}

function responderOrcamento(e) {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  if (!d.valor || !d.prazo || !d.pagamento.trim()) { f.querySelector('.erro').textContent = 'Informe valor, prazo e forma de pagamento.'; return; }
  const lista = carregar(), s = lista.find(x => x.id === Number(f.dataset.id));
  Object.assign(s, { valor: Number(d.valor), prazo: d.prazo, pagamento: d.pagamento.trim(), situacao: 'orçamento enviado', respondidoEm: new Date().toISOString() });
  salvar(lista); render();
}

// ---------- roteamento ----------
function render() {
  const app = document.getElementById('app');
  const h = location.hash || '#/';
  if (h.startsWith('#/orcamento')) { app.innerHTML = telaOrcamento(); document.getElementById('form-orc').onsubmit = enviarSolicitacao; }
  else if (h.startsWith('#/enviado/')) app.innerHTML = telaEnviado(h.split('/')[2]);
  else if (h.startsWith('#/ver/')) app.innerHTML = telaVerOrcamento(h.split('/')[2]);
  else if (h.startsWith('#/painel')) { app.innerHTML = telaPainel(); document.querySelectorAll('.form-resp').forEach(f => f.onsubmit = responderOrcamento); }
  else app.innerHTML = telaCatalogo();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);
render();
