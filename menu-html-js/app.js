/*
 * Cardápio do Burger dos Dev em JavaScript puro (sem React, sem bibliotecas).
 *
 * Como o arquivo está organizado:
 *   1. Estado      → as variáveis que guardam o que a tela mostra
 *   2. Utilitários → formatar dinheiro, normalizar texto, salvar no navegador
 *   3. Dados       → "buscar" o cardápio (simula uma API com atraso)
 *   4. Renderizar  → desenhar chips, cards e carrinho a partir do estado
 *   5. Ações       → o que acontece em cada clique ou digitação
 *   6. Início      → liga os eventos e carrega o cardápio
 *
 * Regra de ouro: os dados nunca entram na página com innerHTML.
 * Usamos textContent e createElement, assim um nome de produto com "<script>"
 * aparece como texto e não é executado (proteção contra XSS).
 */
'use strict'

// ---------------------------------------------------------------------------
// 1. Estado
// ---------------------------------------------------------------------------

/** Todos os produtos, depois de carregados. */
let produtos = []
/** Texto digitado na busca. */
let busca = ''
/** Categoria escolhida nos chips. null = "Todos". */
let categoria = null
/** Carrinho: lista de { id, quantidade }. O preço vem sempre do produto. */
let carrinho = lerCarrinhoSalvo()

const CHAVE_CARRINHO = 'burger-dos-dev-html:carrinho'

// Atalho para buscar elementos da página pelo id.
const $ = (id) => document.getElementById(id)

// ---------------------------------------------------------------------------
// 2. Utilitários
// ---------------------------------------------------------------------------

// Intl.NumberFormat formata no padrão brasileiro: 34.9 → "R$ 34,90".
const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function formatarMoeda(valor) {
  return formatadorMoeda.format(valor)
}

/** Arredonda para centavos, porque em JS 0.1 + 0.2 = 0.30000000000000004. */
function arredondar(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

/** Tira acentos e maiúsculas: "Clássico" → "classico". Assim a busca acha com ou sem acento. */
function normalizar(texto) {
  return texto
    .normalize('NFD') // separa a letra do acento: "á" → "a" + "´"
    .replace(/\p{Diacritic}/gu, '') // remove os acentos soltos
    .toLowerCase()
    .trim()
}

function esgotado(produto) {
  return !produto.disponivel || produto.estoque <= 0
}

function buscarProduto(id) {
  return produtos.find((p) => p.id === id)
}

/** Lê o carrinho salvo no navegador. Se não existir ou estiver corrompido, começa vazio. */
function lerCarrinhoSalvo() {
  try {
    const salvo = JSON.parse(localStorage.getItem('burger-dos-dev-html:carrinho'))
    return Array.isArray(salvo) ? salvo : []
  } catch {
    return []
  }
}

function salvarCarrinho() {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho))
}

/** Mostra uma mensagem curta no rodapé por 3 segundos. Substitui o alert(). */
let timerToast
function mostrarToast(mensagem) {
  const toast = $('toast')
  toast.textContent = mensagem
  toast.classList.add('toast--visivel')
  clearTimeout(timerToast)
  timerToast = setTimeout(() => toast.classList.remove('toast--visivel'), 3000)
}

// ---------------------------------------------------------------------------
// 3. Dados
// ---------------------------------------------------------------------------

/**
 * Devolve o cardápio depois de um pequeno atraso, como uma API faria.
 * O atraso existe para o estado "carregando" aparecer.
 * Para testar o estado de erro, abra a página com ?erro no final do endereço.
 */
function carregarCardapio() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const simularErro = new URLSearchParams(location.search).has('erro')
      if (simularErro || !window.CARDAPIO) reject(new Error('Falha ao carregar'))
      else resolve(window.CARDAPIO)
    }, 600)
  })
}

/** Mostra só um dos estados da lista: carregando, erro, vazio ou lista. */
function mostrarEstado(qual) {
  $('estado-carregando').hidden = qual !== 'carregando'
  $('estado-erro').hidden = qual !== 'erro'
  $('estado-vazio').hidden = qual !== 'vazio'
  $('lista').hidden = qual !== 'lista'
}

