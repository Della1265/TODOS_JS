// Vamos colocar em prática o que aprendemos, simulando uma lista de produtos.
// Criaremos um array de objetos, adicionaremos alguns itens e, em seguida, calcularemos o valor total.

// Criação e Adição
// Começamos com um array vazio produtos e usamos .push() para adicionar objetos simples, cada um com nome e preco.

// Listagem
// Empregamos o .forEach() para iterar e exibir cada produto, formatando o preço para duas casas decimais com .toFixed(2).

// Soma Total
// Utilizamos um loop para somar os preços de todos os produtos, resultando no valor total da lista.

// Criação do array vazio
let produtos = [];

// Adição de itens usando .push()
produtos.push({ nome: 'Notebook', preco: 3500 });
produtos.push({ nome: 'Mouse', preco: 589.91 });
produtos.push({ nome: 'Teclado', preco: 199.2 });
produtos.push({ nome: 'Monitor', preco: 899.0 });

// Listagem dos produtos com .forEach()
console.log('Produtos na lista:');
produtos.forEach((produto) => {
  console.log(`${produto.nome}: R$ ${produto.preco.toFixed(2)}`);
});

// Cálculo do valor total usando um loop (for)
let valorTotal = 0;
for (let i = 0; i < produtos.length; i++) {
  valorTotal += produtos[i].preco;
}

// Exibição do valor total
console.log(`\nValor total da lista: R$ ${valorTotal.toFixed(2)}`);
