/*
 * Dados do cardápio (mesmos do react-app, sem os adicionais).
 * Ficam num arquivo .js, e não .json, para a página abrir com dois cliques:
 * o navegador bloqueia fetch() de arquivos locais (file://).
 */
window.CARDAPIO = {
  "categorias": [
    {
      "id": "burgers",
      "nome": "Burgers"
    },
    {
      "id": "combos",
      "nome": "Combos"
    },
    {
      "id": "acompanhamentos",
      "nome": "Acompanhamentos"
    },
    {
      "id": "bebidas",
      "nome": "Bebidas"
    },
    {
      "id": "sobremesas",
      "nome": "Sobremesas"
    }
  ],
  "produtos": [
    {
      "id": 1,
      "nome": "Clássico da Brasa",
      "descricao": "Pão brioche, blend bovino de 160 g, queijo prato, alface, tomate, cebola roxa e maionese da casa.",
      "preco": 34.9,
      "categoria": "burgers",
      "disponivel": true,
      "estoque": 25,
      "maisPedido": true
    },
    {
      "id": 2,
      "nome": "Brasa Bacon",
      "descricao": "Blend de 160 g, cheddar, bacon crocante, cebola caramelizada e maionese defumada.",
      "preco": 39.9,
      "categoria": "burgers",
      "disponivel": true,
      "estoque": 20,
      "maisPedido": true
    },
    {
      "id": 3,
      "nome": "Duplo Carvão",
      "descricao": "Dois blends de 120 g, cheddar em dobro, picles e molho especial no pão australiano.",
      "preco": 44.9,
      "categoria": "burgers",
      "disponivel": true,
      "estoque": 15,
      "maisPedido": true
    },
    {
      "id": 4,
      "nome": "Smash da Chapa",
      "descricao": "Dois smash de 80 g bem selados, queijo americano e cebola na chapa.",
      "preco": 32.9,
      "categoria": "burgers",
      "disponivel": true,
      "estoque": 30,
      "maisPedido": false
    },
    {
      "id": 5,
      "nome": "Pimenta Mostarda",
      "descricao": "Blend de 160 g, queijo pepper jack, jalapeño e mostarda escura.",
      "preco": 38.9,
      "categoria": "burgers",
      "disponivel": false,
      "estoque": 0,
      "maisPedido": false
    },
    {
      "id": 6,
      "nome": "Verde Brasa",
      "descricao": "Hambúrguer de grão-de-bico, queijo coalho, rúcula, tomate seco e maionese de ervas. Vegetariano.",
      "preco": 36.9,
      "categoria": "burgers",
      "disponivel": true,
      "estoque": 12,
      "maisPedido": false
    },
    {
      "id": 7,
      "nome": "Combo Clássico",
      "descricao": "Clássico da Brasa, fritas rústicas médias e refrigerante lata.",
      "preco": 49.9,
      "categoria": "combos",
      "disponivel": true,
      "estoque": 20,
      "maisPedido": true
    },
    {
      "id": 8,
      "nome": "Combo Dupla",
      "descricao": "Dois Smash da Chapa, fritas rústicas grandes e dois refrigerantes lata.",
      "preco": 79.9,
      "categoria": "combos",
      "disponivel": true,
      "estoque": 10,
      "maisPedido": false
    },
    {
      "id": 9,
      "nome": "Fritas Rústicas",
      "descricao": "300 g de batatas com casca, páprica defumada e alecrim.",
      "preco": 18.9,
      "categoria": "acompanhamentos",
      "disponivel": true,
      "estoque": 40,
      "maisPedido": false
    },
    {
      "id": 10,
      "nome": "Onion Rings",
      "descricao": "12 anéis de cebola empanados com molho barbecue.",
      "preco": 21.9,
      "categoria": "acompanhamentos",
      "disponivel": true,
      "estoque": 18,
      "maisPedido": false
    },
    {
      "id": 11,
      "nome": "Fritas Cheddar e Bacon",
      "descricao": "Fritas rústicas cobertas com cheddar cremoso e bacon em cubos.",
      "preco": 26.9,
      "categoria": "acompanhamentos",
      "disponivel": true,
      "estoque": 2,
      "maisPedido": false
    },
    {
      "id": 12,
      "nome": "Refrigerante Lata",
      "descricao": "350 ml. Cola, guaraná ou limão — escolha nas observações.",
      "preco": 7.9,
      "categoria": "bebidas",
      "disponivel": true,
      "estoque": 60,
      "maisPedido": false
    },
    {
      "id": 13,
      "nome": "Limonada da Casa",
      "descricao": "500 ml de limão espremido na hora com hortelã.",
      "preco": 12.9,
      "categoria": "bebidas",
      "disponivel": true,
      "estoque": 25,
      "maisPedido": false
    },
    {
      "id": 14,
      "nome": "Milkshake de Doce de Leite",
      "descricao": "400 ml, feito com sorvete artesanal.",
      "preco": 22.9,
      "categoria": "bebidas",
      "disponivel": true,
      "estoque": 15,
      "maisPedido": false
    },
    {
      "id": 15,
      "nome": "Brownie na Chapa",
      "descricao": "Brownie de chocolate meio amargo aquecido na chapa, com bola de sorvete de creme.",
      "preco": 19.9,
      "categoria": "sobremesas",
      "disponivel": true,
      "estoque": 10,
      "maisPedido": false
    },
    {
      "id": 16,
      "nome": "Churros Recheados",
      "descricao": "Três churros recheados com doce de leite e açúcar com canela.",
      "preco": 14.9,
      "categoria": "sobremesas",
      "disponivel": true,
      "estoque": 0,
      "maisPedido": false
    }
  ]
}
