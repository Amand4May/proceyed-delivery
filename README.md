# Brasa & Pão — Desafio Front-End Proceyed

> Rascunho. As seções marcadas com TODO são preenchidas ao longo do desenvolvimento.

Aplicação de delivery de uma hamburgueria artesanal fictícia, feita para o desafio técnico de Desenvolvedor(a) Front-End da Proceyed. Nível: **Júnior**.

- **`/react-app`** — jornada completa do cliente em React + TypeScript: cardápio, busca e filtros, carrinho, identificação, confirmação, histórico e comprovante.
- **`/menu-html-js`** — cardápio dinâmico em HTML, CSS e JavaScript puro, sem framework.

TODO: link do deploy · prints mobile e desktop · GIF do fluxo

## Tecnologias

| Camada | Escolha |
| --- | --- |
| Base | React 19, Vite 8, TypeScript 6 |
| Rotas | React Router |
| Estilo | CSS Modules + variáveis CSS (tokens em `src/styles/tokens.css`) |
| Estado | Context API + `useReducer` |
| API | `fetch` isolado em `src/api/`, mocks com MSW |
| Qualidade | ESLint (com jsx-a11y), Prettier, Vitest, Testing Library |
| Ícones e fontes | lucide-react, Bricolage Grotesque e Inter (via Fontsource) |

## Como rodar

Pré-requisito: Node.js 22.22.2+, 24.15.0+ ou 26+ (o `.nvmrc` indica a 24.15.0). Versões ímpares, como a 23 e a 25, não são suportadas.

```bash
cd react-app
npm install
cp .env.example .env
npm run dev
```

TODO: instruções do `menu-html-js`

### Mock ou API real

| Variável | Valor padrão | Para que serve |
| --- | --- | --- |
| `VITE_USE_MOCK` | `true` | `true` usa os dados fictícios do MSW. `false` chama a API real |
| `VITE_API_URL` | `http://localhost:8080` | URL base da API Spring Boot |

Os mocks seguem o contrato da seção 7 do desafio (`/api/clientes`, `/api/produtos`, `/api/pedidos`).

Clientes, pedidos e estoque do mock ficam no `localStorage` (chave `brasa-pao:mock-db:v1`). Para recomeçar, apague a chave no DevTools.

Para ver as telas de erro, rode no console do navegador e recarregue:

```js
localStorage.setItem('brasa-pao:simular', 'erro-500') // API responde 500
localStorage.setItem('brasa-pao:simular', 'rede') // falha de rede
localStorage.removeItem('brasa-pao:simular') // volta ao normal
```

## Decisões de UX/UI

TODO: identidade visual, mobile-first, comprovante em formato de comanda, wireframes do Figma

## Funcionalidades

TODO: checklist concluído / pendente por requisito (RF, RN)

## Limitações

TODO

## Uso de IA

TODO

## Créditos das imagens

TODO
