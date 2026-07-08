# Rota App

O **Rota App** é uma aplicação desenvolvida com [Expo](https://expo.dev) e React Native para a gestão e agendamento de rotas de transporte. 

O sistema conecta passageiros ou coordenadores que precisam solicitar rotas a motoristas cadastrados que realizam o transporte, permitindo uma comunicação e acompanhamento eficientes através do aplicativo.

## Funcionalidades Principais

- **Gestão de Rotas:** Solicitação, agendamento e acompanhamento do status das rotas.
- **Perfil do Motorista:** Cadastro de motoristas com informações detalhadas dos seus veículos, incluindo aprovação de cadastros.
- **Painel do Coordenador:** Ferramentas para coordenadores solicitarem novas rotas e acompanharem a frota.
- **Autenticação:** Login e perfis de usuário integrados utilizando Supabase.
- **Interface Responsiva:** Design system customizado e visual moderno.

## Tecnologias Utilizadas

- **Framework Principal:** [React Native](https://reactnative.dev/) com [Expo](https://expo.dev/) (SDK 56)
- **Roteamento:** Expo Router (File-based routing)
- **Estilização:** TailwindCSS / Componentes Tematizados
- **Backend/Database:** [Supabase](https://supabase.com/)
- **Linguagem:** TypeScript

## Como executar o projeto

### Pré-requisitos
- Node.js instalado (recomendado v18+)
- Conta no [Supabase](https://supabase.com/) configurada (caso precise rodar o backend)
- Aplicativo **Expo Go** no celular ou um emulador/simulador configurado

### Passo a passo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Inicie o ambiente de desenvolvimento:**
   ```bash
   npx expo start
   ```

3. No terminal, você verá um QR Code. Escaneie-o com o aplicativo **Expo Go** (Android) ou com a câmera (iOS) para abrir o app no seu celular, ou pressione `a` para rodar no emulador Android e `i` para o simulador iOS.

## Estrutura do Projeto

- `/src/app/` - Telas da aplicação (utilizando o Expo Router)
- `/src/components/` - Componentes reutilizáveis de UI
- `/src/context/` - Contextos globais (como Autenticação)
- `/src/hooks/` - Hooks customizados do React
- `/src/lib/` - Configurações e utilitários, como conexão com o Supabase e queries.
- `/src/constants/` - Constantes da aplicação (Temas, cores, etc.)

## Comandos Úteis

- `npm run lint`: Executa o linter para encontrar e arrumar problemas no código (utilizando ESLint).
- `npm run reset-project`: Reinicia o código inicial padrão caso necessário (cuidado ao usar em produção).

## Contribuição
Siga as boas práticas de TypeScript e certifique-se de executar o linting antes de realizar novos commits.
