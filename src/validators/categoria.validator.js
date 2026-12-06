// =====================================================================
// validators/categoria.validator.js — VALIDA UNA CATEGORIA
// ---------------------------------------------------------------------
// Lo usa: controllers/categorias.controller.js (crear y actualizar)
// Body: { "nombre": "Bebidas", "descripcion": "Gaseosas y jugos" }
// =====================================================================
import { esTexto, lanzarSiHayErrores, textoOpcional } from './comunes.js';

export const validarCategoria = (body) => {
  const errores = {};
  const { nombre, descripcion } = body || {};
  let nombreLimpio;

  // nombre: 2 a 60 caracteres (VARCHAR(60) en CATEGORIAS)
  if (!esTexto(nombre) || nombre.trim().length < 2 || nombre.trim().length > 60) {
    errores.nombre = 'El nombre es obligatorio (entre 2 y 60 caracteres)';
  } else {
    nombreLimpio = nombre.trim();
  }

  const datos = { nombre: nombreLimpio, descripcion: textoOpcional(descripcion, 'descripcion', 300, errores) };
  lanzarSiHayErrores(errores);
  return datos;
};
