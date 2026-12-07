// =====================================================================
// db/supabase.js — CONEXION CON LA BASE DE DATOS (SUPABASE)
// ---------------------------------------------------------------------
// Aqui se crea UNA sola conexion que reutilizan todos los controladores
// (productos, ventas, usuarios...). Es lo mismo que en el laboratorio:
//
//   const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
//
// solo que separado en su propio archivo para no repetirlo.
//
// Se conecta a: el proyecto de Supabase indicado en SUPABASE_URL (.env)
// Lo importan:  todos los archivos de src/controllers/
// =====================================================================
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';

// IMPORTANTE: el backend usa la clave SECRETA (service_role / sb_secret_...).
// Esa clave puede leer y escribir todas las tablas aunque tengan RLS activo.
// Por eso NUNCA debe ir al frontend ni subirse a GitHub.
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  // No usamos el sistema de login de Supabase (tenemos nuestro propio JWT),
  // por eso desactivamos que guarde o renueve sesiones.
  auth: { persistSession: false, autoRefreshToken: false },
});

// Como se usa en los controladores (ejemplos):
//   await supabase.from('productos').select('*')               -> SELECT
//   await supabase.from('productos').insert([datos])           -> INSERT
//   await supabase.from('productos').update(datos).eq('id', 1) -> UPDATE ... WHERE id = 1
//   await supabase.from('productos').delete().eq('id', 1)      -> DELETE ... WHERE id = 1
//   await supabase.rpc('registrar_venta', { ... })             -> llama una FUNCION de la BD
// Todas devuelven { data, error }.
