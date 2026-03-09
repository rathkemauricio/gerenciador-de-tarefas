// ============================================================
// UserController.js — Controller de Usuário
// OOP: Classe responsável por receber requisições HTTP, chamar
//      o serviço adequado e retornar a resposta.
// ============================================================

const UserService = require('../services/UserService');
const { toPublicUser } = require('../models/User');

class UserController {
    constructor() {
        this.userService = new UserService();

        // Bind dos métodos para manter o contexto 'this' nos callbacks do Express
        this.register = this.register.bind(this);
        this.login = this.login.bind(this);
        this.logout = this.logout.bind(this);
        this.getProfile = this.getProfile.bind(this);
    }

    // POST /api/users/register
    async register(req, res) {
        try {
            const { name, email, password } = req.body;
            const user = await this.userService.register(name, email, password);

            // register() já retorna toPublicUser(), então usamos direto
            res.status(201).json({
                success: true,
                message: 'Usuário cadastrado com sucesso!',
                user,
            });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // POST /api/users/login
    async login(req, res) {
        try {
            const { email, password } = req.body;
            const user = await this.userService.login(email, password);

            // Salva o ID do usuário na sessão
            req.session.userId = user.id;
            req.session.userName = user.name;

            res.json({
                success: true,
                message: `Bem-vindo(a), ${user.name}!`,
                user: toPublicUser(user),
            });
        } catch (error) {
            res.status(401).json({ success: false, message: error.message });
        }
    }

    // POST /api/users/logout
    logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Erro ao encerrar sessão.' });
            }
            res.json({ success: true, message: 'Logout realizado com sucesso.' });
        });
    }

    // GET /api/users/profile
    async getProfile(req, res) {
        try {
            const user = await this.userService.findById(req.session.userId);
            res.json({ success: true, user: toPublicUser(user) });
        } catch (error) {
            res.status(404).json({ success: false, message: error.message });
        }
    }
}

module.exports = UserController;
