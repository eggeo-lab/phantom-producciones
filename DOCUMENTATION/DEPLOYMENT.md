# Publicación

El sitio es estático: `npm run build` genera `WEBSITE/out`, que se puede subir a cualquier servidor. Las variables de entorno definen qué versión se compila. El código es el mismo.

| | Desarrollo | Revisión (GitHub Pages) | Producción |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_ENV` | `development` | `staging` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://eggeo-lab.github.io/phantom-producciones` | `https://phantomprod.com.ar` |
| `NEXT_PUBLIC_BASE_PATH` | vacío | `/phantom-producciones` | vacío |
| `NEXT_PUBLIC_FORM_MODE` | `test` | `test` | `live` |
| Indexación, canonical, hreflang, sitemap | No | No | Sí |
| Analítica | No | No | Si hay `NEXT_PUBLIC_GA_ID` |

El formulario tiene dos llaves: sin `production` y `live` juntas no envía nada.

## Revisión

Cada cambio en `main` ejecuta `.github/workflows/deploy.yml`: instala con `npm ci`, revisa tipos y lint, compila las dos variantes, corre las pruebas y publica `out/`. Si algo falla, no se publica. En el repositorio, **Settings → Pages → Source** tiene que estar en **GitHub Actions**.

Para probar la URL publicada: `SITE_URL=https://eggeo-lab.github.io/phantom-producciones/ npx playwright test`.

Para volver atrás, revertir el commit en `main`.

## Activar el audio

Los ocho extractos están en el equipo de EGGEO, en `WEBSITE/public/media/audio`, y fuera de git. Con la autorización de los artistas:

1. Borrar de `.gitignore` la línea `/WEBSITE/public/media/audio/*.mp3`.
2. Subir los ocho MP3 a esa misma carpeta en `main`.

No hay que tocar el código: la compilación detecta los archivos, habilita los reproductores y corre sus pruebas.

## Producción en Cloudflare Pages

Requiere la aprobación explícita del cliente.

1. Confirmar los puntos pendientes de contenido y activar el audio, si está autorizado.
2. En Cloudflare, crear un proyecto de Pages conectado a este repositorio. Directorio raíz `WEBSITE`, comando `npm run build`, salida `out`, Node 24.
3. Cargar las variables de la columna Producción. Agregar `NEXT_PUBLIC_GA_ID` y `NEXT_PUBLIC_GSC_VERIFICATION` solo si el cliente entrega los identificadores.
4. Abrir la URL temporal de Cloudflare y recorrer el sitio en los dos idiomas.
5. En Formspree, restringir el formulario a `phantomprod.com.ar`. Con aviso al cliente, enviar una consulta real y confirmar que llega.
6. Conectar `phantomprod.com.ar` como dominio personalizado y redirigir `www`.
7. Verificar `robots.txt`, `sitemap.xml`, canonical y hreflang. Enviar el sitemap en Search Console.
8. Dar de baja la web anterior recién cuando la nueva esté estable.

Cloudflare Pages sirve compresión y caché automáticas. En otro servidor conviene dar un año de caché a `/_next/static/` y a `/media/`, y activar HTTPS y `404.html`.

Si se activa Google Analytics, hay que sumar el consentimiento que corresponda y actualizar la página de privacidad.
