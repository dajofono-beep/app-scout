---
name: Azimut — Documentos PDF de "Bitácora de SanMa"
description: Sistema de diseño para fichas en PDF que las familias del Grupo Scout Libertador San Martín leen en el celular, dentro de la app Azimut
page:
  width: 1080px
  height: 1920px
  orientation: vertical
  margin: 64px
  columns: 1
  maxPages: 4
colors:
  primary: "#0284c7"
  primary-light: "#38bdf8"
  primary-soft: "#f0f9ff"
  primary-border: "#e0f2fe"
  primary-ink: "#075985"
  navy: "#0a3a6b"
  surface: "#ffffff"
  ink: "#1e293b"
  ink-secondary: "#475569"
  ink-muted: "#64748b"
  scout-accent: "#fde68a"
  recommended-bg: "#d1fae5"
  recommended-ink: "#064e3b"
  caution-bg: "#fef3c7"
  caution-ink: "#78350f"
  avoid-bg: "#fee2e2"
  avoid-ink: "#7f1d1d"
typography:
  title:
    fontFamily: "Quicksand, sans-serif"
    fontWeight: 700
    fontSize: 72px
    lineHeight: 1.2
  section:
    fontFamily: "Quicksand, sans-serif"
    fontWeight: 700
    fontSize: 54px
    lineHeight: 1.2
  item-title:
    fontFamily: "Quicksand, sans-serif"
    fontWeight: 700
    fontSize: 48px
    lineHeight: 1.3
  body:
    fontFamily: "Quicksand, sans-serif"
    fontWeight: 500
    fontSize: 45px
    lineHeight: 1.5
  label:
    fontFamily: "Quicksand, sans-serif"
    fontWeight: 600
    fontSize: 38px
    lineHeight: 1.4
rounded:
  sm: 36px
  card: 48px
  hero: 72px
  full: 9999px
spacing:
  tight: 24px
  card-gap: 48px
  card-padding: 54px
  page-margin: 64px
components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
  hero-image:
    width: 952px
    height: 570px
    rounded: "{rounded.hero}"
  category-chip:
    backgroundColor: "{colors.primary-border}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 30px"
  category-icon:
    size: 128px
    gap: 24px
  check-mark:
    size: 84px
    backgroundColor: "{colors.primary-border}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.full}"
  divider:
    height: 3px
    backgroundColor: "{colors.primary-border}"
  scout-tip:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    titleColor: "{colors.scout-accent}"
    titleSize: 51px
    textSize: 45px
    rounded: "{rounded.hero}"
    padding: "54px"
  callout:
    rounded: "{rounded.sm}"
    padding: "36px"
---

# Design System: Documentos PDF de Azimut

## Cómo usar este archivo

Cada documento es **una sola tarjeta** de la "Bitácora de SanMa": un tema de equipamiento, técnicas, seguridad o espíritu scout. Se lee en un celular, dentro de la app Azimut. Todas las medidas están en píxeles sobre una página de **1080 × 1920 px**; en un celular se ve aproximadamente a un tercio de ese tamaño. Si la herramienta trabaja en puntos, convertir con `pt = px × 0,75` (equivale a una página de 28,57 × 50,8 cm).

Respetar estos valores. No inventar datos técnicos, médicos ni de seguridad: usar únicamente el contenido que se entregue.

## Overview

**Idea rectora: "La Brújula".** El diseño orienta, no decora. La estética es moderna, cálida, amigable y scout: una herramienta hecha por el Grupo para sus propias familias, no un folleto comercial.

- Celeste, azul y blanco. Un cielo despejado de día de campamento.
- Esquinas muy redondeadas y tipografía geométrica y amable.
- Superficies planas: tarjetas blancas sobre fondo celeste muy claro.
- Recursos de identidad: siluetas de montañas y pinos, líneas curvas de mapa topográfico y la brújula.

## Colors

### Marca
- **Celeste Azimut** (`#0284c7`): color principal. Detalles destacados, íconos y subrayados.
- **Celeste claro** (`#38bdf8`): solo decorativo (ilustraciones, formas). No usar para texto.
- **Azul marino** (`#0a3a6b`): recuadro "Consejo scout" y trazos de íconos.
- **Fondo celeste suave** (`#f0f9ff`): fondo de todas las páginas.
- **Celeste suave** (`#e0f2fe`): etiquetas, círculos y líneas divisorias. El texto sobre este color va en `#075985`.
- **Blanco** (`#ffffff`): tarjetas.

