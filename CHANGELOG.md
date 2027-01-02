# Registro de cambios — Azimut

Este archivo documenta, en orden cronológico, todas las funcionalidades y cambios que se le fueron sumando a la aplicación. Se actualiza agregando una entrada nueva al final cada vez que se implementa y confirma un cambio.

---

## 2026-07-06 — Arranque del proyecto

- Se armó el proyecto base: Next.js + Supabase, pensado para llevar la cuenta corriente de cuotas del Grupo Scout.
- Login de administrador, panel protegido, y ABM de Ramas / Productos (hoy "Conceptos") / Miembros.
- Manejo de Cargos y el flujo de ingreso/dashboard de las familias (login por rama → nombre → DNI).
- Pantalla de admin para revisar pagos, con filtros y opción de cancelar/reactivar.
- Se agregó el concepto de "Hermanos" (familias), la escala de descuento entre hermanos, y la posibilidad de que un concepto sea cuotable (cargos en cuotas mensuales).
- Rediseño del login familiar como un solo formulario con dos desplegables (rama, nombre).
- Se agregó fecha de nacimiento a los miembros y se rediseñó la sección Miembros como una tabla filtrable.

## 2026-07-14

- Se excluyó del repositorio el archivo real de miembros (datos sensibles).
- Importación masiva de miembros desde Excel.
- Los conceptos cuotables generan automáticamente un cargo por cada cuota mensual.

## 2026-07-22

- Se permitió reasignar pagos a otro miembro y cancelar cargos individuales.
- Miembros, Pagos, Cargos, Ramas, Familias y Productos pasaron todos al mismo patrón: tabla con buscador + ficha individual por registro.
- El admin puede confirmar un pago manualmente sin esperar los 4 días de la regla automática.
- Se reordenó el menú de administración, agrupando Familias/Descuentos/Ramas bajo un grupo colapsable "Administración".
- Se evitó poder cargar el mismo concepto dos veces al mismo miembro.
- Las familias pueden subir una foto del comprobante de pago y elegir el medio de pago de una lista.
- Rediseño de Mi Cuenta con pestañas: "Cargar un pago" y una vista visual de "Movimientos", con gráfico de torta.

## 2026-07-23 al 2026-07-24 — Identidad visual

- Se aplicó una paleta celeste/azul cálida a Mi Cuenta, al login familiar, al panel de administración y a la pantalla de cambio de contraseña.
- Se sumó el logo del Grupo a las pantallas de login y encabezados principales.
- Ajustes de espaciado y tamaño del logo.
- Se reconstruyó el dashboard "Resumen" del admin con estadísticas más completas del Grupo, con títulos y encabezados en negrita en todo el panel.
- Los avatares de los miembros se colorean según su rama.
- Mensaje de agradecimiento al registrar un pago.
- El listado de Cargos del admin se ordena por fecha del cargo en vez de por fecha de creación.

## 2026-07-25 — Sección Social

- Se agregó un calendario Social (cumpleaños + efemérides) para las familias.
- Se renombró el campo de contraseña del login a "Contraseña" (en vez de mostrar "DNI").
- "Efemérides" pasó a llamarse "Fechas importantes", con soporte de rango de fechas.
- Las fechas importantes se clasifican por tipo, con íconos en el calendario.

## 2026-07-26 al 2026-07-27

- Barra de progreso proporcional en la vista Pagos/Cargos.
- Página de Perfil (autogestión) y buscador de miembros del Grupo.
- Fecha de vencimiento por producto/concepto, y una línea de tiempo interactiva de Pagos/Cargos (con fechas en los tooltips).
- Sub-pestañas Todos/Cargos/Pagos dentro del Listado de Movimientos; el filtro de Movimientos pasó a ser un desplegable.
- El calendario se movió al lado de Cumpleaños/Fechas importantes en Social.
- Tarjeta "Pagos Faltantes" en el Resumen del admin (antes "Pagos pendientes").
- El listado de Cargos por defecto muestra solo los activos; Mi Cuenta oculta los cargos cancelados.
- Los saldos de los hermanos en Mi Cuenta se ordenan por orden_familia.
- La opción de repartir un pago en partes iguales quedó como default en el desplegable de asignación.
- Se reordenaron las secciones de asignación de cargos: familia primero, miembro al final.

## 2026-07-28 — PWA y mensajería

- Manifest de PWA, íconos de la app y metadata de marca (instalable en el celular).
- Se permitieron importes negativos en cargos manuales (para descuentos/correcciones puntuales).
- Rediseño de la barra superior mobile de Mi Cuenta con menú colapsable (hamburguesa).
- Menú de cuenta aplanado, con secciones placeholder para lo que faltaba construir.
- Sección Descargas, con los PDF de autorización agrupados.
- Sistema de Mensajería: el admin redacta mensajes dirigidos (Todos / Rama / Hermanos / Participante puntual) y las familias los ven en Mi Cuenta.
- Título e ícono arriba del calendario de Social.

## 2026-07-29 — Pulido de Mi Cuenta

- Encabezado compartido con botón de volver en todas las secciones de Mi Cuenta.
- El campo de importe de pago se formatea con separador de miles y signo $ mientras se escribe.
- Pantalla de carga (spinner con forma de brújula) mientras carga Mi Cuenta.
- La barra mobile también aparece en Perfil, igual que el resto de Mi Cuenta.
- Se unificó la asignación de cargos (familia/rama/miembro) en una sola tarjeta con un desplegable de destinatario.
- Tarjeta de "Cancelación de Cargos" para cancelar cargos masivamente.
- Se renombró el texto visible "Familia" a "Hermanos" en toda la aplicación (sin tocar la base de datos ni las rutas).

## 2026-07-30 — Filtros y el asistente SanMa

- Filtro por hermano puntual en Movimientos, dentro de Mi Cuenta.
- Cada mensaje en Mi Cuenta muestra a quién va dirigido.
- **Se sumó Consultas**: un chat con inteligencia artificial (Gemini) que responde preguntas de las familias en base a tres documentos del Grupo (Proyecto Educativo y reuniones de padres).
- Varias correcciones sobre la marcha: manejo de errores para que no se oculte el mensaje real en producción, actualización del modelo de IA usado, reintentos automáticos si el modelo está saturado.
- Se le puso nombre al asistente: **SanMa**, con animaciones propias (esperando / pensando) en el chat.

## 2026-07-31 — Navegación mobile y administración

- Se ocultó la barra de estado mobile fuera de la pantalla Principal, y se armó el manejo del botón Atrás del celular dentro de Mi Cuenta y en Perfil.
- Se agrandaron los gifs de SanMa en Consultas.
- La ficha de un miembro pasó a tener solapas: "Datos Generales" y "Cargos" (asignar/eliminar productos sin salir de la ficha).
- Se renombró "Productos" a "Conceptos" en todo el texto visible del panel de administración.
- Nueva sección **Exportar**: reporte de cargos y pagos en Excel (con varias iteraciones hasta llegar al formato final: una hoja por rama, resumen de saldos por integrante).
- Se bloqueó el login familiar tras 5 intentos fallidos (5 minutos de espera).
- Se rehizo la barra de navegación del admin para que se vea bien en mobile (menú hamburguesa, como en Mi Cuenta).
- La rama "Adultos" no permite cargar Hermanos ni Orden entre hermanos.

## 2026-08-01 — Cierre de sesión y comprobantes

- Confirmación antes de cerrar sesión, tanto en Mi Cuenta como en Administración, con un diálogo propio (no el cartel nativo del navegador) — con varias vueltas hasta lograr que en celular la app cierre de verdad y no solo muestre el login.
- Entrada por voz en Consultas (solo en celular, y solo si el navegador la soporta).
- Al cargar un pago en efectivo, el celular abre la cámara directo (en vez del selector de archivos general).
- Las fotos de comprobantes se comprimen antes de subirse, para evitar el límite de tamaño de los server actions.
- El Listado de Movimientos se ordena del más reciente al más viejo.
- El botón Atrás desde el login, en celular, cierra la app directamente.

## 2026-08-02 — Backups

- Se afinó el cierre de la app desde el login para que funcione con una sola pulsación de Atrás, sin importar de dónde se venga.
- Se dejó armado `npm run backup`: un comando que genera un backup completo (esquema + datos) de la base de datos vía la CLI de Supabase, en un solo archivo, sin subirlo nunca al repositorio.

## 2026-08-03 — Pagos en lote y Grupos de Padres

- El admin puede seleccionar y confirmar varios pagos pendientes a la vez (checkbox + "Confirmar seleccionados"), sin perder la opción de confirmar uno solo.
- Nueva sección **Grupos de Padres** en Administración: un link de WhatsApp por rama (todas menos Adultos) y un interruptor para mostrarlos o no en Mi Cuenta. Los links viven en una tabla aparte de `ramas` (que es de lectura pública) para que nunca queden expuestos sin loguearse. En Mi Cuenta, la tarjeta del grupo aparece debajo de los mensajes.
- Se agregó este mismo `CHANGELOG.md`, reconstruido a partir del historial real de commits, y se dejó como hábito mantenerlo actualizado con cada cambio nuevo.
- Se agregó `MANUAL_DE_USO.md`: un manual breve, paso a paso, pensado para que lo consulten las familias del Grupo — se actualiza también con cada funcionalidad nueva de cara al usuario final.

## 2026-08-06 — Mercado Pago

