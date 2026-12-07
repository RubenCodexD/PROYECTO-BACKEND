# Gestor de Inventario para una Tienda — Backend (API REST)

## Descripción del proyecto

Una tienda pequeña lleva su stock en cuadernos o Excel y no sabe qué productos se están acabando. Este sistema registra **productos**, **entradas de mercadería** y **ventas**, y mantiene el stock siempre actualizado, avisando cuando un producto llega a su stock mínimo.

Este repositorio contiene el **backend**: una API REST hecha con Node.js y Express que se conecta a una base de datos PostgreSQL en **Supabase**. El frontend (React) está en otro repositorio y consume esta API.

- Repositorio del frontend: https://github.com/RubenCodexD/PROYECTO-FRONTEND
- Repositorio del backend: https://github.com/RubenCodexD/PROYECTO-BACKEND

**Roles del sistema:** *Vendedor* (registra ventas) y *Administrador* (gestiona productos, categorías, entradas y usuarios).

## Integrantes y roles

| N° | Integrante | Rol en Scrum | Responsabilidad principal |
|---|---|---|---|
| 1 | Ruben Mamani Estaca (líder) | Product Owner | Visión del producto, backlog, validación de entregas, despliegue y presentación |
| 2 | Cesar Quenallata Silvestre | Dev Backend A | API REST, modelos de datos y CRUD principal |
| 3 | Jhonathan Josue Cahuaya Mamani | Dev Backend B | Autenticación JWT, roles y permisos, validaciones y regla de negocio |
| 4 | Brayan Chejo Larico | Dev Frontend A | Estructura del proyecto React, rutas protegidas, login y formularios |
| 5 | Maria Yuliana Flores Callari | Dev Frontend B | Vistas principales, consumo de la API, manejo de errores y README |

## Tecnologías

| Tecnología | Para qué se usa |
|---|---|
| **Node.js 20+** | Entorno para ejecutar JavaScript en el servidor |
| **Express 5** | Framework para crear la API REST (rutas, middlewares) |
| **dotenv** | Leer las variables de entorno del archivo `.env` |
| **cors** | Permitir que el frontend (otro origen) llame a la API |
| **Supabase (PostgreSQL)** | Base de datos en la nube |
| **@supabase/supabase-js** | Cliente para consultar Supabase desde Node |
| **jsonwebtoken (JWT)** | Crear y verificar los tokens de sesión |
| **bcryptjs** | Cifrar las contraseñas antes de guardarlas |
| **PL/pgSQL** | Funciones de la base de datos con transacciones para la regla de negocio |

## Estructura del proyecto

```
package.json             # dependencias y scripts (npm run dev / npm start)
.env.example             # plantilla de variables de entorno
database/01_tablas.sql   # tablas, restricciones, RLS y permisos
database/02_regla_negocio.sql  # funciones registrar_venta y registrar_entrada
database/03_datos_prueba.sql   # usuarios, categorías y productos de ejemplo
src/config.js            # lee las variables del .env
src/db/supabase.js       # conexión con Supabase
src/app.js               # servidor Express: middlewares y rutas
src/routes/              # endpoints de la API
src/controllers/         # lógica de cada endpoint
src/validators/          # validación de los datos recibidos
src/middlewares/         # errores, verificarToken y permitirRoles
src/utils/               # AppError y traducción de errores de la BD
docs/BACKLOG.md          # product backlog (Scrum)
request.http             # pruebas de todos los endpoints
```

Flujo de una petición: `ruta → verificarToken → permitirRoles → controlador → validador → Supabase → respuesta JSON`. Si algo falla, el error llega al middleware `manejadorErrores`, que responde siempre con `{ "error": "mensaje", "detalles": {...} }`.

## Instalación y ejecución

