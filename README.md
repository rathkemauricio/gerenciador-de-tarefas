# taskfy - Gerenciador de Tarefas

Um sistema simples e moderno de gerenciamento de tarefas desenvolvido com foco em princípios fundamentais de Programação Orientada a Objetos (OOP).

## 🚀 Funcionalidades

- **Autenticação:** Cadastro e login de usuários independentes.
- **Gerenciamento de Tarefas:** Criação, edição e exclusão de tarefas.
- **Divisão por Status:** Organização de tarefas não concluídas em três colunas: "Pendentes", "Em Andamento" e "Concluídas".
- **Prazos Inteligentes:** Definição de data limite para realizar cada tarefa.
- **Calendário Interativo:** Um painel visual com todas as datas do mês contendo marcadores de tarefas programadas para facilitar a organização.
- **Sistema de Notificações:** Avisos automáticos incorporados avisando o usuário sobre as tarefas que ele precisa finalizar ainda hoje!

## 🛠 Tecnologias Utilizadas

### Backend
- **Node.js** com **Express**
- **Prisma ORM** para manipulação do banco de dados
- **PostgreSQL** para persistência e armazenamento de dados
- Autenticação e sessão com middleware nativo

### Frontend
- **HTML5** & **CSS3** nativo sem uso de frameworks (com responsividade e animações como *glassmorphism*)
- **JavaScript (Vanilla)** moderno para chamadas à API e mutação dinâmica do DOM.

## ⚙️ Como Executar

### Pré-requisitos
Certifique-se de ter o **Node.js** e o **PostgreSQL** instalados na sua máquina.

1. **Clone ou baixe o repositório**
2. Vá até a raiz do projeto (onde fica o `package.json`).
3. Instale as dependências:
   ```bash
   npm install
   ```
4. **Configure o Banco de Dados (`.env`)**
   Crie ou edite o arquivo `.env` com a sua *Connection String* do Postgres, por exemplo:
   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/gerenciador_db?schema=public"
   SESSION_SECRET="sua_chave_secreta_aqui"
   ```
5. **Aplique as Migrations** (sincronizar banco de dados) e gere o Prisma Client:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
6. **Inicie o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```
   > Se houver um aviso indicando erro EADDRINUSE na porta `3000`, assegure-se de que outros processos do Node não estão congelados em paralelo no seu sistema e mate-os.

7. **Acesse no Navegador**:
   Abra `http://localhost:3000` e crie a sua primeira conta gratuitamente!
