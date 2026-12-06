// =====================================================================
// routes/auth.routes.js — RUTAS DE AUTENTICACION
// ---------------------------------------------------------------------
// Se monta en app.js con:  app.use('/api/auth', authRoutes)
// Por eso '/login' aqui significa '/api/auth/login'.
// Un Router es un "mini app" de Express para agrupar rutas relacionadas.
// =====================================================================
import { Router } from 'express';
import { login, perfil } from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

// POST /api/auth/login  -> PUBLICA (aun no hay token, se esta pidiendo uno)
router.post('/login', login);

// GET /api/auth/perfil  -> requiere token: verificarToken corre antes de perfil
router.get('/perfil', verificarToken, perfil);

export default router;
