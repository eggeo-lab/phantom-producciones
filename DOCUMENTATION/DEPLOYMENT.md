# Publicación

El sitio es estático: `npm run build` genera `WEBSITE/out`, que se puede subir a cualquier servidor. Las variables de entorno definen qué versión se compila. El código es el mismo.

| | Desarrollo | Revisión (GitHub Pages) | Producción |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_ENV` | `development` | `staging` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://eggeo-lab.github.io/phantom-producciones` | `https://phantomprod.com.ar` |
| `NEXT_PUBLIC_BASE_PATH` | vacío | `/phantom-producciones` | vacío |
| `NEXT_PUBLIC_FORM_MODE` | `test` | `live` | `live` |
| Indexación, canonical, hreflang, sitemap | No | No | Sí |
| Analítica | No | No | Si hay `NEXT_PUBLIC_GA_ID` |

El formulario envía consultas reales a Formspree solo con `live`, y nunca en desarrollo. Las compilaciones de prueba usan `test`. Conviene restringir el formulario en Formspree a los dominios publicados.

## Revisión

Cada cambio en `main` ejecuta `.github/workflows/deploy.yml`: instala con `npm ci`, revisa tipos y lint, compila las dos variantes de prueba, corre las pruebas, compila la versión publicada y la sube. Si algo falla, no se publica. En el repositorio, **Settings → Pages → Source** tiene que estar en **GitHub Actions**.

Para probar la URL publicada: `SITE_URL=https://eggeo-lab.github.io/phantom-producciones/ npx playwright test`.

Para volver atrás, revertir el commit en `main`.

## Retirar el audio

Si hay que bajar los extractos, borrar los MP3 de `WEBSITE/public/media/audio` en `main`. No hay que tocar el código: la compilación detecta que faltan, apaga los reproductores y el comparador lo avisa. Los archivos siguen en el historial de git hasta que se reescriba.

## Conectar `phantomprod.com.ar`

El sitio sigue en GitHub Pages y el dominio se administra en Cloudflare. El 16 de diciembre de 2026 el dominio no tenía ningún registro cargado. Hacer los pasos seguidos: al guardar el dominio en GitHub, la URL de revisión empieza a redirigir a él.

1. En Cloudflare, **DNS → Records**, crear dos registros con el proxy apagado (**DNS only**), para que GitHub pueda emitir el certificado:

   | Tipo | Nombre | Destino |
   |---|---|---|
   | CNAME | `@` | `eggeo-lab.github.io` |
   | CNAME | `www` | `eggeo-lab.github.io` |

2. En `deploy.yml`, en "Compilar la versión publicada", poner `NEXT_PUBLIC_SITE_URL: https://phantomprod.com.ar` y `NEXT_PUBLIC_BASE_PATH: ""`. Esperar a que se publique.
3. En el repositorio, **Settings → Pages → Custom domain**, guardar `phantomprod.com.ar`. GitHub redirige `www` solo.
4. Cuando el certificado esté listo, activar **Enforce HTTPS**. Puede tardar hasta una hora.
5. Correr `SITE_URL=https://phantomprod.com.ar/ npx playwright test`.

## Indexación

Requiere aprobación explícita. Con el dominio conectado, cambiar `NEXT_PUBLIC_SITE_ENV` a `production` en el mismo paso de `deploy.yml`: activa canonical, hreflang, sitemap, robots y datos estructurados. Agregar `NEXT_PUBLIC_GA_ID` y `NEXT_PUBLIC_GSC_VERIFICATION` solo si el cliente entrega los identificadores. Después, enviar el sitemap en Search Console y dar de baja la web anterior cuando la nueva esté estable.

Si se activa Google Analytics, hay que sumar el consentimiento que corresponda y actualizar la página de privacidad.
