// =====================================================================
// controllers/reportes.controller.js — DATOS DEL PANEL DE INICIO
// ---------------------------------------------------------------------
// Ruta (routes/reportes.routes.js):
//   GET /api/reportes/resumen?desde=<fecha ISO>   (vendedor y admin)
// Lo llama el frontend desde: src/api/reportes.js (pantalla Inicio.jsx)
// Tablas de la BD: PRODUCTOS, VENTAS
// =====================================================================
import { supabase } from '../db/supabase.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';

// "desde" lo manda el frontend: el inicio del dia en la hora LOCAL del
// usuario (Bolivia UTC-4). Asi "ventas de hoy" es correcto aunque el
// servidor este en otra zona horaria. Si no viene, ultimas 24 horas.
export const resumen = async (req, res) => {
  const desde = req.query.desde ? new Date(req.query.desde) : new Date(Date.now() - 24 * 60 * 60 * 1000);
  if (Number.isNaN(desde.getTime())) throw new AppError(400, 'Fecha "desde" invalida');

  let consultaVentas = supabase
    .from('ventas')
    .select('id, total')
    .gte('creado_en', desde.toISOString());

  // El vendedor ve el resumen de SUS ventas; el admin, de todas
  if (req.usuario.rol !== 'admin') {
    consultaVentas = consultaVentas.eq('usuario_id', req.usuario.id);
  }

  // Promise.all ejecuta las dos consultas AL MISMO TIEMPO (mas rapido)
  const [productos, ventas] = await Promise.all([
    supabase.from('productos').select('id, stock, stock_minimo, precio'),
    consultaVentas,
  ]);

  const listaProductos = verificar(productos);
  const listaVentas = verificar(ventas);

  // reduce() suma valores de una lista: (acumulado, elemento) => nuevo acumulado
  res.json({
    total_productos: listaProductos.length,
    productos_stock_bajo: listaProductos.filter((p) => p.stock <= p.stock_minimo).length,
    productos_agotados: listaProductos.filter((p) => p.stock === 0).length,
    // valor del inventario = suma de (stock x precio) de cada producto
    valor_inventario: Number(
      listaProductos.reduce((suma, p) => suma + p.stock * Number(p.precio), 0).toFixed(2),
    ),
    ventas_periodo: listaVentas.length,
    monto_periodo: Number(listaVentas.reduce((suma, v) => suma + Number(v.total), 0).toFixed(2)),
  });
};
