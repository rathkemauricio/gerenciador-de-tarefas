// ============================================================
// Task.js — Helpers de Tarefa
// Funções utilitárias e constantes para trabalhar com tarefas.
// Sem classes — o Prisma já retorna plain objects do banco.
// ============================================================

/**
 * Status válidos para uma tarefa.
 */
const TASK_STATUS = {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    DONE: 'done',
};

/**
 * Valida os campos obrigatórios de uma tarefa.
 * Lança um Error se algum campo for inválido.
 * @param {{ title: string }} fields
 */
function validateTask({ title }) {
    if (!title || title.trim().length === 0) {
        throw new Error('O título da tarefa é obrigatório.');
    }
    const validStatuses = Object.values(TASK_STATUS);
    if (arguments[0].status && !validStatuses.includes(arguments[0].status)) {
        throw new Error(`Status inválido. Use: ${validStatuses.join(' ou ')}`);
    }
}

module.exports = { TASK_STATUS, validateTask };
