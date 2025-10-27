//Sistema de To-do List (Controle de Tarefas)

const prompt = require('prompt-sync')({ sigint: true });

// Array de objetos para armazenar as tarefas
let tarefas = [];
let idAtual = 1; // Controla o ID sequencial das tarefas

// Função para adicionar uma nova tarefa
function adicionarTarefa() {
  console.log('\n=== Adicionar Tarefa ===');
  const descricao = prompt('Descrição da tarefa: ').trim();
  if (!descricao) {
    console.log('A descrição não pode ser vazia!');
    return;
  }

  tarefas.push({
    id: idAtual++,
    descricao,
    concluida: false,
  });

  console.log(`Tarefa "${descricao}" adicionada com ID ${idAtual - 1}!`);
}

// Função para listar tarefas (separando pendentes e concluídas)
function listarTarefas() {
  console.log('\n=== Listar Tarefas ===');

  const pendentes = tarefas.filter((t) => !t.concluida);
  const concluidas = tarefas.filter((t) => t.concluida);

  console.log('\nTarefas pendentes:');
  if (pendentes.length === 0) {
    console.log('Nenhuma tarefa pendente.');
  } else {
    pendentes.forEach((t) => {
      console.log(`[ ] ${t.id}. ${t.descricao}`);
    });
  }

  console.log('\nTarefas concluídas:');
  if (concluidas.length === 0) {
    console.log('Nenhuma tarefa concluída.');
  } else {
    concluidas.forEach((t) => {
      console.log(`[✓] ${t.id}. ${t.descricao}`);
    });
  }
}

// Função para marcar uma tarefa como concluída
function concluirTarefa() {
  console.log('\n=== Concluir Tarefa ===');
  listarTarefas();

  if (tarefas.filter((t) => !t.concluida).length === 0) {
    return;
  }

  const id = parseInt(prompt('Digite o ID da tarefa a concluir: '));
  if (isNaN(id)) {
    console.log('ID inválido!');
    return;
  }

  const tarefa = tarefas.find((t) => t.id === id && !t.concluida);
  if (tarefa) {
    tarefa.concluida = true;
    console.log(`Tarefa "${tarefa.descricao}" marcada como concluída!`);
  } else {
    console.log('Tarefa não encontrada ou já concluída.');
  }
}

// Função do menu principal
function menu() {
  console.log('\n📝 To-do List - Escolha uma opção:');
  console.log('[1] Adicionar tarefa');
  console.log('[2] Listar tarefas');
  console.log('[3] Concluir tarefa');
  console.log('[0] Sair');
  return prompt('> ').trim();
}

// Função principal
function main() {
  let opcao;

  do {
    opcao = menu();

    switch (opcao) {
      case '1':
        adicionarTarefa();
        break;
      case '2':
        listarTarefas();
        break;
      case '3':
        concluirTarefa();
        break;
      case '0':
        console.log('Saindo da To-do List... Até logo!');
        break;
      default:
        console.log('Opção inválida! Escolha uma opção do menu.');
    }
  } while (opcao !== '0');
}

// Executa o programa
main();
