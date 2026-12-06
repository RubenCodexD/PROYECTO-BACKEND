# Gestor de Inventario para una Tienda — Backend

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

## Estructura del proyecto

```
package.json             # dependencias y scripts (npm run dev / npm start)
.env.example             # plantilla de variables de entorno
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

## Variables de entorno

El archivo `.env` **nunca** se sube a GitHub (está en `.gitignore`).

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |

## Bitácora de aportes (commits)

| # | Integrante | Rol | Qué se subió | Tecnologías |
|---|---|---|---|---|
| 1 | Ruben Mamani Estaca | Product Owner | Inicio del proyecto: `package.json`, dependencias, `.gitignore`, `.env.example` y este README | Node.js, npm, Express |
