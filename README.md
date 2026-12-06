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

## Estructura del proyecto

```
package.json             # dependencias y scripts (npm run dev / npm start)
.env.example             # plantilla de variables de entorno
database/01_tablas.sql   # tablas, restricciones, RLS y permisos
database/03_datos_prueba.sql   # usuarios, categorías y productos de ejemplo
src/config.js            # lee las variables del .env
src/db/supabase.js       # conexión con Supabase
```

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

## Variables de entorno

El archivo `.env` **nunca** se sube a GitHub (está en `.gitignore`).

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `SUPABASE_URL` | URL del proyecto de Supabase | `https://xxxx.supabase.co` |
| `SUPABASE_KEY` | Clave **secreta** de Supabase (solo en el backend) | `sb_secret_...` |

## Seguridad

- **RLS activado** en Supabase sin políticas: la clave pública no puede leer nada; solo el backend, con la clave secreta, accede a los datos.

## Bitácora de aportes (commits)

| # | Integrante | Rol | Qué se subió | Tecnologías |
|---|---|---|---|---|
| 1 | Ruben Mamani Estaca | Product Owner | Inicio del proyecto: `package.json`, dependencias, `.gitignore`, `.env.example` y este README | Node.js, npm, Express |
| 2 | Cesar Quenallata Silvestre | Dev Backend A | Modelo de datos (tablas, restricciones, RLS), datos de prueba y conexión a Supabase | Supabase, PostgreSQL, supabase-js, dotenv |
