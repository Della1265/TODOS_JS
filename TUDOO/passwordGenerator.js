const crypto = require('crypto');

// Lista de palavras para a geração da contra-senha
const words = [
  'oceano',
  'montanha',
  'rio',
  'floresta',
  'deserto',
  'aurora',
  'galaxia',
  'nebulosa',
  'cometa',
  'estrela',
  'poema',
  'melodia',
  'sinfonia',
  'escultura',
  'pintura',
  'teatro',
  'cinema',
  'literatura',
  'filosofia',
  'historia',
  'coragem',
  'sabedoria',
  'justica',
  'esperanca',
  'liberdade',
  'amizade',
  'lealdade',
  'honra',
  'virtude',
  'proposito',
  'inverno',
  'verao',
  'outono',
  'primavera',
  'solsticio',
  'equinocio',
  'crepusculo',
  'alvorada',
  'zenite',
  'nadir',
];

// Caracteres especiais para substituição
const specialChars = {
  a: '@',
  e: '3',
  i: '1',
  o: '0',
  s: '$',
};

/**
 * Gera uma contra-senha aleatória no formato "palavra1-palavra2-palavra3-palavra4-palavra5".
 * As palavras são selecionadas aleatoriamente, podem ter letras substituídas por caracteres especiais
 * e são seguidas por um número aleatório.
 * @returns {string} A contra-senha gerada.
 */
function generateCounterPassword() {
  const passwordParts = [];
  for (let i = 0; i < 5; i++) {
    // 1. Seleciona uma palavra aleatória
    let word = words[crypto.randomInt(words.length)];

    // 2. Substitui aleatoriamente alguns caracteres
    const chars = word.split('');
    for (let j = 0; j < chars.length; j++) {
      if (specialChars[chars[j]] && crypto.randomInt(2) === 0) {
        // 50% de chance de substituir
        chars[j] = specialChars[chars[j]];
      }
    }
    word = chars.join('');

    // 3. Adiciona um número aleatório no final
    const randomNumber = crypto.randomInt(1000, 9999);
    passwordParts.push(`${word}${randomNumber}`);
  }

  // 4. Junta as partes com um hífen
  return passwordParts.join('-');
}

module.exports = { generateCounterPassword };
