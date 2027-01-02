# Manual de uso — Azimut (Administración)

Guía rápida para los administradores del Grupo Scout Libertador San Martín. Cada sección explica, paso a paso, para qué sirve y cómo se usa el panel de Administración.

---

## 1. Ingresar

1. Entrá a `app.azimut-scout.ar/admin`.
2. Ingresá con tu **email** y **contraseña**.

El acceso lo da otro administrador desde la sección **Administradores** (ver sección 9.5) — no hay registro propio.

Después de 3 intentos fallidos seguidos con el mismo email, el ingreso queda bloqueado 3 minutos antes de poder volver a probar.

Una vez adentro, el menú de la izquierda tiene un ícono para cada sección. Tocando el ícono de Azimut (arriba de todo, junto a tu nombre) se minimiza o expande todo el menú, para dejar más lugar a la pantalla principal — minimizado se ven solo los íconos, y pasando el mouse por encima aparece el nombre de la sección. Desde el celular, el menú arranca minimizado por defecto. Con el menú minimizado, tocando el ícono de Comunicación o Administración se despliega un menú flotante al lado con las opciones de ese grupo.

## 2. Resumen

Es la pantalla principal al ingresar. Muestra de un vistazo el estado del Grupo:

- **Miembros totales**, con la tendencia contra el mes anterior.
- **Participación por rama** (dona) y botones para **filtrar todo el panel por rama**.
- **Situación de cobranza**: barra con lo pagado, lo pendiente de acreditar y lo que falta cobrar.
- **Cobranza mensual**: gráfico de barras y línea, con un desplegable para ver los últimos 3 (por defecto), 6 o 10 meses.
- **Medios de pago**: dona con el porcentaje cobrado por cada medio.
- **Más información** (desplegable): cuántas familias están en riesgo de no poder participar del próximo evento por conceptos vencidos, y cuántos pagos hay pendientes de revisión (con link directo a Pagos).
- **Próximos vencimientos**: conceptos marcados con alerta, agrupados, con cuántas familias los tienen sin cubrir y en cuántos días vencen.
- **Actividad reciente**: últimos movimientos con hora real, elegible entre 3/5/10.
- **Más deuda / Menos deuda**: rankings de miembros.
- **Familias al día / Familias con deuda**: sobre las fechas ya vencidas (no cuenta cuotas futuras).

Arriba a la derecha, el botón **Imprimir** abre el diálogo de impresión del navegador — desde ahí se puede imprimir en papel o guardar como PDF en tamaño A4, con las tarjetas en la misma distribución que se ve en pantalla. El fondo ilustrado de la pantalla nunca sale en lo impreso/exportado: siempre queda blanco.

## 3. Miembros

Listado de todos los participantes (chicos y adultos) del Grupo.

- **Filtros**: nombre, DNI, rama, hermanos y estado (por defecto muestra solo **Activos**; se puede cambiar a Todos o Inactivos).
- **Paginación**: desplegable "25 por página / 50 por página / Todos" (25 por defecto), con Anterior/Siguiente al pie.
- **Importar desde Excel**: subiendo un .xlsx con columnas Dni, Nombre ("Apellido, Nombre"), Función y Fecha de Nacimiento, y las opcionales Familia y Orden de hermano (arman los grupos de hermanos). Los DNI que ya existen se saltean.
- **+ Nuevo miembro**: nombre, apellido, DNI (queda como contraseña inicial), rama, hermanos (opcional) y orden entre hermanos, fecha de nacimiento.
- **Ficha de un miembro**: tres solapas —
  - **Datos Generales**: la misma información de saldo que ve la familia (deuda, pagado, alerta de próximo vencimiento), pero en blanco y en tercera persona para distinguirla a simple vista.
  - Al guardar los cambios aparece un mensaje de confirmación. Si se desmarca **Activo**, el miembro deja de verse en el listado (que muestra solo Activos por defecto) hasta que se filtre por Inactivos o Todos; en su ficha se ve una etiqueta "Inactivo" junto al nombre.
  - **Cargos**: todos los cargos de ese miembro, con un total al pie.
  - **Pagos**: todos los pagos de ese miembro, con un total al pie.
  - Desde la ficha también se puede **restaurar la contraseña** (vuelve a ser el DNI) y editar sus datos.

