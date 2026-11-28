# BarberFlow — MVP (Entrega 02 — Engenharia de Software UFU)

Plataforma web de gestão operacional e agendamento online para barbearias, desenvolvida como Produto Mínimo Viável (MVP) da disciplina **FACOM31501 — Engenharia de Software** (Universidade Federal de Uberlândia).

## Equipe
- Arthur Fernandes de Sousa
- Rhian Emanuel Rodrigues Pádua
- Vinicius Santos Pinheiro
- Vitor Augusto Arantes Borges

## Funcionalidades Implementadas (US01 a US11)
- **US01 — Autenticação de Usuários:** Cadastro e login com perfis distintos (`CLIENTE`, `BARBEIRO`, `ADMIN`) e acesso rápido de demonstração.
- **US02 — Catálogo de Serviços:** Exibição pública de serviços, preços, descrições e durações.
- **US03 & US04 — Consulta e Agendamento:** Escolha de serviço, barbeiro (ou "Qualquer Profissional"), data, grade dinâmica de horários e aplicação de cupons promocionais (`BARBER10`, `VIP20`).
- **US05 — Cancelamento e Reagendamento:** Gestão de compromissos futuros do cliente com liberação automática da grade.
- **US06, US07 & US08 — Painel do Barbeiro:** Agenda cronológica, atualização de status (`CONCLUIDO`, `AUSENTE`, `CANCELADO`) e bloqueio de intervalos com validação de conflitos.
- **US09, US10 & US11 — Painel Administrativo:** Gestão completa do catálogo de serviços, gestão da equipe de barbeiros e dashboard financeiro com faturamento bruto, atendimentos concluídos, ticket médio e receita por profissional.

## Como Executar Localmente
```bash
npm install
npm run dev
```

## Acesso ao Sistema (MVP Online)
- **Aplicação hospedada:** https://barberflow-mvp-one.vercel.app/
- **Credenciais de Teste (ou use a barra de Acesso Rápido no topo da tela):**
  - **Cliente:** `cliente@barberflow.com` | Senha: `123`
  - **Barbeiro:** `carlos@barberflow.com` | Senha: `123`
  - **Administrador:** `admin@barberflow.com` | Senha: `123`
