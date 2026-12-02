> **Versión para el repositorio.** Se quitaron las preguntas, respuestas y explicaciones de cada desafío (`#### Desafío`), porque este repositorio es público y esas respuestas no deben publicarse. Ahí donde el texto dice "las preguntas están al final de este mensaje", se refiere al pedido completo, que se conserva fuera del repositorio. Los textos de las tarjetas figuran tal como están en los PDF.

# Pedido: los PDF de la "Bitácora de SanMa"

Quiero que me ayudes a crear los documentos PDF de la **Bitácora de SanMa**, una sección de **Azimut**, la app del Grupo Scout Libertador San Martín. Cada tarjeta de la sección abre un PDF que las familias leen en el celular, sin salir de la app. Después de leerlo pueden responder un **desafío** de tres preguntas para sumar puntos.

Son **16 documentos**. Todo el contenido y las preguntas están al final de este mensaje.

## Archivos que adjunto

1. `DESIGN.md`: especificación de diseño (colores, tipografía, medidas y componentes). Seguila al pie de la letra.
2. `ejemplo-bolsa.pdf`: documento que ya aprobé. Es el **modelo visual** para todos: mismo estilo de ilustración, jerarquía y aire. Atención: es anterior a dos cambios. Muestra una categoría que ya no existe ("Comprar y elegir") y **no tiene el ícono de categoría**.
3. Los **cuatro íconos de categoría**, en PNG de 512 × 512 px con su círculo incluido y fondo exterior transparente: `icono-equipamiento-y-preparacion.png`, `icono-tecnicas-y-habilidades.png`, `icono-seguridad-y-cuidado.png`, `icono-espiritu-scout.png`.
4. `Brujula.png`, `TarjetaSaldo.png` y `logo-azimut.png`: recursos propios de la app. No los redibujes ni los deformes.
5. `Quicksand-Medium.ttf`, `Quicksand-SemiBold.ttf` y `Quicksand-Bold.ttf`: la tipografía, para incrustarla en los PDF.

Si falta algún archivo, pedímelo antes de generar. **No reemplaces Quicksand por otra fuente.**

Si algo se contradice: para los textos manda este pedido; para el estilo manda `DESIGN.md`; el ejemplo sirve para ver cómo se aplica.

### Íconos de categoría

| Categoría | Archivo | Qué muestra | Tarjetas |
|---|---|---|---|
| Equipamiento y preparación | `icono-equipamiento-y-preparacion.png` | Una mochila | 01 a 07 |
| Técnicas y habilidades | `icono-tecnicas-y-habilidades.png` | Un nudo | 08 a 11 |
| Seguridad y cuidado | `icono-seguridad-y-cuidado.png` | Un escudo con una cruz blanca | 12 a 14 |
| Espíritu Scout | `icono-espiritu-scout.png` | Formas celestes con estrellas amarillas | 15 y 16 |

Son el distintivo oficial de cada categoría en la Bitácora. Usá el archivo **tal como está**: no lo redibujes, recolorees, recortes ni deformes, no le sumes otro círculo, sombra ni borde, y no reemplaces ninguno por un dibujo tuyo. Si no recibiste alguno, pedímelo.

## Cómo quiero trabajar

1. **Primero, solo la tarjeta 01** (bolsa de dormir), como prueba. Es rehacer el ejemplo con la categoría correcta y su ícono. Entregala y **esperá mi aprobación** antes de seguir.
2. Después, seguí en el orden de la numeración, **de a tres tarjetas como máximo** por respuesta, y esperá mi visto bueno en cada tanda.
3. Armá **una sola plantilla** con código y reutilizala en las 16, para que se vean como una misma colección. Si cambia la plantilla, avisame qué documentos anteriores hay que regenerar.
4. Antes de entregar, **convertí cada página en imagen y revisala vos**: textos cortados, bloques partidos entre páginas, superposiciones, caracteres con tilde o ñ mal dibujados, páginas casi vacías, y que el ícono sea el de su categoría, sin deformaciones y con el exterior transparente (sin un cuadrado blanco o negro alrededor).

## Reglas de contenido