## 4. Pagos

Listado de todos los pagos registrados (Efectivo, Transferencia y Mercado Pago).

- **Filtros**: por miembro y por estado (Pendiente / Acreditado / Cancelado). Paginación igual que Miembros (25/50/Todos).
- Los pagos en Efectivo o Transferencia quedan **Pendientes** unos días y se acreditan solos; se puede **confirmar manualmente** uno por uno o seleccionar varios pendientes con el check y confirmarlos juntos.
- Los pagos de Mercado Pago se acreditan solos apenas se aprueban, sin necesitar revisión.
- Entrando a un pago (**Ver**) se ve el detalle completo y el comprobante adjunto, si tiene.
- **Exportar a Excel** (arriba a la derecha): descarga un archivo con los pagos del listado — Miembro, Importe, Fecha, Medio y Estado — respetando los filtros que estén aplicados. Trae **todos** los resultados, no solo la página que se está viendo.

## 5. Cargos

Acá se cargan y gestionan las deudas de los participantes.

- **Asignar cargo**: elegís destinatario (Hermanos / Rama / Participante puntual), el concepto y la fecha, y se genera el cargo. Si el concepto es cuotable, se generan todas las cuotas automáticamente (una por mes); si tiene descuento por hermanos activado, se calcula según el orden de cada uno.
- **Cargo manual (concepto libre)**: para cobrar algo puntual que no está en Conceptos — miembro, texto libre, importe (puede ser negativo) y fecha.
  - **Deuda** (importe positivo): la fecha es también el vencimiento. Ese día figura como próximo vencimiento y desde el día siguiente como vencida. Sirve para cargar deudas de años anteriores. Si querés dar más plazo, poné la fecha límite.
  - **Saldo a favor** (importe negativo, por ejemplo venta de dulce de leche o un evento): cuenta como dinero disponible y descuenta lo más viejo que esté sin pagar, sin importar en qué fecha lo cargues.
- **Cancelación de Cargos**: cancela de una todos los cargos activos de un concepto para Hermanos, Rama o un Participante (incluye todas las cuotas pendientes). Pide confirmación antes de aplicar. Se puede reactivar de a uno después.
- **Listado**: filtro por miembro y estado (por defecto Activos), paginación 25/50/Todos.

## 6. Conceptos

Son los "productos" que se cobran (cuotas, campamentos, salidas, etc.).

- **+ Nuevo concepto**: nombre, importe, descripción opcional, fecha de vencimiento opcional (se copia a cada cargo que genere, y sirve para avisar en Mi Cuenta si no está pago cerca de esa fecha), si **es cuotable** (con cantidad de cuotas) y si **aplica descuento por hermanos**.
- Filtro por nombre y estado (Activos/Inactivos), y se puede desactivar un concepto sin borrarlo.

## 7. Exportar

Genera un Excel con la deuda, lo pagado y el saldo de cada participante, una hoja por rama (o todas juntas). El respaldo completo está en **Administración → Archivar Cierre de Año**.

## 8. Comunicación

Sección con todo lo que las familias reciben o consultan desde Mi Cuenta.

**Notificaciones:** quienes las activaron en su teléfono reciben un aviso cuando se publica un mensaje o una encuesta (con el título, sin el contenido). El título del aviso dice a quién va dirigido (el nombre de pila del participante, la rama, "tu familia"; si es para todos no dice nada). El aviso le llega al teléfono de cualquier familia que tenga un hermano entre los destinatarios. Si la fecha de inicio es hoy, sale al guardar; si es más adelante, sale ese día a la mañana. Cada publicación avisa **una sola vez**: editarla después no vuelve a notificar. A la mañana (entre las 9 y las 10) salen además el aviso "Cumpleaños en el grupo" (cuando cumple años alguien del Grupo, de cualquier rama; sin nombres) y las fechas importantes que empiezan. A la familia de quien cumple años le llega, en lugar de ese aviso, el saludo de cumpleaños. Conviene revisar el título antes de guardar, porque el aviso no se puede retirar.

### 8.1 Mensajes

Avisos para las familias, ordenados del más nuevo al más viejo.