async function iniciarCardapio() {
  mostrarEstado('carregando')
  $('contagem').textContent = ''
  try {
    const dados = await carregarCardapio()
    produtos = dados.produtos
    renderizarChips(dados.categorias)
    renderizarLista()
    renderizarCarrinho()
  } catch {
    mostrarEstado('erro')
  }
}

// ---------------------------------------------------------------------------
// 4. Renderizar
// ---------------------------------------------------------------------------

/** Cria os botões de categoria. aria-pressed diz ao leitor de tela qual está ativo. */
function renderizarChips(categorias) {
  const lista = $('chips')
  lista.replaceChildren() // apaga os chips antigos

  const opcoes = [{ id: null, nome: 'Todos' }, ...categorias]
  for (const opcao of opcoes) {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = 'chip'
    botao.textContent = opcao.nome
    botao.dataset.categoria = opcao.id ?? ''
    botao.setAttribute('aria-pressed', String(categoria === opcao.id))
    botao.addEventListener('click', () => escolherCategoria(opcao.id))

    const item = document.createElement('li')
    item.append(botao)
    lista.append(item)
  }
}

/** Atualiza só o aria-pressed dos chips, sem recriá-los (o foco do teclado não se perde). */
function atualizarChips() {
  for (const botao of $('chips').querySelectorAll('.chip')) {
    const id = botao.dataset.categoria || null
    botao.setAttribute('aria-pressed', String(categoria === id))
  }
}

/** Filtra os produtos pela busca e pela categoria e desenha os cards. */
function renderizarLista() {
  const termo = normalizar(busca)
  const encontrados = produtos.filter(
    (p) =>
      (categoria === null || p.categoria === categoria) &&
      normalizar(p.nome).includes(termo),
  )

  const n = encontrados.length
  $('contagem').textContent = `${n} ${n === 1 ? 'produto' : 'produtos'}`

  if (n === 0) {
    mostrarEstado('vazio')
    return
  }

  // Monta os cards num "fragmento" e coloca na página de uma vez só (mais rápido).
  const fragmento = document.createDocumentFragment()
  for (const produto of encontrados) fragmento.append(criarCard(produto))
  $('lista').replaceChildren(fragmento)
  mostrarEstado('lista')
}

/** Cria um card a partir do <template> do HTML, preenchendo com textContent. */
function criarCard(produto) {
  const card = $('modelo-card').content.cloneNode(true)
  const semEstoque = esgotado(produto)

  card.querySelector('.card__nome').textContent = produto.nome
  card.querySelector('.card__descricao').textContent = produto.descricao
  card.querySelector('.card__preco').textContent = formatarMoeda(produto.preco)

  // Selos: "Esgotado" tem ícone e texto, nunca só cor.
  const selos = card.querySelector('.card__selos')
  if (semEstoque) selos.append(criarSelo('⊘ Esgotado', 'selo--esgotado'))
  else if (produto.maisPedido) selos.append(criarSelo('★ Mais pedido', 'selo--destaque'))

  if (semEstoque) card.querySelector('.card').classList.add('card--esgotado')

  const botao = card.querySelector('.card__adicionar')
  botao.dataset.id = produto.id
  atualizarBotaoAdicionar(botao, produto)
  botao.addEventListener('click', () => adicionar(produto.id))

  return card
}

function criarSelo(texto, classe) {
  const selo = document.createElement('span')
  selo.className = `selo ${classe}`
  selo.textContent = texto
  return selo
}

/** Desabilita o botão se o produto esgotou ou se o carrinho já tem todo o estoque. */
function atualizarBotaoAdicionar(botao, produto) {
  const noCarrinho = carrinho.find((item) => item.id === produto.id)?.quantidade ?? 0
  if (esgotado(produto)) {
    botao.disabled = true
    botao.textContent = 'Esgotado'
  } else if (noCarrinho >= produto.estoque) {
    botao.disabled = true
    botao.textContent = 'Limite'
  } else {
    botao.disabled = false
    botao.textContent = 'Adicionar'
  }
  botao.setAttribute('aria-label', `${botao.textContent}: ${produto.nome}`)
}

