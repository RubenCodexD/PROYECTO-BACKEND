// =====================================================================
// controllers/categorias.controller.js — CRUD DE CATEGORIAS
// ---------------------------------------------------------------------
// Rutas (routes/categorias.routes.js):
//   GET    /api/categorias      -> listar   (vendedor y admin)
//   POST   /api/categorias      -> crear    (solo admin)
//   PUT    /api/categorias/:id  -> editar   (solo admin)
//   DELETE /api/categorias/:id  -> eliminar (solo admin)
// Lo llama el frontend desde: src/api/categorias.js
// Tabla de la BD: CATEGORIAS
// =====================================================================
import { supabase } from '../db/supabase.js';
import { AppError } from '../utils/AppError.js';
import { verificar } from '../utils/erroresSupabase.js';
import { validarId } from '../validators/comunes.js';
import { validarCategoria } from '../validators/categoria.validator.js';

// GET /api/categorias  (incluye cuantos productos tiene cada una)
export const listarCategorias = async (req, res) => {
  const categorias = verificar(
    await supabase
      .from('categorias')
      // productos(count) -> cuenta los productos de cada categoria
      // (SQL: SELECT c.*, COUNT(p.id) ... GROUP BY c.id)
      .select('id, nombre, descripcion, productos(count)')
      .order('nombre'),
  );

  // Supabase devuelve productos: [{ count: 3 }]; lo convertimos en total_productos: 3
  res.json(
    categorias.map(({ productos, ...c }) => ({
      ...c,
      total_productos: productos?.[0]?.count ?? 0,
    })),
  );
};

// POST /api/categorias  (admin) Body: { nombre, descripcion }
export const crearCategoria = async (req, res) => {
  const datos = validarCategoria(req.body);
  // Si el nombre ya existe, el UNIQUE de la BD da 23505 -> 409
  const categoria = verificar(
    await supabase.from('categorias').insert([datos]).select().single(),
  );
  res.status(201).json(categoria);
};

// PUT /api/categorias/:id  (admin)
export const actualizarCategoria = async (req, res) => {
  const id = validarId(req.params.id);
  const datos = validarCategoria(req.body);
  const categoria = verificar(
    await supabase.from('categorias').update(datos).eq('id', id).select().maybeSingle(),
  );
  if (!categoria) throw new AppError(404, `Categoria ${id} no encontrada`);
  res.json(categoria);
};

// DELETE /api/categorias/:id  (admin)
// Por "ON DELETE SET NULL" en la tabla PRODUCTOS, sus productos no se
// borran: quedan "sin categoria".
export const eliminarCategoria = async (req, res) => {
  const id = validarId(req.params.id);
  const categoria = verificar(
    await supabase.from('categorias').delete().eq('id', id).select('id').maybeSingle(),
  );
  if (!categoria) throw new AppError(404, `Categoria ${id} no encontrada`);
  res.status(204).end();
};
