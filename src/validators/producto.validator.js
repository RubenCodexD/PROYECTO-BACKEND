// =====================================================================
// validators/producto.validator.js — VALIDA LOS DATOS DE UN PRODUCTO
// ---------------------------------------------------------------------
// Lo usa: controllers/productos.controller.js (crear y actualizar)
// Revisa el body que envia el formulario del frontend
// (src/pages/ProductoFormulario.jsx) y devuelve los datos LIMPIOS listos
// para guardar en la tabla PRODUCTOS. Si algo esta mal lanza 400.
// =====================================================================
import {
  esTexto, esEntero, esNumero, tieneMaxDosDecimales, lanzarSiHayErrores, textoOpcional,
} from './comunes.js';

/**
 * @param {object}  body    req.body con los datos enviados
 * @param {boolean} esNuevo true  -> POST (crear): se permite stock inicial
 *                          false -> PUT (editar): el stock NO se edita a mano.
 *                          Solo cambia con entradas (+) o ventas (-), asi
 *                          siempre se sabe por que cambio (trazabilidad).
 */
export const validarProducto = (body, esNuevo) => {
  const errores = {}; // { campo: 'mensaje' }
  const datos = {};   // datos limpios que se guardaran
  const { nombre, descripcion, precio, stock, stock_minimo, categoria_id } = body || {};

  // nombre: obligatorio, 2 a 120 caracteres (VARCHAR(120) en la tabla)
  if (!esTexto(nombre) || nombre.trim().length < 2) {
    errores.nombre = 'El nombre es obligatorio (minimo 2 caracteres)';
  } else if (nombre.trim().length > 120) {
    errores.nombre = 'El nombre no puede superar 120 caracteres';
  } else {
    datos.nombre = nombre.trim();
  }

  // descripcion: opcional, maximo 500
  datos.descripcion = textoOpcional(descripcion, 'descripcion', 500, errores);

  // precio: numero > 0 con maximo 2 decimales (NUMERIC(10,2))
  if (!esNumero(precio) || precio <= 0) {
    errores.precio = 'El precio debe ser un numero mayor a 0';
  } else if (precio > 1000000 || !tieneMaxDosDecimales(precio)) {
    errores.precio = 'El precio debe tener maximo 2 decimales y ser menor a 1.000.000';
  } else {
    datos.precio = precio;
  }

  // stock_minimo: entero >= 0. Cuando stock <= stock_minimo hay ALERTA.
  if (!esEntero(stock_minimo) || stock_minimo < 0) {
    errores.stock_minimo = 'El stock minimo debe ser un entero mayor o igual a 0';
  } else {
    datos.stock_minimo = stock_minimo;
  }

  if (esNuevo) {
    // Al crear se acepta un stock inicial (si no viene, 0). Nunca negativo.
    const stockInicial = stock ?? 0; // ?? -> usa 0 solo si stock es null/undefined
    if (!esEntero(stockInicial) || stockInicial < 0) {
      errores.stock = 'El stock inicial debe ser un entero mayor o igual a 0 (nunca negativo)';
    } else {
      datos.stock = stockInicial;
    }
  } else if (stock !== undefined) {
    // Al editar, si intentan mandar stock lo rechazamos
    errores.stock = 'El stock no se edita directamente: registre una entrada de mercaderia';
  }

  // categoria_id: opcional (null = sin categoria). Si viene, entero > 0.
  // Si el id no existe en CATEGORIAS, la FOREIGN KEY de la BD lo rechaza (23503).
  if (categoria_id === undefined || categoria_id === null || categoria_id === '') {
    datos.categoria_id = null;
  } else if (!esEntero(categoria_id) || categoria_id <= 0) {
    errores.categoria_id = 'La categoria es invalida';
  } else {
    datos.categoria_id = categoria_id;
  }

  lanzarSiHayErrores(errores); // si hubo errores corta aqui con 400
  return datos;
};
