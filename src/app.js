// =====================================================================
// app.js — PUNTO DE ENTRADA DEL BACKEND (SERVIDOR EXPRESS)
// ---------------------------------------------------------------------
// Se ejecuta con:  npm run dev  (o npm start)
// Hace lo mismo que el app.js del laboratorio, pero en vez de tener todas
// las rutas aqui, las importa de la carpeta routes/.
//
// Recorrido de una peticion, por ejemplo POST /api/ventas:
//   frontend (fetch) -> cors -> express.json -> ventas.routes.js
//   -> verificarToken -> permitirRoles -> ventas.controller.js
//   -> Supabase -> respuesta JSON  (si hay error -> manejadorErrores)
// =====================================================================
import express from 'express';
import cors from 'cors';
import { PORT, FRONTEND_URL } from './config.js';
import authRoutes from './routes/auth.routes.js';
import productosRoutes from './routes/productos.routes.js';
import categoriasRoutes from './routes/categorias.routes.js';
import ventasRoutes from './routes/ventas.routes.js';
import entradasRoutes from './routes/entradas.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import { rutaNoEncontrada, manejadorErrores } from './middlewares/errores.js';

const app = express();

// ---------------- Middlewares globales (para todas las rutas) ----------------

// CORS: el navegador bloquea las peticiones de una pagina (localhost:5173)
// a otro origen (localhost:3000) salvo que el servidor lo permita.
// Aqui permitimos solo las direcciones de FRONTEND_URL (.env).
app.use(cors({ origin: FRONTEND_URL }));

// Convierte el body JSON de la peticion en un objeto en req.body
// (limite de 100kb para que nadie mande peticiones gigantes)
app.use(express.json({ limit: '100kb' }));

// ---------------- Rutas simples ----------------

// Pagina de bienvenida (como en el laboratorio)
app.get('/', (req, res) => {
  res.send('<h1>API Gestor de Inventario funcionando</h1>');
});

// Para comprobar rapido que el servidor esta vivo: GET /api/health
app.get('/api/health', (req, res) => {
  res.json({ estado: 'ok', fecha: new Date().toISOString() });
});

// ---------------- Rutas de la API ----------------
// app.use('/prefijo', router): todas las rutas del router empiezan con el prefijo
app.use('/api/auth', authRoutes);             // login y perfil
app.use('/api/productos', productosRoutes);   // CRUD principal
app.use('/api/categorias', categoriasRoutes); // categorias
app.use('/api/ventas', ventasRoutes);         // ventas (regla de negocio)
app.use('/api/entradas', entradasRoutes);     // entradas de mercaderia
app.use('/api/usuarios', usuariosRoutes);     // gestion de usuarios
app.use('/api/reportes', reportesRoutes);     // resumen del panel

// ---------------- Manejo de errores (SIEMPRE al final) ----------------
app.use(rutaNoEncontrada); // ninguna ruta coincidio -> 404
app.use(manejadorErrores); // cualquier error lanzado -> respuesta JSON

// Arranca el servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
