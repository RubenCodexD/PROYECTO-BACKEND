// =====================================================================
// validators/usuario.validator.js — VALIDA LOGIN Y NUEVOS USUARIOS
// ---------------------------------------------------------------------
// Lo usan:
//   - controllers/auth.controller.js     -> validarLogin
//   - controllers/usuarios.controller.js -> validarNuevoUsuario, ROLES
// =====================================================================
import { esTexto, lanzarSiHayErrores } from './comunes.js';

// Roles que existen en el sistema. Debe coincidir con el CHECK
// CK_USUARIOS_ROL de la tabla USUARIOS. Para un tercer rol: agregarlo aqui
// y en ese CHECK.
export const ROLES = ['admin', 'vendedor'];

// Login: { "username": "admin", "password": "Admin123" }
export const validarLogin = (body) => {
  const errores = {};
  const { username, password } = body || {};
  if (!esTexto(username) || username.trim() === '') errores.username = 'El usuario es obligatorio';
  if (!esTexto(password) || password === '') errores.password = 'La contrasena es obligatoria';
  lanzarSiHayErrores(errores);
  // Los usernames se guardan en minusculas: "ADMIN" y "admin" son el mismo
  return { username: username.trim().toLowerCase(), password };
};

// Crear usuario (solo admin, pantalla Usuarios del frontend):
// { "nombre": "Maria Lopez", "username": "maria", "password": "Maria123", "rol": "vendedor" }
export const validarNuevoUsuario = (body) => {
  const errores = {};
  const { nombre, username, password, rol } = body || {};

  if (!esTexto(nombre) || nombre.trim().length < 3 || nombre.trim().length > 100) {
    errores.nombre = 'El nombre debe tener entre 3 y 100 caracteres';
  }
  // Expresion regular: solo letras, numeros, punto o guion bajo, de 3 a 30
  if (!esTexto(username) || !/^[a-zA-Z0-9_.]{3,30}$/.test(username.trim())) {
    errores.username = 'El usuario debe tener 3 a 30 caracteres (letras, numeros, punto o guion bajo)';
  }
  // Contrasena minima: 6 caracteres con al menos una letra y un numero
  if (!esTexto(password) || password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errores.password = 'La contrasena debe tener al menos 6 caracteres, letras y numeros';
  }
  if (!ROLES.includes(rol)) {
    errores.rol = `El rol debe ser: ${ROLES.join(' o ')}`;
  }

  lanzarSiHayErrores(errores);
  return {
    nombre: nombre.trim(),
    username: username.trim().toLowerCase(),
    password, // se cifra con bcrypt en el controlador, nunca se guarda asi
    rol,
  };
};
