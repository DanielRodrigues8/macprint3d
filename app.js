// MacPrint 3D — MVP (Etapa 4)
// UC01 — Vender pelo catálogo: RF01, RF02, RF03, RF07, RF08, RF12
// UC02 — Solicitar orçamento de peça personalizada: RF04, RF05, RF06
// Os dados ficam no navegador (localStorage) e são todos fictícios.

const PAGAMENTO = 'Pix — 50% de sinal antes do início da produção';
const SENHA_DEMO = 'cyber3d';          // acesso de demonstração ao painel (RNF03 simplificado)
const MAX_FOTOS = 5, MAX_MB = 5, FORMATOS = ['image/jpeg', 'image/png'];
const SITUACOES = ['aguardando sinal', 'em produção', 'pronto', 'entregue'];

// ---------- dados ----------
const CHAVES = { produtos: 'macprint3d.v2.produtos', pedidos: 'macprint3d.v2.pedidos', solicitacoes: 'macprint3d.v2.solicitacoes' };

const PRODUTOS_EXEMPLO = [ // produtos reais da Cyberthamys 3D; preços marcados com * são de exemplo (ver LEIAME)
  { id: 1, nome: 'Kit Crochê Natalino 3D', descricao: '3 bonequinhos de Natal com textura de crochê + uma bandeja.', material: 'Filamento PLA', preco: 59.90, prazo: 7, icone: '🎄', foto: 'img/produtos/kit-croche-natalino.jpg', ativo: true },
  { id: 2, nome: 'Bonequinho natalino avulso', descricao: 'Monte seu kit: quebra-nozes, elfo, gnomo, presente, Jesus, anjinho, pinguim ou urso polar. Cerca de 7 cm.', material: 'Filamento PLA', preco: 16.00, prazo: 5, icone: '🎅', foto: 'img/produtos/bonequinho-natalino.jpg', ativo: true },
  { id: 3, nome: 'Árvore de Natal porta-botton', descricao: 'Árvore decorativa com moldura para a sua foto.', material: 'Filamento PLA', preco: 40.90, prazo: 5, icone: '🎄', ativo: true },
  { id: 4, nome: 'Enfeite com botton para árvore', descricao: 'Enfeite em forma de presente, com a sua foto.', material: 'Filamento PLA', preco: 21.90, prazo: 4, icone: '🎁', ativo: true },
  { id: 5, nome: 'Sagrada Família', descricao: 'Peça decorativa de presépio, em branco e marrom.', material: 'Filamento PLA', preco: 89.90, prazo: 7, icone: '⭐', foto: 'img/produtos/sagrada-familia.jpg', ativo: true },
  { id: 6, nome: 'Boneco personalizado estilo Funko', descricao: 'Feito a partir da sua foto, pintado à mão.', material: 'Filamento PLA, pintado à mão', preco: 149.90, prazo: 15, icone: '🧍', foto: 'img/produtos/boneco-personalizado.jpg', ativo: true },
  { id: 7, nome: 'Casinha do Snoopy com Woodstock', descricao: 'Peça decorativa colecionável.', material: 'Filamento PLA', preco: 129.90, prazo: 10, icone: '🏠', foto: 'img/produtos/casinha-snoopy.jpg', ativo: true },
  { id: 8, nome: 'Chaveiro gatinho', descricao: 'Produto desativado, para teste (não aparece no catálogo).', material: 'Filamento PLA', preco: 15, prazo: 3, icone: '🐱', ativo: false }
];

function carregar(tipo) {
  try { return JSON.parse(localStorage.getItem(CHAVES[tipo])) || []; } catch { return []; }
}
function salvar(tipo, lista) { localStorage.setItem(CHAVES[tipo], JSON.stringify(lista)); }
function proximoId(lista) { return lista.reduce((m, x) => Math.max(m, x.id), 0) + 1; }

function iniciarDados(forcar) {
  if (forcar || localStorage.getItem(CHAVES.produtos) === null) {
    salvar('produtos', PRODUTOS_EXEMPLO);
    salvar('pedidos', []);
    salvar('solicitacoes', []);
  }
}

