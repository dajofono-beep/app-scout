-- Bitácora de SanMa (parte 2 de 2): reglas de los desafíos, corrección,
-- puntaje y premios. Requiere la 040. Solo agrega funciones y disparadores
-- sobre las tablas nuevas. Ejecutar completa en Supabase > SQL Editor.
--
-- Reglas:
--   * 10 puntos por acertar en el primer intento y 5 en un reintento. No se
--     resta. Máximo 30 por tarjeta.
--   * Se reintenta desde el día siguiente (hora de Argentina). Al errar no se
--     muestra la respuesta correcta ni la explicación.
--   * Total de cada participante: 30 por cada tarjeta visible con desafío,
--     más las que ya respondió y después se ocultaron.
--   * El premio de una categoría se gana al completar todos sus desafíos
--     visibles, y se conserva.

begin;

create or replace function bitacora_hoy()
returns date
language sql
stable
as $$
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date;
$$;

-- 'sin': no tiene preguntas. 'listo': tres preguntas completas, cada una con
-- tres respuestas distintas, la correcta y su explicación. Si no,
-- 'incompleto'. Para las familias solo existe el desafío 'listo'.
create or replace function bitacora_estado_desafio(p_tarjeta uuid)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when not exists (select 1 from bitacora_preguntas where tarjeta_id = p_tarjeta) then 'sin'
    when (
      select count(*)
      from bitacora_preguntas p
      join bitacora_claves k on k.pregunta_id = p.id
      where p.tarjeta_id = p_tarjeta
        and btrim(p.enunciado) <> ''
        and k.opcion_correcta is not null
        and btrim(k.explicacion) <> ''
        and (
          select count(distinct lower(btrim(o.texto)))
          from bitacora_opciones o
          where o.pregunta_id = p.id and btrim(o.texto) <> ''
        ) = 3
    ) = 3 then 'listo'
    else 'incompleto'
  end;
$$;

-- ---------------------------------------------------------
-- Protecciones
-- ---------------------------------------------------------
-- Se comprueba al terminar la operación completa, para que guardar un
-- desafío en varios pasos dentro de una misma transacción no falle a mitad.
create or replace function bitacora_validar_desafio()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  -- La fila anterior y la nueva: si algo se mueve de una tarjeta a otra,
  -- se revisan las dos.
  v_filas jsonb[] := '{}';
  v_fila jsonb;
  v_tarjeta uuid;
  v_visible boolean;
  v_estado text;
begin
  if tg_op <> 'INSERT' then
    v_filas := array_append(v_filas, to_jsonb(old));
  end if;
  if tg_op <> 'DELETE' then
    v_filas := array_append(v_filas, to_jsonb(new));
  end if;

  foreach v_fila in array v_filas loop
    v_tarjeta := null;
    if tg_table_name = 'bitacora_tarjetas' then
      v_tarjeta := (v_fila ->> 'id')::uuid;
    elsif tg_table_name = 'bitacora_preguntas' then
      v_tarjeta := (v_fila ->> 'tarjeta_id')::uuid;
    else
      select tarjeta_id into v_tarjeta
      from bitacora_preguntas
      where id = (v_fila ->> 'pregunta_id')::uuid;
    end if;

    select visible into v_visible from bitacora_tarjetas where id = v_tarjeta;
    if not found then
      continue; -- La tarjeta o la pregunta se están eliminando completas.
    end if;

    v_estado := bitacora_estado_desafio(v_tarjeta);

    if v_estado <> 'listo' and exists (select 1 from bitacora_intentos where tarjeta_id = v_tarjeta) then
      raise exception 'Esta tarjeta ya tiene respuestas: su desafío no se puede eliminar ni dejar incompleto'
        using errcode = 'check_violation';
    end if;

    if v_visible and v_estado = 'incompleto' then
      raise exception 'No se puede mostrar una tarjeta con el desafío incompleto'
        using errcode = 'check_violation';
    end if;
  end loop;

  return null;
end;
$$;

drop trigger if exists bitacora_tarjetas_validar on bitacora_tarjetas;
create constraint trigger bitacora_tarjetas_validar
  after insert or update on bitacora_tarjetas
  deferrable initially deferred
  for each row execute function bitacora_validar_desafio();

drop trigger if exists bitacora_preguntas_validar on bitacora_preguntas;
create constraint trigger bitacora_preguntas_validar
  after insert or update or delete on bitacora_preguntas
  deferrable initially deferred
  for each row execute function bitacora_validar_desafio();