- Usá los textos de cada ficha **tal como están**. Podés corregir un error evidente de tipeo, y avisarme.
- **No agregues** datos técnicos, médicos, de seguridad ni históricos que no estén en la ficha.
- Antes de generar cada documento, **marcame cualquier afirmación que te parezca dudosa, desactualizada o riesgosa**, con el motivo. No la cambies por tu cuenta: proponé el texto nuevo y esperá mi respuesta. Si no podés comprobar algo, decímelo. Prestá especial atención a las tarjetas de salud, seguridad e historia: las van a revisar los dirigentes antes de publicarlas.
- **Las preguntas y respuestas del desafío no se imprimen en el PDF.** Tampoco los "Datos para el administrador".
- Cada respuesta correcta tiene que poder encontrarse **claramente** leyendo el PDF. Si un cambio de texto afecta una pregunta o su explicación, proponé también la versión ajustada.
- Español rioplatense, con voseo.
- No incluyas leyendas como "borrador", "simulado" o "ejemplo".

## Estructura de cada PDF

En este orden:

1. **Imagen principal**: lo primero de la página 1, de 952 × 570 px, con márgenes de 64 px. Sin texto encima, con el objeto centrado y nada importante cerca de las esquinas. La app recorta de ahí la imagen de la tarjeta.
2. **Renglón de categoría**, alineado al margen izquierdo: el **ícono** a **128 × 128 px**, 24 px de separación y la **etiqueta** con el nombre exacto que indica la ficha, centrados en vertical. La etiqueta es texto real, no parte de una imagen: la app la usa para sugerir la categoría. Va una sola vez, en la página 1.
3. **Título**: el texto más grande de la página 1. La app lo lee para completar el nombre de la tarjeta.
4. **Introducción**.
5. **Recomendaciones** en tarjeta blanca: con tilde, o numeradas cuando la ficha lo indica.
6. **Gráfico**, solo en las fichas que dicen "Gráfico obligatorio". Es contenido necesario: varias respuestas del desafío salen de ahí. En las demás no agregues gráficos ni datos nuevos.
7. **Consejo scout**: uno solo, al final.

El logo de Azimut es opcional, chico y al final, solo si entra sin sumar una página.

### Ilustraciones

Vectoriales y planas, como la del ejemplo: cielo, líneas curvas de mapa topográfico, sol, montañas con nieve, pinos azul marino, suelo y el objeto del tema bien reconocible en el centro. Usá la paleta de `DESIGN.md` (podés sumar un color cálido puntual para el objeto o el sol). Sin fotos, emojis, marcas comerciales, marcas de agua ni imágenes de terceros. Cada ficha indica qué dibujar.

La ilustración principal es propia de cada tema y **no se reemplaza por el ícono de categoría**; tampoco pongas el ícono dentro de la ilustración.

## Requisitos técnicos

- Página vertical de **1080 × 1920 px** (equivale a 810 × 1440 pt).
- De 1 a 4 páginas. Ninguna recomendación, gráfico ni recuadro se corta entre dos páginas.
- Ningún texto de menos de **38 px**. Si no entra, sumá una página en vez de achicar la letra.
- Fuentes incrustadas y **texto seleccionable**: no conviertas las páginas en imágenes. La app usa ese texto para el buscador.
- Ilustraciones en vectores.
- Peso ideal de hasta 3 MB y **máximo 10 MB**.
- Sin animaciones, enlaces, formularios ni contraseña.
- Usá el nombre de archivo que indica cada ficha.

## Qué entregar en cada tanda

1. Los PDF para descargar.
2. Un informe corto por documento: cantidad de páginas, peso, ícono utilizado y cualquier problema.
3. Para cada pregunta del desafío, **en qué parte del PDF está la respuesta**. Si alguna no aparece con claridad, decímelo.
4. Las afirmaciones dudosas que hayas encontrado.

Cuando estén aprobados los 16, entregame además un archivo `desafios-bitacora.md` con, para cada tarjeta: nombre de archivo, título, categoría, descripción, etiquetas, si es destacada, y sus tres preguntas con las opciones, la correcta y la explicación, **con todos los cambios que hayamos aprobado**. Lo voy a usar para cargarlas en el administrador de la app.

## Índice

| N.º | Tarjeta | Categoría |
|---|---|---|
| 01 | Cómo elegir la bolsa de dormir | Equipamiento y preparación |
| 02 | El calzado adecuado para largas caminatas | Equipamiento y preparación |
| 03 | ¿Qué mochila necesito? | Equipamiento y preparación |
| 04 | Cómo preparar correctamente la mochila | Equipamiento y preparación |
| 05 | Colchonetas y aislantes | Equipamiento y preparación |
| 06 | Cómo proteger la ropa de la humedad | Equipamiento y preparación |
| 07 | Cómo limpiar y conservar el calzado | Equipamiento y preparación |
| 08 | Cómo vestirse por capas | Técnicas y habilidades |
| 09 | Cómo armar una carpa | Técnicas y habilidades |
| 10 | Tres nudos para el campamento | Técnicas y habilidades |
| 11 | Orientarse con la brújula y el cielo | Técnicas y habilidades |
| 12 | Hidratación durante una caminata | Seguridad y cuidado |
| 13 | Cómo prevenir ampollas | Seguridad y cuidado |
| 14 | Protección solar en campamentos | Seguridad y cuidado |
| 15 | El origen del movimiento scout | Espíritu Scout |
| 16 | San Martín y los Granaderos a Caballo | Espíritu Scout |