- Nueva sección **Medios de Pago** en Administración: habilitar o no, uno por uno, Efectivo/Transferencia/Mercado Pago — lo que esté deshabilitado deja de aparecer en el desplegable de "Cargar un pago" de Mi Cuenta.
- Pantalla de configuración exclusiva para Mercado Pago (titular de la cuenta, credenciales de prueba y de producción por separado, qué ambiente está activo, y un campo de recargo ya preparado para más adelante) — de acceso admin-only, nunca visible ni para las familias ni para el resto del panel.
- **Se integró el cobro real por Mercado Pago** (Checkout Pro): al elegir ese medio en Mi Cuenta, la familia es redirigida al checkout de Mercado Pago; cuando el pago se aprueba, un webhook lo acredita a su cuenta al instante, sin esperar los 4 días ni intervención del admin. Los pagos manuales (Efectivo/Transferencia) siguen exactamente igual que antes.
- Probado de punta a punta con credenciales de prueba y en producción con Mercado Pago real — funciona correctamente.
- Se corrigió la ficha de un pago en Administración: el desplegable "Medio de pago" usaba una lista vieja fija (sin Mercado Pago), así que un pago de Mercado Pago se mostraba como "Sin especificar" — y guardar sin querer lo hubiera borrado. Ahora usa la misma tabla `medios_pago` como fuente única.

## 2026-08-11 — Alerta de próximo vencimiento en Mi Cuenta

- Nuevo campo en Concepto: "Avisar en Mi Cuenta si no está pago cerca de esta fecha" (solo tiene efecto si el concepto tiene fecha de vencimiento cargada). Los conceptos ya existentes quedan sin marcar hasta que el admin lo active a mano en cada uno.
- La tarjeta de saldo de Mi Cuenta ahora tiene un botón **"Más información"**, siempre disponible, que despliega — por cada hermano, nunca mezclando entre ellos — si tiene conceptos marcados ya vencidos sin pagar (con el monto) o un próximo concepto marcado a futuro sin cubrir, o "Estás al día para los próximos eventos" si no hay nada pendiente.
- El cálculo se hace en cascada (pagos más viejos primero) sobre los cargos de cada hermano por separado, igual que en el reporte de Excel — a propósito, para que lo pagado de más por un hermano no tape la deuda real de otro. Por eso este número puede diferir del "Saldo pendiente a la fecha" de la pestaña Pagos/Cargos, que sí mezcla a toda la familia.
- Corregidos dos bugs en el camino: la fecha de vencimiento se lee del concepto actual (no de la copia vieja guardada en el cargo), y la consulta a la tabla `productos` desde Mi Cuenta pasó a usar el cliente admin (esa tabla es de lectura solo para administradores).

## 2026-08-11 — Nueva descarga

- Se sumó el "Formulario Declaración Jurada de Salud - Scouts de Argentina" a la tarjeta "Autorizaciones Anuales" de la sección Descargas.

## 2026-08-12 — Agregados al panel de Resumen (admin)

- Nueva tarjeta **"Riesgo de no poder participar del próximo evento"**: cuenta cuántas familias tienen algún miembro con conceptos marcados (ver alerta de vencimiento de Mi Cuenta) vencidos o próximos sin cubrir.
- Nueva tarjeta **"Pagos pendientes de revisión"**, con la cantidad y un link directo a la lista filtrada en Pagos.
- Nueva tarjeta **"Cobrado por medio de pago"**, con el total acreditado agrupado por Efectivo/Transferencia/Mercado Pago.
- Las tres respetan el filtro por rama que ya tenía el panel (excepto el link a Pagos pendientes, que siempre muestra todos sin importar la rama elegida), y quedan ocultas detrás de un botón **"Más información"**, igual que en Mi Cuenta.

## 2026-08-12 — Comprobante obligatorio al cargar un pago

- Al cargar un pago en Efectivo o Transferencia, ahora es obligatorio adjuntar el comprobante (antes era opcional). El campo cambió su texto a "Adjuntar comprobante de pago".
- Elegir Efectivo sigue abriendo la cámara del celular directo; elegir Transferencia ahora abre el buscador de archivos con los PDF priorizados en vez de la galería de fotos.

## 2026-08-12 — Más información para SanMa

- Se sumaron dos documentos nuevos a la base de conocimiento de SanMa (Consultas): "Historia del Grupo Scout Libertador San Martín" y una guía general de "Vida Scout" (campamentos, especialidades, progresión, ceremonias y técnicas de vida al aire libre).
- Se ajustaron las instrucciones internas para que SanMa distinga cuál de los cuatro documentos es específico de este Grupo (Historia del Grupo, con prioridad si preguntan por su historia o identidad) y cuáles son de carácter general del escultismo.

## 2026-08-12 — Ajuste de texto en Mi Cuenta

- En la tarjeta de saldo, el mensaje "Estás al día para los próximos eventos" pasó a decir "Estás al día para participar del próximo evento".

## 2026-08-12 — Comprobante en PDF

- Corregido un bug: al hacer obligatorio el comprobante y priorizar PDF para Transferencia, la subida fallaba porque tanto la validación de la app como el bucket de Storage solo aceptaban imágenes. Ahora se acepta también PDF en ambos lados.

## 2026-08-12 — El pago no se registra si falla el comprobante

- Corregido un bug de fondo: si la subida del comprobante fallaba (por ejemplo, por un archivo con formato no soportado), el pago igual quedaba registrado, aunque la familia viera un error. Ahora, si el comprobante no se pudo subir, el pago se borra antes de mostrar el error.
- De paso se corrigió el mismo problema en Mercado Pago: cuando falla la conexión con Mercado Pago, el pago creado ahora sí se cancela correctamente (antes el intento de cancelación no tenía efecto por un permiso de base de datos).
- Se corrigió también el mensaje de error que veía la familia al cargar un pago: en producción Next.js oculta el detalle de cualquier error, así que ahora se muestra el motivo real (por ejemplo, "El comprobante debe ser una imagen... o un PDF") en vez de un mensaje técnico genérico.

## 2026-08-12 — Datos viejos al navegar en Administración

- Corregido un bug: al navegar entre secciones del panel de administración (por ejemplo, ir a Resumen después de asignar cargos), a veces se mostraba información desactualizada, y solo se solucionaba cerrando sesión y volviendo a entrar. Causa: el menú del admin dejaba que Next.js precargue y guarde en el navegador una copia de cada pantalla, algo que solo ocurre en producción (no se puede reproducir en desarrollo). Se desactivó esa precarga en los tres menús de navegación del admin, para que cada clic traiga siempre los datos frescos del servidor.

## 2026-08-12 — Rediseño de la acreditación de Mercado Pago

- Corregido un bug de fondo: si la familia cancelaba o desistía del pago dentro de la app de Mercado Pago, el pago quedaba registrado como "Pendiente" para siempre en Azimut, sin ninguna forma automática de resolverse.
- Se rediseñó el flujo: ahora el pago no se registra en la base hasta que Mercado Pago confirma que fue aprobado (vía el webhook, como ya funcionaba para acreditar). Si la familia cancela, cierra la app, o el pago es rechazado, no se crea ningún registro — nada que limpiar a mano.

## 2026-08-12 — Comprobante solo con medio de pago elegido

- Corregido: al cargar un pago sin haber elegido todavía Efectivo o Transferencia, igual se podía tocar el campo de comprobante y abría el buscador de archivos o la cámara. Ahora ese campo recién aparece una vez elegido el medio de pago correspondiente.

## 2026-08-12 — Botón "Enviar" cortado en Consultas

- Corregido: en celulares angostos, el botón "Enviar" del chat con SanMa quedaba fuera de la pantalla. El cuadro de texto y el micrófono ahora van en una fila, y "Enviar" pasó a su propia fila ocupando todo el ancho.

## 2026-08-21 — SanMa dejó de responder

- Corregido: SanMa (Consultas) dejó de conectarse con el error "No se pudo conectar con el asistente". La causa fue doble: el paquete que usábamos para hablar con Gemini (`@google/generative-ai`) está deprecado por Google desde agosto de 2025, así que se reemplazó por el paquete oficial vigente (`@google/genai`); y aparte, la cuenta de Google AI Studio se había quedado sin créditos prepagos (Google cambió su forma de facturar la API este año) — eso se resolvió cargando crédito en la cuenta.

## 2026-08-21 — ABM de Administradores

- Nueva sección **Administradores** dentro de Administración: listado, alta y ficha de edición/baja. Hasta ahora, para agregar un administrador había que hacerlo a mano desde el Dashboard de Supabase — ahora se puede desde la propia app.
- Al crear uno nuevo, se elige el nombre de una lista con los miembros activos del grupo (en vez de escribirlo a mano), se carga su email y contraseña (con confirmación de contraseña), y la app crea la cuenta de acceso y el alta como administrador en un solo paso.
- "Quitar administrador" le revoca el acceso al panel pero no borra su cuenta de login — queda reversible, se lo puede volver a agregar sin recrearle nada. No se puede quitar a uno mismo, ni al último administrador que queda.
- Nuevo ícono de ojo para mostrar/ocultar los caracteres en todos los campos de contraseña (cambio de contraseña en Mi Cuenta, alta y edición de administradores) — por seguridad, el campo vuelve a ocultarse solo apenas pierde el foco.

## 2026-08-21 — Tarjeta de saldo en la ficha de miembro (admin)

- La ficha de un miembro en Administración ahora muestra la misma información que la tarjeta de saldo de Mi Cuenta (deuda total, total pagado, pagos pendientes y la alerta de próximo vencimiento con "Más información"), pero en blanco (para distinguirse a simple vista de lo que ve la familia) y con los textos en tercera persona ("Este miembro no podría participar del siguiente evento" / "Este miembro puede participar del próximo evento"). No se tocó nada del lado de las familias.

## 2026-08-21 — Pagos de Mercado Pago duplicados

- Corregido un bug: si Mercado Pago reenviaba el mismo aviso de pago aprobado dos veces casi al mismo tiempo (algo que hace con frecuencia), el webhook podía crear dos filas en `pagos` para el mismo pago — el chequeo de "¿ya existe?" no alcanza a evitarlo porque los dos avisos pueden pasarlo antes de que ninguno haya terminado de insertar.
- Se agregó una restricción única en la base de datos sobre `(mp_payment_id, miembro_id)`, que bloquea el duplicado sin depender del timing — sigue permitiendo que un pago repartido entre varios hermanos genere una fila por cada uno. Confirmado con una prueba manual: el segundo intento de duplicado fue rechazado correctamente.

