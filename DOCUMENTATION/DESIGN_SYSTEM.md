# Sistema de diseño

La guía visual es `DESIGN SYSTEM/index.html`: se abre en el navegador sin instalar nada. Este documento explica las decisiones y cómo aplicarlas.

## Idea

Phantom trabaja detrás de escena. El sitio se mira **desde detrás de la máscara**: el ojo del logo es la ventana por la que se ve a la banda, y al bajar la cámara lo atraviesa. Todo lo demás sale del mismo logo: su trama de puntos dibuja el sonido y su estrella es el botón de reproducir.

## Principios

1. **Un campo de tinta por escena.** Sin degradados, transparencias, sombras ni esquinas redondeadas.
2. **La trama tiene un motivo.** Dibuja audio real, separa dos campos o revela una foto. Nunca es fondo decorativo.
3. **Una frase grande, una explicación corta.** Anton para la frase, Archivo para el resto.
4. **Si se mueve, cuenta algo.** Una idea en movimiento por vez.

## Color

| Token | Valor | Origen | Uso |
|---|---|---|---|
| `ink` | `#000000` | Logo | Fondo principal |
| `paper` | `#F4F3EF` | Web anterior | Texto, etiquetas, lectura larga |
| `flame` | `#FE4101` | BRAND | Acción, estado B del comparador, pack Phantom |
| `brick` | `#AC281C` | BRAND | Contacto, pack Swan |
| `blue` | `#275A93` | BRAND | Manifiesto |
| `sky` | `#3F88BB` | BRAND | Proceso, pack Winslow |
| `star` | `#C1272D` | Logo | Solo la estrella |

Combinaciones con contraste AA para cualquier tamaño: papel sobre tinta (18,9), azul (6,4) o ladrillo (6,2); tinta sobre llama (6,0) o cielo (5,5). Papel sobre cielo (3,5) queda para títulos grandes. Papel sobre llama (3,2) no se usa.

## Tipografía

- **Anton** es la letra del logo. Títulos y nombres. Interlineado 1,02 a 1,1.
- **Archivo** (variable) es para texto e interfaz: 400 para leer, 650 para accionar. Reemplaza a Inter, que usaba la web anterior: es de una fundición argentina, comparte la raíz de grotesca condensada de Anton y trae eje de ancho. Para volver a Inter se cambia un solo token, `--font-text`.
- La escala es fluida entre 360 y 1920 px, sin saltos por punto de corte.

## Grilla

Contenido máximo de 112 rem, márgenes de 20 a 56 px, doce columnas donde hace falta. Las composiciones son asimétricas y los elementos importantes se apoyan en los bordes de la ventana. Puntos de corte: 761 px (tablet) y 1024 px (escritorio). El hero tiene además una versión vertical para tablet.

## Componentes

| Componente | Código | Detalle |
|---|---|---|
| Botón | `.btn` | Variantes `flame`, `ink`, `paper`, `line`. Al pasar por encima se imprime con puntos |
| Enlace | `.link` | Subrayado de 2 px que se separa |
| Navegación | `Header.tsx` | Logo en etiqueta. La barra se esconde al bajar y vuelve al subir. En móvil, menú a pantalla completa con `dialog` nativo |
| Idioma | `LangSwitch.tsx` | Mantiene la sección y recuerda la elección |
| Comparador A/B | `Listen.tsx` | Negro para la maqueta, naranja para la producción. Estados: en espera, cargando, sonando, en pausa, error |
| Mini reproductor | `Mini` en `Listen.tsx` | Aparece si algo suena y el comparador no se ve |
| WhatsApp flotante | `WhatsApp.tsx` | Aparece al dejar la portada y se retira en contacto y pie. En el celular se apila sobre el mini reproductor |
| Lámina | `Print.tsx` | El espectro real de cada canción |
| Borde | `Edge` en `ui.tsx` | Paso de un campo a otro |
| Formulario | `Form.tsx` | Línea de 2 px que crece a 6 al enfocar. Error en texto sobre negro |
| Preguntas | `Faq` en `Sections.tsx` | `details` nativo: abre una por vez sin JavaScript |

## Fotografía

Solo fotos reales. Tres tratamientos en `scripts/build-images.mjs`: **azul** (duotono, para el ojo), **rojo** (retratos y escenario) y **noche** (conserva parte del color de las luces). Encuadres con aire a un lado para que entre la tipografía.

## Movimiento

| Token | Valor | Uso |
|---|---|---|
| `t-fast` / `t-mid` / `t-slow` | 180 / 420 / 900 ms | Respuesta, cambio de estado, entrada |
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas |
| `ease-in-out` | `cubic-bezier(0.83, 0, 0.17, 1)` | Párpados, menú, cambios de plano |

El scroll es siempre el del navegador, sin suavizado por código. Lo atado al scroll lo sigue sin retraso y ninguna entrada pasa de 1 segundo. El botón principal se puede usar al segundo de abrir la página.

Con `prefers-reduced-motion` no se descarga GSAP, el hero ocupa una pantalla y todo aparece en su estado final.

## Usarlo fuera de la web

- **Redes:** plantillas de publicación, historia y lanzamiento en `EXPORTS/plantillas`. Un campo de color, el logo en su etiqueta arriba y una sola frase.
- **Presentaciones:** plantilla de 1920 × 1080. La onda de una canción reemplaza a cualquier adorno.
- **Video:** abrir por el ojo, cortar con parpadeos de 190 ms y pasar de escena haciendo crecer la trama. `recursos/ojo.png` tiene el hueco transparente.
- **Canción nueva:** agregarla en `scripts/build-audio.py` y `src/data/site.ts`, y correr `assets:audio` y `assets:system`. Genera onda y lámina.