// ---------- utilitários ----------
const real = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = iso => iso ? iso.split('-').reverse().join('/') : '—';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoje = () => new Date().toISOString().slice(0, 10);
const logado = () => sessionStorage.getItem('macprint3d.vendedora') === 'sim';
const fotoProduto = (p, cls = 'foto') => p.foto
  ? `<div class="${cls}"><img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy"></div>`
  : `<div class="${cls}">${esc(p.icone)}</div>`;
const classeSituacao = s => ({ 'aguardando sinal': 'sinal', 'em produção': 'producao', 'pronto': 'pronto' }[s] || '');

function faltando(dados, campos) {
  return campos.filter(([k]) => !String(dados[k] ?? '').trim()).map(([, nome]) => nome);
}

// =====================================================================
// UC01 — Vender pelo catálogo (lado do cliente)
// =====================================================================
function telaCatalogo() {
  const ativos = carregar('produtos').filter(p => p.ativo);   // RF01.2: só produtos ativos
  return `
  <section class="vitrine">
    <img src="img/logo.jpg" alt="Logo Cyberthamys 3D">
    <div>
      <p class="lema">Transformando ideias em realidade.</p>
      <p class="tags">GEEK · MINIATURAS · PERSONALIZADOS</p>
      <p>Escolha uma peça do catálogo ou peça um orçamento da sua ideia.</p>
    </div>
  </section>
  <h1>Catálogo</h1>
  <p class="aviso"><b>Pagamento:</b> ${PAGAMENTO}.</p>
  <div class="grade">
    ${ativos.length ? ativos.map(p => `
      <div class="card">
        ${fotoProduto(p)}
        <b>${esc(p.nome)}</b>
        <div class="meta">${esc(p.descricao)}</div>
        <div class="meta">${esc(p.material)} · produção em ${p.prazo} dias</div>
        <div class="preco">${real(p.preco)}</div>
        <a class="btn" href="#/encomendar/${p.id}">Encomendar</a>
      </div>`).join('') : '<p>Nenhum produto disponível no momento.</p>'}
  </div>
  <h2>Não achou o que queria?</h2>
  <a class="btn" href="#/orcamento">Pedir orçamento de peça personalizada</a>`;
}