drop trigger if exists bitacora_opciones_validar on bitacora_opciones;
create constraint trigger bitacora_opciones_validar
  after insert or update or delete on bitacora_opciones
  deferrable initially deferred
  for each row execute function bitacora_validar_desafio();

drop trigger if exists bitacora_claves_validar on bitacora_claves;
create constraint trigger bitacora_claves_validar
  after insert or update or delete on bitacora_claves
  deferrable initially deferred
  for each row execute function bitacora_validar_desafio();

-- Con respuestas, la correcta solo se cambia con "Corregir y recalcular".
create or replace function bitacora_proteger_clave()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if exists (select 1 from bitacora_intentos where pregunta_id = old.pregunta_id) then
    if tg_op = 'DELETE' then
      raise exception 'Esta pregunta ya tiene respuestas: no se puede eliminar'
        using errcode = 'check_violation';
    end if;
    if new.pregunta_id <> old.pregunta_id
       or (new.opcion_correcta is distinct from old.opcion_correcta
           and coalesce(current_setting('bitacora.recalculo', true), '') <> 'si') then
      raise exception 'La pregunta ya tiene respuestas: para cambiar la correcta usá Corregir y recalcular'
        using errcode = 'check_violation';
    end if;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists bitacora_claves_proteger on bitacora_claves;
create trigger bitacora_claves_proteger
  before update or delete on bitacora_claves
  for each row execute function bitacora_proteger_clave();

-- Una tarjeta con respuestas se puede ocultar, pero no eliminar. Además, al
-- guardar se anota la fecha y, si cambió el PDF, sube su versión.
create or replace function bitacora_cuidar_tarjeta()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    if exists (select 1 from bitacora_intentos where tarjeta_id = old.id) then
      raise exception 'Esta tarjeta ya tiene respuestas: se puede ocultar, pero no eliminar'
        using errcode = 'check_violation';
    end if;
    return old;
  end if;
  new.updated_at := now();
  if new.pdf_ruta is distinct from old.pdf_ruta then
    new.pdf_version := old.pdf_version + 1;
  end if;
  return new;
end;
$$;

drop trigger if exists bitacora_tarjetas_cuidar on bitacora_tarjetas;
create trigger bitacora_tarjetas_cuidar
  before update or delete on bitacora_tarjetas
  for each row execute function bitacora_cuidar_tarjeta();

-- ---------------------------------------------------------
-- Premios por categoría
-- ---------------------------------------------------------
-- Otorga los que correspondan y devuelve solo los nuevos.
create or replace function bitacora_otorgar_premios(p_miembro uuid)
returns text[]
language sql
volatile
security definer
set search_path = public, pg_temp
as $$
  with avance as (
    select
      t.categoria,
      (select count(*) from bitacora_resultados r
        where r.miembro_id = p_miembro and r.tarjeta_id = t.id) = 3 as completa
    from bitacora_tarjetas t
    where t.visible and bitacora_estado_desafio(t.id) = 'listo'
  ),
  nuevos as (
    insert into bitacora_premios (miembro_id, categoria)
    select p_miembro, categoria from avance group by categoria having bool_and(completa)
    on conflict (miembro_id, categoria) do nothing
    returning categoria
  )
  select coalesce(array_agg(categoria), '{}') from nuevos;
$$;