### Texto
- **Títulos** (`#1e293b`).
- **Texto principal** (`#475569`).
- **Aclaraciones y pies de imagen** (`#64748b`).
- No usar grises más claros para texto.

### Recuadros de estado
Solo para comunicar una situación real, nunca como decoración. Cada recuadro lleva además una palabra que lo identifique, para no depender del color.

| Tipo | Fondo | Texto |
|---|---|---|
| Recomendado | `#d1fae5` | `#064e3b` |
| Precaución | `#fef3c7` | `#78350f` |
| Evitar | `#fee2e2` | `#7f1d1d` |

## Typography

**Quicksand** (Google Fonts) en todo el documento. No combinar con otras fuentes.

| Estilo | Peso | Tamaño | Interlineado | Uso |
|---|---|---|---|---|
| title | 700 | 72px | 1,2 | Título del consejo |
| section | 700 | 54px | 1,2 | Subtítulo de sección |
| item-title | 700 | 48px | 1,3 | Título de cada recomendación |
| body | 500 | 45px | 1,5 | Texto principal |
| label | 600 | 38px | 1,4 | Etiquetas y aclaraciones |

- **38px es el tamaño mínimo** de cualquier texto, incluidos pies de imagen y texto dentro de gráficos.
- Alineación a la izquierda, sin justificar.
- Escribir en mayúsculas y minúsculas. Evitar frases enteras en mayúsculas.
- Si el contenido no entra, **sumar una página en lugar de achicar la letra**.

## Layout

- Página vertical de 1080 × 1920 px, con márgenes de 64px.
- Una sola columna (ancho útil: 952px).
- 48px entre tarjetas; más espacio antes de un subtítulo que después.
- De 1 a 4 páginas. Ninguna recomendación, gráfico o recuadro se corta entre dos páginas.

### Estructura del documento
1. Imagen principal.
2. Etiqueta de categoría y título.
3. Introducción de dos o tres líneas.
4. De tres a seis recomendaciones, cada una con un título corto y hasta cuatro líneas de texto.
5. Un gráfico o una foto, solo si ayuda a entender.
6. Recuadro "Consejo scout" (uno por documento).

### Categorías (usar una por documento, con el nombre exacto)
- **Equipamiento y preparación:** elegir, comprar, preparar y cuidar los elementos personales (mochilas, bolsas de dormir y aislantes; calzado y vestimenta; qué llevar a cada campamento; cómo preparar la mochila; cuidado del equipo).
- **Técnicas y habilidades:** conocimientos prácticos para la naturaleza y las actividades scouts (armado de carpas; nudos y amarres; orientación, brújula y mapas; técnicas de campamento; caminatas y travesías; vestimenta por capas).
- **Seguridad y cuidado:** prevenir riesgos, cuidarse y cuidar a los demás (botiquín y primeros auxilios básicos; ampollas; protección solar; hidratación y cuidado frente al frío; seguridad en caminatas).
- **Espíritu Scout:** historia, símbolos, valores e identidad (Promesa y Ley Scout; uniforme, pañuelo e insignias; Flor de Lis y saludo; ramas y especialidades; Baden-Powell; San Martín y el Cruce de los Andes; historia del Grupo Scout Libertador San Martín).

Los textos oficiales (Promesa, Ley) y las indicaciones de primeros auxilios se copian del material que entregue el Grupo. No redactarlos de memoria ni resumirlos.

## Elevation & Depth

Diseño plano. La separación se logra por el contraste entre la tarjeta blanca y el fondo celeste. Si se usa sombra, que sea suave y apenas visible. Sin sombras duras, brillos ni relieves.

## Shapes

- **Totalmente redondeado:** etiquetas, círculos y marcas.
- **72px:** imagen principal y "Consejo scout".
- **48px:** tarjetas.
- **36px:** recuadros chicos.
- Sin esquinas rectas. Las tarjetas no llevan borde.

## Components

