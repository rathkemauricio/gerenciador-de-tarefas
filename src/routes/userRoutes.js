// ============================================================
// userRoutes.js — Rotas de Usuário
// Conecta URLs aos métodos do UserController.
// Inclui middleware de autenticação para rotas protegidas.
// ============================================================

const express = require('express');
const UserController = require('../controllers/UserController');

const router = express.Router();
const userController = new UserController();

// ============================================================
// Middleware de autenticação — verifica se o usuário está logado
// Reutilizado nas rotas que exigem sessão ativa
// ============================================================
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: 'Acesso negado. Faça login para continuar.',
        });
    }
    next();
};

// ======== Rotas Públicas (não exigem autenticação) ========
// POST /api/users/register — Cadastro de novo usuário
router.post('/register', userController.register);

// POST /api/users/login — Login com email e senha
router.post('/login', userController.login);

// ======== Rotas Protegidas (exigem autenticação) ========
// POST /api/users/logout — Encerra a sessão
router.post('/logout', requireAuth, userController.logout);

// GET /api/users/profile — Retorna dados do usuário logado
router.get('/profile', requireAuth, userController.getProfile);

module.exports = router;