-- ---------------------------------------------------------
-- Familias: ver un desafío
-- ---------------------------------------------------------
-- Nunca entrega la correcta ni la explicación de una pregunta sin resolver.
-- Las respuestas llegan mezcladas.
create or replace function bitacora_desafio(p_tarjeta uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_miembro uuid := bitacora_participante();
  v_hoy date := bitacora_hoy();
  v_preguntas jsonb;
begin
  if v_miembro is null or not bitacora_activa()
     or not exists (select 1 from bitacora_tarjetas where id = p_tarjeta and visible)
     or bitacora_estado_desafio(p_tarjeta) <> 'listo' then
    return jsonb_build_object('estado', 'no_disponible');
  end if;

  with preguntas as (
    select
      p.id,
      p.orden,
      p.enunciado,
      r.puntos,
      k.opcion_correcta,
      k.explicacion,
      case
        when r.puntos is not null then 'resuelta'
        when exists (select 1 from bitacora_intentos i
                     where i.miembro_id = v_miembro and i.pregunta_id = p.id and i.dia >= v_hoy) then 'manana'
        when exists (select 1 from bitacora_intentos i
                     where i.miembro_id = v_miembro and i.pregunta_id = p.id) then 'reintento'
        else 'pendiente'
      end as estado
    from bitacora_preguntas p
    join bitacora_claves k on k.pregunta_id = p.id
    left join bitacora_resultados r on r.pregunta_id = p.id and r.miembro_id = v_miembro
    where p.tarjeta_id = p_tarjeta
  )
  select jsonb_agg(
    jsonb_build_object('id', q.id, 'orden', q.orden, 'enunciado', q.enunciado, 'estado', q.estado)
    || case
         when q.estado = 'resuelta' then jsonb_build_object(
           'puntos', q.puntos,
           'respuesta', (select texto from bitacora_opciones where id = q.opcion_correcta),
           'explicacion', q.explicacion)
         when q.estado in ('pendiente', 'reintento') then jsonb_build_object(
           'opciones', (select jsonb_agg(jsonb_build_object('id', o.id, 'texto', o.texto) order by random())
                        from bitacora_opciones o where o.pregunta_id = q.id))
         else '{}'::jsonb
       end
    order by q.orden)
  into v_preguntas
  from preguntas q;

  return jsonb_build_object('estado', 'ok', 'preguntas', v_preguntas);
end;
$$;

-- ---------------------------------------------------------
-- Familias: responder (única forma de sumar puntos)
-- ---------------------------------------------------------
-- Estados: 'correcta', 'incorrecta', 'manana', 'ya_resuelta', 'no_disponible'.
-- Repetir el mismo envío el mismo día (doble toque o mala señal) devuelve el
-- mismo resultado sin sumar de nuevo.
create or replace function bitacora_responder(p_pregunta uuid, p_opcion uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_miembro uuid := bitacora_participante();
  v_hoy date := bitacora_hoy();
  v_tarjeta uuid;
  v_correcta uuid;
  v_explicacion text;
  v_de_hoy record;
  v_puntos smallint;
  v_numero integer;
  v_acierta boolean;
  v_premios text[];
begin
  if v_miembro is null then
    raise exception 'Solo un miembro del Grupo puede responder' using errcode = 'insufficient_privilege';
  end if;

  select p.tarjeta_id into v_tarjeta
  from bitacora_preguntas p
  join bitacora_tarjetas t on t.id = p.tarjeta_id
  where p.id = p_pregunta and t.visible;

  if v_tarjeta is null or not bitacora_activa()
     or bitacora_estado_desafio(v_tarjeta) <> 'listo'
     or not exists (select 1 from bitacora_opciones where id = p_opcion and pregunta_id = p_pregunta) then
    return jsonb_build_object('estado', 'no_disponible');
  end if;

  -- Dos envíos simultáneos del mismo participante se atienden de a uno.
  perform pg_advisory_xact_lock(hashtextextended(v_miembro::text || ':' || p_pregunta::text, 0));

  -- "for share" hace esperar a una corrección de clave en curso.
  select opcion_correcta, explicacion into v_correcta, v_explicacion
  from bitacora_claves where pregunta_id = p_pregunta for share;

  select opcion_id, correcta into v_de_hoy
  from bitacora_intentos
  where miembro_id = v_miembro and pregunta_id = p_pregunta and dia >= v_hoy
  order by dia desc limit 1;

  select puntos into v_puntos
  from bitacora_resultados where miembro_id = v_miembro and pregunta_id = p_pregunta;

  if v_puntos is not null then
    if v_de_hoy.opcion_id = p_opcion and v_de_hoy.correcta then
      return jsonb_build_object('estado', 'correcta', 'puntos', v_puntos,
        'explicacion', v_explicacion, 'premios_nuevos', '[]'::jsonb);
    end if;
    return jsonb_build_object('estado', 'ya_resuelta');
  end if;

  if v_de_hoy.opcion_id is not null then
    if v_de_hoy.opcion_id = p_opcion then
      return jsonb_build_object('estado', 'incorrecta');
    end if;
    return jsonb_build_object('estado', 'manana');
  end if;

  select count(*) + 1 into v_numero
  from bitacora_intentos where miembro_id = v_miembro and pregunta_id = p_pregunta;

  v_acierta := coalesce(p_opcion = v_correcta, false);

  insert into bitacora_intentos (miembro_id, tarjeta_id, pregunta_id, opcion_id, numero, dia, correcta)
  values (v_miembro, v_tarjeta, p_pregunta, p_opcion, v_numero, v_hoy, v_acierta);

  if not v_acierta then
    return jsonb_build_object('estado', 'incorrecta');
  end if;

  v_puntos := case when v_numero = 1 then 10 else 5 end;
  insert into bitacora_resultados (miembro_id, tarjeta_id, pregunta_id, puntos)
  values (v_miembro, v_tarjeta, p_pregunta, v_puntos);

  v_premios := bitacora_otorgar_premios(v_miembro);

  return jsonb_build_object('estado', 'correcta', 'puntos', v_puntos,
    'explicacion', v_explicacion, 'premios_nuevos', to_jsonb(v_premios));
end;
$$;

-- ---------------------------------------------------------
-- Familias: puntaje propio (El desafío del libertador y la franja)
-- ---------------------------------------------------------
create or replace function bitacora_mi_puntaje()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_miembro uuid := bitacora_participante();
  v_hoy date := bitacora_hoy();
  v_resultado jsonb;
begin
  if v_miembro is null or not bitacora_activa() then
    return jsonb_build_object('activa', false);
  end if;

  -- Por si una categoría quedó completa al ocultarse una tarjeta.
  perform bitacora_otorgar_premios(v_miembro);

  with cuentan as (
    select t.id, t.categoria, t.visible
    from bitacora_tarjetas t
    where bitacora_estado_desafio(t.id) = 'listo'
      and (t.visible or exists (
        select 1 from bitacora_intentos i where i.miembro_id = v_miembro and i.tarjeta_id = t.id))
  ),
  por_pregunta as (
    select
      c.id as tarjeta_id,
      r.puntos,
      count(i.id) as intentos,
      coalesce(bool_or(i.dia >= v_hoy), false) as respondida_hoy
    from cuentan c
    join bitacora_preguntas p on p.tarjeta_id = c.id
    left join bitacora_resultados r on r.pregunta_id = p.id and r.miembro_id = v_miembro
    left join bitacora_intentos i on i.pregunta_id = p.id and i.miembro_id = v_miembro
    group by c.id, p.id, r.puntos
  ),
  por_tarjeta as (
    select
      c.id,
      c.categoria,
      c.visible,
      coalesce(sum(q.puntos), 0)::int as puntos,
      count(*) filter (where q.puntos is not null)::int as resueltas,
      count(*) filter (where q.puntos is null and q.intentos = 0)::int as sin_responder,
      count(*) filter (where q.puntos is null and q.intentos > 0 and not q.respondida_hoy)::int as para_reintentar,
      count(*) filter (where q.puntos is null and q.respondida_hoy)::int as para_manana,
      bool_or(q.intentos > 0) as empezada
    from cuentan c
    join por_pregunta q on q.tarjeta_id = c.id
    group by c.id, c.categoria, c.visible
  )
  select jsonb_build_object(
    'activa', true,
    'puntos', coalesce(sum(puntos), 0),
    'total', count(*) * 30,
    'respondio', coalesce(bool_or(empezada), false),
    'tarjetas', coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'categoria', categoria, 'puntos', puntos, 'resueltas', resueltas,
        'sin_responder', sin_responder, 'para_reintentar', para_reintentar,
        'para_manana', para_manana)) filter (where visible), '[]'::jsonb),
    'premios', coalesce((
        select jsonb_agg(categoria order by obtenido_at)
        from bitacora_premios where miembro_id = v_miembro), '[]'::jsonb)
  )
  into v_resultado
  from por_tarjeta;

  return v_resultado;