- **+ Nuevo mensaje**: título, texto, a quién va dirigido (Todos / una Rama / unos Hermanos / un Participante puntual) y el período de vigencia (desde una fecha, o hasta otra).
- **Archivos adjuntos (PDF)**: hasta 3 PDFs por mensaje y 4 MB en total. Al editar se pueden agregar más o quitar los que ya tiene (la baja se confirma al guardar, con "Deshacer" mientras tanto); tocando el nombre de un archivo se abre. En el listado, los mensajes con adjuntos muestran un 📎 con la cantidad. Los archivos los ven únicamente las familias a las que les llega el mensaje, mientras esté vigente.

### 8.2 Encuestas

Preguntas para que las familias respondan desde Mi Cuenta (confirmar participación en un campamento, elegir una opción, indicar un talle, etc.).

- **+ Nueva encuesta**: título, descripción opcional, tipo de respuesta (elegir una opción, con las opciones cargadas una por línea, o texto libre), quién responde (cada chico por separado, o una sola respuesta por familia), a quién va dirigida (Todos / una Rama / unos Hermanos / un Participante puntual) y vigencia (desde/hasta cierre). Hasta la fecha de cierre, las familias pueden responder o cambiar su respuesta las veces que quieran.
- Cada encuesta tiene un **link corto para compartir** (por WhatsApp, por ejemplo) — quien lo abra sin haber iniciado sesión pasa primero por el login habitual y cae directo en esa encuesta.
- **Resultados** (desplegable, dentro de la ficha de la encuesta): dos gráficos de torta (porcentaje por respuesta, y participación por rama — esta última con el color de cada rama: Manada amarillo, Unidad Scout verde, Caminantes celeste, Rovers rojo y Adultos violeta), cuántos respondieron, un botón para ver el listado de participantes/faltantes (agrupado por rama), y un botón para **exportar todo a PDF** — con la opción de incluir o no esa nómina.

### 8.3 Grupos de Padres

Acá se carga el link de invitación al grupo de WhatsApp de cada rama. Con el interruptor general activado, las familias ven el link de su propia rama en la sección Mensajes de Mi Cuenta.

### 8.4 Fechas importantes

Calendario de campamentos, salidas, reuniones y efemérides que las familias ven en la sección Social de Mi Cuenta.

- **+ Nueva fecha**: nombre, tipo (Efeméride o Fecha scout), fecha de inicio y fin (puede ser un solo día), y si está activa.

### 8.5 Bitácora de SanMa

Biblioteca de tarjetas (PDF) con consejos scout, organizadas en cuatro secciones: Equipamiento y preparación, Técnicas y habilidades, Seguridad y cuidado, y Espíritu Scout. Cada tarjeta puede tener un **desafío** de tres preguntas que suma puntos.

- **Interruptor de la sección** (arriba del listado): muestra u oculta toda la Bitácora en Mi Cuenta. Mientras esté apagado, las familias no ven el ítem en el menú.
- **Ranking del desafío** (al lado del interruptor): lista a los miembros activos ordenados por puntos, con su rama e insignias. Arriba se elige ver los 5 primeros (lo que aparece al entrar), los 10 primeros o todos los miembros. Los empates comparten puesto, así que "los 5 primeros" puede mostrar más de cinco; quien todavía no sumó puntos aparece solo en "Todos los miembros".
- **+ Nueva tarjeta**: se elige el PDF y la app lo revisa sola (título, categoría, páginas y portada); se puede corregir cualquier dato. La portada puede salir de la primera página del documento o subirse aparte. Opciones de la tarjeta: **Destacada** (aparece primero en su categoría), **Se puede compartir** (muestra el botón Compartir al leer) y **Visible para las familias** (si no se tilda, queda guardada pero oculta). Las etiquetas ayudan al buscador.
- **Desafío**: tres preguntas con tres respuestas cada una, se marca la correcta y se escribe una explicación que se muestra tras acertar (hasta 200 caracteres la pregunta, 120 cada respuesta y 300 la explicación). Es opcional, pero **una tarjeta con el desafío a medias no se puede mostrar**. A la derecha, la vista previa muestra tarjeta, documento y desafío tal como los ven las familias.
- **Si ya hay respuestas**: la tarjeta se puede ocultar, pero no eliminar, y no se puede cambiar la respuesta correcta, borrar preguntas ni vaciar el desafío. Para corregir una respuesta mal cargada, usá **Corregir y recalcular**: elegí la correcta, tocá **Ver qué cambia** y confirmá. A quienes ya la habían elegido se les suman los puntos; a nadie se le quitan.
- **Puntos e insignias**: las familias suman 10 puntos por acertar al primer intento y 5 en un reintento (desde el día siguiente); un desafío vale hasta 30 puntos y nunca se restan. Al completar todos los desafíos de una categoría ganan su **insignia**, que se conserva aunque después agregues tarjetas. Una tarjeta con desafío que ocultás sigue contando para quienes ya la respondieron. El puntaje aparece en Principal (ícono de la montaña junto al nombre); las cuatro insignias y el puntaje, en **El desafío del Libertador**, dentro de la Bitácora.

