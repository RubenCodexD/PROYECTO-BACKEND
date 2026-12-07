// =====================================================================
// routes/usuarios.routes.js — RUTAS DE GESTION DE USUARIOS
// Se monta en app.js con:  app.use('/api/usuarios', usuariosRoutes)
// =====================================================================
import { Router } from 'express';
import { listarUsuarios, crearUsuario, actualizarUsuario } from '../controllers/usuarios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// Solo el admin puede ver y crear usuarios (por ejemplo, nuevos vendedores)
router.use(verificarToken, permitirRoles('admin'));

router.get('/', listarUsuarios);         // GET   /api/usuarios
router.post('/', crearUsuario);          // POST  /api/usuarios
router.patch('/:id', actualizarUsuario); // PATCH /api/usuarios/3

export default router;
