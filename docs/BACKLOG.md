# Product Backlog — Gestor de Inventario

**Visión:** que una tienda pequeña deje el cuaderno/Excel y sepa en todo momento cuánto stock tiene, qué vendió y qué se está acabando.

**Usuarios:** Administrador (dueño o encargado de la tienda) y Vendedor (atiende la caja).

**Criterio de priorización:** primero lo que hace funcionar la regla de negocio (productos → ventas que descuentan stock sin dejarlo negativo), luego lo que da control al dueño (entradas, alertas, historial) y al final las comodidades (filtros, usuarios, despliegue). Se usó MoSCoW: **M**ust, **S**hould, **C**ould.

## Historias de usuario

| ID | Historia | Prioridad | Responsable | Estado |
|---|---|---|---|---|
| HU-01 | Como **usuario** quiero iniciar sesión con usuario y contraseña para acceder según mi rol | Must | Jhonathan C. (Back B) / Brayan C. (Front A) | Hecho |
| HU-02 | Como **administrador** quiero registrar, editar y eliminar productos (nombre, precio, stock, stock mínimo, categoría) | Must | Cesar Q. (Back A) / Brayan C. (Front A) | Hecho |
| HU-03 | Como **vendedor** quiero registrar una venta con varios productos para que el stock se descuente solo | Must | Jhonathan C. (Back B) / Maria Y. F. (Front B) | Hecho |
| HU-04 | Como **dueño** quiero que el stock nunca quede negativo y que una venta fallida no cambie el stock | Must | Jhonathan C. (Back B) | Hecho |
| HU-05 | Como **usuario** quiero ver los productos con stock bajo para saber qué reponer | Must | Cesar Q. (Back A) / Maria Y. F. (Front B) | Hecho |
| HU-06 | Como **usuario** quiero ver el historial de ventas (el vendedor solo las suyas) | Must | Jhonathan C. (Back B) / Maria Y. F. (Front B) | Hecho |
| HU-07 | Como **administrador** quiero registrar entradas de mercadería para aumentar el stock | Should | Jhonathan C. (Back B) / Maria Y. F. (Front B) | Hecho |
| HU-08 | Como **administrador** quiero gestionar categorías de productos | Should | Cesar Q. (Back A) / Brayan C. (Front A) | Hecho |
| HU-09 | Como **usuario** quiero un panel de inicio con el resumen del día | Should | Cesar Q. (Back A) / Maria Y. F. (Front B) | Hecho |
| HU-10 | Como **administrador** quiero crear vendedores y desactivarlos | Could | Cesar Q. (Back A) / Brayan C. (Front A) | Hecho |
| HU-11 | Como **usuario** quiero buscar y filtrar productos por nombre, categoría y stock bajo | Could | Maria Y. F. (Front B) | Hecho |
| HU-12 | Como **equipo** queremos la aplicación desplegada para la demo | Could | Ruben M. (PO) | Hecho |

## Criterios de aceptación de la regla de negocio (HU-03 / HU-04)

- [x] Una venta con stock suficiente descuenta exactamente la cantidad vendida de cada producto.
- [x] Si un producto de la venta no tiene stock suficiente, la API responde **409** y **ningún** stock cambia (ni de los otros productos).
- [x] Dos ventas simultáneas del mismo producto no pueden dejar el stock negativo.
- [x] El vendedor no puede enviar el precio; se toma de la base de datos.
- [x] Los productos con `stock <= stock_minimo` aparecen como alerta.

## Sprints

| Sprint | Objetivo | Historias |
|---|---|---|
| Sprint 1 | Base del proyecto, modelo de datos y login | HU-01, HU-02 |
| Sprint 2 | Ventas con la regla de negocio y alertas | HU-03, HU-04, HU-05, HU-06 |
| Sprint 3 | Entradas, panel, usuarios, despliegue y documentación | HU-07 a HU-12 |

## Daily (10 min) — moderador rotativo

| Semana | Moderador |
|---|---|
| 1 | Ruben Mamani Estaca (PO) |
| 2 | Cesar Quenallata Silvestre (Back A) |
| 3 | Brayan Chejo Larico (Front A) |
