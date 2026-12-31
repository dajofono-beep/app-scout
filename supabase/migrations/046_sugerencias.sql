-- Sugerencias: las familias envían comentarios (sobre la app o sobre el Grupo)
-- y un administrador puede responder cada uno. Suma la tabla al cierre de año.
-- Requiere la migración 045.
-- Ejecutar en Supabase > SQL Editor

create table if not exists sugerencias (
  id uuid primary key default gen_random_uuid(),
  miembro_id uuid not null references miembros(id) on delete cascade,
  tema text not null check (tema in ('app', 'grupo')),
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  created_at timestamptz not null default now(),
  leida_at timestamptz,
  respuesta text check (char_length(respuesta) <= 500),
  respondida_at timestamptz
);

create index if not exists sugerencias_miembro on sugerencias (miembro_id, created_at desc);

alter table sugerencias enable row level security;

-- Desde la sesión solo se lee. Enviar y responder pasa por el servidor (service
-- role), así el tope de envíos por día no se puede saltear.
revoke all on sugerencias from public, anon, authenticated;
grant select on sugerencias to authenticated;
grant select, insert, update, delete on sugerencias to service_role;

drop policy if exists "sugerencias_admin_lee" on sugerencias;
create policy "sugerencias_admin_lee" on sugerencias
  for select using (es_administrador());

-- Cada familia ve las propias y las de los hermanos.
drop policy if exists "sugerencias_familia_lee" on sugerencias;
create policy "sugerencias_familia_lee" on sugerencias
  for select using (miembro_id in (select miembros_de_mi_familia()));

-- La sección arranca apagada.
alter table configuracion
  add column if not exists sugerencias_visible boolean not null default false;

-- Quiénes reciben el correo cuando llega una sugerencia.
alter table administradores
  add column if not exists recibe_avisos_sugerencias boolean not null default true;

-- =========================================================
-- CIERRE DE AÑO: las sugerencias se archivan y se pueden devolver
-- (mismas funciones de la migración 045, sumando la tabla nueva)
-- =========================================================

create or replace function cerrar_anio(
  p_nombre text,
  p_usuario uuid,
  p_hoy date,
  p_export_ruta text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cierre uuid;
  v_tabla text;
begin
  -- Nadie puede escribir mientras se copia y se borra (leer, sí).
  lock table familias, miembros, perfiles, productos, cargos, pagos, mensajes,
    mensaje_adjuntos, mensaje_lecturas, encuestas, encuesta_respuestas,
    bitacora_intentos, bitacora_resultados, bitacora_premios, bitacora_favoritos,
    push_suscripciones, sugerencias, fechas_importantes
    in exclusive mode;

  if not exists (select 1 from miembros) then
    raise exception 'No hay miembros para archivar';
  end if;

  insert into cierres (nombre, cerrado_por, export_ruta)
  values (p_nombre, p_usuario, p_export_ruta)
  returning id into v_cierre;

  foreach v_tabla in array array[
    'familias', 'miembros', 'perfiles', 'productos', 'cargos', 'pagos',
    'mensajes', 'mensaje_adjuntos', 'mensaje_lecturas', 'encuestas',
    'encuesta_respuestas', 'bitacora_intentos', 'bitacora_resultados',
    'bitacora_premios', 'bitacora_favoritos', 'push_suscripciones',
    'sugerencias'
  ] loop
    execute format(
      'insert into cierres_filas (cierre_id, tabla, miembro_id, datos)
       select $1, %L, (to_jsonb(t)->>%L)::uuid, to_jsonb(t) from %I t',
      v_tabla,
      case when v_tabla = 'miembros' then 'id' else 'miembro_id' end,
      v_tabla
    ) using v_cierre;
  end loop;

  -- De las fechas importantes solo se archivan las que ya pasaron.
  insert into cierres_filas (cierre_id, tabla, datos)
  select v_cierre, 'fechas_importantes', to_jsonb(f)
  from fechas_importantes f where f.fecha_fin < p_hoy;

  update cierres set resumen = (
    select coalesce(jsonb_object_agg(x.tabla, x.cantidad), '{}')
    from (
      select tabla, count(*) as cantidad from cierres_filas
      where cierre_id = v_cierre group by tabla
    ) x
  ) where id = v_cierre;

  delete from fechas_importantes where fecha_fin < p_hoy;
  delete from encuestas where id is not null;
  delete from mensajes where id is not null;
  -- Arrastra en cascada cargos, pagos, perfiles, Bitácora, notificaciones y
  -- sugerencias.
  delete from miembros where id is not null;
  delete from familias where id is not null;
  delete from productos where id is not null;

  return v_cierre;
end;
$$;

create or replace function revertir_cierre(p_cierre uuid) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tabla text;
begin
  if p_cierre is distinct from (
    select id from cierres where revertido_at is null order by cerrado_at desc limit 1
  ) then
    raise exception 'Solo se puede deshacer el último cierre';
  end if;

  if exists (select 1 from miembros) or exists (select 1 from familias)
     or exists (select 1 from productos) or exists (select 1 from cargos)
     or exists (select 1 from pagos) then
    raise exception 'Ya se cargaron datos del año nuevo: el cierre no se puede deshacer';
  end if;

  foreach v_tabla in array array[
    'familias', 'miembros', 'perfiles', 'productos', 'cargos', 'pagos',
    'mensajes', 'mensaje_adjuntos', 'mensaje_lecturas', 'encuestas',
    'encuesta_respuestas', 'bitacora_intentos', 'bitacora_resultados',
    'bitacora_premios', 'bitacora_favoritos', 'push_suscripciones',
    'sugerencias', 'fechas_importantes'
  ] loop
    perform restaurar_filas(p_cierre, v_tabla);
  end loop;

  -- Lo archivado volvió a sus tablas.
  delete from cierres_filas where cierre_id = p_cierre;
  update cierres set revertido_at = now() where id = p_cierre;
end;
$$;

revoke all on function
  cerrar_anio(text, uuid, date, text),
  revertir_cierre(uuid)
from public, anon, authenticated;

grant execute on function
  cerrar_anio(text, uuid, date, text),
  revertir_cierre(uuid)
to service_role;
