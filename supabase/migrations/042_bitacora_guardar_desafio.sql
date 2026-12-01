-- Bitácora de SanMa: guardar el desafío completo de una tarjeta en una sola
-- operación. Requiere la 040 y la 041. Solo agrega una función. Ejecutar
-- completa en Supabase > SQL Editor.
--
-- Por qué hace falta: la base rechaza que una tarjeta visible, o con
-- respuestas, tenga el desafío incompleto. Si el panel guardara pregunta por
-- pregunta, cada paso intermedio sería rechazado. Acá todo ocurre en una misma
-- transacción y las reglas se comprueban al final.
--
-- Cada pregunta se identifica por su número (1 a 3) y cada respuesta por su
-- posición (0 a 2), así que al volver a guardar se actualizan las mismas filas
-- y no cambian los identificadores que ya usan las respuestas de las familias.
-- Las preguntas que no vengan se eliminan (la base lo impide si ya tienen
-- respuestas). La respuesta correcta de una pregunta con respuestas no se
-- puede cambiar por acá: para eso está "Corregir y recalcular".
--
-- Forma del pedido:
--   [ { "orden": 1, "enunciado": "...", "explicacion": "...",
--       "correcta": 0,                       -- 0, 1, 2 o null
--       "opciones": ["...", "...", "..."] }, ... ]    -- hasta 3 preguntas

begin;

create or replace function bitacora_guardar_desafio(p_tarjeta uuid, p_preguntas jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_pregunta jsonb;
  v_orden integer;
  v_ordenes integer[] := '{}';
  v_pregunta_id uuid;
  v_opcion_id uuid;
  v_opciones uuid[] := '{}';
  v_correcta uuid;
  v_i integer;
begin
  if not es_administrador() then
    raise exception 'Solo un administrador puede guardar un desafío' using errcode = 'insufficient_privilege';
  end if;

  -- Bloquea la tarjeta: dos guardados a la vez se atienden de a uno.
  perform 1 from bitacora_tarjetas where id = p_tarjeta for update;
  if not found then
    raise exception 'La tarjeta ya no existe' using errcode = 'check_violation';
  end if;

  if jsonb_typeof(p_preguntas) is distinct from 'array' then
    raise exception 'Los datos del desafío no son válidos' using errcode = 'check_violation';
  end if;
  if jsonb_array_length(p_preguntas) > 3 then
    raise exception 'Un desafío tiene hasta tres preguntas' using errcode = 'check_violation';
  end if;

  for v_pregunta in select value from jsonb_array_elements(p_preguntas) loop
    -- "is distinct from" también rechaza lo que falta (un dato ausente no es
    -- "distinto" para un "<>" común: daría nulo y la condición no fallaría).
    if jsonb_typeof(v_pregunta) is distinct from 'object'
       or jsonb_typeof(v_pregunta -> 'orden') is distinct from 'number'
       or jsonb_typeof(v_pregunta -> 'enunciado') is distinct from 'string'
       or jsonb_typeof(v_pregunta -> 'explicacion') is distinct from 'string'
       or jsonb_typeof(v_pregunta -> 'opciones') is distinct from 'array' then
      raise exception 'Los datos del desafío no son válidos' using errcode = 'check_violation';
    end if;
    if jsonb_array_length(v_pregunta -> 'opciones') <> 3 then
      raise exception 'Cada pregunta necesita tres respuestas' using errcode = 'check_violation';
    end if;

    v_orden := (v_pregunta ->> 'orden')::numeric::integer;
    if (v_pregunta ->> 'orden')::numeric <> v_orden or v_orden not between 1 and 3 or v_orden = any (v_ordenes) then
      raise exception 'La numeración de las preguntas no es válida' using errcode = 'check_violation';
    end if;
    v_ordenes := v_ordenes || v_orden;

    if char_length(btrim(v_pregunta ->> 'enunciado')) > 200 then
      raise exception 'El enunciado de la pregunta % admite hasta 200 caracteres', v_orden using errcode = 'check_violation';
    end if;
    if char_length(btrim(v_pregunta ->> 'explicacion')) > 300 then
      raise exception 'La explicación de la pregunta % admite hasta 300 caracteres', v_orden using errcode = 'check_violation';
    end if;

    -- La correcta es la posición de la respuesta (0, 1 o 2) o null si todavía no se eligió.
    if jsonb_typeof(v_pregunta -> 'correcta') is distinct from 'null'
       and jsonb_typeof(v_pregunta -> 'correcta') is distinct from 'number' then
      raise exception 'La respuesta correcta de la pregunta % no es válida', v_orden using errcode = 'check_violation';
    end if;
    if jsonb_typeof(v_pregunta -> 'correcta') = 'number' then
      if (v_pregunta ->> 'correcta')::numeric not in (0, 1, 2) then
        raise exception 'La respuesta correcta de la pregunta % no es válida', v_orden using errcode = 'check_violation';
      end if;
    end if;

    insert into bitacora_preguntas (tarjeta_id, orden, enunciado)
    values (p_tarjeta, v_orden, btrim(v_pregunta ->> 'enunciado'))
    on conflict (tarjeta_id, orden) do update set enunciado = excluded.enunciado
    returning id into v_pregunta_id;

    for v_i in 0..2 loop
      if jsonb_typeof(v_pregunta -> 'opciones' -> v_i) is distinct from 'string' then
        raise exception 'Los datos del desafío no son válidos' using errcode = 'check_violation';
      end if;
      if char_length(btrim(v_pregunta -> 'opciones' ->> v_i)) > 120 then
        raise exception 'Cada respuesta de la pregunta % admite hasta 120 caracteres', v_orden using errcode = 'check_violation';
      end if;
      insert into bitacora_opciones (pregunta_id, orden, texto)
      values (v_pregunta_id, v_i + 1, btrim(v_pregunta -> 'opciones' ->> v_i))
      on conflict (pregunta_id, orden) do update set texto = excluded.texto
      returning id into v_opcion_id;
      v_opciones[v_i + 1] := v_opcion_id;
    end loop;

    v_correcta := case
      when jsonb_typeof(v_pregunta -> 'correcta') = 'number' then v_opciones[(v_pregunta ->> 'correcta')::numeric::integer + 1]
      else null
    end;

    -- Si la pregunta ya tiene respuestas y cambia la correcta, el disparador de
    -- la 041 lo rechaza y explica que hay que usar "Corregir y recalcular".
    insert into bitacora_claves (pregunta_id, opcion_correcta, explicacion)
    values (v_pregunta_id, v_correcta, btrim(v_pregunta ->> 'explicacion'))
    on conflict (pregunta_id) do update
      set opcion_correcta = excluded.opcion_correcta, explicacion = excluded.explicacion;
  end loop;

  -- Lo que no vino se elimina. Con ninguna pregunta, se vacía el desafío.
  delete from bitacora_preguntas where tarjeta_id = p_tarjeta and orden <> all (v_ordenes);

  return jsonb_build_object('estado', bitacora_estado_desafio(p_tarjeta));
end;
$$;

revoke all on function bitacora_guardar_desafio(uuid, jsonb) from public, anon, authenticated;
grant execute on function bitacora_guardar_desafio(uuid, jsonb) to authenticated, service_role;

commit;