Empezá confirmando qué archivos recibiste y seguí con la tarjeta 01.

---

# Fichas

## Categoría: Equipamiento y preparación

Ícono de todas sus tarjetas: `icono-equipamiento-y-preparacion.png`

### Tarjeta 01: Cómo elegir la bolsa de dormir

**Archivo:** `01-bolsa-de-dormir.pdf`
**Ilustración principal:** la misma del PDF de ejemplo adjunto (bolsa de dormir tipo momia, montañas, pinos y sol).

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** Cómo elegir la bolsa de dormir
- **Introducción:** Una buena bolsa hace que tu hijo o hija descanse y disfrute el campamento. Estas son las claves para elegirla bien.

**Recomendaciones** (con tilde, sin numerar)
- **Elegí por la temperatura de confort.** Es la que permite dormir bien toda la noche. La “extrema” es solo para emergencias: no compres mirando ese número.
- **Preferí relleno sintético.** Sigue abrigando aunque esté húmedo y se seca rápido. La pluma es más liviana, pero mojada deja de abrigar.
- **Forma momia y largo justo.** Medí la altura de tu hijo o hija y sumale de 15 a 25 cm. Una bolsa demasiado grande deja aire frío adentro.
- **Revisá tres detalles.** Capucha con cordón, collar térmico (un cuello acolchado) y tapeta: un tubo relleno detrás del cierre.
- **Sumá siempre un aislante.** El suelo roba el calor. Sin aislante o colchoneta debajo, hasta la mejor bolsa pasa frío.
- **Cuidala al volver.** Secala bien y guardala suelta, nunca comprimida. Así abriga por muchos años.

**Gráfico obligatorio**

**¿Qué temperatura de confort buscar?**
Bajada: Tiene que estar de 3 a 5 °C por debajo de la noche más fría.

| Situación | Confort |
|---|---|
| Verano en llanura | +10 °C |
| Sierras, primavera u otoño | 0 a +5 °C |
| Cordillera o Patagonia, aun en verano | 0 °C o menos |

**Consejo scout:** Ropa seca, gorro y medias para dormir. La bolsa no da calor: guarda el del cuerpo.

#### Datos para el administrador (no van en el PDF)

- Descripción: Temperatura de confort, relleno, forma y largo: en qué fijarse antes de comprar.
- Etiquetas: Descanso, Abrigo, Campamentos
- Destacada: sí


---

### Tarjeta 02: El calzado adecuado para largas caminatas

**Archivo:** `02-calzado-caminata.pdf`
**Ilustración principal:** un par de botas de caminata, de perfil.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** El calzado adecuado para largas caminatas
- **Introducción:** El calzado es lo que más se nota cuando está mal elegido. No hace falta el más caro: tiene que ser cómodo, firme y estar ablandado.

**Recomendaciones** (con tilde, sin numerar)
- **Suela con dibujo marcado.** Una suela con relieve profundo agarra mejor en tierra, piedra y barro que la de una zapatilla urbana.
- **Probalo a la tarde y con medias de caminata.** Los pies se hinchan con las horas. Probalo con las mismas medias que va a usar en la salida.
- **Un dedo de margen adelante.** Con el pie apoyado tiene que sobrar cerca de un centímetro, para que los dedos no golpeen en las bajadas. El talón no debe moverse.
- **Caña media o baja.** La caña media cubre el tobillo y frena la entrada de piedritas. La baja es más liviana. Preguntá qué terreno suele recorrer la rama.
- **Ablandalo antes.** Que lo use varias semanas en salidas cortas. Un calzado estrenado el día de la caminata es la forma más rápida de conseguir ampollas.

**Consejo scout:** Si el pie todavía está creciendo, revisá el talle unas semanas antes de cada campamento, no la noche anterior.

#### Datos para el administrador (no van en el PDF)

- Descripción: Suela con buen agarre, talle correcto y por qué nunca estrenarlo el día de la salida.
- Etiquetas: Calzado, Caminatas
- Destacada: sí


