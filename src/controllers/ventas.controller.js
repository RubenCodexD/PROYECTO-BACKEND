// =====================================================================
// controllers/ventas.controller.js — VENTAS (AQUI SE APLICA LA REGLA DE NEGOCIO)
// ---------------------------------------------------------------------
// Rutas (routes/ventas.routes.js), vendedor y admin:
//   POST /api/ventas      -> crearVenta    (registrar venta con varios productos)
//   GET  /api/ventas      -> listarVentas  (historial)
//   GET  /api/ventas/:id  -> obtenerVenta  (detalle / recibo)
// Lo llama el frontend desde: src/api/ventas.js
//   (pantallas NuevaVenta.jsx, Ventas.jsx, VentaDetalle.jsx)
// Tablas de la BD: VENTAS, DETALLE_VENTAS, PRODUCTOS, USUARIOS
// Funcion de la BD: registrar_venta (database/02_regla_negocio.sql)
// =====================================================================
import { supabase } from '../db/supabase.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';
import { validarId } from '../validators/comunes.js';
import { validarVenta } from '../validators/venta.validator.js';

// Columnas para el detalle de una venta, con dos JOIN:
//   usuario:usuarios(...)        -> quien vendio (sin password_hash!)
//   detalles:detalle_ventas(...) -> cada producto vendido, y dentro
//                                   producto:productos(...) su nombre
const CAMPOS_DETALLE = `
  id, total, creado_en, usuario_id,
  usuario:usuarios(id, nombre, username),
  detalles:detalle_ventas(id, cantidad, precio_unitario, subtotal, producto:productos(id, nombre))
`;

// Busca una venta por id con todo su detalle (o null si no existe)
const buscarVenta = async (id) =>
  verificar(await supabase.from('ventas').select(CAMPOS_DETALLE).eq('id', id).maybeSingle());

// ---------------------------------------------------------------------
// POST /api/ventas  (vendedor y admin)
// Body: { "items": [ { "producto_id": 1, "cantidad": 2 }, ... ] }
//
// REGLA DE NEGOCIO: "el stock nunca puede quedar negativo y si falla el
// registro de la venta, el stock no cambia".
//
// NO descontamos el stock aqui en JavaScript (leer stock -> restar ->
// guardar), porque si dos vendedores venden al mismo tiempo ambos podrian
// leer el mismo stock y vender de mas. En su lugar llamamos a la funcion
// registrar_venta de PostgreSQL con supabase.rpc(). Esa funcion:
//   1. Corre como UNA transaccion (todo o nada).
//   2. Bloquea cada producto (SELECT ... FOR UPDATE) para que otra venta
//      simultanea espere su turno.
//   3. Si un producto no alcanza, lanza error IV409 y PostgreSQL deshace
//      TODO: la venta, los detalles y los descuentos ya hechos.
// ---------------------------------------------------------------------
export const crearVenta = async (req, res) => {
  const items = validarVenta(req.body); // formato correcto (400 si no)

  // rpc = "remote procedure call": ejecuta una funcion de la BD.
  // SQL equivalente: SELECT registrar_venta(2, '[{"producto_id":1,"cantidad":2}]');
  const ventaId = verificar(
    await supabase.rpc('registrar_venta', {
      p_usuario_id: req.usuario.id, // el vendedor sale del TOKEN, no del body
      p_items: items,
    }),
  );
  // Si llegamos aqui la venta se guardo y el stock ya se desconto.
  // Si no habia stock, verificar() lanzo 409 y no se guardo nada.

  res.status(201).json(await buscarVenta(ventaId)); // devolvemos el recibo
};

// ---------------------------------------------------------------------
// GET /api/ventas?desde=2026-12-01T04:00:00Z&hasta=...
// Historia minima: "ver el historial de ventas".
// El VENDEDOR solo ve SUS ventas; el ADMIN ve todas.
// ---------------------------------------------------------------------
export const listarVentas = async (req, res) => {
  const { desde, hasta } = req.query;

  let consulta = supabase
    .from('ventas')
    // detalle_ventas(count) -> cuantos productos distintos tiene la venta
    .select('id, total, creado_en, usuario:usuarios(id, nombre, username), detalle_ventas(count)')
    .order('creado_en', { ascending: false }) // mas recientes primero
    .limit(500);

  // Filtro por rol: el vendedor solo ve las ventas que el registro
  if (req.usuario.rol !== 'admin') {
    consulta = consulta.eq('usuario_id', req.usuario.id);
  }
  // Filtros opcionales de fecha (los envia la pantalla Ventas.jsx)
  if (desde) {
    const fecha = new Date(desde);
    if (Number.isNaN(fecha.getTime())) throw new AppError(400, 'Fecha "desde" invalida');
    consulta = consulta.gte('creado_en', fecha.toISOString()); // >=
  }
  if (hasta) {
    const fecha = new Date(hasta);
    if (Number.isNaN(fecha.getTime())) throw new AppError(400, 'Fecha "hasta" invalida');
    consulta = consulta.lte('creado_en', fecha.toISOString()); // <=
  }

  const ventas = verificar(await consulta);
  // Convertimos detalle_ventas: [{ count: 2 }] en cantidad_productos: 2
  res.json(
    ventas.map(({ detalle_ventas, ...v }) => ({
      ...v,
      cantidad_productos: detalle_ventas?.[0]?.count ?? 0,
    })),
  );
};

// ---------------------------------------------------------------------
// GET /api/ventas/:id
// Seguridad: si un vendedor cambia el id en la URL para ver la venta de
// otro vendedor, respondemos 403. Ocultar el boton en el frontend NO basta.
// ---------------------------------------------------------------------
export const obtenerVenta = async (req, res) => {
  const id = validarId(req.params.id);
  const venta = await buscarVenta(id);

  if (!venta) throw new AppError(404, `Venta ${id} no encontrada`);
  if (req.usuario.rol !== 'admin' && venta.usuario_id !== req.usuario.id) {
    throw new AppError(403, 'No puede ver ventas de otros vendedores');
  }

  res.json(venta);
};
