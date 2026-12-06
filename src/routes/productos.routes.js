// =====================================================================
// routes/productos.routes.js — RUTAS DEL CRUD DE PRODUCTOS
// ---------------------------------------------------------------------
// Se monta en app.js con:  app.use('/api/productos', productosRoutes)
// Orden de ejecucion de cada peticion:
//   verificarToken -> (permitirRoles) -> controlador
// =====================================================================
import { Router } from 'express';
import {
  listarProductos, productosStockBajo, obtenerProducto,
  crearProducto, actualizarProducto, eliminarProducto,
} from '../controllers/productos.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// router.use aplica el middleware a TODAS las rutas de este archivo:
// sin token valido no se puede ver ni tocar ningun producto (401)
router.use(verificarToken);

// ---- Lectura: vendedor y admin ----
router.get('/', listarProductos);              // GET /api/productos
router.get('/stock-bajo', productosStockBajo); // GET /api/productos/stock-bajo
// (va ANTES de '/:id'; si no, Express creeria que "stock-bajo" es un id)
router.get('/:id', obtenerProducto);           // GET /api/productos/5

// ---- Escritura: solo admin (un vendedor recibe 403) ----
router.post('/', permitirRoles('admin'), crearProducto);         // POST   /api/productos
router.put('/:id', permitirRoles('admin'), actualizarProducto);  // PUT    /api/productos/5
router.delete('/:id', permitirRoles('admin'), eliminarProducto); // DELETE /api/productos/5

export default router;
