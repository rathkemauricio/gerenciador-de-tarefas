// ============================================================
// taskRoutes.js — Rotas de Tarefas
// Todas as rotas de tarefas são protegidas pelo middleware requireAuth.
// ============================================================

const express = require('express');
const TaskController = require('../controllers/TaskController');

const router = express.Router();
const taskController = new TaskController();

// ============================================================
// Middleware de autenticação (mesmo padrão do userRoutes)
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

// Aplica o middleware em TODAS as rotas de tarefas
router.use(requireAuth);

// GET    /api/tasks          — Lista todas as tarefas do usuário logado
router.get('/', taskController.list);

// POST   /api/tasks          — Cria uma nova tarefa
router.post('/', taskController.create);

// PUT    /api/tasks/:id      — Atualiza título/descrição de uma tarefa
router.put('/:id', taskController.update);

// DELETE /api/tasks/:id      — Exclui uma tarefa
router.delete('/:id', taskController.remove);

// PATCH  /api/tasks/:id/status — Atualiza o status da tarefa
router.patch('/:id/status', taskController.updateStatus);

module.exports = router;