function telaEncomendar(id) {
  const p = carregar('produtos').find(x => x.id === Number(id) && x.ativo);
  if (!p) return `<h1>Produto indisponível</h1><p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
  return `
  <h1>Encomendar produto</h1>
  <div class="resumo-produto">
    ${fotoProduto(p)}
    <div><b>${esc(p.nome)}</b><div class="meta">${esc(p.material)} · produção em ${p.prazo} dias</div><div class="preco">${real(p.preco)} cada</div></div>
  </div>
  <form id="form-encomenda" data-produto="${p.id}" novalidate>
    <div class="linha duas">
      <label>Quantidade <span class="obrig">*</span><input type="number" name="quantidade" value="1" min="1" step="1"></label>
      <label>Cor <input name="cor" placeholder="Ex.: rosa"></label>
    </div>
    <div class="linha">
      <label>Seu nome <span class="obrig">*</span><input name="nome"></label>
      <label>WhatsApp <span class="obrig">*</span><input name="whatsapp" placeholder="(31) 9 9999-9999"></label>
      <label>Para quando precisa? <span class="obrig">*</span><input type="date" name="dataDesejada"></label>
    </div>
    <p class="aviso">Total: <b id="total">${real(p.preco)}</b> · ${PAGAMENTO}.</p>
    <div class="erro" id="erro" role="alert"></div>
    <div><button class="btn" type="submit">Confirmar encomenda</button></div>
  </form>`;
}

function enviarEncomenda(e) {
  e.preventDefault();
  const f = e.target, erro = document.getElementById('erro');
  const d = Object.fromEntries(new FormData(f));
  const produto = carregar('produtos').find(x => x.id === Number(f.dataset.produto));
  // 5a — campo obrigatório não preenchido
  const falta = faltando(d, [['nome', 'seu nome'], ['whatsapp', 'seu WhatsApp'], ['dataDesejada', 'a data desejada']]);
  if (falta.length) { erro.textContent = 'Preencha: ' + falta.join(', ') + '.'; return; }
  // 5b — quantidade inválida
  const qtd = Number(d.quantidade);
  if (!Number.isInteger(qtd) || qtd < 1) { erro.textContent = 'A quantidade deve ser de pelo menos 1 unidade.'; return; }
  const pedidos = carregar('pedidos');
  const pedido = {
    id: proximoId(pedidos), produtoId: produto.id, produtoNome: produto.nome, quantidade: qtd, cor: d.cor.trim(),
    cliente: { nome: d.nome.trim(), whatsapp: d.whatsapp.trim() },
    dataDesejada: d.dataDesejada, dataEntrega: d.dataDesejada, valorTotal: produto.preco * qtd,
    situacao: 'aguardando sinal', sinalRecebido: false, criadoEm: new Date().toISOString()
  };
  pedidos.push(pedido); salvar('pedidos', pedidos);
  location.hash = '#/encomenda-enviada/' + pedido.id;
}

function telaEncomendaEnviada(id) {
  const p = carregar('pedidos').find(x => x.id === Number(id));
  if (!p) return telaCatalogo();
  return `
  <div class="ok">
    <h1>Encomenda registrada!</h1>
    <p>Pedido <b>#${p.id}</b>: ${p.quantidade}× ${esc(p.produtoNome)} — total <b>${real(p.valorTotal)}</b>.</p>
    <p>Para começar a produção, pague o sinal de <b>${real(p.valorTotal / 2)}</b> (50%) via Pix. A vendedora vai te chamar no WhatsApp.</p>
  </div>
  <p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
}

// =====================================================================
// UC02 — Solicitar orçamento de peça personalizada (lado do cliente)
// =====================================================================
function telaOrcamento() {
  return `
  <h1>Peça personalizada</h1>
  <p>Conte sua ideia e a vendedora responde com valor, prazo e forma de pagamento.</p>
  <form id="form-orc" novalidate>
    <label>Descreva sua ideia <span class="obrig">*</span>
      <textarea name="descricao" placeholder="Ex.: boneco do meu cachorro, estilo Funko"></textarea>
    </label>
    <label>Fotos de referência <span class="obrig">*</span>
      <span class="dica">De ${1} a ${MAX_FOTOS} fotos, em JPG ou PNG, com até ${MAX_MB} MB cada.</span>
      <input type="file" name="fotos" accept="image/png,image/jpeg" multiple>
    </label>
    <div class="linha">
      <label>Tamanho aproximado <input name="tamanho" placeholder="Ex.: 10 cm"></label>
      <label>Cores <input name="cores" placeholder="Ex.: preto e branco"></label>
      <label>Para quando precisa? <span class="obrig">*</span><input type="date" name="dataDesejada"></label>
    </div>
    <div class="linha duas">
      <label>Seu nome <span class="obrig">*</span><input name="nome"></label>
      <label>WhatsApp <span class="obrig">*</span><input name="whatsapp" placeholder="(31) 9 9999-9999"></label>
    </div>
    <div class="erro" id="erro" role="alert"></div>
    <div><button class="btn" type="submit">Pedir orçamento</button></div>
  </form>`;
}

// 3b — fotos de referência inválidas
function validarFotos(arquivos) {
  const lista = [...arquivos];
  if (lista.length < 1) return 'Envie pelo menos 1 foto de referência.';
  if (lista.length > MAX_FOTOS) return `Envie no máximo ${MAX_FOTOS} fotos (você escolheu ${lista.length}).`;
  const formato = lista.find(f => !FORMATOS.includes(f.type));
  if (formato) return `A foto "${formato.name}" não é JPG nem PNG.`;
  const grande = lista.find(f => f.size > MAX_MB * 1024 * 1024);
  if (grande) return `A foto "${grande.name}" tem mais de ${MAX_MB} MB.`;
  return '';
}

