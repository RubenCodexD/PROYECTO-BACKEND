// =====================================================================
// controllers/auth.controller.js — INICIO DE SESION (LOGIN) CON JWT
// ---------------------------------------------------------------------
// Rutas (routes/auth.routes.js):
//   POST /api/auth/login   -> login   (publica)
//   GET  /api/auth/perfil  -> perfil  (requiere token)
// Lo llama el frontend desde: src/api/auth.js (pantalla Login.jsx y AuthContext)
// Tabla de la BD: USUARIOS
// =====================================================================
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../db/supabase.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';
import { validarLogin } from '../validators/usuario.validator.js';

// ---------------------------------------------------------------------
// POST /api/auth/login
// Body:      { "username": "admin", "password": "Admin123" }
// Respuesta: { "token": "eyJ...", "usuario": { id, nombre, username, rol } }
// ---------------------------------------------------------------------
export const login = async (req, res) => {
  // 1. Validar que vengan usuario y contrasena
  const { username, password } = validarLogin(req.body);

  // 2. Buscar el usuario en la BD
  //    SQL equivalente: SELECT ... FROM usuarios WHERE username = 'admin'
  //    maybeSingle() -> devuelve el objeto o null (sin error si no existe)
  const usuario = verificar(
    await supabase
      .from('usuarios')
      .select('id, nombre, username, password_hash, rol, activo')
      .eq('username', username)
      .maybeSingle(),
  );

  // 3. Comparar la contrasena escrita con la cifrada en la BD.
  //    bcrypt.compare cifra la contrasena escrita y compara; la contrasena
  //    real nunca se guarda ni se puede "descifrar".
  //    Mismo mensaje si el usuario no existe o la contrasena esta mal:
  //    asi un atacante no puede averiguar que usuarios existen.
  const valido = usuario && (await bcrypt.compare(password, usuario.password_hash));
  if (!valido) {
    throw new AppError(401, 'Usuario o contrasena incorrectos');
  }
  // 4. Un admin puede desactivar cuentas (pantalla Usuarios)
  if (!usuario.activo) {
    throw new AppError(403, 'Su cuenta esta desactivada, contacte al administrador');
  }

  // Datos que viajan DENTRO del token (nunca la contrasena)
  const datosUsuario = {
    id: usuario.id,
    nombre: usuario.nombre,
    username: usuario.username,
    rol: usuario.rol,
  };

  // 5. Crear el token JWT firmado con JWT_SECRET.
  //    El rol va dentro del token: si el cliente lo cambia, la firma deja de
  //    ser valida y middlewares/auth.js lo rechaza con 401.
  const token = jwt.sign(datosUsuario, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  // El frontend guarda el token en localStorage y lo manda en cada peticion
  res.json({ token, usuario: datosUsuario });
};

// ---------------------------------------------------------------------
// GET /api/auth/perfil  (requiere token)
// El frontend lo llama al recargar la pagina (AuthContext.jsx) para saber
// si el token guardado sigue valido y si el usuario sigue activo.
// ---------------------------------------------------------------------
export const perfil = async (req, res) => {
  // req.usuario lo puso verificarToken (middlewares/auth.js)
  const usuario = verificar(
    await supabase
      .from('usuarios')
      .select('id, nombre, username, rol, activo')
      .eq('id', req.usuario.id)
      .maybeSingle(),
  );

  // Si lo borraron o desactivaron despues de iniciar sesion -> fuera
  if (!usuario || !usuario.activo) {
    throw new AppError(401, 'El usuario ya no esta activo');
  }

  res.json(usuario);
};
