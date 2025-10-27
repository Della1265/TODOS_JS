// Importa o módulo readline para ler entrada do usuário
const readline = require('readline');

// Configura interface para entrada e saída
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Pergunta ao usuário
rl.question('Digite o ano de nascimento: ', (entrada) => {
  // Converte a entrada para número
  let anoNascimento = Number(entrada);
  let anoAtual = new Date().getFullYear(); // Pega o ano atual (ex: 2025)
  let idade = anoAtual - anoNascimento;

  console.log(`Minha idade é ${idade} anos.`);

  if (idade >= 18) {
    console.log('Você já pode beber.');
  } else {
    console.log('Beberei leite!');
  }

  // Fecha a interface
  rl.close();
});