function lerFotos(arquivos) {
  return Promise.all([...arquivos].map(f => new Promise(res => {
    const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f);
  })));
}

async function enviarSolicitacao(e) {
  e.preventDefault();
  const f = e.target, erro = document.getElementById('erro');
  const d = Object.fromEntries(new FormData(f));
  // 3a — campo obrigatório não preenchido
  const falta = faltando(d, [['descricao', 'a descrição da ideia'], ['dataDesejada', 'a data desejada'], ['nome', 'seu nome'], ['whatsapp', 'seu WhatsApp']]);
  if (falta.length) { erro.textContent = 'Preencha: ' + falta.join(', ') + '.'; return; }
  const erroFotos = validarFotos(f.fotos.files);
  if (erroFotos) { erro.textContent = erroFotos; return; }
  const lista = carregar('solicitacoes');
  const s = {
    id: proximoId(lista), descricao: d.descricao.trim(), tamanho: d.tamanho.trim(), cores: d.cores.trim(),
    dataDesejada: d.dataDesejada, nome: d.nome.trim(), whatsapp: d.whatsapp.trim(),
    fotos: await lerFotos(f.fotos.files), situacao: 'aguardando orçamento', criadoEm: new Date().toISOString()
  };
  lista.push(s);
  try { salvar('solicitacoes', lista); }
  catch { erro.textContent = 'As fotos ocupam muito espaço no navegador. Tente fotos menores.'; return; }
  location.hash = '#/orcamento-enviado/' + s.id;
}

function telaOrcamentoEnviado(id) {
  return `
  <div class="ok">
    <h1>Solicitação enviada!</h1>
    <p>Seu pedido de orçamento <b>#${esc(id)}</b> foi recebido. A vendedora vai responder com valor, prazo e forma de pagamento pelo WhatsApp.</p>
  </div>
  <p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
}

function telaVerOrcamento(id) {
  const s = carregar('solicitacoes').find(x => x.id === Number(id));
  if (!s) return `<h1>Orçamento não encontrado</h1><p><a class="btn sec" href="#/">Voltar ao catálogo</a></p>`;
  if (s.situacao !== 'orçamento enviado') return `<h1>Orçamento #${s.id}</h1><p class="aviso">Sua solicitação ainda está aguardando a resposta da vendedora.</p>`;
  return `
  <h1>Seu orçamento #${s.id}</h1>
  <div class="card" style="max-width:560px">
    <p><b>Sua ideia:</b> ${esc(s.descricao)}</p>
    <p class="preco">${real(s.valor)}</p>
    <p><b>Entrega até:</b> ${dataBR(s.prazo)}</p>
    <p><b>Pagamento:</b> ${esc(s.pagamento)}</p>
  </div>
  <p><a class="btn sec" href="#/">Ver catálogo</a></p>`;
}

// =====================================================================
// Painel da vendedora
// =====================================================================
function telaLogin() {
  return `
  <h1>Painel da vendedora</h1>
  <form id="form-login" class="login" novalidate>
    <label>Senha <input type="password" name="senha" autocomplete="current-password"></label>
    <span class="dica">Senha de demonstração: <b>${SENHA_DEMO}</b> (ver LEIAME).</span>
    <div class="erro" id="erro" role="alert"></div>
    <button class="btn" type="submit">Entrar</button>
  </form>`;
}

function entrar(e) {
  e.preventDefault();
  if (e.target.senha.value === SENHA_DEMO) { sessionStorage.setItem('macprint3d.vendedora', 'sim'); render(); }
  else document.getElementById('erro').textContent = 'Senha incorreta.';
}

function cabecalhoPainel(aba) {
  const pend = carregar('solicitacoes').filter(s => s.situacao === 'aguardando orçamento').length;
  const abas = [['pedidos', 'Pedidos por data'], ['orcamentos', `Orçamentos (${pend})`], ['catalogo', 'Gerir catálogo']];
  return `
  <div class="topo-painel"><h1>Painel da vendedora</h1><button class="btn sec peq" id="sair">Sair</button></div>
  <div class="abas">${abas.map(([k, n]) => `<a href="#/painel/${k}" class="${k === aba ? 'ativo' : ''}">${n}</a>`).join('')}</div>`;
}

