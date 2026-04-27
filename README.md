# 🚀 Agency OS - V4 Company
### Sistema de Gestão de Produção Criativa & Inteligência de Operação

O **Agency OS** é uma camada de inteligência e visualização construída sobre o ecossistema Ekyte, desenhada especificamente para a dinâmica de squads da V4 Company. Ele transforma dados operacionais em uma interface de comando premium para facilitar a tomada de decisão da área criativa.

---

## 🎯 Proposta de Valor

- **Visão Macro (Portfólio):** Radar de saúde de todos os clientes com indicadores de atrasos e volume de pautas.
- **Gestão de Squads:** Painel para organização de portfólio por time, com métricas de carga de trabalho por player.
- **Calendário Global Unificado:** Consolidação de todas as postagens de todos os clientes em uma única grade mensal, com filtros por Squad.
- **Deep-Links Operacionais:** Atalhos diretos para Tarefas Ekyte, Calendários Oficiais e Plataformas de Aprovação.
- **Sincronização Ativa:** Criação de pautas no Agency OS que são replicadas automaticamente no Ekyte com fluxos de etapas (Roteiro, Produção, Edição, Aprovação).

---

## 🛠️ Stack Tecnológica

- **Framework:** Next.js 14 (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS + Framer Motion (Animações Premium)
- **Ícones:** Lucide React
- **Componentes:** Shadcn/UI (Customizado para estética Dark/Glassmorphism)
- **Integração:** API Ekyte (Workspaces & Tasks)

---

## 📦 Como Instalar e Rodar

1. **Clonar o Repositório:**
   ```bash
   git clone <url-do-repo>
   cd agency-os
   ```

2. **Instalar Dependências:**
   ```bash
   npm install
   ```

3. **Configurar Variáveis de Ambiente:**
   Crie um arquivo `.env.local` na raiz com o seu token do Ekyte:
   ```env
   EKYTE_TOKEN=seu_token_aqui
   ```

4. **Rodar em Desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse: `http://localhost:3000`

---

## 🏗️ Estrutura de Dados (db.json)

A ferramenta utiliza uma base JSON (`src/data/db.json`) para persistir informações que o Ekyte não armazena nativamente:

- `clientStatuses`: Armazena o Health Score (Saudável, Atenção, Risco) e se o cliente está arquivado.
- `clientSquads`: Mapeamento de qual Cliente pertence a qual Squad.
- `squads`: Definição dos nomes dos Squads e seus respectivos membros.
- `collaborators`: Lista de IDs e nomes dos players para atribuição de tarefas.

---

## 🚀 Próximos Passos de Lapidação

Para levar a ferramenta ao próximo nível, sugerimos:
1. **Conexão com Banco de Dados:** Migrar o `db.json` para Vercel Postgres ou MongoDB para persistência real em produção.
2. **Autenticação:** Adicionar login (Auth.js) para restringir o acesso apenas ao time.
3. **Métricas Avançadas:** Puxar dados de Meta Ads/GA4 via API para correlacionar volume de pautas com performance de mídia.

---

**Desenvolvido por Viktória Powarchuk | Área Criativa V4 Company**
