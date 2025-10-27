const readline = require('readline-sync');
let idade = parseInt(readline.question('Digite sua idade: '));
if (idade >= 21) {
  console.log(
    `Você tem ${idade} anos de idade e pode tirar carteira C, D e E.`
  );
} else if (idade >= 18) {
  console.log(`Você tem ${idade} anos de idade e pode tirar carteira A e B.`);
} else {
  // console.log('Você tem ' + idade + ' anos de idade e ainda não pode dirigir.');
  console.log(`Você tem ${idade} anos de idade e ainda não pode dirigir.`);
}