---

### Tarjeta 03: ¿Qué mochila necesito?

**Archivo:** `03-elegir-mochila.pdf`
**Ilustración principal:** una mochila de campamento con un bastón de caminata apoyado al lado.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** ¿Qué mochila necesito?
- **Introducción:** La mejor mochila es la que va con el tamaño de quien la lleva y con el tipo de salida. Una enorme invita a cargar de más.

**Recomendaciones** (con tilde, sin numerar)
- **Para salidas de un día.** Entre 15 y 25 litros alcanza para agua, comida, abrigo y botiquín personal.
- **Para campamentos.** Según la edad y la duración, suele ir de 40 a 70 litros. Antes de comprar, consultá a los dirigentes de la rama.
- **Que ajuste a su espalda.** El cinturón tiene que apoyar sobre la cadera y los tirantes acompañar los hombros sin dejar hueco. Probala con peso adentro.
- **Detalles que ayudan.** Cinturón y respaldo acolchados, cierre de pecho, bolsillos laterales para la botella y tela resistente.

**Consejo scout:** Como referencia general, la mochila cargada no debería superar entre el 15 y el 20 % del peso de quien la lleva. Ante una duda de salud, consultá con su médico.

#### Datos para el administrador (no van en el PDF)

- Descripción: Cuántos litros según la salida y cómo saber si el tamaño es el correcto para su espalda.
- Etiquetas: Mochilas, Caminatas, Campamentos
- Destacada: sí


---

### Tarjeta 04: Cómo preparar correctamente la mochila

**Archivo:** `04-preparar-mochila.pdf`
**Ilustración principal:** una mochila rodeada de lo que se guarda: aislante enrollado, bolsa de tela y botella.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** Cómo preparar correctamente la mochila
- **Introducción:** Armala con tu hijo o hija: así sabe qué lleva y dónde está. Es parte de lo que se aprende en el escultismo.

**Recomendaciones** (con tilde, sin numerar)
- **Hacé una lista.** Partí de la lista que envía la rama y tachá a medida que guardás. Evita olvidos y cosas de más.
- **Agrupá en bolsas.** Una bolsa para ropa interior, otra para abrigo, otra para higiene. Se encuentra todo sin desarmar la mochila y la ropa queda más protegida.
- **Equilibrá los costados.** Repartí el peso para que la mochila no se incline hacia un lado.
- **Probá antes de salir.** Que camine unas cuadras con la mochila armada. Si tira de los hombros, ajustá el cinturón o sacá peso.
- **Nada colgando.** Lo que va suelto por fuera se engancha, golpea y se pierde.

**Gráfico obligatorio**

**Dónde va cada cosa** (dibujo de una mochila vista de costado, dividida en zonas, con referencias en texto)
- **Arriba: lo urgente.** Linterna, piloto, botiquín.
- **Pegado a la espalda: lo pesado.** A media altura: comida y utensilios.
- **Alrededor: peso medio.** Ropa en bolsas, que ayuda a acomodar.
- **Abajo: lo voluminoso y liviano.** Bolsa de dormir.

Pie del gráfico: Mochila vista de costado, con la espalda a la izquierda.

**Consejo scout:** Lo que se usa de noche o con lluvia (linterna, piloto, abrigo) tiene que poder sacarse sin vaciar la mochila.

#### Datos para el administrador (no van en el PDF)

- Descripción: Dónde va cada cosa para que el peso quede equilibrado y lo urgente, a mano.
- Etiquetas: Mochilas, Campamentos
- Destacada: no


---

### Tarjeta 05: Colchonetas y aislantes

**Archivo:** `05-colchonetas-aislantes.pdf`
**Ilustración principal:** una colchoneta extendida y otra enrollada, con sus correas.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** Colchonetas y aislantes
- **Introducción:** Una buena bolsa no alcanza si el frío sube desde el suelo: el peso del cuerpo aplasta el relleno de abajo y deja de aislar.

**Recomendaciones** (con tilde, sin numerar)
- **Espuma de celda cerrada.** Económica, resistente y no se pincha. Ocupa lugar y va atada por fuera de la mochila. Muy buena para las ramas más chicas.
- **Autoinflable.** Más cómoda y compacta. Necesita cuidado con espinas y piedras, y conviene llevar un parche.
- **Inflable.** La más cómoda y la que menos ocupa, pero también la más delicada y por lo general la más cara.
- **El valor R.** Algunos modelos indican cuánto aíslan con el valor R. Cuanto más alto es, más protege del frío del suelo.

