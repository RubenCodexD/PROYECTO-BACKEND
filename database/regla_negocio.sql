-- =====================================================================
--  GESTOR DE INVENTARIO - Paso 2 de 3: REGLA DE NEGOCIO
--  Ejecutar DESPUES de 01_tablas.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. REGLA DE NEGOCIO: registrar una venta de forma ATOMICA
--
--    Todo lo que ocurre dentro de esta funcion es UNA SOLA TRANSACCION:
--    si cualquier producto no tiene stock suficiente se lanza un error y
--    PostgreSQL deshace TODO (la venta, sus detalles y los descuentos de
--    stock ya hechos). Asi "si falla el registro de la venta, el stock no
--    cambia".
--
--    Concurrencia: "SELECT ... FOR UPDATE" bloquea la fila del producto.
--    Si dos vendedores venden el mismo producto al mismo tiempo, el
--    segundo espera a que termine el primero y luego ve el stock ya
--    descontado, por lo que nunca se vende mas de lo que hay.
--    Los productos se procesan ordenados por id para evitar deadlocks.
-- ---------------------------------------------------------------------
create or replace function registrar_venta(p_usuario_id bigint, p_items jsonb)
returns bigint
language plpgsql
as $$
declare
  v_item     record;
  v_producto productos%rowtype;
  v_venta_id bigint;
  v_total    numeric(12,2) := 0;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La venta debe tener al menos un producto' using errcode = 'IV400';
  end if;

  insert into ventas (usuario_id, total)
  values (p_usuario_id, 0)
  returning id into v_venta_id;

  -- Si el mismo producto viene dos veces se suman las cantidades
  for v_item in
    select (e ->> 'producto_id')::bigint as producto_id,
           sum((e ->> 'cantidad')::integer) as cantidad
    from jsonb_array_elements(p_items) as e
    group by 1
    order by 1
  loop
    if v_item.cantidad is null or v_item.cantidad <= 0 then
      raise exception 'La cantidad debe ser mayor a cero' using errcode = 'IV400';
    end if;

    -- Bloqueo de fila: otra venta del mismo producto espera aqui
    select * into v_producto
    from productos
    where id = v_item.producto_id
    for update;

    if not found then
      raise exception 'El producto con id % no existe', v_item.producto_id using errcode = 'IV404';
    end if;

    if v_producto.stock < v_item.cantidad then
      raise exception 'Stock insuficiente para "%": disponible %, solicitado %',
        v_producto.nombre, v_producto.stock, v_item.cantidad
        using errcode = 'IV409';
    end if;

    update productos
    set stock = stock - v_item.cantidad,
        actualizado_en = now()
    where id = v_producto.id;

    insert into detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
    values (v_venta_id, v_producto.id, v_item.cantidad, v_producto.precio,
            v_producto.precio * v_item.cantidad);

    v_total := v_total + v_producto.precio * v_item.cantidad;
  end loop;

  update ventas set total = v_total where id = v_venta_id;

  return v_venta_id;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Registrar una entrada de mercaderia (suma stock de forma atomica)
-- ---------------------------------------------------------------------
create or replace function registrar_entrada(
  p_usuario_id     bigint,
  p_producto_id    bigint,
  p_cantidad       integer,
  p_costo_unitario numeric default null,
  p_proveedor      text    default null,
  p_nota           text    default null
)
returns bigint
language plpgsql
as $$
declare
  v_entrada_id bigint;
begin
  if p_cantidad is null or p_cantidad <= 0 then
    raise exception 'La cantidad debe ser mayor a cero' using errcode = 'IV400';
  end if;

  update productos
  set stock = stock + p_cantidad,
      actualizado_en = now()
  where id = p_producto_id;

  if not found then
    raise exception 'El producto con id % no existe', p_producto_id using errcode = 'IV404';
  end if;

  insert into entradas (producto_id, usuario_id, cantidad, costo_unitario, proveedor, nota)
  values (p_producto_id, p_usuario_id, p_cantidad, p_costo_unitario, p_proveedor, p_nota)
  returning id into v_entrada_id;

  return v_entrada_id;
end;
$$;

-- Solo el backend (service_role) puede ejecutar las funciones
revoke execute on function registrar_venta(bigint, jsonb) from public, anon, authenticated;
revoke execute on function registrar_entrada(bigint, bigint, integer, numeric, text, text) from public, anon, authenticated;
grant  execute on function registrar_venta(bigint, jsonb) to service_role;
grant  execute on function registrar_entrada(bigint, bigint, integer, numeric, text, text) to service_role;
