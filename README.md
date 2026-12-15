# Phantom Producciones

Sitio web bilingüe (español e inglés) y sistema de diseño de Phantom Producciones, productora musical de Córdoba, Argentina. Diseño y desarrollo: EGGEO.

Esta es una **versión de revisión**. No se indexa, no mide visitas y el formulario funciona en modo de prueba. Los extractos de audio no están publicados: faltan las autorizaciones. El comparador lo avisa y muestra las formas de onda reales.

## Empezar

Hace falta Node 22 o superior.

```bash
cd WEBSITE
npm ci
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Sitio en desarrollo, en `localhost:3000` |
| `npm run check` | Tipos, lint, compilación de staging y producción, y todas las pruebas |
| `npm run test:build` | Compila `out/` (staging) y `out-production/` (producción) |
| `npm test` | Pruebas de Playwright sobre esas dos carpetas |
| `npm run serve` | Sirve `out/` igual que GitHub Pages |
| `npm run assets:images` / `assets:audio` / `assets:og` / `assets:system` | Regeneran los recursos desde los originales |

La primera vez, instalá los navegadores con `npx playwright install chromium webkit firefox`.

## Carpetas

| Carpeta | Contenido | En el repositorio |
|---|---|---|
| `WEBSITE/` | Código del sitio, pruebas y scripts | Sí |
| `DESIGN SYSTEM/` | Tokens, fuentes, recursos y guía visual (`index.html`) | Sí |
| `DOCUMENTATION/` | Guías de diseño, contenido, recursos, publicación y calidad | Sí |
| `BRAND/`, `ASSETS/` | Originales del cliente | No, solo en el equipo de EGGEO |
| `EXPORTS/` | Capturas y plantillas exportadas | No |

## Tecnologías

Next.js 16 (App Router, exportación estática), React 19, TypeScript, Tailwind CSS 4, GSAP con ScrollTrigger y SplitText, Lenis, Web Audio, Playwright, axe, ESLint y GitHub Actions.

## Documentación

- [Sistema de diseño](DOCUMENTATION/DESIGN_SYSTEM.md)
- [Guía de contenido](DOCUMENTATION/CONTENT_GUIDE.md)
- [Inventario de recursos](DOCUMENTATION/ASSET_INVENTORY.md)
- [Publicación](DOCUMENTATION/DEPLOYMENT.md)
- [Informe de calidad](DOCUMENTATION/QA_REPORT.md)

## Derechos

El código es de EGGEO. La marca, las fotografías y las grabaciones pertenecen a Phantom Producciones y a sus artistas: no se pueden reutilizar. Anton y Archivo se distribuyen con licencia SIL Open Font License 1.1.
