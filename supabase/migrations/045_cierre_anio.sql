-- Cierre de año: archiva los datos del año y deja la app limpia para el
-- siguiente. No se pierde nada: cada fila se copia completa (como JSON) antes
-- de borrarse de la tabla de trabajo, todo en una misma transacción.

-- =========================================================
-- ARCHIVO
-- =========================================================

create table if not exists cierres (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  cerrado_at timestamptz not null default now(),
  cerrado_por uuid references auth.users(id) on delete set null,
  resumen jsonb not null default '{}',
  export_ruta text,
  revertido_at timestamptz
);

create table if not exists cierres_filas (
  cierre_id uuid not null references cierres(id) on delete cascade,
  tabla text not null,
  miembro_id uuid,
  datos jsonb not null
);

create index if not exists cierres_filas_cierre on cierres_filas (cierre_id, tabla);
create index if not exists cierres_filas_miembro on cierres_filas (miembro_id) where miembro_id is not null;
create index if not exists cierres_filas_dni on cierres_filas ((datos->>'dni')) where tabla = 'miembros';
create index if not exists cierres_filas_mp on cierres_filas ((datos->>'mp_payment_id')) where tabla = 'pagos';

-- Sin políticas: solo el servidor (service role) puede leer o escribir.
alter table cierres enable row level security;
alter table cierres_filas enable row level security;
revoke all on cierres, cierres_filas from anon, authenticated;
grant select, insert, update, delete on cierres, cierres_filas to service_role;

-- Respaldo ZIP de cada cierre.
insert into storage.buckets (id, name, public)
values ('cierres', 'cierres', false)
on conflict (id) do nothing;

-- =========================================================
-- CERRAR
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
    push_suscripciones, fechas_importantes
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
    'bitacora_premios', 'bitacora_favoritos', 'push_suscripciones'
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
  -- Arrastra en cascada cargos, pagos, perfiles, Bitácora y notificaciones.
  delete from miembros where id is not null;
  delete from familias where id is not null;
  delete from productos where id is not null;

  return v_cierre;
end;
$$;

-- =========================================================
-- DEVOLVER FILAS DEL ARCHIVO A SU TABLA
-- =========================================================

create or replace function restaurar_filas(
  p_cierre uuid,
  p_tabla text,
  p_miembro uuid default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_filtro text := '';
begin
  -- El progreso de una pregunta que ya no existe en la Bitácora no se puede
  -- devolver; el resto de las filas entra tal como estaba.
  if p_tabla in ('bitacora_intentos', 'bitacora_resultados') then
    v_filtro := ' and exists (select 1 from bitacora_preguntas p
                   where p.id = (f.datos->>''pregunta_id'')::uuid)';
  elsif p_tabla = 'bitacora_favoritos' then
    v_filtro := ' and exists (select 1 from bitacora_tarjetas t
                   where t.id = (f.datos->>''tarjeta_id'')::uuid)';
  end if;

  execute format(
    'insert into %I
     select r.* from cierres_filas f
     cross join lateral jsonb_populate_record(null::%I, f.datos) r
     where f.cierre_id = $1 and f.tabla = %L
       and ($2 is null or f.miembro_id = $2)' || v_filtro || '
     on conflict do nothing',
    p_tabla, p_tabla, p_tabla
  ) using p_cierre, p_miembro;
end;
$$;

-- =========================================================
-- DESHACER EL ÚLTIMO CIERRE
-- =========================================================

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
    'fechas_importantes'
  ] loop
    perform restaurar_filas(p_cierre, v_tabla);
  end loop;

  -- Lo archivado volvió a sus tablas.
  delete from cierres_filas where cierre_id = p_cierre;
  update cierres set revertido_at = now() where id = p_cierre;
end;
$$;

-- =========================================================
-- VOLVER A DAR DE ALTA A ALGUIEN ARCHIVADO
-- =========================================================

-- Si el DNI está en el archivo, lo da de alta con el mismo id y el mismo
-- usuario de acceso (conserva la contraseña) y le devuelve su perfil, su
-- progreso de la Bitácora y sus notificaciones. Si no está, devuelve null.
create or replace function recuperar_miembro(
  p_dni text,
  p_nombre text,
  p_apellido text,
  p_rama uuid,
  p_nacimiento date,
  p_familia uuid,
  p_orden int
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_archivado record;
  v_usuario uuid;
  v_tabla text;
begin
  select f.cierre_id, f.miembro_id, f.datos into v_archivado
  from cierres_filas f
  join cierres c on c.id = f.cierre_id
  where f.tabla = 'miembros'
    and f.datos->>'dni' = p_dni
    and not exists (select 1 from miembros m where m.id = f.miembro_id)
  order by c.cerrado_at desc
  limit 1;

  if not found then
    return null;
  end if;

  select id into v_usuario from auth.users
  where id = (v_archivado.datos->>'auth_user_id')::uuid;

  insert into miembros (
    id, nombre, apellido, dni, rama_id, activo, auth_user_id,
    familia_id, orden_familia, fecha_nacimiento
  ) values (
    v_archivado.miembro_id, p_nombre, p_apellido, p_dni, p_rama, true, v_usuario,
    p_familia, p_orden, p_nacimiento
  );

  foreach v_tabla in array array[
    'perfiles', 'bitacora_intentos', 'bitacora_resultados', 'bitacora_premios',
    'bitacora_favoritos', 'push_suscripciones'
  ] loop
    perform restaurar_filas(v_archivado.cierre_id, v_tabla, v_archivado.miembro_id);
  end loop;

  return jsonb_build_object('id', v_archivado.miembro_id, 'auth_user_id', v_usuario);
end;
$$;

revoke all on function
  cerrar_anio(text, uuid, date, text),
  restaurar_filas(uuid, text, uuid),
  revertir_cierre(uuid),
  recuperar_miembro(text, text, text, uuid, date, uuid, int)
from public, anon, authenticated;

grant execute on function
  cerrar_anio(text, uuid, date, text),
  restaurar_filas(uuid, text, uuid),
  revertir_cierre(uuid),
  recuperar_miembro(text, text, text, uuid, date, uuid, int)
to service_role;