**Consejo scout:** Marcá la colchoneta y su funda con nombre y apellido. Al desarmar el campamento, casi todas se parecen.

#### Datos para el administrador (no van en el PDF)

- Descripción: El piso enfría más de lo que parece. Opciones de espuma, autoinflables e inflables.
- Etiquetas: Descanso, Campamentos
- Destacada: no


---

### Tarjeta 06: Cómo proteger la ropa de la humedad

**Archivo:** `06-ropa-y-humedad.pdf`
**Ilustración principal:** dos bolsas estancas cerradas bajo una lluvia suave.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** Cómo proteger la ropa de la humedad
- **Introducción:** En un campamento la humedad llega con la lluvia, pero también con el rocío y el piso de la carpa. Conviene prepararse aunque el pronóstico sea bueno.

**Recomendaciones** (con tilde, sin numerar)
- **Bolsas por dentro.** Guardá la ropa en bolsas resistentes y bien cerradas, sacándoles el aire. La bolsa de dormir va siempre protegida.
- **Cubre mochila por fuera.** Ayuda mucho, pero no vuelve estanca a la mochila. Usalo junto con las bolsas internas.
- **Separá lo mojado.** Llevá una bolsa vacía para la ropa húmeda o sucia, así no moja al resto.
- **Al volver, secá todo.** Abrí la mochila el mismo día. La ropa y el equipo guardados húmedos toman olor y hongos.

**Consejo scout:** Cada muda en su propia bolsa: se saca una sola y el resto sigue seco.

#### Datos para el administrador (no van en el PDF)

- Descripción: Bolsas internas, cubre mochila y qué hacer con la ropa mojada.
- Etiquetas: Mochilas, Abrigo, Campamentos
- Destacada: no


---

### Tarjeta 07: Cómo limpiar y conservar el calzado

**Archivo:** `07-limpiar-calzado.pdf`
**Ilustración principal:** una bota con un cepillo y algunas burbujas.

#### Contenido del PDF

- **Ícono de categoría:** `icono-equipamiento-y-preparacion.png`
- **Etiqueta de categoría:** Equipamiento y preparación
- **Título:** Cómo limpiar y conservar el calzado
- **Introducción:** Diez minutos de cuidado después de cada salida alargan mucho la vida del calzado.

**Recomendaciones** (con tilde, sin numerar)
- **Sacá el barro pronto.** Usá un cepillo y agua. El barro seco reseca los materiales y las costuras.
- **Quitá plantillas y aflojá cordones.** Así el interior se ventila y se seca parejo.
- **Secá a la sombra.** Nunca junto al fuego, la estufa o bajo sol fuerte: el calor despega las suelas y endurece el cuero. El papel de diario adentro ayuda a absorber.
- **Revisá antes de guardar.** Mirá suela, costuras y cordones. Es mejor descubrir un daño ahora que el día de la salida.
- **Cuidá la impermeabilidad.** Si el fabricante lo indica, aplicá el producto recomendado para ese material.

**Consejo scout:** En el campamento, de noche dejá el calzado dentro de la carpa o en su entrada techada, y sacudilo antes de ponértelo.

#### Datos para el administrador (no van en el PDF)

- Descripción: Quitar el barro, secar sin calor directo y guardar para que dure varias temporadas.
- Etiquetas: Calzado, Higiene
- Destacada: no


---

## Categoría: Técnicas y habilidades

Ícono de todas sus tarjetas: `icono-tecnicas-y-habilidades.png`

### Tarjeta 08: Cómo vestirse por capas

**Archivo:** `08-vestirse-por-capas.pdf`
**Ilustración principal:** tres prendas en fila, de la más liviana a la campera exterior.

#### Contenido del PDF

- **Ícono de categoría:** `icono-tecnicas-y-habilidades.png`
- **Etiqueta de categoría:** Técnicas y habilidades
- **Título:** Cómo vestirse por capas
- **Introducción:** Varias prendas livianas abrigan y se adaptan mejor que una sola muy gruesa: se sacan al caminar y se vuelven a poner al frenar.

**Recomendaciones** (con tilde, sin numerar)
- **Sacá antes de transpirar.** Si empieza a hacer calor caminando, conviene quitar una capa antes de que la ropa quede mojada.
- **Abrigá al frenar.** En las paradas el cuerpo se enfría rápido. El abrigo tiene que estar a mano, no en el fondo de la mochila.
- **Cuidado con el algodón pegado al cuerpo.** Retiene la humedad y tarda en secarse. Para la primera capa funcionan mejor las telas sintéticas o la lana fina.
- **Cabeza, manos y pies.** Gorro, guantes y un par de medias secas extra suman mucho y casi no ocupan lugar.

