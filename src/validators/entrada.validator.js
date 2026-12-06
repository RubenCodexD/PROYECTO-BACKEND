// =====================================================================
// validators/entrada.validator.js — VALIDA UNA ENTRADA DE MERCADERIA
// ---------------------------------------------------------------------
// Lo usa: controllers/entradas.controller.js -> crearEntrada
// Body que envia el frontend (src/pages/Entradas.jsx):
//   { "producto_id": 3, "cantidad": 24, "costo_unitario": 6.5,
//     "proveedor": "Distribuidora", "nota": "..." }
// =====================================================================
import {
  esEntero, esNumero, tieneMaxDosDecimales, lanzarSiHayErrores, textoOpcional,
} from './comunes.js';

export const validarEntrada = (body) => {
  const errores = {};
  const { producto_id, cantidad, costo_unitario, proveedor, nota } = body || {};

  // Producto obligatorio
  if (!esEntero(producto_id) || producto_id <= 0) {
    errores.producto_id = 'Debe seleccionar un producto';
  }
  // Una entrada siempre SUMA stock: cantidad positiva
  if (!esEntero(cantidad) || cantidad <= 0 || cantidad > 100000) {
    errores.cantidad = 'La cantidad debe ser un entero entre 1 y 100000';
  }

  // Costo opcional: si viene debe ser numero >= 0 con 2 decimales
  let costo = null;
  if (costo_unitario !== undefined && costo_unitario !== null && costo_unitario !== '') {
    if (!esNumero(costo_unitario) || costo_unitario < 0 || !tieneMaxDosDecimales(costo_unitario)) {
      errores.costo_unitario = 'El costo debe ser un numero positivo con maximo 2 decimales';
    } else {
      costo = costo_unitario;
    }
  }

  const datos = {
    producto_id,
    cantidad,
    costo_unitario: costo,
    proveedor: textoOpcional(proveedor, 'proveedor', 120, errores), // VARCHAR(120)
    nota: textoOpcional(nota, 'nota', 300, errores),                // VARCHAR(300)
  };

  lanzarSiHayErrores(errores);
  return datos;
};
