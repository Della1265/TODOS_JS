"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Definindo uma classe ContaBancaria
class ContaBancaria {
    saldo;
    constructor(saldoInicial) {
        this.saldo = saldoInicial;
    }
    getSaldo() {
        return this.saldo;
    }
    depositar(valor) {
        this.saldo += valor;
    }
    sacar(valor) {
        if (valor <= this.saldo) {
            this.saldo -= valor;
            return true;
        }
        return false;
    }
}
// Criando uma instância da classe ContaBancaria
const conta = new ContaBancaria(1000);
// Acessando o saldo
console.log(conta.getSaldo()); // Saída: 1000
// Depositando dinheiro
conta.depositar(500);
// Sacando dinheiro
conta.sacar(200);
// Verificando o saldo atual
console.log(conta.getSaldo()); // Saída: 1300
//# sourceMappingURL=sample.js.map