### Imagen principal
952 × 570px, esquinas de 72px. Muestra el equipamiento o la actividad, centrado y reconocible.

### Ícono y etiqueta de categoría
Un renglón arriba del título, alineado al margen izquierdo: el **ícono de la categoría** en un círculo de 128 × 128px, 24px de separación y la pastilla, centrados en vertical. La pastilla tiene fondo `#e0f2fe` y texto `#075985` en estilo label, escrito como texto real.

| Categoría | Archivo del ícono |
|---|---|
| Equipamiento y preparación | `icono-equipamiento-y-preparacion.png` |
| Técnicas y habilidades | `icono-tecnicas-y-habilidades.png` |
| Seguridad y cuidado | `icono-seguridad-y-cuidado.png` |
| Espíritu Scout | `icono-espiritu-scout.png` |

Usar los archivos tal como están: el círculo ya viene incluido y el exterior es transparente. No redibujarlos, recolorearlos, recortarlos ni deformarlos, y no usarlos como decoración en otras partes del documento.

### Tarjeta de recomendaciones
Tarjeta blanca de 48px de radio y 54px de relleno. Cada recomendación lleva a la izquierda un círculo de 84px (`#e0f2fe`) con un tilde (`#075985`), seguido del título y el texto. Las recomendaciones se separan con una línea de 3px `#e0f2fe`.

**Cuando el orden importa** (por ejemplo, armar una carpa), reemplazar el tilde por el número de paso. Si el orden no importa, no numerar.

### Consejo scout
Fondo `#0a3a6b`, esquinas de 72px, relleno de 54px. Ícono de brújula a la izquierda. Título "Consejo scout" en `#fde68a`, 51px, peso 700. Texto blanco, 45px, peso 600. Una idea práctica, breve y memorable.

### Gráficos explicativos
Simples, con la misma paleta, dentro de una tarjeta blanca y con un subtítulo. Las referencias van en texto, no solo en color.

## Iconography & Imagery

- Íconos de un solo estilo: trazo parejo y terminaciones redondeadas, o volumen suave en celestes. No usar emojis. Los cuatro íconos de categoría son la excepción: conservan su diseño y sus colores.
- Fotos luminosas y reales, preferentemente de actividades del Grupo. Con chicos reconocibles, solo si hay autorización de uso de imagen.
- No usar imágenes con marcas de agua ni sin permiso de uso. Evitar marcas comerciales visibles.
- Recursos propios (adjuntarlos a la herramienta): brújula (`Brujula.png`), fondo azul con montañas y pinos (`TarjetaSaldo.png`) y logo de Azimut (`logo-azimut.png`). El logo va chico, por ejemplo al final. No redibujar ni deformar estos recursos.

## Voice

- Español rioplatense, con voseo: "elegí", "revisá", "guardá".
- Dirigido a madres, padres y tutores. Referirse a los chicos como "tu hijo o hija".
- Frases cortas y concretas. Explicar los términos técnicos.
- Tono cercano y sereno, sin alarmar ni exagerar. Sin texto de relleno.

## Export

- PDF con las fuentes incrustadas.
- Texto seleccionable: no convertir las páginas en imágenes.
- Peso ideal de hasta 3 MB, con un máximo de 10 MB.
- Sin animaciones, video ni formularios.
- No hace falta una imagen aparte para la tarjeta: la app la recorta de la imagen principal de la página 1. Por eso tiene que ser lo primero de esa página, sin texto encima, con el objeto centrado y nada importante cerca de las esquinas.

## Do's and Don'ts

### Do:
- **Do** usar Quicksand y solo los colores de este archivo (las fotos pueden tener sus colores naturales).
- **Do** dejar aire entre bloques.
- **Do** mantener la misma estructura en todos los documentos, para que se sientan parte de una misma colección.
- **Do** probar el PDF en un celular: tiene que leerse sin hacer zoom.

### Don't:
- **Don't** usar varias columnas, tablas anchas ni páginas horizontales o A4.
- **Don't** escribir texto de menos de 38px.
- **Don't** poner texto sobre fotos sin un fondo que garantice la lectura.
- **Don't** usar texto con degradé, sombras fuertes ni esquinas rectas.
- **Don't** incluir datos personales, teléfonos particulares ni información sensible.
