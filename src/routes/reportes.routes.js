// =====================================================================
// routes/reportes.routes.js — RUTA DEL RESUMEN DEL PANEL
// Se monta en app.js con:  app.use('/api/reportes', reportesRoutes)
// =====================================================================
import { Router } from 'express';
import { resumen } from '../controllers/reportes.controller.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

// GET /api/reportes/resumen -> cualquier usuario con sesion
router.get('/resumen', verificarToken, resumen);

export default router;
