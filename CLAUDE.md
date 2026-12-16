# Phantom Producciones

Sitio bilingüe y sistema de diseño. El código vive en `WEBSITE/`; los originales del cliente, en `BRAND/` y `ASSETS/` (solo lectura, fuera de git).

## Reglas

- El logo no se altera. Sobre fondos oscuros va siempre sobre papel.
- No inventar testimonios, artistas, precios, métricas, equipamiento ni servicios. Los textos salen de los documentos del cliente y de su web anterior.
- Nada de WAV, masters ni documentos del cliente en el repositorio. Solo se publican los extractos autorizados de `WEBSITE/public/media/audio`. Sin ellos, `AUDIO_READY` es falso y el comparador avisa.
- El formulario de la web publicada es real (`NEXT_PUBLIC_FORM_MODE=live`, activado el 16 de diciembre de 2026). En desarrollo y en los tests no envía nada. No enviar pruebas al cliente: los tests simulan Formspree.
- Cada cambio en `main` se publica en `phantomprod.com.ar`, conectado el 16 de diciembre de 2026 a pedido de EGGEO. La indexación está activada desde ese día, con aprobación. No tocar DNS sin aprobación explícita.

## Dónde está cada cosa

- Tokens: `src/styles/tokens.css` es la única fuente. `npm run assets:system` regenera `DESIGN SYSTEM/tokens`.
- Textos: `src/i18n/es.ts` define el tipo `Dictionary`; `en.ts` no compila si le falta una clave.
- Canciones, enlaces y contacto: `src/data/site.ts`.
- Audio: `src/lib/audio-engine.ts` es una única instancia. Todo reproductor pasa por ahí.
- Trama de puntos: `src/lib/halftone.ts`. Siempre dibuja datos reales.
- Animación: `src/components/Motion.tsx` lee atributos `data-lines`, `data-ink`, `data-wipe` y `data-clip`. No usar `once: true` en ScrollTrigger: rompe el refresco al cargar con ancla. No suavizar el scroll por código (Lenis y similares): agrega demora.
- Entornos, SEO y rutas: `src/lib/env.ts` y `src/lib/seo.ts`. Usar `asset()` para todo archivo de `public/`.

## Antes de entregar

`cd WEBSITE && npm run check`. Después, mirar el sitio a 390 y 1440 px en los dos idiomas.
