# Guía de contenido

Los textos están en `WEBSITE/src/i18n/es.ts` y `en.ts`. Las canciones, los enlaces y el contacto, en `WEBSITE/src/data/site.ts`.

## Voz

- Español rioplatense, de vos: "Contanos tu visión". El inglés se escribe de nuevo, no se traduce palabra por palabra.
- Frases cortas y concretas. Se dice qué pasa con la canción, no qué tan buena es la productora.
- El vocabulario de la sombra aparece en los títulos. En las explicaciones, español llano.
- Sin signos de exclamación, superlativos ni promesas que no se puedan comprobar.

## Qué se publica y de dónde sale

| Sección | Fuente |
|---|---|
| Hero, manifiesto, servicios, contacto | Web anterior, con correcciones de redacción |
| Comparador y trabajos | Audios y enlaces entregados. Título, artista, álbum y año verificados en Spotify |
| Proceso | Armado con las respuestas del documento de preguntas frecuentes |
| Equipo | Documento de integrantes |
| Preguntas frecuentes | Documento de preguntas frecuentes |

## Qué no se publica sin confirmación

Precios, plazos, cantidad de clientes, testimonios, marcas de equipamiento, portadas de discos y nombres de artistas que no estén en los enlaces entregados.

## Cambiar un texto

1. Editar la clave en `es.ts` y la misma en `en.ts`. Si falta una, `npm run typecheck` avisa.
2. Los títulos grandes tienen ancho limitado: después de cambiarlos, correr `npm test`, que detecta desbordes en siete anchos de pantalla.

## Agregar un trabajo

1. Conseguir autorización de la canción y los dos audios alineados.
2. Sumarla en `TRACKS` de `scripts/build-audio.py` (inicio del extracto y desfase) y en `TRACKS` de `src/data/site.ts`.
3. Correr `npm run assets:audio`. El script corta 40 segundos, iguala el volumen y genera la onda y la lámina.

## Formulario

Cada consulta llega con los campos del formulario y además `idioma` (`es` o `en`), `origen` (entorno), `pagina` y un asunto con el nombre y el pack elegido. Un enlace con `?pack=swan` abre el sitio con ese pack seleccionado: sirve para campañas.
