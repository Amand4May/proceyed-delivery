# Burger dos Dev — Desafio Front-End Proceyed

Aplicação de delivery de uma hamburgueria artesanal fictícia, feita para o desafio técnico de Desenvolvedor(a) Front-End da Proceyed. Nível: **Júnior**.

- **`/react-app`** — jornada completa do cliente em React + TypeScript: cardápio, busca e filtros, detalhe com adicionais, carrinho, identificação, confirmação, histórico e comprovante para impressão.
- **`/menu-html-js`** — cardápio dinâmico em HTML, CSS e JavaScript puro, sem framework.

**Demonstração:** https://proceyed-delivery.vercel.app (modo mock). O `menu-html-js` abre direto do arquivo, sem instalar nada (ver [Como rodar](#menu-html-js)).

## Telas

### Celular (mobile-first)

| Cardápio                                                                     | Carrinho                                                                     | Revisão                                                                               | Comprovante                                                                        |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| <img src="docs/celular-cardapio.jpeg" alt="Cardápio no celular" width="200"> | <img src="docs/celular-carrinho.jpeg" alt="Carrinho no celular" width="200"> | <img src="docs/celular-checkout.jpeg" alt="Revisão do pedido no celular" width="200"> | <img src="docs/celular-comprovante.jpeg" alt="Comprovante no celular" width="200"> |

### Desktop

**Cardápio** — três colunas e o resumo do pedido numa coluna lateral fixa

![Cardápio no desktop](docs/desktop-cardapio.jpeg)

**Carrinho**

![Carrinho no desktop](docs/desktop-carrinho.jpeg)

**Revisão do pedido**

![Revisão do pedido no desktop](docs/desktop-checkout.jpeg)

**Comprovante em formato de comanda**

![Comprovante no desktop](docs/desktop-comprovante.jpeg)

**Impressão** — só a comanda vai para o papel

![Prévia de impressão do comprovante](docs/desktop-impressao.jpeg)

## Tecnologias

| Camada          | Escolha                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------ |
| Base            | React 19, Vite 8, TypeScript 6                                                             |
| Rotas           | React Router                                                                               |
| Estilo          | CSS Modules + variáveis CSS (tokens em `src/styles/tokens.css`)                            |
| Estado          | Context API + `useReducer` (carrinho), `localStorage` para manter o carrinho ao recarregar |
| API             | `fetch` isolado em `src/api/`, mocks com MSW                                               |
| Qualidade       | ESLint (com jsx-a11y), Prettier, Vitest, Testing Library                                   |
| Ícones e fontes | lucide-react, Bricolage Grotesque e Inter (via Fontsource)                                 |

## Como rodar

### react-app

Pré-requisito: Node.js 22.22.2+, 24.15.0+ ou 26+ (o `.nvmrc` indica a 24.15.0). Versões ímpares, como a 23 e a 25, não são suportadas.

```bash
cd react-app
npm install
cp .env.example .env
npm run dev
```

| Comando         | O que faz                                  |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Servidor local em http://localhost:5173    |
| `npm test`      | Testes (Vitest + Testing Library)          |
| `npm run lint`  | ESLint, incluindo regras de acessibilidade |
| `npm run build` | Checa os tipos e gera a versão de produção |

### menu-html-js

Não precisa instalar nada: abra `menu-html-js/index.html` no navegador (dois cliques no arquivo).
Para ver o estado de erro, acrescente `?erro` no fim do endereço.

### Mock ou API real

| Variável        | Valor padrão            | Para que serve                                                 |
| --------------- | ----------------------- | -------------------------------------------------------------- |
| `VITE_USE_MOCK` | `true`                  | `true` usa os dados fictícios do MSW. `false` chama a API real |
| `VITE_API_URL`  | `http://localhost:8080` | URL base da API Spring Boot                                    |

Os mocks seguem o contrato da seção 7 do desafio (`/api/clientes`, `/api/produtos`, `/api/pedidos`), incluindo os erros 404, 409 (estoque insuficiente ou produto indisponível) e 422 (validação). Como a API real faria, o mock recalcula preços e total e confere o estoque: o front envia só ids e quantidades.

