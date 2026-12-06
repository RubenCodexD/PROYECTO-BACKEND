// =====================================================================
// controllers/entradas.controller.js — ENTRADAS DE MERCADERIA (REPONER STOCK)
// ---------------------------------------------------------------------
// Rutas (routes/entradas.routes.js), SOLO admin:
//   POST /api/entradas -> crearEntrada  (suma stock)
//   GET  /api/entradas -> listarEntradas (historial)
// Lo llama el frontend desde: src/api/entradas.js (pantalla Entradas.jsx)
// Tablas de la BD: ENTRADAS, PRODUCTOS
// Funcion de la BD: registrar_entrada (database/02_regla_negocio.sql)
// =====================================================================
import { supabase } from '../db/supabase.js';
import { verificar } from '../utils/erroresSupabase.js';
import { validarEntrada } from '../validators/entrada.validator.js';

// Columnas con JOIN al producto (para mostrar su nombre y stock nuevo)
// y al usuario que la registro
const CAMPOS = `
  id, cantidad, costo_unitario, proveedor, nota, creado_en,
  producto:productos(id, nombre, stock),
  usuario:usuarios(id, nombre)
`;

// ---------------------------------------------------------------------
// POST /api/entradas  (admin)
// Body: { producto_id, cantidad, costo_unitario, proveedor, nota }
// La funcion registrar_entrada suma el stock Y guarda el registro en una
// sola transaccion: nunca queda una entrada sin sumar o un stock sumado
// sin su registro.
// ---------------------------------------------------------------------
export const crearEntrada = async (req, res) => {
  const datos = validarEntrada(req.body);

  const entradaId = verificar(
    await supabase.rpc('registrar_entrada', {
      p_usuario_id: req.usuario.id, // el admin que registra (del token)
      p_producto_id: datos.producto_id,
      p_cantidad: datos.cantidad,
      p_costo_unitario: datos.costo_unitario,
      p_proveedor: datos.proveedor,
      p_nota: datos.nota,
    }),
  );

  // Leemos la entrada recien creada para devolverla con el stock actualizado
  const entrada = verificar(
    await supabase.from('entradas').select(CAMPOS).eq('id', entradaId).single(),
  );
  res.status(201).json(entrada);
};

// GET /api/entradas  (admin) — las 500 mas recientes
export const listarEntradas = async (req, res) => {
  const entradas = verificar(
    await supabase.from('entradas').select(CAMPOS).order('creado_en', { ascending: false }).limit(500),
  );
  res.json(entradas);
};