### 8.6 Sugerencias

Los comentarios que envían las familias, sobre la aplicación o sobre el Grupo. Los ven todos los administradores.

- **Interruptor de la sección**: muestra u oculta Sugerencias en Mi Cuenta. Arranca apagado.
- El número al lado de **Sugerencias** en el menú cuenta las que están sin leer (se actualiza al recargar la página o al marcarlas).
- Se puede filtrar por tema y por estado: **Nueva**, **Leída** o **Respondida**. Se muestran de a 5 por página, de la más nueva a la más vieja.
- **Marcar como leída** la quita del contador; la familia ve que fue leída.
- **Responder** (hasta 500 caracteres): la familia la ve debajo de su sugerencia y recibe una notificación en el teléfono. Se puede editar después, sin que se vuelva a notificar.
- **Correo**: cuando llega una sugerencia se avisa por mail a quienes tengan tildado "Recibir avisos de sugerencias por mail" (ver 9.5). Sale de la misma cuenta que los avisos de pagos (9.4) y no incluye el texto, solo quién la envió, el tema y el enlace.
- **Borrar**: elimina la sugerencia y su respuesta, previa confirmación. Desaparece también para la familia y sus hermanos, sin aviso, y **no se puede deshacer**: no queda en los respaldos posteriores ni en el cierre de año. Si cuenta un problema que hay que seguir, guardá antes una copia.

## 9. Administración

Sección colapsable con la configuración más de fondo del Grupo.

### 9.1 Hermanos

Agrupa miembros como hermanos para que, al ingresar como cualquiera de ellos, puedan verse y pagar entre sí desde Mi Cuenta. El orden entre hermanos (1º, 2º, 3º hijo) se asigna desde **Miembros** y es lo que define el descuento.

### 9.2 Descuentos

Define qué porcentaje del importe paga cada hijo según su posición entre hermanos (1º, 2º, 3º...). Si un miembro tiene una posición mayor a las cargadas, se usa el porcentaje de la última fila cargada. Solo aplica a conceptos con "Aplica descuento por hermanos" activado.

### 9.3 Ramas

ABM de las ramas del Grupo (Manada, Unidad Scout, Caminantes, Rovers, Adultos), con la cantidad de miembros de cada una.

### 9.4 Medios de Pago

Interruptores para elegir qué medios de pago pueden usar las familias al cargar un pago (Efectivo, Transferencia, Mercado Pago). **Configurar →** en Transferencia lleva a cargar el **alias** y el **titular** de la cuenta, que las familias ven al elegir ese medio (si se dejan vacíos no se muestra nada). **Configurar →** en Mercado Pago lleva a cargar el titular de referencia, las credenciales (de prueba y de producción, nunca se muestran a las familias), la **clave secreta del webhook** de cada ambiente (se genera en el panel de Mercado Pago, en Tus integraciones → Webhooks — es distinta del access token, y sirve para que la app verifique que los avisos de pago realmente vienen de Mercado Pago) y el ambiente activo (Prueba/Producción).

Debajo, la tarjeta **Notificaciones Pagos** configura el aviso por mail que se manda a los administradores cada vez que una familia registra un pago — con el detalle de miembro, importe, medio de pago, y si queda pendiente de revisión o ya se acreditó solo.

