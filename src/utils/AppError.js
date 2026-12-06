// =====================================================================
// utils/AppError.js — ERROR CON CODIGO HTTP
// ---------------------------------------------------------------------
// En vez de escribir en cada ruta:
//     return res.status(404).json({ error: 'No encontrado' });
// lanzamos:
//     throw new AppError(404, 'No encontrado');
// y el middleware manejadorErrores (middlewares/errores.js) lo atrapa y
// responde. Asi todas las respuestas de error tienen el mismo formato:
//     { "error": "mensaje", "detalles": { campo: 'mensaje' } }
// =====================================================================
export class AppError extends Error {
  /**
   * @param {number} status   Codigo HTTP: 400, 401, 403, 404, 409...
   * @param {string} message  Mensaje que vera el usuario
   * @param {object} detalles (opcional) errores por campo del formulario
   */
  constructor(status, message, detalles = undefined) {
    super(message);          // Error guarda el mensaje en this.message
    this.name = 'AppError';
    this.status = status;
    this.detalles = detalles;
  }
}

// Recordatorio de codigos HTTP que usa la API:
//   400 Bad Request   -> datos invalidos
//   401 Unauthorized  -> no hay token o es invalido/expirado
//   403 Forbidden     -> hay token pero el rol no tiene permiso
//   404 Not Found     -> el recurso no existe
//   409 Conflict      -> choca con una regla (stock insuficiente, duplicado)
//   500 Server Error  -> error inesperado del servidor