end;
$$;

-- Registro: puntos sumados por tarjeta y por día.
create or replace function bitacora_mi_registro()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_miembro uuid := bitacora_participante();
begin
  if v_miembro is null or not bitacora_activa() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'tarjeta_id', f.tarjeta_id, 'titulo', f.titulo, 'visible', f.visible,
      'dia', f.dia, 'puntos', f.puntos) order by f.ultimo desc)
    from (
      select
        t.id as tarjeta_id,
        t.titulo,
        t.visible,
        (r.created_at at time zone 'America/Argentina/Buenos_Aires')::date as dia,
        sum(r.puntos)::int as puntos,
        max(r.created_at) as ultimo
      from bitacora_resultados r
      join bitacora_tarjetas t on t.id = r.tarjeta_id
      where r.miembro_id = v_miembro
      group by t.id, t.titulo, t.visible, 4
      order by max(r.created_at) desc
      limit 100
    ) f
  ), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------
-- Administración: corregir una clave mal cargada
-- ---------------------------------------------------------
-- Cuántos participantes ganarían puntos, y cuántos en total, sin cambiar nada.
create or replace function bitacora_vista_previa_correccion(p_pregunta uuid, p_opcion uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_resultado jsonb;
begin
  if not es_administrador() then
    raise exception 'Solo un administrador puede corregir un desafío' using errcode = 'insufficient_privilege';
  end if;

  with elegida as (
    select miembro_id, max(case when numero = 1 then 10 else 5 end) as merece
    from bitacora_intentos
    where pregunta_id = p_pregunta and opcion_id = p_opcion
    group by miembro_id
  )
  select jsonb_build_object(
    'participantes', count(*),
    'puntos', coalesce(sum(e.merece - coalesce(r.puntos, 0)), 0))
  into v_resultado
  from elegida e
  left join bitacora_resultados r on r.miembro_id = e.miembro_id and r.pregunta_id = p_pregunta
  where e.merece > coalesce(r.puntos, 0);

  return v_resultado;
end;
$$;

-- Cambia la correcta y suma lo que corresponda a quienes la habían elegido.
-- No quita puntos a nadie ni supera 10 por pregunta.
create or replace function bitacora_corregir_clave(p_pregunta uuid, p_opcion uuid, p_explicacion text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_resumen jsonb;
  v_miembro uuid;
begin
  if not es_administrador() then
    raise exception 'Solo un administrador puede corregir un desafío' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from bitacora_opciones where id = p_opcion and pregunta_id = p_pregunta) then
    raise exception 'Esa respuesta no es de esta pregunta' using errcode = 'check_violation';
  end if;

  perform 1 from bitacora_claves where pregunta_id = p_pregunta for update;
  if not found then
    raise exception 'La pregunta todavía no tiene una respuesta correcta cargada' using errcode = 'check_violation';
  end if;

  v_resumen := bitacora_vista_previa_correccion(p_pregunta, p_opcion);

  perform set_config('bitacora.recalculo', 'si', true);
  update bitacora_claves
  set opcion_correcta = p_opcion,
      explicacion = coalesce(nullif(btrim(p_explicacion), ''), explicacion)
  where pregunta_id = p_pregunta;
  perform set_config('bitacora.recalculo', '', true);

  for v_miembro in
    insert into bitacora_resultados (miembro_id, tarjeta_id, pregunta_id, puntos)
    select miembro_id, tarjeta_id, p_pregunta, max(case when numero = 1 then 10 else 5 end)
    from bitacora_intentos
    where pregunta_id = p_pregunta and opcion_id = p_opcion
    group by miembro_id, tarjeta_id
    on conflict (miembro_id, pregunta_id) do update
      set puntos = excluded.puntos
      where excluded.puntos > bitacora_resultados.puntos
    returning miembro_id
  loop
    perform bitacora_otorgar_premios(v_miembro);
  end loop;

  return v_resumen;
end;
$$;

-- ---------------------------------------------------------
-- Permisos de las funciones
-- ---------------------------------------------------------
revoke all on function
  bitacora_hoy(),
  bitacora_estado_desafio(uuid),
  bitacora_validar_desafio(),
  bitacora_proteger_clave(),
  bitacora_cuidar_tarjeta(),
  bitacora_otorgar_premios(uuid),
  bitacora_desafio(uuid),
  bitacora_responder(uuid, uuid),
  bitacora_mi_puntaje(),
  bitacora_mi_registro(),
  bitacora_vista_previa_correccion(uuid, uuid),
  bitacora_corregir_clave(uuid, uuid, text)
from public, anon, authenticated;

-- Las internas (estado, premios y disparadores) no se pueden llamar desde la
-- app. Las de Administración comprueban el rol adentro.
grant execute on function
  bitacora_desafio(uuid),
  bitacora_responder(uuid, uuid),
  bitacora_mi_puntaje(),
  bitacora_mi_registro(),
  bitacora_vista_previa_correccion(uuid, uuid),
  bitacora_corregir_clave(uuid, uuid, text)
to authenticated, service_role;

grant execute on function bitacora_hoy(), bitacora_estado_desafio(uuid) to service_role;

commit;
