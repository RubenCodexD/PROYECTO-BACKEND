// =====================================================================
// routes/categorias.routes.js — RUTAS DE CATEGORIAS
// Se monta en app.js con:  app.use('/api/categorias', categoriasRoutes)
// =====================================================================
import { Router } from 'express';
import {
  listarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria,
} from '../controllers/categorias.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken); // todas requieren sesion

router.get('/', listarCategorias);                                 // ambos roles (para los select)
router.post('/', permitirRoles('admin'), crearCategoria);          // solo admin
router.put('/:id', permitirRoles('admin'), actualizarCategoria);   // solo admin
router.delete('/:id', permitirRoles('admin'), eliminarCategoria);  // solo admin

export default router;