**Gráfico obligatorio**

**Las tres capas** (tres franjas, cada una con el dibujo de una prenda)
1. **Primera capa: seca.** Pegada al cuerpo. Aleja la transpiración de la piel.
2. **Capa media: abriga.** Polar, pulóver o campera liviana que retiene el calor.
3. **Capa exterior: protege.** Frena el viento y la lluvia.

**Consejo scout:** Guardá un juego completo de ropa seca en una bolsa cerrada y usalo solo para dormir o para una emergencia.

#### Datos para el administrador (no van en el PDF)

- Descripción: Tres prendas que se suman o se sacan según el frío, el viento y el movimiento.
- Etiquetas: Abrigo, Caminatas, Campamentos
- Destacada: sí


---

### Tarjeta 09: Cómo armar una carpa

**Archivo:** `09-armar-carpa.pdf`
**Ilustración principal:** una carpa armada y tensada, con sus vientos y estacas.

#### Contenido del PDF

- **Ícono de categoría:** `icono-tecnicas-y-habilidades.png`
- **Etiqueta de categoría:** Técnicas y habilidades
- **Título:** Cómo armar una carpa
- **Introducción:** Conviene practicar en casa o en la plaza antes de la salida. Así se descubre a tiempo si falta una estaca o hay una varilla rota.

**Recomendaciones** (van numeradas: el orden importa)
1. **Elegí el lugar.** Plano y un poco elevado. Evitá cauces secos, zonas bajas donde se junta agua y árboles con ramas flojas o secas.
2. **Limpiá el suelo.** Sacá piedras y ramas que puedan romper el piso. Respetá las indicaciones de los dirigentes y del predio.
3. **Extendé y orientá.** Abrí la carpa con la puerta a resguardo del viento. Ubicá las partes antes de levantarla.
4. **Colocá las varillas.** Armalas sin soltarlas de golpe y pasalas empujando, no tirando, para que no se separen.
5. **Estacá y tensá.** Clavá las estacas inclinadas, alejándose de la carpa. El sobretecho queda tirante y sin tocar la tela interior.
6. **Ventilá.** Dejá abiertas las ventilaciones para reducir la condensación. Dentro de la carpa nunca se enciende fuego, velas ni calentadores.

**Consejo scout:** Al desarmar, contá estacas y varillas. Si la guardás húmeda, abrila y secala apenas llegues.

#### Datos para el administrador (no van en el PDF)

- Descripción: Elegir el lugar y armar en orden, para que resista la lluvia y el viento.
- Etiquetas: Descanso, Campamentos
- Destacada: no


---

### Tarjeta 10: Tres nudos para el campamento

**Archivo:** `10-tres-nudos.pdf`
**Ilustración principal:** una soga formando lazos. Si dibujás un nudo reconocible, tiene que estar correcto; ante la duda, que sea solo una soga enrollada.

#### Contenido del PDF

- **Ícono de categoría:** `icono-tecnicas-y-habilidades.png`
- **Etiqueta de categoría:** Técnicas y habilidades
- **Título:** Tres nudos para el campamento
- **Introducción:** Un buen nudo sujeta firme cuando se usa y se puede deshacer cuando ya no hace falta.

**Recomendaciones** (con tilde, sin numerar)
- **As de guía.** Forma un lazo fijo en el extremo de una soga, que no se corre ni se cierra al tirar.
- **Ballestrinque.** Sirve para sujetar una soga a un palo o poste. Es rápido de hacer y conviene revisar que no se haya aflojado.
- **Nudo llano.** Une dos puntas de sogas del mismo grosor en usos livianos, como atar un paquete.
- **Seguridad.** Estos nudos de práctica no se usan para sostener personas. Esas actividades requieren equipo y personal preparado.

**Consejo scout:** Practicalos con una soga corta en casa. Un nudo se aprende con las manos.

#### Datos para el administrador (no van en el PDF)

- Descripción: As de guía, ballestrinque y nudo llano: para qué sirve cada uno.
- Etiquetas: Nudos, Campamentos
- Destacada: sí


---

### Tarjeta 11: Orientarse con la brújula y el cielo

**Archivo:** `11-orientacion.pdf`
**Ilustración principal:** una brújula grande con la Cruz del Sur en el cielo.

#### Contenido del PDF