## 2026-08-21 — Solapa de Pagos en la ficha de miembro (admin)

- Nueva solapa **Pagos** en la ficha de un miembro: lista fecha, importe, medio de pago, estado (Pendiente/Acreditado/Cancelado) y el link al comprobante cuando lo hay, con el total pagado al pie.
- La solapa **Cargos** también suma un total al pie, con los cargos activos (sin contar los cancelados).

## 2026-08-21 — Rediseño del panel de Resumen (admin)

- Rediseño completo del dashboard principal de Administración, en base a una referencia visual, sin agregar funcionalidad nueva — todo con datos que la app ya calculaba, solo reorganizados y con gráficos.
- **Miembros totales** con la tendencia contra el mes anterior, y **Participación por rama** como dona (nuevo componente `DonutChart`, reutilizable, hecho a mano con SVG/CSS sin librerías).
- **Filtrar por rama** como botones, separado del gráfico de participación.
- **Situación de cobranza**: reemplaza las 4 tarjetas sueltas de antes (Saldo/Acreditados/Pendientes/Faltantes) por una barra segmentada con leyenda y porcentajes.
- **Cobranza últimos 6 meses**: gráfico nuevo de barras apiladas (Cobrado/Pendiente) + línea de tendencia, agrupando los pagos por mes.
- **Medios de pago** como dona con porcentajes, ahora siempre visible (antes escondido en "Más información").
- **Próximos vencimientos**: agrupa por concepto marcado (no por miembro, como antes) cuántas familias tienen ese concepto puntual sin cubrir y en cuántos días vence.
- **Familias al día / Familias con deuda**: agrupa el saldo por familia. Se corrigió en el camino un bug real: la primera versión comparaba el saldo total acumulado (que incluye cuotas futuras ya cargadas) contra cero, dando casi siempre "en deuda" a todo el mundo — se corrigió para mirar solo los cargos cuya fecha ya venció.
- **Actividad reciente**: reemplaza "Últimos 5 pagos realizados" por un feed con hora real de carga y un desplegable para elegir ver los últimos 3 (por defecto), 5 o 10 movimientos.
- **Más deuda / Menos deuda**: mismos rankings de siempre, ahora numerados.

## 2026-08-21 — Ajustes de identidad visual y filtro de meses en el Resumen

- Los títulos de todas las tarjetas del dashboard pasaron de gris a celeste (`sky-700`), y la dona de "Medios de pago" ahora usa distintos tonos de azul en vez de mezclar colores — los colores que indican estado (verde/ámbar/rojo en deuda, familias al día, etc.) se dejaron sin tocar a propósito, porque ahí el color transmite información real.
- **Cobranza mensual** ahora tiene su propio desplegable para elegir ver los últimos 3 (por defecto), 6 o 10 meses. Se corrigió en el camino un bug: el gráfico cambiaba de alto según la cantidad de meses elegida (por estar armado con un `viewBox` que se escalaba proporcionalmente al ancho) — ahora el ancho crece en píxeles fijos por mes y el alto queda siempre constante, apareciendo scroll horizontal solo cuando hace falta.

## 2026-09-03 — Barra lateral del admin con imagen de fondo

- La barra lateral del panel de administración ahora tiene de fondo una imagen de montañas con la marca Azimut, con un velo blanco semitransparente encima para que el menú se siga leyendo bien.
- El ícono y el nombre del administrador se movieron a la derecha de la barra.
- La pantalla principal quedó con un celeste plano simple (`sky-100`). Se probaron varias formas de que el color de fondo de la pantalla principal se fundiera con la imagen de la barra lateral (degradé fijo, degradé calculado a partir de la imagen, un difuminado de la propia imagen como transición) pero ninguna terminó de verse bien — queda pendiente retomarlo más adelante.

## 2026-09-03 — Corrección: acreditación automática de pagos por fecha equivocada

- Corregido un bug: la regla de "se acredita solo a los 4 días" contaba esos días desde la fecha de pago elegida por la familia (que se puede cargar retroactiva), en vez de contar desde el momento real en que se registró el pago. Un pago en efectivo o transferencia cargado con una fecha de 4-5 días atrás quedaba acreditado al instante, sin pasar por el período de revisión.
- Se corrigió para contar siempre desde el momento real de carga (`created_at`), sin importar qué fecha de pago se haya indicado.

## 2026-09-04 — Íconos en las tarjetas del Resumen (admin)

- Se agregó un ícono junto al título de cada una de las tarjetas del dashboard "Resumen": Miembros totales, Participación por rama, Filtrar por rama, Situación de cobranza, Cobranza mensual, Medios de pago, Próximos vencimientos, Actividad reciente, Más deuda, Menos deuda, Familias al día y Familias con deuda.

## 2026-09-04 — Botón de Imprimir en el Resumen (admin)

- Se agregó un botón "Imprimir" arriba a la derecha del panel de Resumen, a la altura de "Mostrando: ...", que abre el diálogo de impresión del navegador (desde ahí se puede imprimir en papel o guardar como PDF).
- Se armaron estilos de impresión en tamaño A4: se ocultan el menú lateral, la barra superior mobile y el propio botón; las tarjetas mantienen la misma distribución en columnas que se ve en pantalla (sin esto, al imprimir se apilaban en una sola columna); se fuerza la impresión de los colores de fondo (donas, barra de situación de cobranza) que los navegadores omiten por defecto para ahorrar tinta.
- Si la sección "Más información" está desplegada al momento de imprimir, sale incluida en el PDF; si está oculta, no sale (se imprime lo mismo que se ve en pantalla).
- Ajustes para que ninguna tarjeta se vea rota al imprimir en las columnas angostas: la leyenda de las donas (ej. "Participación por rama") pasa a mostrarse debajo de la dona en vez de al lado, el título de "Miembros totales" se apila con el ícono arriba en vez de al lado, y el filtro de "Cobranza mensual" pasa de "Últimos 3 meses" a "3 meses" para no pisarse con el título.

## 2026-09-04 — Paginación en el listado de Miembros

- Se agregó un selector "25 por página / 50 por página / Todos" (25 por defecto) y un pie de tabla con "Mostrando X de Y miembros" + botones Anterior/Siguiente.
- Cambiar cualquier otro filtro (nombre, DNI, rama, familia, estado) vuelve automáticamente a la página 1, pero conserva el tamaño de página elegido.

## 2026-09-04 — Paginación en el listado de Pagos

- Misma lógica que en Miembros: selector "25 por página / 50 por página / Todos" (25 por defecto) y pie de tabla con "Mostrando X de Y pagos" + Anterior/Siguiente, conservando los filtros.
- Se encontró y sacó un límite fijo de 100 resultados que tenía la consulta (sin aviso ni relación con la paginación); ahora "Todos" trae realmente todos los pagos.

## 2026-09-08 — Paginación en Cargos, filtro por defecto y sección Comunicación

- El filtro de estado en Miembros ahora arranca en "Activos" por defecto (antes mostraba todos); sigue pudiéndose cambiar a "Todos" o "Inactivos".
- Se agregó paginación al listado de Cargos con la misma lógica que Miembros y Pagos: selector "25 por página / 50 por página / Todos" (25 por defecto) en la misma línea que el título "Cargos", y pie de tabla con Anterior/Siguiente. Se sacó otro límite fijo de 100 resultados que tenía esta consulta.
- Se creó una nueva sección colapsable "Comunicación" en el menú del admin (arriba de "Administración", en escritorio y mobile), con Mensajes, Grupos de Padres y Fechas importantes — se sacaron de "Administración".
- Ajustes visuales menores: la etiqueta "Fecha scout" en Fechas importantes y el rango de fechas en "Vigencia" de Mensajes ya no cortan en dos líneas; se ensancharon un poco esas dos tarjetas para que entren cómodas.

## 2026-09-11 — Ajustes de la imagen de fondo del menú lateral

- Se reemplazó la imagen de fondo de la barra lateral por una versión de colores sólidos (sin degradé) y se sacó el velo blanco que la atenuaba, para que combine mejor con el celeste del resto del panel.
- Las opciones del menú (Comunicación, Administración, Cerrar sesión) ahora se ven en texto negro con una sombra clara detrás, para que se lean bien tanto sobre la parte clara de la imagen como sobre la montaña oscura. Al pasar el mouse, se resaltan con una sombra celeste.

## 2026-09-11 — Aviso por mail a los administradores cuando se registra un pago

- Nueva pantalla **Notificaciones Pagos** (dentro de Administración): permite cargar la cuenta de Gmail y la contraseña de aplicación que envía los avisos, y un interruptor general para activar/desactivar el envío. Si el día de mañana cambia la cuenta de correo, se actualiza ahí, sin tocar código.
- Cada vez que se registra un pago (Efectivo, Transferencia o Mercado Pago), se manda un mail a los administradores con el detalle (miembro, importe, medio de pago) y si queda pendiente de revisión o ya se acreditó solo. Se envía por SMTP con una cuenta de Gmail del Grupo (`gs1284libertador@gmail.com`), ya que hoy no hay un dominio propio para usar un servicio de mail transaccional. Si el envío falla por lo que sea, el pago se registra igual — nunca depende del mail.
- Se agregó un checkbox **"Recibir notificaciones de pagos por mail"** al alta y a la edición de un administrador (tildado por defecto), para que cada uno pueda optar por no recibir estos avisos.
- Probado en producción: el primer mail cayó en Spam (esperable en una cuenta que recién empieza a mandar correos automáticos) — se corrige marcándolo como "no es spam" desde el mail recibido.