Clientes, pedidos e estoque do mock ficam no `localStorage` (chave `burger-dos-dev:mock-db:v1`). Para recomeçar, apague a chave no DevTools.

Para ver as telas de erro, rode no console do navegador e recarregue:

```js
localStorage.setItem("burger-dos-dev:simular", "erro-500"); // API responde 500
localStorage.setItem("burger-dos-dev:simular", "rede"); // falha de rede
localStorage.removeItem("burger-dos-dev:simular"); // volta ao normal
```

Produtos para testar regras: **Pimenta Mostarda** está indisponível, **Churros Recheados** está sem estoque e **Fritas Cheddar e Bacon** tem só 2 unidades.

## Arquitetura

```
src/
  api/         apiClient (único lugar com fetch) + services por recurso
  hooks/       useDados (loading / erro / sucesso + AbortController), useProdutos, usePedidos…
  context/     cartReducer (regras do carrinho) e o provider
  components/  ui/ (botão, campo, selo, skeleton, avisos) + card do produto e barra do carrinho
  pages/       uma tela por rota
  mocks/       MSW: handlers, "banco" no localStorage e regras da API
  utils/       dinheiro, datas, validações, formatos
```

Fluxo dos dados: tela → hook → service → `apiClient` → `fetch` → MSW (ou API real). A tela nunca chama `fetch` direto.

## Decisões de UX/UI

- **Mobile-first:** em 360px, uma coluna, navegação embaixo (perto do polegar) e barra fixa "Ver carrinho". Em 768px, duas colunas e navegação no topo. A partir de 1280px, três colunas e o resumo do carrinho numa coluna lateral fixa.
- **Identidade visual:** cores de brasa, carvão e creme; títulos em Bricolage Grotesque e texto em Inter. Todo texto passa de 4,5:1 de contraste.
- **Estados sempre visíveis:** skeleton enquanto carrega, mensagem com "Tentar de novo" no erro, estado vazio com ação ("Limpar filtros", "Ver o cardápio"). Nenhum `alert()`: avisos curtos aparecem num toast.
- **Esgotado não é só cor:** tem ícone, texto e botão desabilitado. No carrinho, item que esgotou fica marcado e bloqueia o "Continuar".
- **Comprovante em formato de comanda de papel**, com versão de impressão só com a comanda.
- **Acessibilidade:** labels em todos os campos, `aria-invalid` e `aria-describedby` nos erros, foco vai para o primeiro campo com erro, foco visível, link "Pular para o conteúdo", botões de 48px e respeito a `prefers-reduced-motion`.
- **Tom de voz** informal e curto: "Bateu a fome?", "Seu pedido foi pra chapa!".

## Funcionalidades

| Requisito                                                                   | Situação                                                                                 |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| RF-01 Cadastro e identificação com validação                                | ✅                                                                                       |
| RF-02 Cards com imagem, nome, descrição, preço, categoria e disponibilidade | ✅                                                                                       |
| RF-03 Busca (sem acento) e filtro por categoria, com "Limpar filtros"       | ✅                                                                                       |
| RF-04 Detalhe com quantidade, adicionais e observação                       | ✅                                                                                       |
| RF-05 Carrinho: adicionar, remover, alterar quantidade, total               | ✅                                                                                       |
| RF-06 Revisão e confirmação do pedido                                       | ✅                                                                                       |
| RF-07 Histórico com número, data, status e total                            | ✅                                                                                       |
| RF-08 Comprovante completo e impressão                                      | ✅                                                                                       |
| RF-09 Loading, erro, sucesso e vazio, sem `alert()`                         | ✅                                                                                       |
| RF-10 Responsivo em 360, 768 e 1366 sem rolagem horizontal                  | ✅                                                                                       |
| RF-11 Acessibilidade                                                        | ✅                                                                                       |
| RF-12 "Mais pedidos" e animações discretas                                  | ✅ (favoritos não feitos)                                                                |
| RN-001 a RN-007                                                             | ✅ — cobertas por testes em `cartReducer.test.ts`, `handlers.test.ts` e `Rotas.test.tsx` |

## Testes

`npm test` roda testes de unidade (carrinho, validações, dinheiro, formatos, `apiClient`), dos handlers do mock (inclusive 409 e 422) e um teste de integração do fluxo completo: adicionar ao carrinho, errar o formulário, cadastrar, confirmar e ver o comprovante.

