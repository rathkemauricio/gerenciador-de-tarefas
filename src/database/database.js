// ============================================================
// database.js — Cliente do Prisma ORM
// Exporta uma única instância do PrismaClient para ser
// reutilizada em toda a aplicação (sem classe Singleton manual,
// o próprio Prisma gerencia o pool de conexões internamente).
// ============================================================

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
