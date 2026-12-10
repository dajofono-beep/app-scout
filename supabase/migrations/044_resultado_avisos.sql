-- Resultado de cada aviso enviado (a cuántos dispositivos, cuántos aceptó el
-- servicio de notificaciones y qué errores dio), para poder revisar por qué
-- una notificación no llegó. Si queda vacío, el envío no llegó a terminar.

alter table push_enviados add column if not exists resultado jsonb;
