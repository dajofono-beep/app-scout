-- Notificaciones (Web Push): dispositivos que las activaron y registro de lo
-- ya avisado, para no repetir. Las dos tablas se usan solo desde el servidor
-- (service role): ni las familias ni el público pueden leerlas.

create table if not exists push_suscripciones (
  endpoint text primary key,
  miembro_id uuid not null references miembros(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  actualizado_at timestamptz not null default now()
);

create index if not exists push_suscripciones_miembro on push_suscripciones (miembro_id);

create table if not exists push_enviados (
  clave text primary key,
  enviado_at timestamptz not null default now()
);

alter table push_suscripciones enable row level security;
alter table push_enviados enable row level security;

revoke all on push_suscripciones, push_enviados from public, anon, authenticated;
grant select, insert, update, delete on push_suscripciones, push_enviados to service_role;

-- Lo que ya está publicado se da por avisado: editar un mensaje o una
-- encuesta vieja no debe disparar una notificación.
insert into push_enviados (clave)
select 'mensaje:' || id from mensajes where fecha_inicio <= current_date
on conflict (clave) do nothing;

insert into push_enviados (clave)
select 'encuesta:' || id from encuestas where fecha_inicio <= current_date
on conflict (clave) do nothing;