/** Desenha a lista do carrinho e o total. O total é sempre calculado, nunca guardado. */
function renderizarCarrinho() {
  const lista = $('carrinho-itens')
  lista.replaceChildren()

  // Remove do carrinho produtos que não existem mais no cardápio.
  carrinho = carrinho.filter((item) => buscarProduto(item.id))

  let total = 0
  for (const item of carrinho) {
    const produto = buscarProduto(item.id)
    const subtotal = arredondar(item.quantidade * produto.preco)
    total = arredondar(total + subtotal)
    lista.append(criarLinhaCarrinho(produto, item.quantidade, subtotal))
  }

  $('carrinho-vazio').hidden = carrinho.length > 0
  $('limpar-carrinho').hidden = carrinho.length === 0
  $('carrinho-total').textContent = formatarMoeda(total)

  // Os botões "Adicionar" dos cards dependem do carrinho (limite de estoque).
  for (const botao of document.querySelectorAll('.card__adicionar')) {
    atualizarBotaoAdicionar(botao, buscarProduto(Number(botao.dataset.id)))
  }
}

/** Uma linha do carrinho: nome, botões − e +, quantidade e subtotal. */
function criarLinhaCarrinho(produto, quantidade, subtotal) {
  const li = document.createElement('li')
  li.className = 'carrinho__item'

  const nome = document.createElement('span')
  nome.className = 'carrinho__nome'
  nome.textContent = produto.nome

  const menos = criarBotaoQuantidade('−', `Diminuir ${produto.nome}`, () =>
    alterarQuantidade(produto.id, quantidade - 1),
  )
  const mais = criarBotaoQuantidade('+', `Aumentar ${produto.nome}`, () =>
    alterarQuantidade(produto.id, quantidade + 1),
  )
  mais.disabled = quantidade >= produto.estoque

  const qtd = document.createElement('span')
  qtd.className = 'carrinho__qtd'
  qtd.textContent = quantidade

  const valor = document.createElement('span')
  valor.className = 'carrinho__subtotal'
  valor.textContent = formatarMoeda(subtotal)

  const controles = document.createElement('div')
  controles.className = 'carrinho__controles'
  controles.append(menos, qtd, mais, valor)

  li.append(nome, controles)
  return li
}

function criarBotaoQuantidade(texto, rotulo, aoClicar) {
  const botao = document.createElement('button')
  botao.type = 'button'
  botao.className = 'carrinho__botao'
  botao.textContent = texto
  botao.setAttribute('aria-label', rotulo)
  botao.addEventListener('click', aoClicar)
  return botao
}

// ---------------------------------------------------------------------------
// 5. Ações
// ---------------------------------------------------------------------------

function escolherCategoria(id) {
  categoria = id
  atualizarChips()
  renderizarLista()
}

function limparFiltros() {
  busca = ''
  categoria = null
  $('busca').value = ''
  atualizarChips()
  renderizarLista()
  $('busca').focus()
}

/** Adiciona uma unidade, respeitando o estoque (RN-002). */
function adicionar(id) {
  const produto = buscarProduto(id)
  if (!produto || esgotado(produto)) return

  const item = carrinho.find((i) => i.id === id)
  if (item) {
    if (item.quantidade >= produto.estoque) return
    item.quantidade += 1
  } else {
    carrinho.push({ id, quantidade: 1 })
  }

  salvarCarrinho()
  renderizarCarrinho()
  mostrarToast(`${produto.nome} foi pro carrinho`)
}

/** Muda a quantidade de um item. Zero remove; acima do estoque é ignorado (RN-001). */
function alterarQuantidade(id, quantidade) {
  const produto = buscarProduto(id)
  if (quantidade > produto.estoque) return

  if (quantidade <= 0) carrinho = carrinho.filter((i) => i.id !== id)
  else carrinho.find((i) => i.id === id).quantidade = quantidade

  salvarCarrinho()
  renderizarCarrinho()
}

function esvaziarCarrinho() {
  carrinho = []
  salvarCarrinho()
  renderizarCarrinho()
  mostrarToast('Carrinho esvaziado')
}

// ---------------------------------------------------------------------------
// 6. Início
// ---------------------------------------------------------------------------

// "input" dispara a cada letra digitada, então a lista filtra enquanto a pessoa digita.
$('busca').addEventListener('input', (evento) => {
  busca = evento.target.value
  renderizarLista()
})
$('limpar-filtros').addEventListener('click', limparFiltros)
$('tentar-de-novo').addEventListener('click', iniciarCardapio)
$('limpar-carrinho').addEventListener('click', esvaziarCarrinho)

iniciarCardapio()
