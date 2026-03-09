// ============================================================
// UserService.js — Serviço de Usuário
// OOP: Classe de serviço que concentra TODAS as regras de
//      negócio relacionadas a usuários.
//      Usa o Prisma ORM para acesso ao banco de dados.
// ============================================================

const bcrypt = require('bcryptjs');
const prisma = require('../database/database');
const { toPublicUser, validateUser } = require('../models/User');

class UserService {
    /**
     * Registra um novo usuário no sistema.
     * - Valida campos obrigatórios
     * - Verifica se o email já existe
     * - Faz hash da senha (nunca salva senha em texto plano)
     * - Retorna o User criado (sem a senha)
     */
    async register(name, email, password) {
        validateUser({ name, email, password });

        const normalizedEmail = email.toLowerCase().trim();

        // Verifica se o email já está em uso
        const existing = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });
        if (existing) {
            throw new Error('Este email já está em uso.');
        }

        // Cria hash da senha
        const hashedPassword = await bcrypt.hash(password, 10);

        // Cria o usuário no banco via Prisma
        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
            },
        });

        return toPublicUser(user);
    }

    /**
     * Autentica um usuário com email e senha.
     */
    async login(email, password) {
        if (!email || !password) {
            throw new Error('Email e senha são obrigatórios.');
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() },
        });

        if (!user) {
            throw new Error('Email ou senha incorretos.');
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            throw new Error('Email ou senha incorretos.');
        }

        // Retorna o objeto completo (com password) para o controller
        // poder extrair o id/name — a senha não sai da API pois
        // o controller usa toPublicUser() antes de enviar a resposta.
        return user;
    }

    /**
     * Busca um usuário pelo ID.
     */
    async findById(id) {
        const user = await prisma.user.findUnique({
            where: { id },
        });

        if (!user) {
            throw new Error('Usuário não encontrado.');
        }

        return user;
    }
}

module.exports = UserService;
