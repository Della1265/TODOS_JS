const readline = require('readline');

// Função que exibe a tabuada de um número
function mostrarTabuada(numero) {
  console.log(`\nTabuada do ${numero}:\n`);

  for (let i = 1; i <= 10; i++) {
    const resultado = numero * i;
    console.log(`${numero} x ${i} = ${resultado}`);
  }
}

const rl = new readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Digite um número: ', (entrada) => {
  const numero = parseFloat(entrada);

  if (isNaN(numero)) {
    console.log('Por favor, digite um número válido.');
  } else {
    // Chama a função com o número informado
    mostrarTabuada(numero);
  }

  rl.close();
});
