-- =====================================================================
--  GESTOR DE INVENTARIO PARA UNA TIENDA - Paso 1 de 3: TABLAS
--  Ejecutar en: Supabase > SQL Editor > New query > Run
--  Orden: 01_tablas.sql -> 02_regla_negocio.sql -> 03_datos_prueba.sql
--
--  Motor: PostgreSQL (Supabase). Diferencias con Oracle (clase de BD):
--    Oracle                      PostgreSQL (este script)
--    VARCHAR2(100 BYTE)     ->   VARCHAR(100)   (cuenta caracteres, no bytes)
--    NUMBER(10,2)           ->   NUMERIC(10,2)
--    NUMBER(10)             ->   INTEGER / BIGINT
--    DATE                   ->   DATE (solo fecha) / TIMESTAMPTZ (fecha + hora)
--    SEQUENCE + TRIGGER     ->   GENERATED ALWAYS AS IDENTITY (autoincremental)
--    TABLESPACE xxx         ->   no se usa: Supabase administra el almacenamiento
--  Los nombres en MAYUSCULAS sin comillas PostgreSQL los guarda en minusculas
--  (USUARIOS = usuarios), por eso el codigo Node usa from('usuarios').
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TABLAS
-- ---------------------------------------------------------------------

-- Usuarios del sistema (login propio con JWT, NO se usa Supabase Auth)
CREATE TABLE IF NOT EXISTS USUARIOS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,  -- autoincremental
  NOMBRE          VARCHAR(100)  NOT NULL,               -- nombre completo
  USERNAME        VARCHAR(30)   NOT NULL,               -- usuario para el login
  PASSWORD_HASH   VARCHAR(100)  NOT NULL,               -- contrasena cifrada con bcrypt (60 caracteres)
  ROL             VARCHAR(20)   NOT NULL DEFAULT 'vendedor',
  ACTIVO          BOOLEAN       NOT NULL DEFAULT TRUE,  -- si es FALSE no puede iniciar sesion
  CREADO_EN       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT PK_USUARIOS          PRIMARY KEY (ID),
  CONSTRAINT UQ_USUARIOS_USERNAME UNIQUE (USERNAME),
  CONSTRAINT CK_USUARIOS_NOMBRE   CHECK (CHAR_LENGTH(NOMBRE) >= 3),
  CONSTRAINT CK_USUARIOS_USERNAME CHECK (CHAR_LENGTH(USERNAME) >= 3),
  CONSTRAINT CK_USUARIOS_ROL      CHECK (ROL IN ('admin', 'vendedor'))  -- los 2 roles
);

-- Categorias de productos (Bebidas, Abarrotes, ...)
CREATE TABLE IF NOT EXISTS CATEGORIAS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,
  NOMBRE          VARCHAR(60)   NOT NULL,
  DESCRIPCION     VARCHAR(300),                         -- opcional
  CREADO_EN       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT PK_CATEGORIAS        PRIMARY KEY (ID),
  CONSTRAINT UQ_CATEGORIAS_NOMBRE UNIQUE (NOMBRE),
  CONSTRAINT CK_CATEGORIAS_NOMBRE CHECK (CHAR_LENGTH(NOMBRE) >= 2)
);

-- Productos: CRUD principal (nombre, precio, stock, stock minimo, categoria)
CREATE TABLE IF NOT EXISTS PRODUCTOS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,
  NOMBRE          VARCHAR(120)  NOT NULL,
  DESCRIPCION     VARCHAR(500),
  PRECIO          NUMERIC(10,2) NOT NULL,               -- precio de venta en Bs
  STOCK           INTEGER       NOT NULL DEFAULT 0,     -- unidades disponibles
  STOCK_MINIMO    INTEGER       NOT NULL DEFAULT 0,     -- debajo de esto: alerta
  CATEGORIA_ID    BIGINT,                               -- puede quedar sin categoria
  CREADO_EN       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  ACTUALIZADO_EN  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT PK_PRODUCTOS          PRIMARY KEY (ID),
  CONSTRAINT FK_PRODUCTOS_CATEGORIA FOREIGN KEY (CATEGORIA_ID)
             REFERENCES CATEGORIAS (ID) ON DELETE SET NULL,
  CONSTRAINT CK_PRODUCTOS_NOMBRE   CHECK (CHAR_LENGTH(NOMBRE) >= 2),
  CONSTRAINT CK_PRODUCTOS_PRECIO   CHECK (PRECIO > 0),
  -- REGLA DE NEGOCIO (ultima linea de defensa): el stock NUNCA puede ser negativo
  CONSTRAINT CK_PRODUCTOS_STOCK    CHECK (STOCK >= 0),
  CONSTRAINT CK_PRODUCTOS_MINIMO   CHECK (STOCK_MINIMO >= 0)
);

-- No permitir dos productos con el mismo nombre (sin importar mayusculas)
CREATE UNIQUE INDEX IF NOT EXISTS UQ_PRODUCTOS_NOMBRE ON PRODUCTOS (LOWER(NOMBRE));

