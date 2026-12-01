-- Bitácora de SanMa (parte 1 de 2): tablas, permisos, interruptor y
-- depósitos de archivos. Solo agrega: no cambia ni borra datos existentes.
-- La sección queda apagada. Ejecutar completa en Supabase > SQL Editor y
-- después la 041.
--
-- Criterio de acceso:
--   * Sin sesión no se lee nada.
--   * Haber iniciado sesión NO alcanza: hay que ser un miembro activo. Así
--     una cuenta que no sea de un miembro no ve nada de la sección.
--   * Los miembros ven solo tarjetas visibles y con la sección activada.
--   * Preguntas, opciones y claves solo las leen los administradores. Las
--     familias las reciben por las funciones de la 041.
--   * Intentos, puntos y premios no los escribe nadie desde la app: solo las
--     funciones de la 041.

begin;

-- ---------------------------------------------------------
-- Interruptor de la sección
-- ---------------------------------------------------------
alter table configuracion
  add column if not exists bitacora_visible boolean not null default false;

-- ---------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------
create table if not exists bitacora_tarjetas (
  id uuid primary key default gen_random_uuid(),
  categoria text not null
    check (categoria in ('equipamiento', 'tecnicas', 'seguridad', 'espiritu')),
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  descripcion text not null default '' check (char_length(descripcion) <= 300),
  etiquetas text[] not null default '{}',
  destacada boolean not null default false,
  visible boolean not null default false,
  compartible boolean not null default true,
  pdf_ruta text not null unique,
  pdf_bytes integer not null check (pdf_bytes between 1 and 10485760),
  pdf_paginas smallint not null check (pdf_paginas between 1 and 100),
  -- Sube sola cuando cambia el archivo: le avisa al celular que lo vuelva a pedir.
  pdf_version integer not null default 1,
  portada_ruta text,
  texto_busqueda text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Las tablas del desafío admiten borradores incompletos. Que una tarjeta
-- visible o ya respondida esté completa lo controla la 041.
create table if not exists bitacora_preguntas (
  id uuid primary key default gen_random_uuid(),
  tarjeta_id uuid not null references bitacora_tarjetas(id) on delete cascade,
  orden smallint not null check (orden between 1 and 3),
  enunciado text not null default '',
  unique (tarjeta_id, orden),
  unique (tarjeta_id, id)
);

-- Cada respuesta tiene su identificador aleatorio. "orden" es el del
-- formulario del administrador y las familias nunca lo reciben.
create table if not exists bitacora_opciones (
  id uuid primary key default gen_random_uuid(),
  pregunta_id uuid not null references bitacora_preguntas(id) on delete cascade,
  orden smallint not null check (orden between 1 and 3),
  texto text not null default '',
  unique (pregunta_id, orden),
  unique (pregunta_id, id)
);

create table if not exists bitacora_claves (
  pregunta_id uuid primary key references bitacora_preguntas(id) on delete cascade,
  opcion_correcta uuid,
  explicacion text not null default '',
  foreign key (pregunta_id, opcion_correcta) references bitacora_opciones (pregunta_id, id)
);

-- Qué respondió cada participante. Sus claves foráneas (sin "cascade")
-- impiden borrar una tarjeta, pregunta u opción que ya tenga respuestas.
create table if not exists bitacora_intentos (
  id uuid primary key default gen_random_uuid(),
  miembro_id uuid not null references miembros(id) on delete cascade,
  tarjeta_id uuid not null references bitacora_tarjetas(id),
  pregunta_id uuid not null,
  opcion_id uuid not null,
  numero smallint not null check (numero >= 1),
  -- Día en hora de Argentina: el reintento es desde el día siguiente.
  dia date not null,
  correcta boolean not null,
  created_at timestamptz not null default now(),
  foreign key (tarjeta_id, pregunta_id) references bitacora_preguntas (tarjeta_id, id),
  foreign key (pregunta_id, opcion_id) references bitacora_opciones (pregunta_id, id),
  unique (miembro_id, pregunta_id, numero),
  unique (miembro_id, pregunta_id, dia)
);

-- Puntos: una sola fila por participante y pregunta, así que no se pueden
-- sumar dos veces.
create table if not exists bitacora_resultados (
  miembro_id uuid not null references miembros(id) on delete cascade,
  tarjeta_id uuid not null,
  pregunta_id uuid not null,
  puntos smallint not null check (puntos in (5, 10)),
  created_at timestamptz not null default now(),
  primary key (miembro_id, pregunta_id),
  foreign key (tarjeta_id, pregunta_id) references bitacora_preguntas (tarjeta_id, id)
);

-- Premio por categoría completa. Una vez obtenido se conserva.
create table if not exists bitacora_premios (
  miembro_id uuid not null references miembros(id) on delete cascade,
  categoria text not null
    check (categoria in ('equipamiento', 'tecnicas', 'seguridad', 'espiritu')),
  obtenido_at timestamptz not null default now(),
  primary key (miembro_id, categoria)
);

create table if not exists bitacora_favoritos (
  miembro_id uuid not null references miembros(id) on delete cascade,
  tarjeta_id uuid not null references bitacora_tarjetas(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (miembro_id, tarjeta_id)
);

create index if not exists bitacora_tarjetas_categoria_idx
  on bitacora_tarjetas (categoria, destacada desc, created_at desc);
create index if not exists bitacora_intentos_tarjeta_idx on bitacora_intentos (tarjeta_id);
create index if not exists bitacora_intentos_pregunta_idx on bitacora_intentos (pregunta_id);
create index if not exists bitacora_resultados_tarjeta_idx on bitacora_resultados (tarjeta_id);
create index if not exists bitacora_favoritos_tarjeta_idx on bitacora_favoritos (tarjeta_id);

-- ---------------------------------------------------------
-- Quién puede leer
-- ---------------------------------------------------------
-- El miembro activo que inició sesión, o null.
create or replace function bitacora_participante()
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select id from miembros where auth_user_id = auth.uid() and activo;
$$;

create or replace function bitacora_activa()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select bitacora_visible from configuracion where id = 1), false);
$$;

