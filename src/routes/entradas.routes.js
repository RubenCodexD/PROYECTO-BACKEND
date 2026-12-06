// =====================================================================
// routes/entradas.routes.js — RUTAS DE ENTRADAS DE MERCADERIA
// Se monta en app.js con:  app.use('/api/entradas', entradasRoutes)
// =====================================================================
import { Router } from 'express';
import { crearEntrada, listarEntradas } from '../controllers/entradas.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// Segun el enunciado: el ADMINISTRADOR gestiona productos y entradas.
// Un vendedor que intente entrar aqui recibe 403.
router.use(verificarToken, permitirRoles('admin'));

router.get('/', listarEntradas); // GET  /api/entradas
router.post('/', crearEntrada);  // POST /api/entradas

export default router;
