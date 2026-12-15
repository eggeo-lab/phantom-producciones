# Inventario de recursos

Los originales de `BRAND/` y `ASSETS/` no se modificaron y no están en el repositorio. Lo que se publica son derivados optimizados.

## Marca

| Original | Derivado | Uso |
|---|---|---|
| `BRAND/phantom -02.png` (logo) | `brand/logo-200, 400, 1200.webp`, sin pérdida | Header, footer, datos estructurados |
| ídem, recorte del ojo | `brand/eye.webp` | Ventana del hero |
| ídem, recorte de la estrella | `brand/star.webp` | Botón de reproducir |
| ídem, isotipo | `icon.png`, `apple-icon.png` | Iconos |
| `BRAND/phantom _Mesa de trabajo 1.png` | Valores de color | Paleta |

## Fotografías

Nueve fotos entregadas, cuatro en uso.

| Original | Uso | Tratamiento |
|---|---|---|
| `Santiago 1.jpg` | Hero y equipo | Azul y rojo |
| `Colo 3.jpeg` | Hero y equipo | Azul y rojo |
| `Joaquin 4_.jpeg` | Hero y equipo | Azul y noche |
| `Joaquin 1.jpeg` | Manifiesto | Trama de puntos |
| `Colo 1`, `Colo 2`, `Joaquin 2`, `Joaquin 3`, `Santiago 2` | Sin uso | |

Cada foto se sirve en AVIF con respaldo WebP, en varios anchos. La más pesada, en AVIF, son 123 KB.

## Audio

Ocho WAV: cuatro canciones, maqueta y producción final de cada una. Cada par comparte tempo y estructura. El desfase se midió por correlación cruzada y se compensó al cortar.

| Canción | Artista | Inicio del extracto | Desfase | Volumen de A y B |
|---|---|---|---|---|
| Si me das a elegir | Joaquin Mineti | 98,0 s | 0 | −17,3 LUFS |
| Esperándote | Joaquin Mineti | 68,3 s | 0 | −17,6 LUFS |
| En la ciudad | Lavanda Ámbar | 112,0 s | 0,4499 s | −17,3 LUFS |
| Entendeme | Lavanda Ámbar | 110,0 s | 0,0152 s | −17,3 LUFS |

Los extractos **no están en el repositorio ni en la versión publicada**: esperan autorización. En el equipo de EGGEO hay 40 segundos por versión en MP3 de 192 kbps (0,96 MB cada uno). El volumen se iguala solo con ganancia, sin limitador. Los pares ya codificados quedan alineados a menos de 2 ms. Se descargan recién cuando alguien toca reproducir.

Las formas de onda y las láminas (`src/data/audio.json`) se calculan sobre esos mismos audios.

## Tipografías

| Familia | Licencia | Web | Completa |
|---|---|---|---|
| Anton | SIL OFL 1.1 | 20 KB, WOFF2 | `DESIGN SYSTEM/fuentes` |
| Archivo variable | SIL OFL 1.1 | 48 KB, WOFF2 | `DESIGN SYSTEM/fuentes` |

## Qué queda fuera del repositorio

- WAV originales y cualquier versión completa de las canciones.
- Extractos de 40 segundos, hasta tener la autorización. Cómo sumarlos: ver [Publicación](DEPLOYMENT.md#activar-el-audio).
- Fotografías y logo en alta resolución.
- Documentos de Word del cliente.
- Portadas de los lanzamientos: no fueron entregadas. En su lugar, cada canción tiene una lámina generada con su audio.

## Regenerar

Con los originales en su lugar: `npm run assets:images`, `npm run assets:audio` (necesita Python, ver `scripts/requirements.txt`), `npm run assets:og` y `npm run assets:system`.