- **Ícono de categoría:** `icono-tecnicas-y-habilidades.png`
- **Etiqueta de categoría:** Técnicas y habilidades
- **Título:** Orientarse con la brújula y el cielo
- **Introducción:** Saber dónde está cada punto cardinal ayuda a entender el recorrido y a leer un mapa.

**Recomendaciones** (con tilde, sin numerar)
- **Puntos cardinales.** Son norte, sur, este y oeste. El sol sale aproximadamente por el este y se pone aproximadamente por el oeste.
- **La brújula.** La punta marcada de la aguja señala el norte magnético. Hay que sostenerla horizontal.
- **Lejos de metales.** Los objetos metálicos, los imanes y los celulares pueden desviar la aguja.
- **La Cruz del Sur.** En el hemisferio sur, esta constelación ayuda a ubicar el sur en una noche despejada.

**Consejo scout:** Nunca te separes del grupo para practicar. Orientarse también es saber dónde están los demás.

#### Datos para el administrador (no van en el PDF)

- Descripción: Puntos cardinales, cómo usar la brújula y qué indica la Cruz del Sur.
- Etiquetas: Orientación, Caminatas
- Destacada: no


---

## Categoría: Seguridad y cuidado

Ícono de todas sus tarjetas: `icono-seguridad-y-cuidado.png`

### Tarjeta 12: Hidratación durante una caminata

**Archivo:** `12-hidratacion.pdf`
**Ilustración principal:** una cantimplora o botella con gotas de agua.

#### Contenido del PDF

- **Ícono de categoría:** `icono-seguridad-y-cuidado.png`
- **Etiqueta de categoría:** Seguridad y cuidado
- **Título:** Hidratación durante una caminata
- **Introducción:** Con actividad y calor se pierde mucha agua, y los chicos a veces se olvidan de tomar mientras juegan o caminan.

**Recomendaciones** (con tilde, sin numerar)
- **Tomar seguido y de a poco.** Mejor unos sorbos en cada parada que mucha cantidad de golpe. No hay que esperar a tener sed.
- **Llevar suficiente.** La cantidad depende del calor, la duración y la edad. Seguí lo que indique la rama y nunca menos de lo pedido.
- **Solo agua segura.** El agua de ríos o arroyos puede parecer limpia y no serlo. No se toma sin potabilizar.
- **Señales de alerta.** Dolor de cabeza, mareo, mucho cansancio, boca seca u orina oscura. Hay que avisar enseguida a un dirigente, ir a la sombra e hidratarse. Si hay confusión o desmayo, es una urgencia.

**Consejo scout:** Una botella con nombre y que se pueda abrir con una mano ayuda a que la usen más.

#### Datos para el administrador (no van en el PDF)

- Descripción: Cuánta agua llevar, cuándo tomar y a qué señales prestar atención.
- Etiquetas: Caminatas, Campamentos
- Destacada: no


---

### Tarjeta 13: Cómo prevenir ampollas

**Archivo:** `13-prevenir-ampollas.pdf`
**Ilustración principal:** una media de caminata y un apósito.

#### Contenido del PDF

- **Ícono de categoría:** `icono-seguridad-y-cuidado.png`
- **Etiqueta de categoría:** Seguridad y cuidado
- **Título:** Cómo prevenir ampollas
- **Introducción:** Las ampollas aparecen cuando se juntan roce, humedad y calor. Casi siempre se pueden evitar.

**Recomendaciones** (con tilde, sin numerar)
- **Medias que ajusten bien.** Sin arrugas ni costuras que molesten. Las de tela sintética o lana fina manejan mejor la humedad que las de algodón.
- **Uñas cortas y pies secos.** Cortarlas unos días antes. Si las medias se mojan, cambiarlas.
- **Calzado ablandado y bien atado.** El talón no tiene que moverse al caminar.
- **Avisar ante la primera molestia.** Si algo roza o arde, hay que frenar y cubrir la zona con un apósito antes de que se forme la ampolla.
- **Si ya se formó.** No reventarla. Mantenerla limpia y protegida, y avisar a un dirigente. Si hay pus, enrojecimiento que avanza o mucho dolor, debe verla un profesional.

**Consejo scout:** Sumá en el botiquín personal apósitos para ampollas y un par de medias de repuesto.

#### Datos para el administrador (no van en el PDF)

- Descripción: Menos roce y menos humedad: medias, ajuste del calzado y actuar a tiempo.
- Etiquetas: Calzado, Caminatas, Higiene
- Destacada: no


---

### Tarjeta 14: Protección solar en campamentos

