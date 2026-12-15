# Informe de calidad

15 de diciembre de 2026. Versión revisada: <https://eggeo-lab.github.io/phantom-producciones/>, publicada por [esta ejecución de GitHub Actions](https://github.com/eggeo-lab/phantom-producciones/actions/runs/49646877483).

## Resultado

| Control | Dónde | Resultado |
|---|---|---|
| Tipos, lint y compilación | GitHub Actions | Sin errores |
| Pruebas automáticas | URL publicada | 102 aprobadas, 0 fallidas, 20 omitidas |
| Pruebas automáticas, sitio sin audio | Local | 110 aprobadas, 0 fallidas, 20 omitidas |
| Pruebas automáticas, sitio con audio | Local | 120 aprobadas, 0 fallidas, 10 omitidas |
| Errores de consola y archivos faltantes | URL publicada, dos idiomas, escritorio y móvil | Ninguno |
| Desborde horizontal | 360, 390, 430, 768, 1024, 1440 y 1920 px, dos idiomas | Ninguno |
| Enlaces a Spotify, Instagram y WhatsApp | URL publicada | Responden |

Las 20 omitidas en la URL publicada son las cinco pruebas del reproductor en cada uno de los cuatro navegadores: esa versión no incluye los extractos de audio. Las pruebas con audio se corrieron en local, antes del último cambio de textos de la portada.

Navegadores: Chromium de escritorio, Chromium emulando un Pixel 7, WebKit emulando un iPhone 15 y Firefox de escritorio.

## Qué cubren las pruebas

- **Navegación:** menú, anclas, cambio de idioma, entrada según el idioma del navegador, 404 y privacidad.
- **Audio (local):** nada suena ni se descarga sin una acción, A y B conservan la posición, suena un solo reproductor a la vez y la posición se controla con teclado.
- **Sin audio:** el comparador avisa que faltan los extractos y mantiene las formas de onda.
- **Formulario:** validación, modo de prueba sin envíos, y error de servicio sin falsa confirmación. La versión de producción se probó con Formspree simulado.
- **Accesibilidad:** axe con las reglas WCAG 2.2 AA, teclado, foco y movimiento reducido.
- **SEO:** `noindex` en revisión. Canonical, hreflang, sitemap y datos estructurados en producción.

## Lighthouse 13.8 sobre la URL publicada

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Español, móvil, 1 | 99 | 100 | 100 | 63 | 1,7 s | 60 ms | 0 |
| Español, móvil, 2 | 100 | 100 | 100 | 63 | 1,4 s | 10 ms | 0 |
| Español, móvil, 3 | 100 | 100 | 100 | 63 | 1,4 s | 0 ms | 0 |
| Inglés, móvil | 100 | 100 | 100 | 63 | 1,4 s | 10 ms | 0 |
| Español, escritorio | 100 | 100 | 100 | 63 | 0,5 s | 0 ms | 0 |

El SEO da 63 porque la versión de revisión bloquea la indexación a propósito. La compilación de producción, medida en local, dio 100. Son mediciones de laboratorio: no hay datos de usuarios reales.

## Corregido durante la revisión

- Textos que se encimaban o cortaban en inglés y en pantallas de 360 px.
- Contraste bajo durante la animación del manifiesto.
- Error de JavaScript al entrar con un enlace a una sección.
- Foco que no volvía al botón al cerrar el menú en Safari.
- Peso de la portada: de 2,9–3,2 s de LCP a 1,6 s en local.
- Botones de audio en la versión sin extractos.

## Sin probar

- Teléfonos físicos: iPhone y Android se emularon.
- Prueba automática del volumen y del aviso de error de carga del audio.
- Lectores de pantalla (VoiceOver, NVDA).
- Envío real a Formspree: requiere avisar al cliente.
- Revisión visual completa a 768, 1024 y 1920 px. En esos anchos se revisó la portada y se midió el desborde.
- Dominio definitivo y Cloudflare.