## 2026-09-11 — Notificaciones Pagos pasa a ser parte de Medios de Pago

- Se sacó "Notificaciones Pagos" del menú como pantalla propia y ahora es una tarjeta más dentro de Medios de Pago, debajo de los interruptores de medios habilitados.

## 2026-09-11 — Barra lateral del admin con íconos, minimizable

- Se unificó la barra lateral de escritorio y el menú de celular (antes eran dos componentes distintos: un menú fijo en escritorio y una barra superior con hamburguesa en celular) en una sola barra lateral, presente en cualquier tamaño de pantalla.
- Se agregó un ícono al lado de cada ítem del menú (Resumen, Miembros, Pagos, Cargos, Conceptos, Exportar, Comunicación, Administración).
- Tocando el ícono de Azimut (ahora a la izquierda, con el nombre del administrador al lado) se minimiza/expande toda la barra: minimizada solo se ven los íconos, con el nombre de cada sección como tooltip al pasar el mouse.
- En celular arranca minimizada por defecto, para no robarle espacio a la pantalla principal.
- Con la barra minimizada, tocar el ícono de Comunicación o Administración abre un menú flotante al lado con las opciones de ese grupo (se cierra tocando afuera o eligiendo una opción). Se corrigió en el camino un bug: el primer intento cerraba el menú flotante antes de que el clic en una opción llegara a navegar, porque el detector de "clic afuera" no distinguía un clic dentro del propio menú flotante.

## 2026-09-14 — Límite de intentos de ingreso para administradores

- El login de administrador ahora bloquea el email por 3 minutos después de 3 intentos fallidos seguidos, mismo mecanismo que ya tenía el login familiar (ahí son 5 intentos y 5 minutos). El login pasó a resolverse en el servidor (antes se hacía directo desde el navegador) para poder llevar la cuenta de intentos de forma confiable.

## 2026-09-14 — Menú mobile de Mi Cuenta como cajón deslizable

- El menú del celular en Mi Cuenta pasó de ser un panel que empujaba la pantalla hacia abajo a un cajón que se desliza desde la izquierda por encima de todo el contenido, con un fondo oscuro detrás que lo cierra al tocar cualquier parte de la pantalla.

## 2026-09-14 — Animaciones en los gráficos de Movimientos

- La torta de "Detalle de cargos" ahora se dibuja con un barrido animado (como un reloj) cada vez que se entra a esa solapa, en vez de aparecer directo con todas las porciones ya dibujadas.
- Las dos barras de "Pagos/Cargos" (cargos y pagos) ahora crecen juntas desde vacías hasta su tamaño real al entrar a esa solapa, para mostrar movimiento. El resto (la guía de fecha, los montos y el control deslizante) sigue funcionando igual, sin animación.
- Cada movimiento de la solapa "Listado" cae desde arriba en cascada al entrar a la sección, uno detrás del otro con un pequeño retraso escalonado, en vez de aparecer todos de golpe. Como contrapartida, el filtro interno (Todos/Cargos/Pagos) vuelve a "Todos" cada vez que se reingresa a la solapa.
- Los valores de la tarjeta principal de saldo (saldo, deuda total, total pagos, pendiente de acreditar y el desglose por hermano) hacen un ligero movimiento descendente cada vez que la tarjeta vuelve a mostrarse (al entrar a Mi Cuenta o al volver a Principal desde otra sección).

## 2026-09-15 — Barra de "Progreso de pago" en la tarjeta de saldo

- Dentro de "Más información" de la tarjeta de saldo, se agregó una barra de progreso con efecto 3D (celeste, con brillo arriba y sombra abajo) que muestra el pagado vs. la deuda total, y se anima creciendo desde 0 cada vez que se abre esa sección.
- El aviso de próximo vencimiento ahora se muestra en dos líneas: "Próximo evento: [nombre]" y "Vencimiento: [fecha]" (antes iba todo junto en una sola línea).
- El panel de "Más información" ahora se abre y se cierra con un colapso de altura animado (como un acordeón), en vez de aparecer/desaparecer de golpe.

## 2026-09-15 — Corrección: mensaje de error al actualizar el Perfil

- Al guardar cambios de Perfil (foto, teléfono, redes sociales) o cambiar la contraseña desde ahí, un error real quedaba escondido detrás del mensaje genérico de Next.js en producción ("An error occurred in the Server Components render..."), en vez de mostrar el motivo real. Se corrigió con el mismo patrón ya usado en el resto de la app (las acciones devuelven el error en vez de lanzarlo).
- Se probó de nuevo y no tiraba error, pero la foto tampoco se veía actualizada — la causa real era otra: la pantalla no le pedía a Next.js que refresque los datos después de guardar (se quedaba mostrando la foto vieja hasta recargar a mano), y además cada foto se guardaba con el mismo nombre de archivo, así que el navegador podía seguir mostrando la versión en caché aunque el archivo ya hubiera cambiado. Se corrigieron las dos cosas.

## 2026-09-15 — Foto de perfil ampliable

- Tocando la foto de perfil (en la barra superior mobile, en la barra lateral de escritorio, o en la ficha de un miembro dentro del buscador de Social) la imagen viaja animada hasta el centro de la pantalla y se agranda para verse completa, con un fondo oscuro detrás. Tocando cualquier parte fuera de la foto ampliada, vuelve a achicarse a su lugar original. No funciona sobre el logo de relleno que se muestra cuando alguien todavía no cargó una foto propia.

## 2026-09-18 — Fondo ilustrado en la tarjeta de saldo

- La tarjeta de saldo de Mi Cuenta (Principal) ahora usa como fondo una ilustración de montañas en tonos azules, en vez del degradado liso que tenía antes, cubierta con un velo celeste semitransparente para que los datos sigan leyéndose bien. El tamaño y el contenido de la tarjeta no cambiaron.
- Se agrandaron un poco los textos "Saldo actual"/"Saldo total entre hermanos", "Deuda total", "Total Pagos" y el aviso de pagos pendientes de acreditar, dentro de esa misma tarjeta.

## 2026-09-19 — Fondo ilustrado en el menú de Mi Cuenta (celular)

- El menú lateral que se desliza desde el ícono de hamburguesa (en la vista de celular de Mi Cuenta) ahora tiene de fondo la misma línea gráfica de montañas de la app, con un velo celeste, en vez de quedar blanco liso.
- Se achicó un poco su ancho (de 288px, hasta 80% de la pantalla, a 240px, hasta 65%) para que no tape tanto el contenido en celulares chicos.

## 2026-09-21 — Íconos en el menú de Mi Cuenta

- Cada opción del menú de Mi Cuenta (Principal, Social, Mensajes, Descargas, Consultas, Perfil y Salir) ahora tiene su ícono, tanto en el menú deslizable de celular como en la barra lateral de escritorio — antes eran solo texto.

## 2026-09-21 — Encuestas

- Nueva sección "Encuestas", tanto en Administración como en Mi Cuenta. El admin arma una encuesta (título, descripción, opción única o texto libre, vigencia) dirigida a Todos / una Rama / Hermanos / un Participante — mismo esquema que Mensajes — y elige si se responde una vez por chico o una sola vez por familia.
- Cada encuesta se puede compartir con un link corto (`app.azimut-scout.ar/e/<código>`) para mandar por WhatsApp: quien lo abre sin haber iniciado sesión pasa primero por el login de siempre (rama, nombre y contraseña) y cae directo en esa encuesta al terminar.
- En Mi Cuenta, "Encuestas" es una pestaña más del menú (como Mensajes) con el listado de pendientes/respondidas; abrir una encuesta puntual para responderla sí es una página aparte, necesario para que el link funcione.
- En Administración, la ficha de cada encuesta muestra el link para compartir, y una tarjeta de Resultados (desplegable) con dos gráficos de torta — porcentaje por respuesta y participación por rama —, cuántos respondieron y un botón para exportar todo a PDF (con la opción de incluir o no la nómina de quiénes respondieron y quiénes faltan, agrupada por rama en columnas).

## 2026-09-22 — Control de rango de fechas (Mensajes, Encuestas, Fechas importantes)

- En los tres lugares donde se carga una vigencia con fecha de inicio y fin (Mensajes, Encuestas, Fechas importantes), la fecha de fin ya no deja elegir un día anterior al de inicio — el campo lo bloquea directamente.
- De paso se corrigió que, si igual llegaba una fecha inválida (o cualquier otro dato inválido) al guardar, se mostraba la pantalla de error genérica de producción en vez del motivo real — ahora los tres formularios muestran el mensaje real, igual que ya pasa en el resto de la app.

## 2026-09-22 — Fondo del panel de Administración

- La barra lateral de Administración ahora usa la misma ilustración de montañas que el menú de Mi Cuenta (`fondo-sidebar_Micuenta.png`), en vez de la imagen anterior — se eliminó del repositorio por quedar sin uso.
- Se probó un fondo ilustrado también en la pantalla de Resumen, con un velo celeste y anclado a la ventana (en vez del contenido, que en pantallas con muchas tarjetas es mucho más alto) para que combine con el tono de la barra lateral — queda pendiente de retomar más adelante, probablemente cambiando alguna de las dos imágenes.

## 2026-09-22 — Ajustes en el dashboard de Resumen

- Se redujo el padding y los espaciados internos de las tarjetas de la primera fila (Miembros totales, Participación por rama, Filtrar por rama) y de la segunda (Situación de cobranza, Cobranza mensual, Medios de pago) — incluyendo achicar el alto fijo del gráfico de Cobranza mensual — para que ninguna quede cortada en pantallas más chicas.
- El número de **Miembros totales** ahora queda centrado (vertical y horizontalmente) en el espacio de la tarjeta, y se agrandó para destacarse más.
- Al imprimir o exportar a PDF la pantalla de Resumen, el fondo ilustrado ya no aparece: queda siempre blanco.
- **Miembros totales** ahora respeta el filtro de "Filtrar por rama": si se elige una rama, muestra la cantidad (y la tendencia vs. mes anterior) solo de esa rama, en vez del total general siempre.

