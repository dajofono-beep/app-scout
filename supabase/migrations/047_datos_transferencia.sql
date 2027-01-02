-- Alias y titular de la cuenta que las familias ven al pagar por transferencia.
-- Van en medios_pago: ya la leen los usuarios con sesión y solo la escriben los
-- administradores, así que no hacen falta permisos nuevos.
alter table medios_pago
  add column if not exists alias text check (char_length(alias) <= 20),
  add column if not exists titular text check (char_length(titular) <= 100);
