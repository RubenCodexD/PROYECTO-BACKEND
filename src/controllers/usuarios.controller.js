// =====================================================================
// controllers/usuarios.controller.js — GESTION DE USUARIOS (SOLO ADMIN)
// ---------------------------------------------------------------------
// Rutas (routes/usuarios.routes.js):
//   GET   /api/usuarios      -> listarUsuarios
//   POST  /api/usuarios      -> crearUsuario     (crear vendedores o admins)
//   PATCH /api/usuarios/:id  -> actualizarUsuario (cambiar rol, activar/desactivar)
// Lo llama el frontend desde: src/api/usuarios.js (pantalla Usuarios.jsx)
// Tabla de la BD: USUARIOS
// =====================================================================
import bcrypt from 'bcryptjs';
import { supabase } from '../db/supabase.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';
import { esTexto, validarId } from '../validators/comunes.js';
import { ROLES, validarNuevoUsuario } from '../validators/usuario.validator.js';

// Columnas que se devuelven. NUNCA incluimos password_hash.
const CAMPOS = 'id, nombre, username, rol, activo, creado_en';

// GET /api/usuarios  (admin)
export const listarUsuarios = async (req, res) => {
  const usuarios = verificar(await supabase.from('usuarios').select(CAMPOS).order('id'));
  res.json(usuarios);
};

// ---------------------------------------------------------------------
// POST /api/usuarios  (admin)
// Body: { nombre, username, password, rol }
// ---------------------------------------------------------------------
export const crearUsuario = async (req, res) => {
  // Separamos la contrasena del resto de datos
  const { password, ...datos } = validarNuevoUsuario(req.body);

  // Ciframos la contrasena con bcrypt (10 = "rondas" de cifrado).
  // En la BD solo queda algo como $2b$10$... imposible de revertir.
  const password_hash = await bcrypt.hash(password, 10);

  const { data, error } = await supabase
    .from('usuarios')
    .insert([{ ...datos, password_hash }])
    .select(CAMPOS)
    .single();

  // 23505 = UNIQUE violado -> ese username ya existe
  if (error?.code === '23505') throw new AppError(409, 'Ese nombre de usuario ya existe');
  const usuario = verificar({ data, error });
  res.status(201).json(usuario);
};

// ---------------------------------------------------------------------
// PATCH /api/usuarios/:id  (admin)
// Body (cualquiera de estos): { "rol": "admin" } / { "activo": false } / { "nombre": "..." }
// PATCH = actualizacion parcial (solo los campos enviados)
// ---------------------------------------------------------------------
export const actualizarUsuario = async (req, res) => {
  const id = validarId(req.params.id);
  const { rol, activo, nombre } = req.body || {};
  const cambios = {};

  if (rol !== undefined) {
    if (!ROLES.includes(rol)) throw new AppError(400, `El rol debe ser: ${ROLES.join(' o ')}`);
    cambios.rol = rol;
  }
  if (activo !== undefined) {
    if (typeof activo !== 'boolean') throw new AppError(400, 'activo debe ser true o false');
    cambios.activo = activo;
  }
  if (nombre !== undefined) {
    if (!esTexto(nombre) || nombre.trim().length < 3) throw new AppError(400, 'Nombre invalido');
    cambios.nombre = nombre.trim();
  }
  if (Object.keys(cambios).length === 0) throw new AppError(400, 'No hay cambios que guardar');

  // Proteccion: el admin no puede desactivarse ni quitarse el rol a si
  // mismo (si no, el sistema podria quedarse sin ningun administrador)
  if (id === req.usuario.id && (cambios.activo === false || (cambios.rol && cambios.rol !== 'admin'))) {
    throw new AppError(400, 'No puede desactivarse ni quitarse el rol de administrador a si mismo');
  }

  const usuario = verificar(
    await supabase.from('usuarios').update(cambios).eq('id', id).select(CAMPOS).maybeSingle(),
  );
  if (!usuario) throw new AppError(404, `Usuario ${id} no encontrado`);
  res.json(usuario);
};