### Requisitos
- Node.js 20 o superior (`node -v`)
- Una cuenta en [Supabase](https://supabase.com)

### Instalar dependencias
```bash
git clone https://github.com/RubenCodexD/PROYECTO-BACKEND.git
cd PROYECTO-BACKEND
npm install
```

### Crear la base de datos en Supabase
1. Crear un proyecto en Supabase (región *Americas*, con *Enable Data API* activado).
2. Ir a **SQL Editor → New query** y ejecutar, uno por uno y en este orden:
   1. `database/01_tablas.sql`
   2. `database/02_regla_negocio.sql`
   3. `database/03_datos_prueba.sql`
3. En **Project Settings** copiar la **Project URL** y la clave **secreta** (`sb_secret_...` o `service_role`).
4. Crear el archivo `.env` copiando `.env.example` y completar los valores (ver *Variables de entorno*).

### Ejecutar
```bash
npm run dev      # desarrollo (se reinicia al guardar cambios)
npm start        # producción
```
La API queda en `http://localhost:3000`. Comprobar con `GET http://localhost:3000/api/health`.

## Variables de entorno

El archivo `.env` **nunca** se sube a GitHub (está en `.gitignore`).

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `SUPABASE_URL` | URL del proyecto de Supabase | `https://xxxx.supabase.co` |
| `SUPABASE_KEY` | Clave **secreta** de Supabase (solo en el backend) | `sb_secret_...` |
| `JWT_SECRET` | Texto secreto para firmar los tokens | texto largo aleatorio |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `FRONTEND_URL` | Origen(es) permitido(s) por CORS, separados por coma | `http://localhost:5173` |

## Usuarios de prueba

| Rol | Usuario | Contraseña | Qué puede hacer |
|---|---|---|---|
| Administrador | `admin` | `Admin123` | Todo: productos, categorías, entradas de mercadería, usuarios y ver todas las ventas |
| Vendedor | `vendedor` | `Vendedor123` | Ver productos y alertas de stock, registrar ventas y ver **sus** ventas |

Se crean con `database/03_datos_prueba.sql`. Las contraseñas se guardan cifradas con bcrypt. El administrador puede crear más vendedores desde la API (`POST /api/usuarios`) o desde la pantalla *Usuarios* del frontend.

## Endpoints

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | público | Inicia sesión y devuelve `{ token, usuario }` |
| GET | `/api/auth/perfil` | ambos | Datos del usuario del token |
| GET | `/api/productos` | ambos | Lista (filtros `buscar`, `categoria_id`, `stock_bajo=true`) |
| GET | `/api/productos/stock-bajo` | ambos | Productos con `stock <= stock_minimo` |
| GET | `/api/productos/:id` | ambos | Un producto |
| POST | `/api/productos` | admin | Crear producto |
| PUT | `/api/productos/:id` | admin | Editar producto (el stock no se edita a mano) |
| DELETE | `/api/productos/:id` | admin | Eliminar (409 si ya tiene ventas) |
| GET / POST / PUT / DELETE | `/api/categorias` | lectura ambos, escritura admin | CRUD de categorías |
| POST | `/api/ventas` | ambos | Registrar una venta con varios productos |
| GET | `/api/ventas` | ambos | Historial (el vendedor solo ve las suyas). Filtros `desde`, `hasta` |
| GET | `/api/ventas/:id` | ambos | Detalle de una venta (403 si es de otro vendedor) |
| GET / POST | `/api/entradas` | admin | Entradas de mercadería (suman stock) |
| GET / POST / PATCH | `/api/usuarios` | admin | Gestión de usuarios |
| GET | `/api/reportes/resumen` | ambos | Datos del panel de inicio |
| GET | `/api/health` | público | Comprobar que el servidor funciona |

## Manejo de errores

Todas las respuestas de error tienen el formato `{ "error": "mensaje", "detalles": { "campo": "mensaje" } }`.

| Código | Cuándo |
|---|---|
| `400` | Datos inválidos (con el detalle por campo) |
| `401` | Sin token, token inválido o expirado |
| `403` | El rol no tiene permiso |
| `404` | El recurso no existe |
| `409` | Conflicto: stock insuficiente, nombre duplicado, producto con ventas |
| `500` | Error interno (se registra en la consola del servidor) |

## Regla de negocio

> **El stock nunca puede quedar negativo y cada venta descuenta stock de forma consistente: si falla el registro de la venta, el stock no cambia. Se alerta de los productos bajo el stock mínimo.**

Cómo se resolvió:

1. **Transacción atómica.** La venta se registra con la función de PostgreSQL `registrar_venta` (`database/02_regla_negocio.sql`), que el backend llama con `supabase.rpc(...)`. Toda la función es **una sola transacción**: crea la venta, inserta cada detalle y descuenta el stock. Si un producto no alcanza, lanza un error y PostgreSQL **deshace todo**.
2. **Ventas al mismo tiempo.** Antes de descontar, la función bloquea la fila del producto con `SELECT ... FOR UPDATE`. Si dos vendedores venden el mismo producto a la vez, el segundo espera y luego ve el stock ya actualizado, así que nunca se vende más de lo que hay. Se bloquean en orden de `id` para evitar *deadlocks*.
3. **Última barrera.** La columna `stock` tiene `CHECK (stock >= 0)`.
4. **El precio lo pone el servidor.** El cliente solo envía `producto_id` y `cantidad`.
5. **Trazabilidad.** El stock solo sube con una entrada de mercadería (`registrar_entrada`) y solo baja con una venta.
6. **Alerta de stock bajo.** Un producto está en alerta cuando `stock <= stock_minimo` (`GET /api/productos/stock-bajo`).

## Seguridad

- **RLS activado** en Supabase sin políticas: la clave pública no puede leer nada; solo el backend, con la clave secreta, accede a los datos.
- Contraseñas cifradas con **bcrypt**; nunca se devuelven en la API.
- **JWT firmado** con `JWT_SECRET`: si alguien modifica el token (por ejemplo, el rol), la firma deja de coincidir y la API responde 401.
- **Autorización por rol en el backend** (`permitirRoles('admin')`), no solo ocultando botones en el frontend.
- **Validación en el backend** de todos los datos, aunque el frontend también valide: cualquiera puede llamar a la API sin la interfaz.
- El vendedor se toma del token, no del body. Un vendedor que cambia el id en la URL de una venta ajena recibe 403.

## Pruebas y documentación Scrum

- `request.http`: ejemplos de todas las peticiones (extensión *REST Client* de VS Code, o copiarlas a Postman). Primero hacer login y pegar el token en la variable `@token`.
- `docs/BACKLOG.md`: product backlog con historias de usuario, prioridades (MoSCoW), responsables y sprints.

## Bitácora de aportes (commits)

| # | Integrante | Rol | Qué se subió | Tecnologías |
|---|---|---|---|---|
| 1 | Ruben Mamani Estaca | Product Owner | Inicio del proyecto: `package.json`, dependencias, `.gitignore`, `.env.example` y este README | Node.js, npm, Express |
| 2 | Cesar Quenallata Silvestre | Dev Backend A | Modelo de datos (tablas, restricciones, RLS), datos de prueba y conexión a Supabase | Supabase, PostgreSQL, supabase-js, dotenv |
| 3 | Ruben Mamani Estaca | Product Owner | Manejo centralizado de errores y validaciones base | Express (middlewares) |
| 4 | Ruben Mamani Estaca | Product Owner | Login con JWT, cifrado de contraseñas y control de roles | jsonwebtoken, bcryptjs |
| 5 | Cesar Quenallata Silvestre | Dev Backend A | CRUD de productos y categorías, alerta de stock bajo | Express Router, supabase-js |
| 6 | Jhonathan Josue Cahuaya Mamani | Dev Backend B | Regla de negocio: ventas atómicas y entradas de mercadería | PL/pgSQL, transacciones, `FOR UPDATE` |
| 7 | Jhonathan Josue Cahuaya Mamani | Dev Backend B | Usuarios, reportes del panel y servidor principal (`app.js`) | Express, cors |
| 8 | Ruben Mamani Estaca | Product Owner | Product backlog y archivo de pruebas de la API | Scrum, REST Client |
| 9 | Maria Yuliana Flores Callari | Dev Frontend B | Revisión final y cierre del README | Markdown |

---

## GRUPO TECNOLOGÍAS EMERGENTES I

**Paralelo:** 6to "C"

**Integrantes:**

1.- Ruben Mamani Estaca — Líder (Product Owner)<br>
CI: 10071551<br>
RU: 200075669

2.- Jhonathan Josue Cahuaya Mamani — Dev Backend B<br>
CI: 11074983<br>
RU: 200088053

3.- Cesar Quenallata Silvestre — Dev Backend A<br>
CI: 12514849<br>
RU: 200088187

4.- Maria Yuliana Flores Callari — Dev Frontend B<br>
CI: 14591286<br>
RU: 200088217

5.- Brayan Chejo Larico — Dev Frontend A<br>
CI: 13676942<br>
RU: 200091127