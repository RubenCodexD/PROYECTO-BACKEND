// =====================================================================
// validators/comunes.js — FUNCIONES DE VALIDACION REUTILIZABLES
// ---------------------------------------------------------------------
// ¿Por que validar en el backend si el frontend ya valida?
// Porque cualquiera puede llamar a la API con Postman o curl sin pasar por
// la interfaz. El backend NUNCA confia en lo que llega del cliente.
// Los demas archivos de validators/ usan estas funciones.
// =====================================================================
import { AppError } from '../utils/AppError.js';

// Valida un id que llega en la URL (ej. /api/productos/:id).
// req.params.id siempre es texto ("5"), por eso lo convertimos a numero.
// "abc", "-1", "2.5" -> 400. (Como en el laboratorio: 'Proporciono un Id invalido')
export const validarId = (valor) => {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'Proporciono un id invalido');
  }
  return id;
};

// Pequenas comprobaciones de tipo
export const esTexto = (v) => typeof v === 'string';
export const esEntero = (v) => Number.isInteger(v);                          // 5 si, 5.5 no, "5" no
export const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);   // descarta NaN e Infinity
// 12.50 si, 12.505 no (el dinero se guarda con 2 decimales: NUMERIC(10,2))
export const tieneMaxDosDecimales = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

// Si se junto algun error, responde 400 con el detalle por campo:
//   { "error": "Datos invalidos", "detalles": { "precio": "Debe ser mayor a 0" } }
// El frontend usa "detalles" para pintar en rojo cada campo del formulario.
export const lanzarSiHayErrores = (errores) => {
  if (Object.keys(errores).length > 0) {
    throw new AppError(400, 'Datos invalidos', errores);
  }
};

// Texto opcional (descripcion, proveedor, nota): si viene vacio guarda null,
// si viene muy largo agrega un error. 'max' coincide con el VARCHAR(max) de la tabla.
export const textoOpcional = (valor, campo, max, errores) => {
  if (valor === undefined || valor === null || valor === '') return null;
  if (!esTexto(valor)) {
    errores[campo] = `${campo} debe ser texto`;
    return null;
  }
  const limpio = valor.trim(); // quita espacios al inicio y al final
  if (limpio.length > max) errores[campo] = `${campo} no puede superar ${max} caracteres`;
  return limpio || null;
};