// ---- UC01: pedidos por data (RF07), sinal (RF12) e situação (RF08) ----
function abaPedidos() {
  const abertos = carregar('pedidos').filter(p => p.situacao !== 'entregue')
    .sort((a, b) => a.dataEntrega.localeCompare(b.dataEntrega) || a.id - b.id);
  if (!abertos.length) return '<p>Nenhum pedido em aberto.</p>';
  let html = '', dataAtual = '';
  for (const p of abertos) {
    if (p.dataEntrega !== dataAtual) { dataAtual = p.dataEntrega; html += `<div class="data-grupo">Entrega até ${dataBR(dataAtual)}</div>`; }
    const proxima = SITUACOES[SITUACOES.indexOf(p.situacao) + 1];
    html += `
    <div class="item ${p.situacao === 'aguardando sinal' ? 'pendente' : ''}">
      <span class="tag ${classeSituacao(p.situacao)}">${p.situacao}</span>
      <b>#${p.id} · ${esc(p.cliente.nome)}</b> · ${esc(p.cliente.whatsapp)}
      <p>${p.quantidade}× ${esc(p.produtoNome)}${p.cor ? ' · cor ' + esc(p.cor) : ''} · total ${real(p.valorTotal)}</p>
      <div class="meta">Sinal (50%): ${real(p.valorTotal / 2)} — ${p.sinalRecebido ? '<b>recebido</b>' : 'não recebido'}</div>
      <div class="acoes">
        ${p.sinalRecebido ? '' : `<button class="btn peq sec" data-acao="sinal" data-id="${p.id}">Registrar sinal recebido</button>`}
        ${proxima ? `<button class="btn peq" data-acao="avancar" data-id="${p.id}">Mudar para "${proxima}"</button>` : ''}
      </div>
      <div class="erro" data-erro="${p.id}" role="alert"></div>
    </div>`;
  }
  return html;
}

function acaoPedido(btn) {
  const pedidos = carregar('pedidos'), p = pedidos.find(x => x.id === Number(btn.dataset.id));
  if (btn.dataset.acao === 'sinal') {
    p.sinalRecebido = true;
  } else {
    const proxima = SITUACOES[SITUACOES.indexOf(p.situacao) + 1];
    // 13a — sinal não registrado: não pode ir para produção
    if (proxima === 'em produção' && !p.sinalRecebido) {
      document.querySelector(`[data-erro="${p.id}"]`).textContent = 'Registre o sinal de 50% antes de iniciar a produção.';
      return;
    }
    p.situacao = proxima;
  }
  salvar('pedidos', pedidos); render();
}

// ---- UC02: orçamentos pendentes (RF05) e resposta (RF06) ----
function abaOrcamentos() {
  const lista = carregar('solicitacoes');
  const pend = lista.filter(s => s.situacao === 'aguardando orçamento').sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  const resp = lista.filter(s => s.situacao === 'orçamento enviado').sort((a, b) => b.respondidoEm.localeCompare(a.respondidoEm));
  return `
  <h2>Aguardando resposta (${pend.length})</h2>
  <div class="lista">${pend.length ? pend.map(cartaoPendente).join('') : '<p>Nenhuma solicitação pendente.</p>'}</div>
  <h2>Orçamentos enviados (${resp.length})</h2>
  <div class="lista">${resp.length ? resp.map(cartaoRespondido).join('') : '<p>Nenhum orçamento enviado ainda.</p>'}</div>`;
}

