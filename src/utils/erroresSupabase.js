// =====================================================================
// utils/erroresSupabase.js — TRADUCE ERRORES DE LA BASE DE DATOS
// ---------------------------------------------------------------------
// Cuando PostgreSQL (Supabase) rechaza algo, devuelve un "code" (SQLSTATE).
// Aqui lo convertimos en un AppError con un codigo HTTP y un mensaje que
// el usuario entienda.
//
// Los codigos 'IV400', 'IV404', 'IV409' son NUESTROS: los lanzan las
// funciones registrar_venta y registrar_entrada de
// database/02_regla_negocio.sql con:  raise exception '...' using errcode = 'IV409';
// =====================================================================
import { AppError } from './AppError.js';

export const errorDeSupabase = (error) => {
  switch (error.code) {
    // ---- Errores propios de la regla de negocio (02_regla_negocio.sql) ----
    case 'IV400': // datos invalidos (venta vacia, cantidad <= 0)
      return new AppError(400, error.message);
    case 'IV404': // el producto no existe
      return new AppError(404, error.message);
    case 'IV409': // STOCK INSUFICIENTE -> la venta se deshizo completa
      return new AppError(409, error.message);

    // ---- Errores estandar de PostgreSQL ----
    case '23505': // unique_violation: nombre repetido (UNIQUE)
      return new AppError(409, 'Ya existe un registro con ese nombre');
    case '23503': // foreign_key_violation (FOREIGN KEY)
      // Al borrar: el producto ya se uso en ventas/entradas
      if (`${error.details || ''}`.includes('still referenced')) {
        return new AppError(409, 'No se puede eliminar porque tiene ventas o entradas registradas');
      }
      // Al insertar: se envio una categoria_id que no existe
      return new AppError(400, 'La referencia indicada no existe');
    case '23514': // check_violation: no cumple un CHECK (ej. CK_PRODUCTOS_STOCK)
      return new AppError(400, 'Los datos no cumplen las reglas del inventario (ej. stock negativo)');
    case '22001': // string_data_right_truncation (texto mas largo que el VARCHAR)
      return new AppError(400, 'Uno de los textos supera el largo maximo permitido');
    case '22P02': // invalid_text_representation (ej. texto donde va un numero)
      return new AppError(400, 'Formato de datos invalido');

    // Cualquier otro error (Supabase caido, clave mal puesta...): 500
    default:
      console.error('Error de Supabase:', error); // se ve en la terminal del backend
      return new AppError(500, 'Error al comunicarse con la base de datos');
  }
};

// ---------------------------------------------------------------------
// verificar(): atajo para no repetir en cada consulta
//     const { data, error } = await supabase.from(...)...;
//     if (error) return res.status(500).json(...);
// Ahora se escribe:
//     const data = verificar(await supabase.from(...)...);
// Si hubo error lo lanza (lo atrapa manejadorErrores); si no, devuelve data.
// ---------------------------------------------------------------------
export const verificar = ({ data, error }) => {
  if (error) throw errorDeSupabase(error);
  return data;
};
