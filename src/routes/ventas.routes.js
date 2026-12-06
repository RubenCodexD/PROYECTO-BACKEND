// =====================================================================
// routes/ventas.routes.js — RUTAS DE VENTAS
// Se monta en app.js con:  app.use('/api/ventas', ventasRoutes)
// =====================================================================
import { Router } from 'express';
import { crearVenta, listarVentas, obtenerVenta } from '../controllers/ventas.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// Requieren sesion y rol vendedor o admin (ambos pueden vender).
// Que el vendedor solo vea SUS ventas se controla dentro del controlador.
router.use(verificarToken, permitirRoles('vendedor', 'admin'));

router.get('/', listarVentas);    // GET  /api/ventas      historial
router.get('/:id', obtenerVenta); // GET  /api/ventas/7    detalle
router.post('/', crearVenta);     // POST /api/ventas      registrar (regla de negocio)

export default router;
