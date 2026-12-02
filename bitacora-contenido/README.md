# Contenido de la Bitácora de SanMa

Los documentos PDF de las tarjetas de la Bitácora y todo lo necesario para armarlos o rehacerlos.

> **Este repositorio es público.** Acá no van las preguntas, respuestas ni explicaciones de los desafíos: se conservan fuera del repositorio. Tampoco datos de familias ni fotos de menores.

## Qué hay

| Carpeta | Contenido |
|---|---|
| `pdf/` | Las 19 tarjetas en PDF, numeradas 01 a 19. Son los mismos archivos que están cargados en la app. |
| `guia/DESIGN.md` | Especificación de diseño: formato 1080 × 1920 px, colores, tipografía (Quicksand), medidas y componentes. |
| `guia/PEDIDO-DE-LOS-PDF.md` | El pedido que se usa para generar los PDF (estructura, reglas de contenido, requisitos técnicos y el texto de cada tarjeta), sin los desafíos. |
| `guia/materiales/` | Recursos que se adjuntan al pedido: `ejemplo-bolsa.pdf` (modelo visual), `Brujula.png`, `TarjetaSaldo.png`, `logo-azimut.png` y los cuatro íconos de categoría en 512 px. |
| `guia/iconos/` | Íconos de las cuatro categorías, en PNG (128 y 512 px) y SVG, con y sin fondo. |

## Las 19 tarjetas

| Sección | Tarjetas |
|---|---|
| Equipamiento y preparación | 01 a 07 |
| Técnicas y habilidades | 08 a 11 |
| Seguridad y cuidado | 12 a 14, 18 y 19 |
| Espíritu Scout | 15 a 17 |

## Cómo se arma una tarjeta

1. Se adjuntan al pedido los archivos de `guia/` (el diseño, el ejemplo, los íconos y los recursos) y la tipografía Quicksand (Medium, SemiBold y Bold), que **no está en el repositorio**: hay que descargarla de Google Fonts.
2. El título y la categoría se leen del propio PDF: el título es el texto más grande de la primera página y la categoría figura en su chip. Si no coinciden con lo esperado, el panel avisa.
3. La tarjeta se carga desde Administración → Comunicación → Bitácora, con su descripción, etiquetas y desafío.
4. Los PDF deben ser verticales (1080 × 1920), de 2 a 4 páginas y de preferencia menos de 1 MB. Quicksand va incrustada y la letra más chica mide 38 px o más.

## Estado

- Los PDF **no fueron validados** por los dirigentes. Antes de activar la sección hay que revisar el contenido, con atención en salud, seguridad e historia.
- **17 (Uniforme Scout):** se armó con el Documento General N.º 6 de Scouts de Argentina; falta cotejarla con el original.
- **18 (Botiquín personal):** falta indicar qué hacer con una medicación recetada.
- **19 (Alimentación para la marcha):** tema de salud, a revisar.
- `guia/PEDIDO-DE-LOS-PDF.md` es el pedido original de las tarjetas 01 a 16 (dice "16 documentos"). Las 17 a 19 se pidieron después con el mismo criterio.
- Si un PDF cambia, hay que revisar también sus preguntas.
- Conviene guardar una copia de `pdf/` fuera de la app: las copias de seguridad de Supabase no incluyen los archivos subidos.
