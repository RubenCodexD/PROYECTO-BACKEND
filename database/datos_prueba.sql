-- =====================================================================
--  GESTOR DE INVENTARIO - Paso 3 de 3: DATOS DE PRUEBA
--  Ejecutar DESPUES de 02_regla_negocio.sql
--  Usuarios de prueba:
--    admin    / Admin123     (rol admin)
--    vendedor / Vendedor123  (rol vendedor)
--  Las contrasenas se guardan cifradas con bcrypt (nunca en texto plano).
-- =====================================================================

insert into usuarios (nombre, username, password_hash, rol) values
  ('Administrador General', 'admin',    '$2b$10$RFR4RXUm.lZ0aORtdZtIQObOWx/KGJUx3WAGMcCGykv2NIwtl.aQC', 'admin'),
  ('Vendedor de Turno',     'vendedor', '$2b$10$NMpuh9SyBA.b.4OT0uPm9.HGIFtVgnDHZ01qwFjO1hxXxSHrACemu', 'vendedor')
on conflict (username) do nothing;

insert into categorias (nombre, descripcion) values
  ('Bebidas',   'Gaseosas, jugos y aguas'),
  ('Abarrotes', 'Arroz, fideo, azucar, aceite'),
  ('Lacteos',   'Leche, yogurt y quesos'),
  ('Limpieza',  'Detergentes y articulos de aseo'),
  ('Snacks',    'Galletas, chocolates y golosinas')
on conflict (nombre) do nothing;

insert into productos (nombre, descripcion, precio, stock, stock_minimo, categoria_id) values
  ('Coca Cola 2L',          'Botella retornable',       12.50, 24, 10, (select id from categorias where nombre = 'Bebidas')),
  ('Agua Vital 2L',         'Agua sin gas',              7.00, 30, 10, (select id from categorias where nombre = 'Bebidas')),
  ('Jugo Del Valle 1L',     'Sabor durazno',             9.00,  4,  6, (select id from categorias where nombre = 'Bebidas')),
  ('Arroz Grano de Oro 1kg','Arroz blanco',              8.50, 40, 15, (select id from categorias where nombre = 'Abarrotes')),
  ('Fideo Lazzaroni 500g',  'Fideo spaghetti',           6.00,  8, 12, (select id from categorias where nombre = 'Abarrotes')),
  ('Aceite Fino 900ml',     'Aceite vegetal',           16.00, 15,  5, (select id from categorias where nombre = 'Abarrotes')),
  ('Azucar Guabira 1kg',    'Azucar blanca',             7.50,  3, 10, (select id from categorias where nombre = 'Abarrotes')),
  ('Leche PIL 1L',          'Leche entera',              7.00, 20,  8, (select id from categorias where nombre = 'Lacteos')),
  ('Yogurt PIL 1L',         'Sabor frutilla',           12.00,  5,  5, (select id from categorias where nombre = 'Lacteos')),
  ('Detergente OMO 1kg',    'Detergente en polvo',      25.00, 10,  4, (select id from categorias where nombre = 'Limpieza')),
  ('Papel higienico x4',    'Doble hoja',               14.00,  2,  6, (select id from categorias where nombre = 'Limpieza')),
  ('Galletas Mabel''s',     'Paquete surtido',           4.50, 50, 20, (select id from categorias where nombre = 'Snacks')),
  ('Chocolate Para Ti',     'Barra de chocolate',        3.00, 35, 15, (select id from categorias where nombre = 'Snacks'))
on conflict do nothing;