**Archivo:** `14-proteccion-solar.pdf`
**Ilustración principal:** un sombrero de ala y un envase de protector solar bajo el sol, sin marcas.

#### Contenido del PDF

- **Ícono de categoría:** `icono-seguridad-y-cuidado.png`
- **Etiqueta de categoría:** Seguridad y cuidado
- **Título:** Protección solar en campamentos
- **Introducción:** Al aire libre se pasan muchas horas bajo el sol, y la radiación quema aunque esté nublado o no se sienta calor.

**Recomendaciones** (con tilde, sin numerar)
- **Protector adecuado.** Con factor 30 como mínimo, de amplio espectro. Probalo en casa y consultá al pediatra si tiene piel sensible.
- **Ponerlo antes y repetir.** Aplicarlo antes de salir y renovarlo cada dos horas, y también después de mojarse o transpirar mucho.
- **No olvidar zonas.** Orejas, nuca, empeines y labios.
- **Ropa y sombra.** Gorra o sombrero de ala, remera con mangas y anteojos con filtro UV. En las horas centrales del día, buscar sombra.

**Consejo scout:** El nombre en el protector y un envase chico en el bolsillo lateral hacen que sea más fácil volver a ponérselo.

#### Datos para el administrador (no van en el PDF)

- Descripción: Protector, gorra y sombra, también en días nublados o frescos.
- Etiquetas: Caminatas, Campamentos, Abrigo
- Destacada: no


---

## Categoría: Espíritu Scout

Ícono de todas sus tarjetas: `icono-espiritu-scout.png`

### Tarjeta 15: El origen del movimiento scout

**Archivo:** `15-origen-scout.pdf`
**Ilustración principal:** una carpa junto a un fogón al atardecer. No dibujes retratos ni emblemas oficiales.

#### Contenido del PDF

- **Ícono de categoría:** `icono-espiritu-scout.png`
- **Etiqueta de categoría:** Espíritu Scout
- **Título:** El origen del movimiento scout
- **Introducción:** El escultismo nació en Inglaterra a comienzos del siglo XX y hoy está presente en gran parte del mundo.

**Recomendaciones** (con tilde, sin numerar)
- **El fundador.** Robert Baden-Powell nació en Londres el 22 de febrero de 1857. Fue militar y después dedicó su vida a la educación de los jóvenes.
- **El primer campamento.** En 1907 reunió a un grupo de chicos en la isla de Brownsea, en Inglaterra, para probar sus ideas al aire libre.
- **El libro.** En 1908 publicó “Escultismo para muchachos”. Muchos chicos formaron patrullas a partir de esa lectura.
- **Aprender haciendo.** La propuesta se apoya en la vida al aire libre, el trabajo en pequeños grupos y el servicio a los demás.

**Consejo scout:** El lema “Siempre listos” invita a prepararse para ayudar cuando haga falta.

#### Datos para el administrador (no van en el PDF)

- Descripción: Quién fue Baden-Powell y cómo un campamento en una isla dio comienzo a todo.
- Etiquetas: Historia, Escultismo
- Destacada: sí


---

### Tarjeta 16: San Martín y los Granaderos a Caballo

**Archivo:** `16-san-martin-granaderos.pdf`
**Ilustración principal:** la bandera argentina en un mástil con la cordillera de fondo. No dibujes retratos, escudos ni emblemas oficiales.

#### Contenido del PDF

- **Ícono de categoría:** `icono-espiritu-scout.png`
- **Etiqueta de categoría:** Espíritu Scout
- **Título:** San Martín y los Granaderos a Caballo
- **Introducción:** Nuestro Grupo lleva el nombre del Libertador José de San Martín. Estos son algunos momentos clave de su historia.

**Recomendaciones** (con tilde, sin numerar)
- **Su nacimiento.** José de San Martín nació el 25 de febrero de 1778 en Yapeyú, en la actual provincia de Corrientes.
- **El regimiento.** En 1812 organizó el Regimiento de Granaderos a Caballo, con una formación exigente.
- **San Lorenzo.** El 3 de febrero de 1813 los Granaderos tuvieron su bautismo de fuego en el combate de San Lorenzo.
- **El cruce de los Andes.** En 1817 el Ejército de los Andes cruzó la cordillera en la campaña que ayudó a liberar Chile.

**Consejo scout:** Preguntate qué valores de San Martín podés practicar con tu patrulla, tu equipo o tu familia.

#### Datos para el administrador (no van en el PDF)

- Descripción: El Libertador que da nombre al Grupo y el regimiento que creó.
- Etiquetas: Historia, San Martín
- Destacada: sí


---

