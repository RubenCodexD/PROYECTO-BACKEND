// =====================================================================
// validators/venta.validator.js — VALIDA UNA VENTA ANTES DE REGISTRARLA
// ---------------------------------------------------------------------
// Lo usa: controllers/ventas.controller.js -> crearVenta
// Body que envia el frontend (src/pages/NuevaVenta.jsx):
//   { "items": [ { "producto_id": 1, "cantidad": 2 }, { "producto_id": 4, "cantidad": 3 } ] }
//
// OJO: el cliente NO envia el precio. El precio se lee de la base de datos
// dentro de registrar_venta, asi nadie puede vender mas barato modificando
// la peticion. Tampoco envia el vendedor: sale del token (req.usuario.id).
//
// Aqui solo validamos el FORMATO. Que haya stock suficiente lo verifica la
// base de datos (02_regla_negocio.sql), porque solo ahi se puede hacer de
// forma segura cuando hay varias ventas al mismo tiempo.
// =====================================================================
import { esEntero, lanzarSiHayErrores } from './comunes.js';

const MAX_ITEMS = 50;       // maximo de productos distintos por venta
const MAX_CANTIDAD = 10000; // maximo de unidades por producto

export const validarVenta = (body) => {
  const errores = {};
  const items = body?.items; // ?. -> no falla si body es undefined

  if (!Array.isArray(items) || items.length === 0) {
    errores.items = 'La venta debe tener al menos un producto';
  } else if (items.length > MAX_ITEMS) {
    errores.items = `Una venta puede tener como maximo ${MAX_ITEMS} productos`;
  } else {
    // Revisamos cada producto del carrito
    items.forEach((item, i) => {
      if (!esEntero(item?.producto_id) || item.producto_id <= 0) {
        errores[`items[${i}].producto_id`] = 'Producto invalido';
      }
      if (!esEntero(item?.cantidad) || item.cantidad <= 0 || item.cantidad > MAX_CANTIDAD) {
        errores[`items[${i}].cantidad`] = `La cantidad debe ser un entero entre 1 y ${MAX_CANTIDAD}`;
      }
    });
  }

  lanzarSiHayErrores(errores);
  // Devolvemos solo los campos que nos interesan (si mandan "precio" se ignora)
  return items.map(({ producto_id, cantidad }) => ({ producto_id, cantidad }));
};
