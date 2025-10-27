//Sistema de Agendamento de Consultas
//Descrição: Criar um programa que gerencie consultas médicas ou de serviços.

// Definir Interface
// Criar interface com todos os campos (obrigatórios, opcionais e que aceitam null)

// Criar Array Tipado
// Implementar array tipado com a interface para armazenar os registros

// Interface Consulta
// Campos obrigatórios: id (string), paciente (string), data (Date)
// Campos opcionais: observacoes?: string, dataCancelamento?: Date | null
// Status: status: "agendada" | "concluída" | "cancelada"

// Implementar CRUD
// Desenvolver funções de CRUD (cadastrar, listar, atualizar, excluir/concluir)

// Funções
// agendarConsulta() → cria uma nova consulta
// cancelarConsulta() → recebe id e atribui dataCancelamento
// listarConsultas() → exibe todas as consultas com status
// listarPorStatus(status: string) → filtra por status
// Uso de null/undefined e union: dataCancelamento inicia como null e só recebe valor quando cancelada. observacoes é opcional e pode ser undefined.

// Testar Fluxo
// Criar alguns objetos e executar no console para validar funcionamento

// ----------------------------
// Definição da Interface
// ----------------------------
interface Consulta {
  id: string;
  paciente: string;
  data: Date;
  status: 'agendada' | 'concluída' | 'cancelada';
  observacoes?: string; // opcional (pode ser undefined)
  dataCancelamento?: Date | null; // pode ser null ou undefined
}

// ----------------------------
// Array Tipado
// ----------------------------
const consultas: Consulta[] = [];

// ----------------------------
// Funções CRUD
// ----------------------------

// Criar nova consulta
function agendarConsulta(consulta: Consulta): void {
  consultas.push(consulta);
  console.log(`Consulta agendada para ${consulta.paciente}`);
}

// Cancelar consulta por id
function cancelarConsulta(id: string): void {
  const consulta = consultas.find((c) => c.id === id);
  if (consulta && consulta.status === 'agendada') {
    consulta.status = 'cancelada';
    consulta.dataCancelamento = new Date();
    console.log(`Consulta ${id} cancelada.`);
  } else {
    console.log(`Consulta ${id} não encontrada ou já concluída/cancelada.`);
  }
}

// Concluir consulta
function concluirConsulta(id: string): void {
  const consulta = consultas.find((c) => c.id === id);
  if (consulta && consulta.status === 'agendada') {
    consulta.status = 'concluída';
    console.log(`Consulta ${id} concluída.`);
  } else {
    console.log(`Consulta ${id} não encontrada ou já finalizada.`);
  }
}

// Listar todas as consultas
function listarConsultas(): void {
  console.log('Lista de consultas:');
  consultas.forEach((c) =>
    console.log(`${c.id} - ${c.paciente} - ${c.status}`)
  );
}

// Listar consultas por status
function listarPorStatus(status: 'agendada' | 'concluída' | 'cancelada'): void {
  console.log(`Consultas com status: ${status}`);
  consultas
    .filter((c) => c.status === status)
    .forEach((c) => console.log(`${c.id} - ${c.paciente}`));
}

// ----------------------------
// Testando o fluxo
// ----------------------------
const consulta1: Consulta = {
  id: 'c1',
  paciente: 'Maria',
  data: new Date('2025-09-20'),
  status: 'agendada',
  observacoes: 'Primeira consulta',
};

const consulta2: Consulta = {
  id: 'c2',
  paciente: 'João',
  data: new Date('2025-09-21'),
  status: 'agendada',
};

agendarConsulta(consulta1);
agendarConsulta(consulta2);

listarConsultas();

cancelarConsulta('c2');
concluirConsulta('c1');

listarConsultas();
listarPorStatus('cancelada');
