// =====================================================================
// controllers/productos.controller.js — CRUD DE PRODUCTOS (CRUD PRINCIPAL)
// ---------------------------------------------------------------------
// Rutas (routes/productos.routes.js), todas requieren token:
//   GET    /api/productos             -> listarProductos     (vendedor y admin)
//   GET    /api/productos/stock-bajo  -> productosStockBajo  (vendedor y admin)
//   GET    /api/productos/:id         -> obtenerProducto     (vendedor y admin)
//   POST   /api/productos             -> crearProducto       (solo admin)
//   PUT    /api/productos/:id         -> actualizarProducto  (solo admin)
//   DELETE /api/productos/:id         -> eliminarProducto    (solo admin)
// Lo llama el frontend desde: src/api/productos.js
// Tablas de la BD: PRODUCTOS (y CATEGORIAS para mostrar el nombre)
// =====================================================================
import { supabase } from '../db/supabase.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';
import { validarId } from '../validators/comunes.js';
import { validarProducto } from '../validators/producto.validator.js';

// Columnas que devolvemos. "categoria:categorias(id, nombre)" es un JOIN:
// Supabase usa la FOREIGN KEY productos.categoria_id -> categorias.id y
// agrega un objeto { categoria: { id, nombre } } a cada producto.
// SQL equivalente: SELECT p.*, c.id, c.nombre FROM productos p LEFT JOIN categorias c ON ...
const CAMPOS = 'id, nombre, descripcion, precio, stock, stock_minimo, categoria_id, creado_en, actualizado_en, categoria:categorias(id, nombre)';

// ALERTA DE STOCK BAJO (parte de la regla de negocio):
// un producto esta en alerta cuando stock <= stock_minimo.
// Agregamos el campo calculado stock_bajo: true/false a cada producto.
const conAlerta = (p) => ({ ...p, stock_bajo: p.stock <= p.stock_minimo });

// ---------------------------------------------------------------------
// GET /api/productos?buscar=coca&categoria_id=1&stock_bajo=true
// Todos los filtros son opcionales (vienen en req.query)
// ---------------------------------------------------------------------
export const listarProductos = async (req, res) => {
  const { buscar, categoria_id, stock_bajo } = req.query;

  // Armamos la consulta paso a paso (aun no se ejecuta)
  let consulta = supabase.from('productos').select(CAMPOS).order('nombre'); // ORDER BY nombre

  if (buscar) {
    // ilike = LIKE sin distinguir mayusculas: WHERE nombre ILIKE '%coca%'
    consulta = consulta.ilike('nombre', `%${String(buscar).trim()}%`);
  }
  if (categoria_id) {
    consulta = consulta.eq('categoria_id', validarId(categoria_id)); // WHERE categoria_id = 1
  }

  // await ejecuta la consulta; verificar() lanza error si fallo
  let productos = verificar(await consulta).map(conAlerta);

  // Supabase no compara dos columnas entre si (stock <= stock_minimo),
  // por eso este filtro se hace en JavaScript
  if (stock_bajo === 'true') {
    productos = productos.filter((p) => p.stock_bajo);
  }

  res.json(productos);
};

// ---------------------------------------------------------------------
// GET /api/productos/stock-bajo
// Historia minima: "ver productos con stock bajo". Ordena primero los que
// mas faltan para llegar al minimo. Lo usa la pantalla StockBajo.jsx y el
// panel de inicio (Inicio.jsx).
// ---------------------------------------------------------------------
export const productosStockBajo = async (req, res) => {
  const productos = verificar(await supabase.from('productos').select(CAMPOS))
    .map(conAlerta)
    .filter((p) => p.stock_bajo)                                // solo los que estan en alerta
    .map((p) => ({ ...p, faltante: p.stock_minimo - p.stock })) // cuanto falta para el minimo
    .sort((a, b) => b.faltante - a.faltante);                   // mayor faltante primero

  res.json(productos);
};

// ---------------------------------------------------------------------
// GET /api/productos/:id
// ---------------------------------------------------------------------
export const obtenerProducto = async (req, res) => {
  const id = validarId(req.params.id); // "abc" -> 400
  const producto = verificar(
    await supabase.from('productos').select(CAMPOS).eq('id', id).maybeSingle(),
  );

  if (!producto) throw new AppError(404, `Producto ${id} no encontrado`);
  res.json(conAlerta(producto));
};

// ---------------------------------------------------------------------
// POST /api/productos  (solo admin)
// Body: { nombre, descripcion, precio, stock, stock_minimo, categoria_id }
// ---------------------------------------------------------------------
export const crearProducto = async (req, res) => {
  const datos = validarProducto(req.body, true); // true = es nuevo
  // INSERT INTO productos (...) VALUES (...) RETURNING ...
  const producto = verificar(
    await supabase.from('productos').insert([datos]).select(CAMPOS).single(),
  );
  res.status(201).json(conAlerta(producto)); // 201 = Created
};

// ---------------------------------------------------------------------
// PUT /api/productos/:id  (solo admin)
// No permite cambiar el stock (eso se hace con entradas o ventas)
// ---------------------------------------------------------------------
export const actualizarProducto = async (req, res) => {
  const id = validarId(req.params.id);
  const datos = validarProducto(req.body, false); // false = edicion

  // UPDATE productos SET ... WHERE id = :id RETURNING ...
  const producto = verificar(
    await supabase
      .from('productos')
      .update({ ...datos, actualizado_en: new Date().toISOString() })
      .eq('id', id)
      .select(CAMPOS)
      .maybeSingle(),
  );

  // Si no se actualizo ninguna fila, el id no existe
  if (!producto) throw new AppError(404, `Producto ${id} no encontrado`);
  res.json(conAlerta(producto));
};

// ---------------------------------------------------------------------
// DELETE /api/productos/:id  (solo admin)
// Si el producto ya aparece en ventas o entradas, la FOREIGN KEY de la BD
// impide borrarlo (error 23503) y erroresSupabase.js responde 409.
// Asi nunca se pierde el historial de ventas.
// ---------------------------------------------------------------------
export const eliminarProducto = async (req, res) => {
  const id = validarId(req.params.id);
  const producto = verificar(
    await supabase.from('productos').delete().eq('id', id).select('id').maybeSingle(),
  );

  if (!producto) throw new AppError(404, `Producto ${id} no encontrado`);
  res.status(204).end(); // 204 = No Content (borrado, sin cuerpo)
};