function cartaoPendente(s) {
  return `
  <div class="item pendente">
    <span class="tag pend">aguardando orçamento</span> <b>#${s.id} · ${esc(s.nome)}</b> · ${esc(s.whatsapp)}
    <p>${esc(s.descricao)}</p>
    ${s.fotos.length ? `<div class="miniaturas">${s.fotos.map(f => `<img src="${f}" alt="foto de referência">`).join('')}</div>` : ''}
    <div class="meta">Tamanho: ${esc(s.tamanho) || '—'} · Cores: ${esc(s.cores) || '—'} · Para: ${dataBR(s.dataDesejada)}</div>
    <form class="form-resp" data-id="${s.id}" novalidate>
      <div class="linha">
        <label>Valor (R$) <input type="number" name="valor" min="0" step="0.01"></label>
        <label>Prazo de entrega <input type="date" name="prazo"></label>
        <label>Pagamento <input name="pagamento" value="${PAGAMENTO}"></label>
      </div>
      <div class="erro" role="alert"></div>
      <div><button class="btn" type="submit">Enviar orçamento</button></div>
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
    <div class="acoes">
      <a class="btn peq sec" target="_blank" rel="noopener" href="https://wa.me/55${num}?text=${encodeURIComponent(msg)}">Enviar link pelo WhatsApp</a>
      <a class="btn peq sec" href="#/ver/${s.id}">Ver como o cliente</a>
    </div>
  </div>`;
}

function responderOrcamento(e) {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  // 8a — resposta incompleta
  const falta = faltando(d, [['valor', 'valor'], ['prazo', 'prazo de entrega'], ['pagamento', 'forma de pagamento']]);
  if (falta.length) { f.querySelector('.erro').textContent = 'Informe: ' + falta.join(', ') + '.'; return; }
  if (Number(d.valor) <= 0) { f.querySelector('.erro').textContent = 'O valor deve ser maior que zero.'; return; }
  const lista = carregar('solicitacoes'), s = lista.find(x => x.id === Number(f.dataset.id));
  Object.assign(s, { valor: Number(d.valor), prazo: d.prazo, pagamento: d.pagamento.trim(), situacao: 'orçamento enviado', respondidoEm: new Date().toISOString() });
  salvar('solicitacoes', lista); render();
}

