// Definindo uma classe ContaBancaria
class ContaBancaria {
    private saldo: number;

constructor(saldoInicial: number) {
        this.saldo = saldoInicial;
    }
    getSaldo(): number {
        return this.saldo;
    }
    depositar(valor: number): void {
        this.saldo += valor;
    }
    sacar(valor: number): boolean {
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