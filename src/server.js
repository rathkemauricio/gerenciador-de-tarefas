// ============================================================
// server.js — Ponto de Entrada da Aplicação
// Configura o Express, conecta os middlewares, registra as rotas
// e inicializa o banco de dados antes de aceitar conexões.
// ============================================================

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');

// ============================================================
// Criação da aplicação Express
// ============================================================
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// Middlewares globais
// ============================================================

// Interpreta JSON no corpo das requisições
app.use(express.json());

// Interpreta form data (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Sessões HTTP para armazenar o usuário logado
app.use(session({
    secret: process.env.SESSION_SECRET || 'segredo_padrao_mude_isto',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,       // Evita acesso via JavaScript no browser
        maxAge: 24 * 60 * 60 * 1000, // 1 dia em milissegundos
    },
}));

// Serve os arquivos estáticos da pasta /public (HTML, CSS, JS do frontend)
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// Rotas da API
// ============================================================
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Rota raiz — redireciona para a SPA (Single Page Application)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================================
// Tratamento de rotas não encontradas (404)
// ============================================================
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Rota não encontrada.' });
});

// ============================================================
// Tratamento global de erros
// ============================================================
app.use((err, req, res, next) => {
    console.error('[Server] Erro não tratado:', err);
    res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
});

// ============================================================
// Inicialização: banco primeiro, servidor depois
// ============================================================
async function startServer() {
    try {
        app.listen(PORT, () => {
            console.log('╔══════════════════════════════════════════╗');
            console.log('║   Gerenciador de Tarefas — Prisma ORM    ║');
            console.log(`║   Servidor rodando em: http://localhost:${PORT} ║`);
            console.log('╚══════════════════════════════════════════╝');
        });
    } catch (error) {
        console.error('[Server] Erro ao inicializar:', error.message);
        process.exit(1);
    }
}

startServer();