create or replace function bitacora_puede_leer()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select bitacora_activa() and bitacora_participante() is not null;
$$;

-- En esta base las funciones y tablas nuevas reciben permisos automáticos,
-- también para quien no inició sesión: se quitan y se dan solo los necesarios.
revoke all on function bitacora_participante() from public, anon, authenticated;
revoke all on function bitacora_activa() from public, anon, authenticated;
revoke all on function bitacora_puede_leer() from public, anon, authenticated;
grant execute on function bitacora_participante() to authenticated, service_role;
grant execute on function bitacora_activa() to authenticated, service_role;
grant execute on function bitacora_puede_leer() to authenticated, service_role;

-- ---------------------------------------------------------
-- Permisos y RLS
-- ---------------------------------------------------------
alter table bitacora_tarjetas enable row level security;
alter table bitacora_preguntas enable row level security;
alter table bitacora_opciones enable row level security;
alter table bitacora_claves enable row level security;
alter table bitacora_intentos enable row level security;
alter table bitacora_resultados enable row level security;
alter table bitacora_premios enable row level security;
alter table bitacora_favoritos enable row level security;

revoke all on
  bitacora_tarjetas, bitacora_preguntas, bitacora_opciones, bitacora_claves,
  bitacora_intentos, bitacora_resultados, bitacora_premios, bitacora_favoritos
from public, anon, authenticated;

-- Contenido: los administradores lo gestionan (el RLS limita al resto).
grant select, insert, update, delete on
  bitacora_tarjetas, bitacora_preguntas, bitacora_opciones, bitacora_claves
to authenticated;

-- Actividad: desde la app solo se lee.
grant select on bitacora_intentos, bitacora_resultados, bitacora_premios to authenticated;
grant select, insert, delete on bitacora_favoritos to authenticated;

grant select, insert, update, delete on
  bitacora_tarjetas, bitacora_preguntas, bitacora_opciones, bitacora_claves,
  bitacora_intentos, bitacora_resultados, bitacora_premios, bitacora_favoritos
to service_role;

drop policy if exists "bitacora_tarjetas_admin_todo" on bitacora_tarjetas;
create policy "bitacora_tarjetas_admin_todo" on bitacora_tarjetas
  for all to authenticated using (es_administrador()) with check (es_administrador());

drop policy if exists "bitacora_tarjetas_lectura_miembros" on bitacora_tarjetas;
create policy "bitacora_tarjetas_lectura_miembros" on bitacora_tarjetas
  for select to authenticated using (visible and (select bitacora_puede_leer()));

drop policy if exists "bitacora_preguntas_admin_todo" on bitacora_preguntas;
create policy "bitacora_preguntas_admin_todo" on bitacora_preguntas
  for all to authenticated using (es_administrador()) with check (es_administrador());

drop policy if exists "bitacora_opciones_admin_todo" on bitacora_opciones;
create policy "bitacora_opciones_admin_todo" on bitacora_opciones
  for all to authenticated using (es_administrador()) with check (es_administrador());

drop policy if exists "bitacora_claves_admin_todo" on bitacora_claves;
create policy "bitacora_claves_admin_todo" on bitacora_claves
  for all to authenticated using (es_administrador()) with check (es_administrador());

drop policy if exists "bitacora_intentos_lectura" on bitacora_intentos;
create policy "bitacora_intentos_lectura" on bitacora_intentos
  for select to authenticated
  using (miembro_id = (select bitacora_participante()) or es_administrador());

drop policy if exists "bitacora_resultados_lectura" on bitacora_resultados;
create policy "bitacora_resultados_lectura" on bitacora_resultados
  for select to authenticated
  using (miembro_id = (select bitacora_participante()) or es_administrador());

drop policy if exists "bitacora_premios_lectura" on bitacora_premios;
create policy "bitacora_premios_lectura" on bitacora_premios
  for select to authenticated
  using (miembro_id = (select bitacora_participante()) or es_administrador());

drop policy if exists "bitacora_favoritos_ven_los_propios" on bitacora_favoritos;
create policy "bitacora_favoritos_ven_los_propios" on bitacora_favoritos
  for select to authenticated using (miembro_id = (select bitacora_participante()));

-- El "exists" usa el RLS de las tarjetas: solo se guarda una que se pueda ver.
drop policy if exists "bitacora_favoritos_guardan_los_propios" on bitacora_favoritos;
create policy "bitacora_favoritos_guardan_los_propios" on bitacora_favoritos
  for insert to authenticated with check (
    miembro_id = (select bitacora_participante())
    and exists (select 1 from bitacora_tarjetas t where t.id = tarjeta_id)
  );

drop policy if exists "bitacora_favoritos_quitan_los_propios" on bitacora_favoritos;
create policy "bitacora_favoritos_quitan_los_propios" on bitacora_favoritos
  for delete to authenticated using (miembro_id = (select bitacora_participante()));

-- ---------------------------------------------------------
-- Archivos: depósitos privados y sin políticas, como los adjuntos de
-- Mensajes. Solo el servidor entrega enlaces temporales, después de
-- comprobar el permiso. El peso y el tipo los limita el propio depósito.
-- ---------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('bitacora-pdf', 'bitacora-pdf', false, 10485760, array['application/pdf']),
  ('bitacora-portadas', 'bitacora-portadas', false, 1048576,
    array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

commit;
