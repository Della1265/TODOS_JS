#!/bin/bash

# ============================================================================
# Script para Repovoar o Banco de Dados com Dados Aleatórios
# VeronikaSheets - Repopulação Rápida de Dados
# ============================================================================

# Cores para o output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para tratamento de erros
error_exit() {
    echo -e "${RED}[ERRO] $1${NC}" >&2
    exit 1
}

clear
echo -e "${BLUE}"
cat << "EOF"
 ____                              _
|  _ \ ___ _ __   ___  _ __  _   _| | __ _ _ __
| |_) / _ \ '_ \ / _ \| '_ \| | | | |/ _` | '__|
|  _ <  __/ |_) | (_) | |_) | |_| | | (_| | |
|_| \_\___| .__/ \___/| .__/ \__,_|_|\__,_|_|
          |_|         |_|
 ____                        _
|  _ \  __ _  __| | ___  ___| |
| | | |/ _` |/ _` |/ _ \/ __| |
| |_| | (_| | (_| | (_) \__ \_|
|____/ \__,_|\__,_|\___/|___(_)
EOF
echo -e "${NC}"
echo -e "${YELLOW}Bem-vindo ao Repopulador de Banco de Dados VeronikaSheets!${NC}"
echo -e "${YELLOW}Este script irá substituir todos os dados existentes por novos dados aleatórios.${NC}"
echo

# Verificar se estamos no diretório correto
if [ ! -f "populate_all.js" ]; then
    error_exit "Script populate_all.js não encontrado. Execute este script a partir do diretório backend."
fi

if [ ! -f ".env" ]; then
    error_exit "Arquivo .env não encontrado. Certifique-se de que o projeto está configurado corretamente."
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}[AVISO] Dependências não encontradas. Instalando...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        error_exit "Falha ao instalar dependências. Execute 'npm install' manualmente."
    fi
fi

echo -e "${RED}⚠️  ATENÇÃO: Este processo irá APAGAR todos os dados existentes!${NC}"
echo -e "${RED}   - Todos os pacientes serão removidos${NC}"
echo -e "${RED}   - Todos os medicamentos serão removidos${NC}"
echo -e "${RED}   - Todos os tratamentos serão removidos${NC}"
echo -e "${RED}   - Todos os eventos serão removidos${NC}"
echo
read -p "Tem certeza de que deseja continuar? Digite 'CONFIRMO' para prosseguir: " CONFIRMACAO

if [ "$CONFIRMACAO" != "CONFIRMO" ]; then
    echo -e "${YELLOW}Operação cancelada pelo usuário.${NC}"
    exit 0
fi

echo
echo -e "${YELLOW}=== CONFIGURAÇÃO DOS DADOS A SEREM GERADOS ===${NC}"
echo

# Coleta das quantidades
read -p "Quantos pacientes deseja criar? (padrão: 300): " NUM_PAC
NUM_PAC=${NUM_PAC:-300}

read -p "Quantos medicamentos deseja criar? (padrão: 300): " NUM_MED
NUM_MED=${NUM_MED:-300}

read -p "Quantos tratamentos deseja criar? (padrão: 500): " NUM_TRAT
NUM_TRAT=${NUM_TRAT:-500}

read -p "Quantos eventos deseja criar? (padrão: 500): " NUM_EVENTOS
NUM_EVENTOS=${NUM_EVENTOS:-500}

echo
echo -e "${BLUE}=== RESUMO DA OPERAÇÃO ===${NC}"
echo -e "Pacientes a criar: ${GREEN}$NUM_PAC${NC}"
echo -e "Medicamentos a criar: ${GREEN}$NUM_MED${NC}"
echo -e "Tratamentos a criar: ${GREEN}$NUM_TRAT${NC}"
echo -e "Eventos a criar: ${GREEN}$NUM_EVENTOS${NC}"
echo

read -p "Confirma a execução com estes valores? (s/n): " -n 1 -r
echo

if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    echo -e "${YELLOW}Operação cancelada pelo usuário.${NC}"
    exit 0
fi

echo
echo -e "${YELLOW}🚀 Iniciando repopulação do banco de dados...${NC}"
echo -e "${YELLOW}⏱️  Este processo pode levar alguns minutos dependendo da quantidade de dados.${NC}"
echo

# Executar o script de população
node populate_all.js --clean --populate --pacientes $NUM_PAC --medicamentos $NUM_MED --tratamentos $NUM_TRAT --eventos $NUM_EVENTOS

if [ $? -eq 0 ]; then
    echo
    echo -e "${GREEN}============================================================================${NC}"
    echo -e "${GREEN}                    REPOPULAÇÃO CONCLUÍDA COM SUCESSO!                     ${NC}"
    echo -e "${GREEN}============================================================================${NC}"
    echo
    echo -e "${GREEN}✅ $NUM_PAC pacientes criados${NC}"
    echo -e "${GREEN}✅ $NUM_MED medicamentos criados${NC}"
    echo -e "${GREEN}✅ $NUM_TRAT tratamentos criados${NC}"
    echo -e "${GREEN}✅ $NUM_EVENTOS eventos criados${NC}"
    echo
    echo -e "${BLUE}O banco de dados foi repopulado com sucesso!${NC}"
    echo -e "${BLUE}Você pode agora acessar a aplicação com os novos dados.${NC}"
else
    echo
    echo -e "${RED}============================================================================${NC}"
    echo -e "${RED}                        ERRO NA REPOPULAÇÃO                                ${NC}"
    echo -e "${RED}============================================================================${NC}"
    echo
    echo -e "${RED}❌ Ocorreu um erro durante a repopulação do banco de dados.${NC}"
    echo -e "${YELLOW}Verifique os logs acima para mais detalhes.${NC}"
    exit 1
fi
