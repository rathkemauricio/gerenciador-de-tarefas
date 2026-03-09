// ============================================================
// TaskService.js — Serviço de Tarefas
// OOP: Classe de serviço com CRUD completo de tarefas.
//      Garante que cada usuário só acesse suas próprias tarefas
//      (segurança por userId). Usa o Prisma ORM para banco de dados.
// ============================================================

const prisma = require('../database/database');
const { TASK_STATUS, validateTask } = require('../models/Task');

class TaskService {
    /**
     * Cria uma nova tarefa para o usuário autenticado.
     */
    async create(title, description, dueDate, userId) {
        validateTask({ title });

        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                description: description ? description.trim() : '',
                dueDate: dueDate ? new Date(dueDate) : null,
                userId,
            },
        });

        return task;
    }

    /**
     * Busca todas as tarefas do usuário autenticado.
     */
    async findAllByUser(userId) {
        const tasks = await prisma.task.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return tasks;
    }

    /**
     * Busca uma tarefa específica — valida que pertence ao userId.
     */
    async findById(taskId, userId) {
        const task = await prisma.task.findFirst({
            where: { id: taskId, userId },
        });

        if (!task) {
            throw new Error('Tarefa não encontrada.');
        }

        return task;
    }

    /**
     * Atualiza título e descrição de uma tarefa.
     */
    async update(taskId, userId, { title, description, dueDate }) {
        // Garante que a tarefa existe e pertence ao usuário
        await this.findById(taskId, userId);

        validateTask({ title });

        const task = await prisma.task.update({
            where: { id: taskId },
            data: {
                title: title.trim(),
                description: description ? description.trim() : '',
                dueDate: dueDate ? new Date(dueDate) : null,
            },
        });

        return task;
    }

    /**
     * Atualiza o status da tarefa.
     */
    async updateStatus(taskId, userId, status) {
        // Valida que pertence ao usuário
        await this.findById(taskId, userId);

        validateTask({ title: 'dummy_for_validation', status });

        const updated = await prisma.task.update({
            where: { id: taskId },
            data: { status },
        });

        return updated;
    }

    /**
     * Exclui uma tarefa — valida propriedade antes de deletar.
     */
    async delete(taskId, userId) {
        await this.findById(taskId, userId);

        await prisma.task.delete({
            where: { id: taskId },
        });

        return { message: 'Tarefa excluída com sucesso.' };
    }
}

module.exports = TaskService;