## Limitações

- Não há API real: os dados vivem no `localStorage` do navegador. Trocar `VITE_USE_MOCK` para `false` usa uma API que siga o contrato.
- Sem pagamento, login ou acompanhamento do pedido em tempo real: o status fica "Recebido".
- O `menu-html-js` tem o cardápio e um carrinho simples, sem checkout.

## Uso de IA

Usei o Claude (Anthropic) como assistente durante o desenvolvimento: planejamento, configuração do projeto, mocks com MSW, escrita e revisão de código. Revisei, testei e ajustei todo o resultado, e consigo explicar e alterar qualquer parte da solução.

## Créditos das imagens

Fotos dos produtos: [Unsplash](https://unsplash.com), sob a [Licença Unsplash](https://unsplash.com/license) (uso gratuito, inclusive comercial). Para baixar de novo, rode `node scripts/baixar-fotos.mjs` dentro de `react-app`.

| Produto                    | Foto de                                                  | Link                                                |
| -------------------------- | -------------------------------------------------------- | --------------------------------------------------- |
| Clássico da Brasa          | [Stanley Kustamin](https://unsplash.com/@kyelnats)       | [Unsplash](https://unsplash.com/photos/egC8A3EWFms) |
| Brasa Bacon                | [amirali mirhashemian](https://unsplash.com/@amir_v_ali) | [Unsplash](https://unsplash.com/photos/88YAXjnpvrM) |
| Duplo Carvão               | [amirali mirhashemian](https://unsplash.com/@amir_v_ali) | [Unsplash](https://unsplash.com/photos/jh5XyK4Rr3Y) |
| Smash da Chapa             | [amirali mirhashemian](https://unsplash.com/@amir_v_ali) | [Unsplash](https://unsplash.com/photos/sc5sTPMrVfk) |
| Pimenta Mostarda           | [Ilya Mashkov](https://unsplash.com/@mashkov)            | [Unsplash](https://unsplash.com/photos/_qxbJUr9RqI) |
| Verde Brasa                | [amirali mirhashemian](https://unsplash.com/@amir_v_ali) | [Unsplash](https://unsplash.com/photos/uhgJYtrO3fY) |
| Combo Clássico             | [Jonathan Borba](https://unsplash.com/@jonathanborba)    | [Unsplash](https://unsplash.com/photos/cg39cG74kcg) |
| Combo Dupla                | [Shaafi Ali](https://unsplash.com/@shaafi)               | [Unsplash](https://unsplash.com/photos/I0IXBZDEAHo) |
| Fritas Rústicas            | [engin akyurt](https://unsplash.com/@enginakyurt)        | [Unsplash](https://unsplash.com/photos/VflFcUICykI) |
| Onion Rings                | [Nathan Dumlao](https://unsplash.com/@nate_dumlao)       | [Unsplash](https://unsplash.com/photos/CJC8sLgahjw) |
| Fritas Cheddar e Bacon     | [Brad](https://unsplash.com/@minimdesignco)              | [Unsplash](https://unsplash.com/photos/acx4iJr0mGA) |
| Refrigerante Lata          | [Ambo Ampeng](https://unsplash.com/@ambo_ampeng)         | [Unsplash](https://unsplash.com/photos/nZvTEtAc024) |
| Limonada da Casa           | [Francesca Hotchin](https://unsplash.com/@franhotchin)   | [Unsplash](https://unsplash.com/photos/p5EiqkBYIEE) |
| Milkshake de Doce de Leite | [kimia kazemi](https://unsplash.com/@kimick)             | [Unsplash](https://unsplash.com/photos/HKNvtYSZa7E) |
| Brownie na Chapa           | [Shivansh Sethi](https://unsplash.com/@kaaficlever)      | [Unsplash](https://unsplash.com/photos/dKT6Q7q2UKs) |
| Churros Recheados          | [Foodie Flavours](https://unsplash.com/@foodieflavours)  | [Unsplash](https://unsplash.com/photos/d8R6skOYHUU) |

Ilustração de reserva (`placeholder.svg`) feita para o projeto. Ícones: [Lucide](https://lucide.dev) (licença ISC).