-- Cabecera de la venta (quien vendio, cuando y el total)
CREATE TABLE IF NOT EXISTS VENTAS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,
  USUARIO_ID      BIGINT        NOT NULL,               -- vendedor (sale del token)
  TOTAL           NUMERIC(12,2) NOT NULL DEFAULT 0,
  CREADO_EN       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT PK_VENTAS         PRIMARY KEY (ID),
  CONSTRAINT FK_VENTAS_USUARIO FOREIGN KEY (USUARIO_ID) REFERENCES USUARIOS (ID),
  CONSTRAINT CK_VENTAS_TOTAL   CHECK (TOTAL >= 0)
);

-- Detalle de la venta: una fila por cada producto vendido
CREATE TABLE IF NOT EXISTS DETALLE_VENTAS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,
  VENTA_ID        BIGINT        NOT NULL,
  PRODUCTO_ID     BIGINT        NOT NULL,
  CANTIDAD        INTEGER       NOT NULL,
  PRECIO_UNITARIO NUMERIC(10,2) NOT NULL,               -- precio al momento de la venta
  SUBTOTAL        NUMERIC(12,2) NOT NULL,               -- cantidad * precio_unitario
  CONSTRAINT PK_DETALLE_VENTAS   PRIMARY KEY (ID),
  CONSTRAINT FK_DETALLE_VENTA    FOREIGN KEY (VENTA_ID)    REFERENCES VENTAS (ID) ON DELETE CASCADE,
  CONSTRAINT FK_DETALLE_PRODUCTO FOREIGN KEY (PRODUCTO_ID) REFERENCES PRODUCTOS (ID),
  CONSTRAINT CK_DETALLE_CANTIDAD CHECK (CANTIDAD > 0),
  CONSTRAINT CK_DETALLE_PRECIO   CHECK (PRECIO_UNITARIO >= 0),
  CONSTRAINT CK_DETALLE_SUBTOTAL CHECK (SUBTOTAL >= 0)
);

-- Entradas de mercaderia (reposicion de stock, solo admin)
CREATE TABLE IF NOT EXISTS ENTRADAS
(
  ID              BIGINT GENERATED ALWAYS AS IDENTITY,
  PRODUCTO_ID     BIGINT        NOT NULL,
  USUARIO_ID      BIGINT        NOT NULL,               -- admin que registro la entrada
  CANTIDAD        INTEGER       NOT NULL,
  COSTO_UNITARIO  NUMERIC(10,2),                        -- opcional
  PROVEEDOR       VARCHAR(120),
  NOTA            VARCHAR(300),
  CREADO_EN       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT PK_ENTRADAS          PRIMARY KEY (ID),
  CONSTRAINT FK_ENTRADAS_PRODUCTO FOREIGN KEY (PRODUCTO_ID) REFERENCES PRODUCTOS (ID),
  CONSTRAINT FK_ENTRADAS_USUARIO  FOREIGN KEY (USUARIO_ID)  REFERENCES USUARIOS (ID),
  CONSTRAINT CK_ENTRADAS_CANTIDAD CHECK (CANTIDAD > 0),
  CONSTRAINT CK_ENTRADAS_COSTO    CHECK (COSTO_UNITARIO >= 0)
);

-- Indices para que las busquedas frecuentes sean rapidas
CREATE INDEX IF NOT EXISTS IDX_VENTAS_USUARIO    ON VENTAS (USUARIO_ID);
CREATE INDEX IF NOT EXISTS IDX_VENTAS_FECHA      ON VENTAS (CREADO_EN DESC);
CREATE INDEX IF NOT EXISTS IDX_DETALLE_VENTA     ON DETALLE_VENTAS (VENTA_ID);
CREATE INDEX IF NOT EXISTS IDX_ENTRADAS_PRODUCTO ON ENTRADAS (PRODUCTO_ID);

-- ---------------------------------------------------------------------
-- 2. SEGURIDAD
--    Se activa RLS sin politicas: con la clave publica (anon) NO se puede
--    leer ni escribir nada. Solo el backend, que usa la clave secreta
--    (service_role), accede a los datos. Toda la seguridad pasa por la API.
-- ---------------------------------------------------------------------
alter table usuarios       enable row level security;
alter table categorias     enable row level security;
alter table productos      enable row level security;
alter table ventas         enable row level security;
alter table detalle_ventas enable row level security;
alter table entradas       enable row level security;

-- ---------------------------------------------------------------------
-- 3. PERMISOS PARA EL BACKEND
--    El backend usa la clave service_role. Se le dan permisos explicitos
--    sobre las tablas por si el proyecto se creo con la opcion
--    "Grant API access to new tables automatically" desactivada.
--    (anon y authenticated NO reciben permisos: el frontend nunca entra
--    directo a la base de datos.)
-- ---------------------------------------------------------------------
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
