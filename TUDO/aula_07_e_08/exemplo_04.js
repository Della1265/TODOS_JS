// // Solicita um número ao usuário
// const numero = parseInt(prompt("Digite um número:"));

// // Verifica se o número é válido
// if (isNaN(numero)) {
//     console.log("Por favor, digite um número válido.");
// } else {
//     console.log(`\nTabuada do ${numero}:\n`);

//     // Laço de 1 a 10
//     for (let i = 1; i <= 10; i++) {
//         const resultado = numero * i;
//         console.log(`${numero} x ${i} = ${resultado}`);
//     }
// }

const readline = require('readline');

const rl = new readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Digite um número: ', (entrada) => {
  const numero = parseFloat(entrada);

  if (isNaN(numero)) {
    console.log('Por favor, digite um número válido.');
  } else {
    console.log(`\nTabuada do ${numero}:\n`);

    for (let i = 1; i <= 10; i++) {
      const resultado = numero * i;
      console.log(`${numero} x ${i} = ${resultado}`);
    }
  }

  rl.close();
});
