// ============================================================
// TaskController.js — Controller de Tarefas
// OOP: Classe responsável por tratar requisições HTTP de tarefas,
//      delegando toda regra de negócio ao TaskService.
// ============================================================

const TaskService = require('../services/TaskService');

class TaskController {
    constructor() {
        this.taskService = new TaskService();

        // Bind necessário para manter o contexto 'this' nos callbacks do Express
        this.create = this.create.bind(this);
        this.list = this.list.bind(this);
        this.update = this.update.bind(this);
        this.remove = this.remove.bind(this);
        this.updateStatus = this.updateStatus.bind(this);
    }

    // POST /api/tasks
    async create(req, res) {
        try {
            const { title, description, dueDate } = req.body;
            const userId = req.session.userId;

            const task = await this.taskService.create(title, description, dueDate, userId);

            res.status(201).json({
                success: true,
                message: 'Tarefa criada com sucesso!',
                task,
            });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // GET /api/tasks
    async list(req, res) {
        try {
            const userId = req.session.userId;
            const tasks = await this.taskService.findAllByUser(userId);

            // O Prisma já retorna plain objects, sem necessidade de .toJSON()
            res.json({
                success: true,
                tasks,
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // PUT /api/tasks/:id
    async update(req, res) {
        try {
            const taskId = parseInt(req.params.id);
            const userId = req.session.userId;
            const { title, description, dueDate } = req.body;

            const task = await this.taskService.update(taskId, userId, { title, description, dueDate });

            res.json({
                success: true,
                message: 'Tarefa atualizada com sucesso!',
                task,
            });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // DELETE /api/tasks/:id
    async remove(req, res) {
        try {
            const taskId = parseInt(req.params.id);
            const userId = req.session.userId;

            const result = await this.taskService.delete(taskId, userId);
            res.json({ success: true, ...result });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // PATCH /api/tasks/:id/status
    async updateStatus(req, res) {
        try {
            const taskId = parseInt(req.params.id);
            const userId = req.session.userId;
            const { status } = req.body;

            const task = await this.taskService.updateStatus(taskId, userId, status);

            res.json({
                success: true,
                message: 'Status da tarefa atualizado.',
                task,
            });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = TaskController;
