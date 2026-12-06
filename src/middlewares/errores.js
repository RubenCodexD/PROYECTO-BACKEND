// =====================================================================
// middlewares/errores.js — MANEJO CENTRALIZADO DE ERRORES
// ---------------------------------------------------------------------
// Se registran AL FINAL de app.js. Toda peticion que no encontro ruta, o
// cualquier error lanzado en un middleware/controlador, termina aqui.
// =====================================================================
import { AppError } from '../utils/AppError.js';

// Si ninguna ruta coincidio (ej. GET /api/nada) -> 404 en formato JSON
export const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ error: `Ruta ${req.method} ${req.originalUrl} no encontrada` });
};

// Manejador de errores: Express lo reconoce porque tiene 4 parametros
// (err, req, res, next). Express 5 tambien envia aqui los errores de las
// funciones async, por eso los controladores no necesitan try/catch.
// eslint-disable-next-line no-unused-vars
export const manejadorErrores = (err, req, res, next) => {
  // Errores "esperados" que lanzamos nosotros: respondemos con su codigo
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }

  // El body no era JSON valido (ej. falto una comilla) -> 400
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la peticion no es un JSON valido' });
  }

  // Error inesperado (un bug): lo mostramos en la terminal para depurar,
  // pero al cliente solo le decimos "error interno" (no revelamos detalles)
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
