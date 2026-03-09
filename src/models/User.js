// ============================================================
// User.js — Helpers de Usuário
// Funções utilitárias para trabalhar com dados de usuário.
// Sem classes — o Prisma já retorna plain objects do banco.
// ============================================================

/**
 * Retorna um objeto de usuário público (sem a senha).
 * Substitui o antigo método toJSON() da classe User.
 * @param {object} user - Objeto retornado pelo Prisma
 * @returns {object}
 */
function toPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
    };
}

/**
 * Valida os campos básicos de um usuário.
 * Lança um Error se algum campo for inválido.
 * @param {{ name: string, email: string, password: string }} fields
 */
function validateUser({ name, email, password }) {
    if (!name || name.trim().length === 0) {
        throw new Error('Nome não pode ser vazio.');
    }
    if (!email || !email.includes('@')) {
        throw new Error('Email inválido.');
    }
    if (!password || password.length < 6) {
        throw new Error('A senha deve ter pelo menos 6 caracteres.');
    }
}

module.exports = { toPublicUser, validateUser };
