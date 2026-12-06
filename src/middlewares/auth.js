// =====================================================================
// middlewares/auth.js — AUTENTICACION (JWT) Y AUTORIZACION (ROLES)
// ---------------------------------------------------------------------
// Un "middleware" es una funcion que se ejecuta ANTES del controlador.
// Si todo esta bien llama a next() y la peticion sigue; si no, lanza un
// error y la peticion se corta ahi.
//
// Se usan en src/routes/*.routes.js, por ejemplo:
//   router.post('/', verificarToken, permitirRoles('admin'), crearProducto);
//                    ^ ¿tiene sesion?  ^ ¿es admin?          ^ recien aqui se crea
// =====================================================================
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { AppError } from '../utils/AppError.js';

// ---------------------------------------------------------------------
// 1) verificarToken: ¿la peticion viene de alguien que inicio sesion?
//    El frontend envia el token en el header:
//        Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
//    (lo agrega automaticamente src/api/cliente.js del frontend)
// ---------------------------------------------------------------------
export const verificarToken = (req, res, next) => {
  const header = req.headers.authorization || '';
  // "Bearer abc.def.ghi" -> tipo = "Bearer", token = "abc.def.ghi"
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    throw new AppError(401, 'Debe iniciar sesion (token no proporcionado)');
  }

  try {
    // jwt.verify comprueba la FIRMA con JWT_SECRET y que no haya expirado.
    // Si alguien modifico el token (por ejemplo cambio rol a "admin"),
    // la firma ya no coincide y lanza error -> respondemos 401.
    const payload = jwt.verify(token, JWT_SECRET);

    // Guardamos los datos del usuario en req para que los controladores
    // sepan QUIEN hace la peticion (ej. req.usuario.id en ventas).
    req.usuario = {
      id: payload.id,
      nombre: payload.nombre,
      username: payload.username,
      rol: payload.rol,
    };
    next(); // todo bien: pasa al siguiente middleware o al controlador
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(401, 'La sesion expiro, vuelva a iniciar sesion');
    }
    throw new AppError(401, 'Token invalido');
  }
};

// ---------------------------------------------------------------------
// 2) permitirRoles: ¿el usuario tiene el rol necesario?
//    Uso: permitirRoles('admin')  o  permitirRoles('vendedor', 'admin')
//    Debe ir DESPUES de verificarToken (necesita req.usuario).
//
//    Es una funcion que DEVUELVE un middleware (por eso lleva dos flechas).
//    Para agregar un tercer rol solo hay que nombrarlo aqui en las rutas
//    y en el CHECK CK_USUARIOS_ROL de la tabla usuarios.
// ---------------------------------------------------------------------
export const permitirRoles = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    // 403 = "se quien eres, pero no tienes permiso"
    throw new AppError(403, 'No tiene permisos para realizar esta accion');
  }
  next();
};
