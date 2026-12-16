# Informe de calidad

16 de diciembre de 2026. Versión revisada: <https://eggeo-lab.github.io/phantom-producciones/>, publicada por [GitHub Actions](https://github.com/eggeo-lab/phantom-producciones/actions) desde el commit `a3f1652`.

## Resultado

| Control | Dónde | Resultado |
|---|---|---|
| Tipos, lint y compilación | GitHub Actions | Sin errores |
| Pruebas automáticas | URL publicada | 130 aprobadas, 0 fallidas, 12 omitidas |
| Pruebas automáticas, con la variante de producción | Local | 138 aprobadas, 0 fallidas, 12 omitidas |
| Salida de audio de las cuatro canciones, versiones A y B | URL publicada, Chromium | Las ocho suenan |
| Errores de consola y archivos faltantes | URL publicada, dos idiomas, escritorio y móvil | Ninguno |
| Desborde horizontal | 360, 390, 430, 768, 1024, 1440 y 1920 px, dos idiomas | Ninguno |
| Enlaces a Spotify, Instagram y WhatsApp | URL publicada | Responden |

Las 12 omitidas no corresponden al dispositivo o a esta versión: por ejemplo, el menú móvil en escritorio y el aviso de audio faltante.

Navegadores: Chromium de escritorio, Chromium emulando un Pixel 7, WebKit emulando un iPhone 15 y Firefox de escritorio.

## Qué cubren las pruebas

- **Navegación:** menú, anclas, cambio de idioma, entrada según el idioma del navegador, 404 y privacidad.
- **Respuesta:** la página sigue a la rueda del mouse sin demora y el menú superior vuelve aunque se suba despacio.
- **Audio:** nada suena ni se descarga sin una acción, A y B conservan la posición, suena un solo reproductor a la vez y la posición se controla con teclado.
- **WhatsApp flotante:** número correcto, visible durante el recorrido, oculto en portada, contacto y pie, y sin superponerse con el mini reproductor.
- **Sin audio:** si se retiran los extractos, el comparador avisa y mantiene las formas de onda. Esa variante se probó en local: 110 aprobadas, 0 fallidas.
- **Formulario:** validación, modo de prueba sin envíos, y error de servicio sin falsa confirmación. El envío real se probó con Formspree simulado.
- **Accesibilidad:** axe con las reglas WCAG 2.2 AA, teclado, foco y movimiento reducido.
- **SEO:** `noindex` en la compilación de prueba. Canonical, hreflang, sitemap y datos estructurados en producción.

## Lighthouse 13.8 sobre la URL publicada

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Español, móvil, 1 | 99 | 100 | 100 | 63 | 2,0 s | 20 ms | 0 |
| Español, móvil, 2 | 100 | 100 | 100 | 63 | 1,3 s | 20 ms | 0 |
| Inglés, móvil | 100 | 100 | 100 | 63 | 1,3 s | 70 ms | 0 |
| Español, escritorio | 100 | 100 | 100 | 63 | 0,3 s | 0 ms | 0 |

El SEO dio 63 porque la versión medida bloqueaba la indexación a propósito. La compilación de producción, medida en local, dio 100. Son mediciones de laboratorio: no hay datos de usuarios reales.

## Fluidez sobre la URL publicada

| | Antes | Ahora |
|---|---|---|
| La página completa el 90 % de un giro de rueda | 265 a 298 ms | 1 a 34 ms |
| Completa el 99 % | 515 a 568 ms | 1 a 34 ms |
| Foto de portada, celular en 4G simulado | 2,9 s | 1,6 s |
| Datos al abrir | 603 KB | 513 KB |
| Cuadros de más de 34 ms al recorrer la página, procesador 4 veces más lento | 0 a 4 | 0 |

Rueda medida en Chromium, Firefox y WebKit de escritorio. La demora venía de suavizar el scroll por código (Lenis): se quitó.

## Corregido durante la revisión

- Demora del scroll y entradas de más de 1 segundo.
- Menú superior que no volvía al subir despacio.
- Textos que se encimaban o cortaban en inglés y en pantallas de 360 px.
- Contraste bajo durante la animación del manifiesto.
- Error de JavaScript al entrar con un enlace a una sección.
- Foco que no volvía al botón al cerrar el menú en Safari.
- Peso de la portada: de 2,9–3,2 s de LCP a 1,6 s en local.
- Botones de audio que no correspondían cuando faltan los extractos.

## Sin probar

- Teléfonos físicos: iPhone y Android se emularon.
- Prueba automática del volumen y del aviso de error de carga del audio.
- Lectores de pantalla (VoiceOver, NVDA).
- Llegada de una consulta real a la casilla de Phantom: la confirma el cliente.
- Revisión visual completa a 768, 1024 y 1920 px. En esos anchos se revisó la portada y se midió el desborde.
- Dominio definitivo y Cloudflare.
