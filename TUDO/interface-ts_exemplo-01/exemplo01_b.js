"use strict";
//Sistema de Agendamento de Consultas
//Descrição: Criar um programa que gerencie consultas médicas ou de serviços.
// ----------------------------
// Array Tipado
// ----------------------------
const consultas = [];
// ----------------------------
// Funções CRUD
// ----------------------------
// Criar nova consulta
function agendarConsulta(consulta) {
    consultas.push(consulta);
    console.log(`Consulta agendada para ${consulta.paciente}`);
}
// Cancelar consulta por id
function cancelarConsulta(id) {
    const consulta = consultas.find((c) => c.id === id);
    if (consulta && consulta.status === 'agendada') {
        consulta.status = 'cancelada';
        consulta.dataCancelamento = new Date();
        console.log(`Consulta ${id} cancelada.`);
    }
    else {
        console.log(`Consulta ${id} não encontrada ou já concluída/cancelada.`);
    }
}
// Concluir consulta
function concluirConsulta(id) {
    const consulta = consultas.find((c) => c.id === id);
    if (consulta && consulta.status === 'agendada') {
        consulta.status = 'concluída';
        console.log(`Consulta ${id} concluída.`);
    }
    else {
        console.log(`Consulta ${id} não encontrada ou já finalizada.`);
    }
}
// Listar todas as consultas
function listarConsultas() {
    console.log('Lista de consultas:');
    consultas.forEach((c) => console.log(`${c.id} - ${c.paciente} - ${c.status}`));
}
// Listar consultas por status
function listarPorStatus(status) {
    console.log(`Consultas com status: ${status}`);
    consultas
        .filter((c) => c.status === status)
        .forEach((c) => console.log(`${c.id} - ${c.paciente}`));
}
// ----------------------------
// Testando o fluxo
// ----------------------------
const consulta1 = {
    id: 'c1',
    paciente: 'Maria',
    data: new Date('2025-09-20'),
    status: 'agendada',
    observacoes: 'Primeira consulta',
};
const consulta2 = {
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