## 2026-09-23 — Corrección: fondo de la barra lateral de Administración casi invisible

- La ilustración de montañas de la barra lateral (`fondo-sidebar_Micuenta.png`) se veía casi en blanco en pantallas anchas de escritorio: el ajuste anterior calculaba el recorte de la imagen contra el ancho de toda la ventana en vez del angosto de la barra, así que la agrandaba de más y solo dejaba ver una tira de cielo liso. Se corrigió dándole a la barra su propio alto fijo de pantalla (se mantiene siempre visible al hacer scroll) para que el recorte se calcule contra su tamaño real y angosto — las montañas vuelven a verse.

## 2026-09-23 — Auditoría de seguridad (Strix) y primeras correcciones

- Se corrió un análisis de seguridad estático con [Strix](https://github.com/usestrix/strix) sobre una copia del código sin credenciales. De los hallazgos, se corrigieron los dos más urgentes:
- Se actualizó `next` de `16.2.10` a `16.3.6`, que resuelve 5 vulnerabilidades conocidas de la librería (incluyendo una de ejecución remota de código en servidores Windows y una de denegación de servicio vía Server Actions).
- El webhook de Mercado Pago (`/api/mercadopago/webhook`) ahora valida la firma `x-signature` de cada aviso antes de procesarlo, para que no cualquiera en internet pueda gatillarlo con un `paymentId` inventado y gastar la cuota de la API de MP. La clave secreta del webhook se carga en /admin/medios-pago/mercado-pago (separada por ambiente prueba/producción, distinta del access token) — mientras no esté cargada, el webhook sigue funcionando igual que antes (sin esta protección) para no cortar pagos en producción.
- Quedan pendientes de una próxima pasada: autorización explícita en los server actions de admin (hoy dependen solo de RLS), la política de lectura de `perfiles` que expone teléfono/redes a todo el grupo, HTML injection en el email de notificación de pago, y el resto de los CVEs de dependencias transitivas (menor severidad, ya cubiertos en parte por el upgrade de Next.js).

## 2026-09-23 — Resto del backlog de la auditoría de seguridad

- **Autorización explícita en el panel de administración**: los 14 archivos de Server Actions bajo `/admin` que solo verificaban que hubiera sesión (dejando la autorización exclusivamente en manos de las políticas RLS) ahora también verifican explícitamente el rol de administrador, con un helper común (`requireAdmin` en `src/lib/supabase/require-admin.js`). Si alguna policy RLS tuviera un gap a futuro, esta es la segunda barrera.
- **`preguntarConsulta` (el asistente SanMa) ahora exige sesión iniciada** — antes cualquiera sin loguearse podía consumir la cuota paga de la API de Gemini.
- **HTML injection corregido en el email de notificación de pagos**: el medio de pago (dato de un formulario) y los nombres de miembros ya se escapan antes de insertarse en el cuerpo HTML del mail a los administradores.
- **Opt-out de teléfono/redes sociales en el directorio de Social**: cada miembro puede desmarcar, desde su Perfil, que su teléfono y redes se muestren a otras familias del grupo (columna `mostrar_contacto` en `perfiles`, visible por defecto = comportamiento actual sin cambios para quien no toque nada).
- **Límite de intentos de login en Supabase**: se confirmó con una prueba directa contra la API de Supabase (bypasseando la app) que el límite de la plataforma (`Rate limit for sign-ups and sign-ins`, configurado en 5 cada 5 minutos desde el dashboard) no se está aplicando — es un bug conocido y todavía abierto de Supabase ([supabase/auth#2333](https://github.com/supabase/auth/issues/2333)). Se decidió no agregar CAPTCHA al login familiar (mucha fricción para el caso de uso) y aceptar el riesgo residual mientras Supabase no lo resuelva; el límite propio de la app (`intentos_login`, 5 cada 5 min) sigue siendo la única protección real hoy.
- Quedan los CVEs de dependencias transitivas de menor severidad (ya mitigados en su mayoría por el upgrade de Next.js) como único ítem restante del reporte original de Strix.

## 2026-09-23 — Cierre de los CVEs de dependencias transitivas

- `npm audit` quedó en 0 vulnerabilidades altas/críticas; nanoid, postcss y brace-expansion ya habían quedado resueltos por el upgrade de Next.js y el `npm audit fix` anteriores.
- Único ítem restante: `exceljs@4.4.0` (la última versión estable) trae `uuid@8.3.2`, con una advisory moderada (GHSA-w5hq-g745-h8pq) sobre `uuid.v4()/v5()/v6()` cuando se les pasa un buffer propio. Se revisó el código fuente de exceljs: solo usa `uuidv4()` sin argumentos (para IDs de reglas de formato condicional, que esta app ni siquiera usa), por lo que la ruta vulnerable nunca se ejecuta acá. La única corrección que ofrece `npm audit fix --force` es bajar exceljs a la versión 3.4.0 (breaking change, sin arreglar nada real en este caso), así que se dejó como está — riesgo aceptado, no explotable en este uso.
- Con esto se cierra por completo el backlog del reporte de Strix.

## 2026-09-23 — Permisos explícitos de la Data API de Supabase

- Supabase deja de otorgar automáticamente permisos de la Data API a las tablas nuevas del esquema `public` a partir del 30/10/2026. Se agregó la migración `031_grants_explicitos.sql`, que deja escritos los `GRANT` de todas las tablas y vistas actuales, para que recrear la base desde las migraciones (proyecto nuevo, preview, `db reset`) siga funcionando. Solo agrega permisos: en producción no cambia nada.
- Sin sesión (`anon`) solo se puede leer lo que usa la pantalla de ingreso: `ramas` y `miembros_publico`.
- De ahora en adelante, cada migración que cree una tabla o vista tiene que incluir sus propios `GRANT`.
- **Fuga de datos corregida en las vistas de pagos y saldos**: `estado_pagos` y `saldos_miembros` se ejecutaban con los permisos de su dueño y salteaban el RLS, así que cualquiera con la clave pública, incluso sin iniciar sesión, podía leer los pagos y saldos de todo el grupo desde la API de Supabase (comprobado: 26 pagos y 73 saldos visibles sin login). La migración `032_vistas_security_invoker.sql` las pasa a `security_invoker` y les quita el acceso a `anon`: los administradores siguen viendo todo y cada familia solo lo suyo.

## 2026-09-23 — Progreso de pago en la tarjeta de saldo del administrador

- La tarjeta de saldo de cada miembro, en su ficha dentro de Administración, ahora también muestra la barra de "Progreso de pago" dentro de "Más información" — la misma que ya tenía la tarjeta de saldo de la familia en Mi Cuenta, con la misma animación, pero en versión clara para combinar con el resto del panel.

## 2026-11-01 — Mensajes: marcar como leído

- Cada mensaje en Mi Cuenta tiene ahora un botón "Marcar como leído" (queda verde con un tilde y se puede desmarcar). La marca es por familia: si un hermano lo marca, queda leído para todos los hermanos; un participante sin familia asignada se trata como una familia de uno solo, igual que en Encuestas.
- Migración `033_mensaje_lecturas.sql`: nueva tabla `mensaje_lecturas` con RLS (cada familia ve y modifica solo sus marcas, y solo de mensajes que le corresponden) y sus `GRANT`.

## 2026-11-01 — Mensajes: archivos adjuntos PDF

- Los mensajes pueden llevar hasta 3 PDFs adjuntos (4 MB en total). En Administración, el formulario de mensaje tiene una sección "Archivos adjuntos (PDF)" para agregar y quitar archivos, y el listado muestra un 📎 con la cantidad. En Mi Cuenta, cada mensaje muestra sus archivos como tarjetas que se abren en una pestaña nueva.
- Los archivos viven en un bucket privado (`mensajes-adjuntos`) y se abren con un link firmado de 60 segundos, que solo se genera si la familia puede ver ese mensaje (`/mensaje-adjunto/<id>`). Se valida en el servidor que realmente sean PDF (cabecera `%PDF-`), y al borrar un mensaje también se borran sus archivos.
- Migraciones `034_mensaje_adjuntos.sql` (tabla `mensaje_adjuntos`, RLS, grants y bucket) y `035_adjuntos_solo_autenticados.sql` (quita el acceso de `anon` a `mensaje_adjuntos` y `mensaje_lecturas`: sin sesión se podían leer los nombres de los adjuntos de mensajes para "Todos").

## 2026-11-01 — Cierre de lectura sin sesión en mensajes, perfiles, encuestas y fechas

- Cualquiera con la clave pública de Supabase (que viaja en el navegador) podía leer, sin iniciar sesión, los mensajes dirigidos a "Todos", los **perfiles** (teléfono, redes sociales y foto), las encuestas dirigidas a "Todos" y el calendario de fechas importantes. Es el mismo tipo de fuga que ya se había cerrado en pagos y saldos.
- Migraciones `036_mensajes_solo_autenticados.sql` y `037_perfiles_encuestas_fechas_solo_autenticados.sql`: se les quita el acceso a `anon` y sus políticas de lectura quedan limitadas a usuarios con sesión. Verificado: sin sesión esas tablas ya no devuelven nada, y lo único legible sin ingresar queda en `ramas` y `miembros_publico` (lo que necesita la pantalla de ingreso). El link corto `/e/<código>` sigue funcionando (usa el cliente admin).
- Pendiente: el opt-out "no mostrar mi contacto" de los perfiles se aplica solo en pantalla, no en la base; un miembro logueado que consulte la API directo todavía podría leer el teléfono de quien lo ocultó.

## 2026-11-01 — El opt-out de contacto ahora se aplica en la base

- "No mostrar mi contacto" (Perfil) se aplicaba solo en pantalla: la app traía los perfiles de todo el grupo y ocultaba teléfono y redes al dibujar el directorio de Social, pero un miembro logueado que consultara la API directo podía leer el teléfono de quien lo había ocultado (comprobado con usuarios de prueba).
- Migración `038_perfiles_directorio.sql`: nueva vista `perfiles_directorio`, que entrega a todo el grupo la foto y, solo de quienes lo permiten (y siempre de uno mismo), teléfono y redes. El directorio de Social ahora lee esa vista.
- Migración `039_perfiles_solo_propios.sql`: la tabla `perfiles` pasa a ser legible solo por su dueño y por los administradores. Se ejecuta después de publicar el código que lee la vista.

## 2026-11-08 — Mismo fondo en todas las secciones de Administración

- El fondo ilustrado de Resumen (montañas con velo celeste) ahora se ve en todas las secciones del panel de Administración (Pagos, Miembros, Cargos, Conceptos, Mensajes, etc.), no solo en Resumen: se movió al layout compartido del panel. Queda anclado a la ventana, así que se ve igual en pantallas cortas y en las de listas largas. Al imprimir o exportar a PDF sigue saliendo siempre sobre fondo blanco.

## 2026-11-09 — Encuestas: porcentaje de respuestas

- En los resultados de cada encuesta (Administración), la leyenda "Respondieron X de Y" ahora suma el porcentaje que representan, por ejemplo "Respondieron 41 de 67 (61%)". Lo mismo en el PDF exportado.

## 2026-11-10 — Miembros: confirmación al guardar los cambios de la ficha

- Al guardar los datos de un miembro en su ficha (Administración), ahora aparece un mensaje que confirma el cambio. Si se lo deja Inactivo avisa que quedó Inactivo y que ya no aparece en el listado salvo que se filtre por "Inactivos" o "Todos"; si queda Activo, lo confirma en verde. El botón muestra "Guardando..." mientras trabaja, y la cabecera de la ficha muestra una etiqueta "Inactivo" junto al nombre.
- Si el guardado falla, ahora se muestra el motivo real en el formulario en vez de la pantalla de error genérica de producción.

## 2026-11-10 — Encuestas: colores de ramas en la torta

- En los resultados de cada encuesta (Administración), la torta "Participación por rama" ahora usa el color de cada rama: Manada amarillo, Unidad Scout verde, Caminantes celeste, Rovers rojo y Adultos violeta. Lo mismo en el PDF exportado. La torta de "Respuestas" mantiene su paleta general.

## 2026-11-12 — Mi Cuenta: menú del celular más espaciado

- En el menú lateral de Mi Cuenta en el celular, los ítems (Principal, Social, Mensajes, etc., más Perfil y Salir) ahora están más separados entre sí (de 36 a 42 px entre uno y otro) y con la letra un poco más grande (de 16 a 17 px), para que sea más cómodo de leer y de tocar.

## 2026-11-13 — Aviso de encuesta cerrada y pantalla 404 en español

- Al abrir el link de una encuesta que ya cerró (por ejemplo, desde un mensaje viejo de WhatsApp), Mi Cuenta ahora muestra "Esta encuesta ya cerró" con la fecha en que terminó el plazo y un botón para volver. Antes aparecía una pantalla de error 404, y dos familias creyeron que la app estaba rota.
- La pantalla 404 de toda la app (links incompletos, páginas que no existen) ahora está en español, con el logo de Azimut y un botón "Volver al inicio", en lugar de la pantalla en inglés que trae Next.js.

## 2026-12-01 — Bitácora de SanMa: base de datos (sin pantallas todavía)

- Primera parte de la sección nueva "Bitácora de SanMa". Todavía no hay pantallas: nada cambia para las familias ni para Administración, y la sección queda apagada.
- Migraciones 040 y 041 (ya ejecutadas en Supabase): tarjetas, desafíos, puntos, premios por categoría y favoritos, con dos depósitos privados para los PDF y las portadas.
- Reglas que controla la propia base: solo un miembro activo puede leer la sección (no alcanza con haber iniciado sesión); las respuestas correctas no llegan al celular antes de acertar; los puntos solo los suma la corrección (10 al primer intento, 5 en un reintento desde el día siguiente); una tarjeta con respuestas se puede ocultar pero no eliminar; y una clave mal cargada se corrige sumando puntos, sin quitarlos.
- Probado con cuentas temporales que se borraron al terminar (121 comprobaciones).

## 2026-12-01 — Bitácora de SanMa: panel de Administración y pantallas de las familias

- Publicado en producción con la sección **apagada**: las familias no ven nada hasta que un administrador encienda el interruptor (Administración → Comunicación → Bitácora), una vez revisado el contenido. Lo único que cambia desde ya para todos es Principal (más rápido, ver abajo).
- **Administración → Comunicación → Bitácora**: listado de tarjetas con buscador y estado del desafío, interruptor para mostrar u ocultar toda la sección, y alta/edición de tarjetas. Al subir un PDF la app lo revisa sola (título, categoría, cantidad de páginas y portada) y muestra cómo lo van a ver las familias (tarjeta, documento y desafío). El PDF se sube directo a Supabase, no pasa por el servidor.
- **Desafío por tarjeta** (migración 042, ya ejecutada): tres preguntas con tres respuestas cada una, una correcta y una explicación. Una tarjeta no se puede mostrar con el desafío a medias. Si ya hay respuestas, no se puede cambiar la correcta ni borrar preguntas: se usa "Corregir y recalcular", que antes muestra qué cambia y nunca quita puntos. Probado con cuentas temporales (73 comprobaciones).
- **Mi Cuenta → Bitácora**: buscador, las cuatro secciones, tarjetas por categoría, Mis favoritos y lector del PDF dentro de la app (con letra ampliable y botón de compartir cuando la tarjeta lo permite). Se ve con el mismo marco que el resto de Mi Cuenta: barra lateral en la computadora y solo la flecha de volver en el celular.
- **Principal más rápido**: la pantalla Principal de Mi Cuenta pedía unas 17 cosas a la base una atrás de la otra; ahora las pide juntas. En una prueba con un miembro temporal pasó de ~1,6 s a ~0,5 s, con el mismo contenido. Mientras carga muestra una silueta de la pantalla en lugar del círculo giratorio.

## 2026-12-01 — Bitácora de SanMa: desafíos, puntos e insignias

- La sección sigue apagada: se enciende desde el interruptor de Administración cuando se apruebe el contenido. Las 19 tarjetas y sus 57 preguntas ya están cargadas en Administración, ocultas salvo la 01 y la 02.
- **Desafío de cada tarjeta**: tres preguntas, de a una, con tres respuestas mezcladas. La base corrige y calcula los puntos: 10 por acertar al primer intento, 5 en un reintento (desde el día siguiente), nunca se restan. La respuesta correcta y la explicación no llegan al celular hasta acertar. Si se sale a mitad, lo respondido queda guardado; si falla la conexión, la respuesta elegida se conserva para reenviar, y un envío repetido no suma dos veces.
- **El desafío del Libertador** (`/mi-cuenta/bitacora/puntos`): puntaje total ("N de M puntos"), las cuatro **Insignias** (una por sección, se gana al completar todos sus desafíos y se conserva aunque se sumen tarjetas), el **Registro** de puntos por tarjeta y día, y las reglas. Una tarjeta oculta que ya se respondió sigue contando; una que no, no.
- **Franja de insignias** en Principal: entre el menú y el nombre en el celular (en un renglón propio si el nombre ocupa más de dos líneas) y bajo el nombre en la barra lateral de la computadora, también dentro de la Bitácora. Muestra solo las insignias y el puntaje de quien ingresó, aunque tenga hermanos; al tocarla abre El desafío del Libertador. No se muestra si no hay desafíos publicados ni respondidos.
- En el inicio de la Bitácora, tarjeta de acceso a El desafío del Libertador; cada sección muestra su avance y cada tarjeta con desafío, una etiqueta con los puntos que faltan.
- Probado con cuentas temporales que se borraron al terminar (63 comprobaciones: desafío completo, reintento, insignia, hermanos, tarjetas ocultas, sin conexión y la franja en tres anchos de pantalla).

## 2026-12-01 — Actualización de seguridad de Next.js

- Next.js pasó de la versión 16.3.6 a la 16.4.6, que corrige varios avisos de seguridad publicados en octubre (entre ellos uno crítico en la optimización de imágenes y otro de denegación de servicio con las acciones del servidor, que esta app usa).
- No cambia nada de lo que ven las familias ni Administración. Se verificó que compila y que las pantallas, el panel y las acciones del servidor funcionan igual (prueba con cuentas temporales sobre la versión en desarrollo, que incluye todo el código actual).

## 2026-12-01 — PDF y guía de la Bitácora, recursos gráficos y librería three

- Carpeta `bitacora-contenido/`: las 19 tarjetas en PDF, el diseño y el pedido para generarlas (sin las preguntas ni respuestas de los desafíos), recursos e íconos, con un README.
- Se sumó la librería `three` (por ahora solo la usan los componentes SanMa, que siguen fuera del repositorio) y nuevas imágenes en `public/` (variantes 2D y 3D de los íconos de la barra lateral, dos imágenes de Consultas y un GIF), todavía sin uso en las pantallas.

## 2026-12-02 — Bitácora: ícono del menú con el estilo de los demás

- El ícono de Bitácora en el menú de Mi Cuenta ahora es un contorno del mismo azul y grosor que los de Principal, Social, Mensajes, Encuestas, Descargas y Consultas (cuaderno con brújula), en lugar del cuaderno con relleno celeste que desentonaba.

## 2026-12-02 — Bitácora: tarjetas del inicio y de puntos

- En el inicio de la Bitácora, la tarjeta del Buscador pasa a ser blanca, como la mayoría de las tarjetas de la app.
- La tarjeta de El desafío del Libertador (inicio) y el recuadro de puntaje de su pantalla de puntos usan ahora el fondo azul de montañas que antes tenía el Buscador, con el texto en blanco.


## 2026-12-02 — Esqueleto de carga en Perfil y en el detalle de una encuesta

- Al entrar a Perfil o a una encuesta ya no aparece la brújula girando: se ve un esqueleto con la misma forma de la pantalla (tarjeta de título y tarjetas grises), como en Principal y en la Bitácora, y no hay salto cuando llegan los datos.

## 2026-12-02 — Ícono del desafío con los puntos, en lugar de la franja de insignias

- Se quitó la franja con las cuatro insignias que aparecía en Principal. En su lugar hay un solo ícono (la montaña con bandera) ubicado entre la foto de perfil y el nombre, con los puntos obtenidos sobre una esquina. Al tocarlo se abre El desafío del Libertador, donde siguen estando las insignias.
- Ya no hace falta medir el nombre para pasar la franja a otro renglón: el ícono es chico y el nombre se acomoda a su lado. Se ve igual en la barra del celular, en la barra lateral de la computadora y en la de la Bitácora.
- Nuevo archivo `public/Barra Lateral Familias/Desafio.png`. Como la sección sigue apagada, las familias no lo ven todavía.

## 2026-12-02 — Bitácora: se corrigió el círculo entre la tarjeta y el desafío

- Al abrir el desafío de una tarjeta y volver con la flecha del desafío, se abría la tarjeta como una pantalla nueva. El historial quedaba tarjeta → desafío → tarjeta, y la flecha (o el botón Atrás) de esa tarjeta llevaba otra vez al desafío, sin poder salir de ahí.
- Ahora la flecha del desafío y el botón "Volver a la tarjeta" retroceden una pantalla, igual que el botón Atrás del celular. Si el desafío se abrió por otro camino (por ejemplo, tras recargar la página), la tarjeta reemplaza al desafío en el historial en lugar de sumarse.

## 2026-12-02 — Bitácora: inicio más compacto, título del desafío e íconos nuevos

- El inicio de la Bitácora es más compacto (Buscador, secciones, favoritos y tarjeta de El desafío del Libertador con menos relleno y espacios más chicos; en las secciones el ícono va al costado del nombre), para que la tarjeta del desafío se vea completa sin scrollear en celulares de 360×740 y 411×800.
- La pantalla de preguntas del desafío ahora se titula "Desafío del Libertador" en lugar de "Desafío".
- Las barras de título usan los íconos nuevos: el cuaderno para la Bitácora (inicio, Mis favoritos y tarjeta no disponible) y la montaña con bandera para el desafío (preguntas y pantalla de puntos), en `public/Barra Lateral Familias/2D/` (versiones de 128 px). Las pantallas de cada sección siguen con el ícono de su categoría.

## 2026-12-02 — El desafío del Libertador: la flecha vuelve a donde estabas

- La flecha de la pantalla de puntos llevaba siempre a la Bitácora, aunque se hubiera entrado desde Principal (tocando el ícono de la montaña junto a la foto). Ahora retrocede una pantalla, como el botón Atrás del celular: vuelve a Principal si se entró desde ahí, a la Bitácora si se entró desde la Bitácora, y al final del desafío si se entró desde el botón "Ver El desafío del Libertador". Si la pantalla se abre por recarga o enlace directo, la flecha lleva a la Bitácora.

## 2026-12-02 — Bitácora: recuadro del desafío en cada tarjeta

- El recuadro "Desafío" que aparece al final de cada tarjeta ahora se titula "Desafío del Libertador", lleva a la izquierda el ícono de la sección (el mismo de la barra de título) y su botón ("Hacer el desafío", "Seguir el desafío" o "Repasar el desafío") ocupa todo el ancho del recuadro.

## 2026-12-02 — Bitácora: documentos con el logo al inicio y al final

- Se reemplazaron los 19 PDF de las tarjetas por una versión con el logo al comienzo y al final del documento. El texto es el mismo. Se hizo directamente en la base de datos y el almacenamiento (sin tocar el código): cambiaron solo el archivo, su peso y su cantidad de páginas; título, descripción, portada, visibilidad, preguntas y resultados quedaron igual.
- La versión de cada documento subió de 1 a 2, así que los celulares que ya lo habían abierto lo descargan de nuevo en lugar de mostrar el anterior guardado.
- Con el logo, 7 documentos pasaron a tener una página más porque un bloque final (por ejemplo "Consejo scout") quedó solo en la última: tarjetas 01, 10, 11, 14, 15, 16 y 19.
- Los PDF anteriores quedaron respaldados fuera del repositorio.

## 2026-12-02 — Bitácora: "categorías" en lugar de "secciones"

- En las pantallas de las familias, lo que se llamaba "Secciones" (Equipamiento y preparación, Técnicas y habilidades, Seguridad y cuidado, Espíritu Scout) pasa a llamarse "Categorías": el título del inicio de la Bitácora, "En esta categoría" en cada tarjeta, los botones "Volver a las categorías", "Ver las categorías" e "Ir a las categorías", el aviso de categoría vacía, la descripción de la barra de puntos y el texto de las insignias. También se ajustó la guía para las familias.

## 2026-12-03 — Menú lateral de escritorio con el mismo aspecto que el del celular

- La barra lateral que se ve con la pantalla en horizontal (escritorio y celular acostado) ahora tiene el mismo fondo (ilustración de montañas con velo celeste) y el mismo espaciado y tamaño de letra e íconos que el cajón del celular en vertical. "Perfil" y "Salir" pasaron a ser opciones comunes de la lista, igual que en el celular.
- La barra queda fija a la altura de la pantalla (no se estira con páginas largas) y, si la ventana es muy baja, se puede desplazar por dentro. Aplica a Principal y a la Bitácora; el esqueleto de carga de Principal usa el mismo fondo.
- El fondo del menú pasó a definirse en un solo lugar (`items-cuenta.js`) y lo comparten el cajón del celular y la barra de escritorio.

## 2026-12-07 — Administración: leyenda del interruptor de la Bitácora

- Debajo de "Sección para las familias" todavía decía que las pantallas de las familias no estaban en la app. Ahora el texto depende del estado: encendida, avisa que las familias ven la Bitácora en Mi Cuenta; apagada, que no la ven.

## 2026-12-07 — Insignias del desafío con parches bordados

- Las cuatro insignias de "El desafío del Libertador" pasan a ser parches bordados: a color cuando se obtienen y en gris mientras están pendientes (reemplazan al ícono de la categoría con aro dorado o atenuado). Lo obtenido se destaca con fondo y borde celestes, como el resto de la app, en lugar del amarillo anterior. Se ven en la pantalla de puntos, en la tarjeta del desafío del inicio de la Bitácora y en el aviso "¡Insignia lograda!", en los tres casos un poco más grandes que antes. Los íconos de las categorías en el resto de la Bitácora no cambian.
- Archivos en `public/bitacora/parches/` (256 px, WebP, 21 a 32 KB cada uno), generados a partir de los de 512 px.
- Se corrigió en el manual de administración la mención de la franja de insignias junto al nombre, que ya no existe.

## 2026-12-07 — Administración: ranking del desafío del Libertador

- Pantalla nueva en Administración > Bitácora > **Ranking del desafío**: miembros activos ordenados por puntos, con puesto, rama, insignias y puntaje, y un filtro para ver los 5 primeros, los 10 primeros o todos los miembros (al entrar se muestran los 5 primeros). Quienes empatan comparten puesto (por eso "los 5 primeros" puede mostrar más de cinco) y quien no sumó puntos aparece solo en "Todos los miembros", sin puesto. Solo lee datos; no hace falta ninguna migración.
- En el listado de la Bitácora, el interruptor de la sección para las familias ocupa ahora media línea y comparte el renglón con el acceso al ranking.

## 2026-12-07 — Administración: esqueletos de carga en todas las pantallas

- Cada pantalla del panel muestra ahora, mientras llegan los datos, un esqueleto con su forma (resumen, tabla, listado o formulario) y su título, en lugar de quedarse en la pantalla anterior sin señal de que algo pasa.
- Al tocar un ítem del menú aparece al instante una rueda sobre su ícono (o junto al texto, en Comunicación y Administración) hasta que abre la pantalla. En la barra minimizada, el menú flotante de esos grupos se cierra al llegar a la pantalla y no apenas se toca.
- Técnica: `loading.js` en las pantallas sin subpantallas y `<Suspense>` dentro de la propia página en los listados (con un `loading.js` en el listado, su esqueleto aparecía por un instante al entrar a sus subpantallas). Los esqueletos están en `src/app/admin/(protected)/esqueleto.js`. No se cambió el `prefetch={false}` del menú.

## 2026-12-07 — Administración: Resumen más rápido y sin el límite de 1000 filas

- **Imágenes:** los íconos de las tarjetas y del menú, los dos fondos y el logo del panel pasaron de 19,9 MB a 123 KB (WebP, íconos de 96 px), con el mismo aspecto. Las versiones livianas están en `public/panel/`; las originales siguen en el repositorio pero ya no se descargan, así que para cambiar una imagen hay que reemplazar la de `public/panel/`. El fondo del menú de las familias usa también la versión liviana.
- **Consultas en paralelo:** el Resumen pide todos sus datos a la vez en lugar de uno atrás de otro.
- **Límite de 1000 filas:** la base entrega como máximo 1000 filas por pedido y corta sin avisar. Resumen, Cargos y Pagos ahora piden de a tandas hasta traer todo (`src/lib/supabase/leer-todo.js`, que usa también el ranking). Hoy hay 783 cargos: sin este cambio, la próxima tanda de cuotas habría dejado totales incorrectos.
- En "Más deuda" y "Menos deuda", quienes deben lo mismo se ordenan alfabéticamente (antes, cuáles aparecían dependía del orden en que los devolvía la base). Los importes no cambian.

## 2026-12-09 — Avisos en el menú de las familias

- El menú de Mi Cuenta muestra cuántos mensajes hay sin leer y cuántas encuestas sin responder, y un punto en Social cuando hoy hay un cumpleaños de la propia rama o una fecha importante. En el celular, las tres rayitas muestran un punto si hay algo.
- Mensajes y Social se apagan al entrar a la sección (el botón "Marcar como leído" sigue igual); lo visto se recuerda en cada dispositivo. Encuestas se apaga al responder.
- Al volver a la app después de un rato en segundo plano, los datos se actualizan solos.
- Social toma el día de Argentina: antes, desde las 21 h ya mostraba los cumpleaños del día siguiente.

## 2026-12-09 — Notificaciones en el teléfono (Web Push)

- Las familias pueden activarlas desde Principal o Perfil y llegan con la app cerrada: mensajes y encuestas nuevas (solo el título), cumpleaños de la rama (nombre e inicial del apellido), saludo a quien cumple y fechas importantes.
- Mensajes y encuestas avisan al guardar si ya están vigentes; los programados, los cumpleaños y las fechas salen con una tarea diaria de Vercel (`vercel.json`, 12:00 UTC = 9:00 de Argentina; en el plan gratuito puede correr hasta las 9:59). Nada se avisa dos veces.
- Al cerrar sesión el dispositivo deja de recibir. El Service Worker (`public/sw.js`) solo maneja notificaciones: no guarda nada en caché.
- Requiere la migración `043_notificaciones.sql`, las variables `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `CRON_SECRET`, y suma la librería `web-push`. Sin las variables, la función queda oculta.

## 2026-12-09 — Manuales: dirección de la app

- Los dos manuales indican `app.azimut-scout.ar` en lugar de la dirección anterior de Vercel.

## 2026-12-09 — Regreso desde Mercado Pago

- Al pagar con la app de Mercado Pago, el regreso se abre en una ventana sin la sesión y mostraba la pantalla de ingreso. Ahora vuelve a `/pago`, que informa el resultado (aprobado, en proceso o no completado) y pide volver a la app. Si la sesión está, pasa directo a Mi Cuenta como antes.

## 2026-12-09 — Con la sesión abierta se entra directo a Mi Cuenta

- Al abrir la app, quien ya ingresó va directo a su cuenta en lugar de ver el formulario otra vez. Para cambiar de miembro o dejar el teléfono sin acceso hay que tocar "Salir". La sesión de Administración no cambia.

## 2026-12-09 — Regreso de Mercado Pago a la misma dirección

- Al pagar o cancelar, la familia vuelve a la dirección desde donde empezó el pago (`app.azimut-scout.ar` o la anterior de Vercel), que es donde tiene la sesión. La confirmación del pago (webhook) no cambia.

## 2026-12-09 — La Bitácora de las familias abre con menos pasos en el servidor

- La sesión y el miembro se verifican una sola vez por visita (antes lo hacían por separado el marco y cada pantalla), y la foto y los favoritos se piden junto con el miembro. Las tarjetas y el puntaje se piden a la vez que la sesión. En el inicio pasa de tres pasos seguidos contra la base a dos. Nada cambia en lo que se ve.

## 2026-12-10 — Registro del resultado de cada aviso enviado

- Por cada notificación que se envía al publicar un mensaje o una encuesta, el sistema anota en `push_enviados` (columna `resultado`) a cuántos dispositivos intentó enviar, cuántos aceptó el servicio de Google, qué errores dio y cuánto tardó. Sirve para revisar por qué una notificación no llegó. Si la columna queda vacía, el envío no llegó a terminar. Requiere ejecutar la migración 044.

## 2026-12-10 — Las notificaciones son de la familia y dicen a quién van

- El teléfono que activó las notificaciones recibe los avisos de **todos los hermanos de la familia**, no solo del último que ingresó. Un mensaje o encuesta para un hijo, para su rama, para la familia o para todos llega una sola vez a cada teléfono.
- El título del aviso dice a quién va dirigido: "Nuevo mensaje para Lucas" (nombre de pila), "para Unidad Scout" (rama), "para tu familia"; si es para todos queda "Nuevo mensaje". Lo mismo para las encuestas.
- Al tocar **Salir** el teléfono ya **no** se da de baja: sigue recibiendo avisos. Se corta con **Desactivar** en Perfil o quitando el permiso en el teléfono. Se sigue dando de baja solo cuando el servicio de notificaciones informa que el dispositivo ya no existe.
- Los cumpleaños siguen calculándose según el último miembro que ingresó en ese teléfono.

## 2026-12-10 — Cumpleaños: un solo aviso para todo el Grupo

- Los días en que cumple años alguien del Grupo (de cualquier rama), cada familia recibe **un solo aviso**: "Cumpleaños en el grupo", sin nombres; el detalle se ve en Social. Antes solo avisaba por la rama y con los nombres.
- Si cumple años un hijo de la familia, recibe en cambio el saludo "¡Feliz cumpleaños, …!" (uno por cada hermano que cumple).
- El punto del menú de Social aparece ahora por cualquier cumpleaños del Grupo, no solo de la propia rama.

## 2026-12-10 — Las fechas de "hoy" usan el día de Argentina

- Los formularios de Administración (mensajes, encuestas, fechas importantes, cargos) y el de pagos de las familias proponían como "hoy" la fecha en hora UTC, que desde las 21:00 de Argentina ya es la del día siguiente. Un mensaje creado de noche quedaba con inicio "mañana" y su notificación se demoraba hasta la mañana siguiente. Ahora todos proponen el día de Argentina.
- Lo mismo en: el cierre de encuestas, los vencimientos del panel y de Mi Cuenta, el cambio de mes del gráfico de cobranza, la fecha del archivo de saldos exportado, la fecha de la exportación de encuestas y el respaldo de la fecha de pago de Mercado Pago.

## 2026-12-11 — La tarea diaria también registra el resultado de sus avisos

- Cada aviso que envía la tarea diaria (mensajes y encuestas programados, fechas importantes, cumpleaños) deja anotado en `push_enviados.resultado` a cuántos dispositivos fue, cuántos aceptó el servicio de Google, los errores y el origen ("tarea diaria"). Antes solo lo registraban los avisos inmediatos.

## 2026-12-21 — Exportar los pagos a Excel

- En Pagos (Administración) hay un botón nuevo, **Exportar a Excel**, que descarga los pagos del listado (Miembro, Importe, Fecha, Medio y Estado) respetando los filtros aplicados. Trae todos los resultados, no solo la página visible. Solo lo pueden usar los administradores.

## 2026-12-28 — Cargo manual: vencimiento y saldo a favor

- Un **cargo manual** con importe positivo ahora **vence en su fecha** y genera los avisos de próximo vencimiento y vencido (en Mi Cuenta y en Administración). Si al editarlo se le pone una fecha de vencimiento, vale esa. Está pensado para cargar deudas de años anteriores.
- Un importe **negativo** (dinero a favor) cuenta como dinero disponible y descuenta lo más viejo, también en los avisos y en "Familias al día". Antes podía quedar un aviso de vencido con el saldo en cero.
- No cambia ningún importe ni saldo. En el formulario de Cargos se aclara la regla.

## 2026-12-28 — Respaldo completo

- En Exportar (Administración) hay una opción nueva, **Respaldo completo**: un ZIP con un Excel de miembros, familias, conceptos, cargos, pagos y saldos, más los comprobantes de pago. Solo lee datos. La hoja Miembros (con DNI) se puede editar y volver a importar en la sección Miembros.
- La importación de miembros ahora lee las columnas opcionales **Familia** y **Orden de hermano** y crea las familias que no existan. Es la primera parte del cierre de año.

## 2026-12-29 — Cierre de año

- Nueva sección **Archivar Cierre de Año** (menú Administración), que reúne el respaldo completo (antes en Exportar) y el cierre de año: guarda un respaldo y archiva los datos del año en una sola operación, con confirmación escrita. Se puede deshacer mientras no se hayan cargado datos nuevos. Requiere la migración `045_cierre_anio.sql`.
- Al importar o dar de alta a un miembro que está en un año cerrado, se lo reconoce por el DNI y conserva contraseña, perfil, Bitácora y notificaciones.
- El aviso de Mercado Pago no vuelve a registrar un pago ya archivado.
- Para ensayar: `npm run dev:prueba` levanta la app contra un proyecto de Supabase aparte (`.env.prueba`).

## 2026-12-29 — Seguridad en Administración

- Las páginas del panel que muestran datos sensibles verifican por sí mismas que quien las pide sea administrador, además del control general.

## 2026-12-29 — Sugerencias

- Nueva sección **Sugerencias** en Mi Cuenta: las familias envían comentarios sobre la aplicación o sobre el Grupo; los hermanos ven las de los demás.
- En Administración → Comunicación → Sugerencias se leen y se responden, con contador de sin leer e interruptor para habilitar la sección (arranca apagada).
- Aviso por mail a los administradores (casilla propia en su ficha) y notificación a la familia cuando se responde.
- Las sugerencias entran en el respaldo completo y en el cierre de año. Requiere la migración 046.

## 2026-12-31 — Borrar sugerencias

- En Administración → Sugerencias, cada una se puede borrar definitivamente, con confirmación. Desaparece también para la familia.

## 2027-01-01 — Datos para transferencias

- En Administración → Medios de Pago → Transferencia se cargan el alias y el titular de la cuenta; las familias los ven al elegir ese medio, con un botón para copiar el alias. Requiere la migración 047.
- Íconos de Sugerencias redibujados para que coincidan con los demás, en el menú y en el encabezado de la sección.
- La tarjeta con los datos para transferir es más compacta, para que Registrar pago entre en la pantalla del celular.
