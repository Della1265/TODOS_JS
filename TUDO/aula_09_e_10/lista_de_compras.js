// Preparação
// Crie um novo arquivo JavaScript (ex: listaCompras.js) no VS Code.

// let lista = [];

// Adicionar Itens
// Implemente uma forma de adicionar itens à lista. Usem o método push().

// function adicionarItem(item) {
//   lista.push(item);
//   console.log(`${item} adicionado à lista.`);
//   console.log(lista);
// }
// adicionarItem('Pão');

// Remover Itens
// Crie uma função para remover itens. Primeiro, verifiquem se o item existe na lista (usem indexOf() ou includes()) antes de tentar remover (com splice()).

// function removerItem(item) {
//   let index = lista.indexOf(item);
//   if (index > -1) {
//     lista.splice(index, 1);
//     console.log(`${item} removido da lista.`);
//   } else {
//     console.log(`${item} não encontrado.`);
//   }
// }
// removerItem('Pão');
// console.log(lista);

// Listar Itens
// Desenvolvam uma função para exibir todos os itens da lista. Usem um loop for ou for...of.

// function listarItens() {
//   console.log('--- Sua Lista de Compras ---');
//   if (lista.length === 0) {
//     console.log('Sua lista está vazia.');
//     return;
//   }
//   for (let i = 0; i < lista.length; i++) {
//     console.log(`${i + 1}. ${lista[i]}`);
//   }
// }
// listarItens();

// Extra: Organização com Funções
// Envolvam toda a lógica dentro de funções para cada operação (adicionar, remover, listar). Pensem em como a função principal pode chamar essas outras funções com base na interação do usuário.
// Se tiverem tempo, adicionem um menu interativo para o usuário escolher o que fazer (1. Adicionar, 2. Remover, 3. Listar, 4. Sair).

// Módulo para entrada/saída interativa
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Lista de compras
let lista = [];

// Função: Adicionar item
function adicionarItem(item) {
  if (item.trim() === '') {
    console.log('O nome do item não pode ser vazio.');
    return;
  }
  if (lista.includes(item)) {
    console.log(`${item} já está na lista.`);
    return;
  }
  lista.push(item);
  console.log(`${item} adicionado à lista.`);
}

// Função: Remover item
function removerItem(item) {
  let index = lista.indexOf(item);
  if (index > -1) {
    lista.splice(index, 1);
    console.log(`${item} removido da lista.`);
  } else {
    console.log(`${item} não encontrado na lista.`);
  }
}

// Função: Listar itens
function listarItens() {
  console.log('\n--- Sua Lista de Compras ---');
  if (lista.length === 0) {
    console.log('Sua lista está vazia.');
  } else {
    lista.forEach((item, i) => {
      console.log(`${i + 1}. ${item}`);
    });
  }
  console.log('----------------------------');
}

// Função: Exibir menu
function exibirMenu() {
  console.log('\n=== Lista de Compras ===');
  console.log('1. Adicionar item');
  console.log('2. Remover item');
  console.log('3. Listar itens');
  console.log('4. Sair');
  console.log('Escolha uma opção (1-4):');
}

// Função principal: controle do menu
function iniciarPrograma() {
  exibirMenu();

  rl.question('> ', (entrada) => {
    const opcao = entrada.trim();

    switch (opcao) {
      case '1':
        rl.question('Digite o item para adicionar: ', (item) => {
          adicionarItem(item.trim());
          iniciarPrograma(); // Volta ao menu
        });
        break;

      case '2':
        rl.question('Digite o item para remover: ', (item) => {
          removerItem(item.trim());
          iniciarPrograma(); // Volta ao menu
        });
        break;

      case '3':
        listarItens();
        iniciarPrograma(); // Volta ao menu
        break;

      case '4':
        console.log('Até logo! 🛒');
        rl.close();
        break;

      default:
        console.log('Opção inválida. Tente novamente.');
        iniciarPrograma(); // Volta ao menu
        break;
    }
  });
}

// Iniciar o programa
console.log('Bem-vindo à sua Lista de Compras!');
iniciarPrograma();
