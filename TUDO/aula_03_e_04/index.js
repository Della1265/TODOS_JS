// window.alert('Hello World');
// Comentado: este alerta apenas exibiria "Hello World" ao carregar a página.

// Declaração de variáveis
let nome, sobrenome, idade; // Declara três variáveis que serão preenchidas pelo usuário

// Solicita o nome do usuário e armazena na variável 'nome'
nome = window.prompt("Digite seu nome:");

// Solicita o sobrenome do usuário e armazena na variável 'sobrenome'
sobrenome = window.prompt("Digite seu sobrenome:");

// Solicita a idade do usuário e armazena na variável 'idade'
idade = window.prompt("Digite sua idade:");

// Solicita a cidade de residência e armazena na variável 'cidadeResResidencia'
let cidadeResResidencia = window.prompt("Digite sua cidade:");

// Solicita a naturalidade (cidade natal) e armazena na constante 'naturalidade'
const naturalidade = window.prompt("Digite sua naturalidade:");

// Seleciona o elemento do HTML com id="mensagem" e armazena na variável 'paragrafo'
const paragrafo = document.getElementById("mensagem");

// Exibe um alerta com o nome completo do usuário
window.alert("Meu nome é " + nome + " " + sobrenome);

// Exibe um alerta com a idade do usuário
window.alert("Minha idade é " + idade);

// Exibe um alerta com a naturalidade do usuário
window.alert("Sou natural de " + naturalidade);

// Exibe um alerta com a cidade de residência do usuário
window.alert("Moro em " + cidadeResResidencia);












paragrafo.innerHTML = `
  <strong>Bem-vindo, ${nome} ${sobrenome}!</strong><br>
  Você tem ${idade} anos.<br>
  Mora em ${cidadeResResidencia} e é natural de ${naturalidade}.
`;

console.log(nome, sobrenome, idade, cidadeResResidencia, naturalidade)















// 1. Alternar entre modo claro e escuro
function toggleDarkMode() {
    const body = document.body;
    body.classList.toggle('dark-mode');

    // Salvar a preferência no localStorage
    if (body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
    } else {
        localStorage.setItem('theme', 'light');
    }
}

// Aplicar o tema salvo ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Scroll suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});


// 4. Evento de clique para botão de tema
document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleDarkMode);
    }

    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', validateForm);
    }
});