// ---- UC01: gerir catálogo (RF01) ----
function abaCatalogo(editarId) {
  const produtos = carregar('produtos');
  const p = produtos.find(x => x.id === Number(editarId)) || { nome: '', descricao: '', material: 'Filamento PLA', preco: '', prazo: '', icone: '🎁', ativo: true };
  return `
  <h2>${p.id ? `Editar produto #${p.id}` : 'Novo produto'}</h2>
  <form id="form-produto" data-id="${p.id || ''}" novalidate>
    <div class="linha duas">
      <label>Nome <span class="obrig">*</span><input name="nome" value="${esc(p.nome)}"></label>
      <label>Material <span class="obrig">*</span><input name="material" value="${esc(p.material)}"></label>
    </div>
    <label>Descrição <input name="descricao" value="${esc(p.descricao)}"></label>
    <div class="linha">
      <label>Preço (R$) <span class="obrig">*</span><input type="number" name="preco" min="0" step="0.01" value="${p.preco}"></label>
      <label>Prazo de produção (dias) <span class="obrig">*</span><input type="number" name="prazo" min="1" step="1" value="${p.prazo}"></label>
      <label>Ícone (emoji) <input name="icone" value="${esc(p.icone)}" maxlength="4"></label>
    </div>
    <div class="erro" id="erro" role="alert"></div>
    <div class="acoes"><button class="btn" type="submit">${p.id ? 'Salvar alterações' : 'Adicionar ao catálogo'}</button>
    ${p.id ? '<a class="btn sec" href="#/painel/catalogo">Cancelar</a>' : ''}</div>
  </form>
  <h2>Produtos cadastrados (${produtos.length})</h2>
  <div class="lista">${produtos.map(x => `
    <div class="item ${x.ativo ? '' : 'inativo'}">
      <span class="tag">${x.ativo ? 'ativo' : 'desativado'}</span> <b>${esc(x.icone)} ${esc(x.nome)}</b> · ${real(x.preco)} · ${x.prazo} dias
      <div class="acoes">
        <a class="btn peq sec" href="#/painel/catalogo/${x.id}">Editar</a>
        <button class="btn peq sec" data-acao="ativo" data-id="${x.id}">${x.ativo ? 'Desativar' : 'Reativar'}</button>
      </div>
    </div>`).join('')}</div>`;
}

function salvarProduto(e) {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), erro = document.getElementById('erro');
  const falta = faltando(d, [['nome', 'nome'], ['material', 'material'], ['preco', 'preço'], ['prazo', 'prazo']]);
  if (falta.length) { erro.textContent = 'Preencha: ' + falta.join(', ') + '.'; return; }
  if (Number(d.preco) <= 0 || Number(d.prazo) < 1) { erro.textContent = 'Preço deve ser maior que zero e prazo de pelo menos 1 dia.'; return; }
  const produtos = carregar('produtos');
  const dados = { nome: d.nome.trim(), descricao: d.descricao.trim(), material: d.material.trim(), preco: Number(d.preco), prazo: Number(d.prazo), icone: d.icone.trim() || '🎁' };
  if (f.dataset.id) Object.assign(produtos.find(x => x.id === Number(f.dataset.id)), dados);
  else produtos.push({ id: proximoId(produtos), ...dados, ativo: true });
  salvar('produtos', produtos);
  location.hash = '#/painel/catalogo';
  render();
}

function alternarAtivo(btn) {
  const produtos = carregar('produtos'), p = produtos.find(x => x.id === Number(btn.dataset.id));
  p.ativo = !p.ativo; salvar('produtos', produtos); render();
}

function telaPainel(partes) {
  if (!logado()) return telaLogin();
  const aba = partes[0] || 'pedidos';
  const corpo = aba === 'orcamentos' ? abaOrcamentos() : aba === 'catalogo' ? abaCatalogo(partes[1]) : abaPedidos();
  return cabecalhoPainel(aba) + corpo;
}

// ---------- roteamento ----------
function render() {
  const app = document.getElementById('app');
  const partes = (location.hash || '#/').slice(2).split('/');
  const [rota, ...resto] = partes;
  const telas = {
    '': telaCatalogo, encomendar: () => telaEncomendar(resto[0]), 'encomenda-enviada': () => telaEncomendaEnviada(resto[0]),
    orcamento: telaOrcamento, 'orcamento-enviado': () => telaOrcamentoEnviado(resto[0]), ver: () => telaVerOrcamento(resto[0]),
    painel: () => telaPainel(resto)
  };
  app.innerHTML = (telas[rota] || telaCatalogo)();

  // liga os formulários e botões da tela atual
  const on = (sel, ev, fn) => document.querySelectorAll(sel).forEach(el => el[ev] = fn);
  on('#form-encomenda', 'onsubmit', enviarEncomenda);
  on('#form-encomenda input[name=quantidade]', 'oninput', ev => {
    const p = carregar('produtos').find(x => x.id === Number(ev.target.form.dataset.produto));
    const q = Number(ev.target.value); document.getElementById('total').textContent = q >= 1 ? real(p.preco * q) : '—';
  });
  on('#form-orc', 'onsubmit', enviarSolicitacao);
  on('#form-login', 'onsubmit', entrar);
  on('.form-resp', 'onsubmit', responderOrcamento);
  on('#form-produto', 'onsubmit', salvarProduto);
  on('[data-acao=sinal], [data-acao=avancar]', 'onclick', ev => acaoPedido(ev.currentTarget));
  on('[data-acao=ativo]', 'onclick', ev => alternarAtivo(ev.currentTarget));
  on('#sair', 'onclick', () => { sessionStorage.removeItem('macprint3d.vendedora'); location.hash = '#/'; render(); });

  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('ativo',
    (a.dataset.rota === 'catalogo' && (rota === '' || rota === 'encomendar')) || a.dataset.rota === rota));
  window.scrollTo(0, 0);
}

document.getElementById('restaurar').onclick = () => {
  if (confirm('Apagar pedidos e orçamentos e voltar ao catálogo de exemplo?')) { iniciarDados(true); location.hash = '#/'; render(); }
};
window.addEventListener('hashchange', render);
iniciarDados(false);
render();
