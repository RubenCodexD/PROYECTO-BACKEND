// =====================================================================
// config.js — CONFIGURACION CENTRAL DEL BACKEND
// ---------------------------------------------------------------------
// Lee las variables del archivo .env (que NO se sube a GitHub) y las
// exporta para que el resto del codigo las use.
//
// Quien lo usa:
//   - app.js           -> PORT y FRONTEND_URL
//   - db/supabase.js   -> SUPABASE_URL y SUPABASE_KEY (conexion a la BD)
//   - auth.controller  -> JWT_SECRET y JWT_EXPIRES_IN (crear el token)
//   - middlewares/auth -> JWT_SECRET (verificar el token)
// =====================================================================

// 'dotenv/config' carga automaticamente el archivo .env dentro de process.env
// (igual que dotenv.config() en el laboratorio de Supabase)
import 'dotenv/config';

// Variables sin las cuales el servidor no puede funcionar
const requeridas = ['SUPABASE_URL', 'SUPABASE_KEY', 'JWT_SECRET'];

// Si falta alguna, detenemos el servidor con un mensaje claro
// (mejor fallar al arrancar que fallar en medio de una venta)
for (const variable of requeridas) {
  if (!process.env[variable]) {
    console.error(`Falta la variable de entorno ${variable}. Revisa tu archivo .env (usa .env.example como guia).`);
    process.exit(1); // 1 = el programa termino con error
  }
}

// Puerto donde escucha Express. Render (produccion) define PORT solo;
// en local, si no hay PORT en el .env, se usa 3000.
export const PORT = Number(process.env.PORT) || 3000;

// Datos de conexion a Supabase (Project Settings > API en Supabase)
export const SUPABASE_URL = process.env.SUPABASE_URL;
export const SUPABASE_KEY = process.env.SUPABASE_KEY; // clave SECRETA (service_role)

// Clave con la que se FIRMAN los tokens JWT. Si alguien no la conoce,
// no puede fabricar ni modificar un token valido.
export const JWT_SECRET = process.env.JWT_SECRET;

// Cuanto dura la sesion antes de pedir login otra vez (ej. '8h', '1d')
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

// Direcciones del frontend que pueden llamar a esta API (CORS).
// Se pueden poner varias separadas por coma en el .env:
//   FRONTEND_URL=http://localhost:5173,https://usuario.github.io
// .split(',') -> separa por comas, .trim() -> quita espacios,
// .filter(Boolean) -> descarta textos vacios.
export const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);