- **Cuenta de Gmail que envía los avisos** y su **contraseña de aplicación** (no es la contraseña normal de esa cuenta — se genera desde la cuenta de Google en Seguridad → Verificación en dos pasos → Contraseñas de aplicaciones). Si el día de mañana cambia la cuenta de correo del Grupo, se actualiza acá.
- Interruptor **"Enviar los avisos por mail"** para activar o desactivar el envío sin perder la configuración cargada — los pagos se siguen registrando igual, esté activado o no.
- Qué administradores reciben estos avisos se define individualmente en cada ficha (ver 9.5).
- Si el primer mail cae en la carpeta de Spam del destinatario, alcanza con marcarlo como "no es spam" — es esperable en una cuenta que recién empieza a mandar correos automáticos.

### 9.5 Administradores

ABM de quiénes pueden entrar al panel de administración.

- **+ Nuevo administrador**: se elige el nombre de una lista de miembros activos del Grupo, más email y contraseña (con confirmación), y los checkboxes **"Recibir notificaciones de pagos por mail"** (ver 9.4) y **"Recibir avisos de sugerencias por mail"** (ver 8.6), tildados por defecto.
- Se puede editar o quitar un administrador existente (no se puede quitar a uno mismo ni dejar el Grupo sin ningún administrador). Desde la edición también se pueden destildar si alguien no quiere recibir esos correos.
- Quitar un administrador solo borra su acceso al panel — si hace falta borrar la cuenta por completo, se hace aparte desde Supabase.

### 9.6 Archivar Cierre de Año

Reúne el respaldo completo y el cierre de año.

#### Respaldo completo

- **Respaldo completo**: el botón **Descargar respaldo completo** baja un ZIP con un Excel (hojas Miembros, Resumen, Familias, Conceptos, Cargos, Pagos y Saldos) y una carpeta con los comprobantes de pago. Incluye miembros inactivos y cargos y pagos cancelados. No modifica ningún dato. Tiene datos personales de menores y los DNI (que son la contraseña inicial): guardalo en un lugar seguro. Conviene descargarlo cada tanto y siempre antes del cierre de año.
  - **Volver a importar los miembros:** la hoja **Miembros** se puede editar e importar desde la sección Miembros. Borrá las filas de quienes no siguen (borrar, no solo ocultar o filtrar) y revisá la columna **Activo**, porque todo lo importado queda activo. No cambies los títulos de las columnas **Dni**, **Nombre** ("Apellido, Nombre"), **Función** y **Fecha de Nacimiento**. Para pasar a alguien de rama, escribí el nombre de la rama nueva en **Función**. Con **Familia** y **Orden de hermano** se vuelven a armar los grupos de hermanos: quienes tengan el mismo nombre de familia quedan juntos, y la familia se crea si no existe (la rama Adultos no lleva). Si quien deja el grupo es un hermano mayor, renumerá el orden de los demás, porque de eso depende el descuento. **Activo** y los datos de perfil son informativos y no se importan.

#### Cierre de año

Conviene hacerlo entre febrero y marzo, cuando ya vencieron todas las cuotas y antes de empezar el año siguiente.

- La pantalla muestra lo que se va a archivar, las deudas y los saldos a favor, y avisa si quedan cargos sin vencer o pagos pendientes.
- Al confirmar (escribiendo `CERRAR` y el año) guarda un respaldo ZIP y archiva miembros, familias, conceptos, cargos, pagos, perfiles, mensajes, encuestas, sugerencias, fechas importantes ya pasadas y el progreso de la Bitácora. No se borra nada: queda archivado. Se mantienen ramas, descuentos, administradores, medios de pago, configuración y el contenido de la Bitácora.
- El respaldo de cada año se descarga desde la misma pantalla.
- **Deshacer el cierre** solo se puede mientras no se haya cargado ningún miembro, familia, concepto, cargo ni pago nuevo.

**Para empezar el año nuevo:**

1. Cargá los **conceptos**.
2. Importá los **miembros** (la hoja Miembros del respaldo, editada). A quien ya estaba se lo reconoce por el DNI: conserva contraseña, perfil, progreso de la Bitácora y notificaciones. Lo mismo pasa con el alta manual.
3. Cargá los **cargos**, y las deudas o saldos a favor anteriores como **Cargo manual** (hoja Saldos del respaldo).

## 10. Salir

Botón "Cerrar sesión" al pie del menú. Pide confirmación antes de cerrar la sesión.

---

*Este manual se actualiza cada vez que se agrega o cambia una funcionalidad del panel de administración.*
