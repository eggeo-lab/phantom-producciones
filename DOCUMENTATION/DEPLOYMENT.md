# Publicación

El sitio es estático: `npm run build` genera `WEBSITE/out`, que se puede subir a cualquier servidor. Las variables de entorno definen qué versión se compila. El código es el mismo.

| | Desarrollo | Pruebas | Publicada |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_ENV` | `development` | `staging` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://eggeo-lab.github.io/phantom-producciones` | `https://phantomprod.com.ar` |
| `NEXT_PUBLIC_BASE_PATH` | vacío | `/phantom-producciones` | vacío |
| `NEXT_PUBLIC_FORM_MODE` | `test` | `test` | `live` |
| Indexación, canonical, hreflang, sitemap | No | No | Sí |
| Analítica | No | No | Si hay `NEXT_PUBLIC_GA_ID` |

El formulario envía consultas reales a Formspree solo con `live`, y nunca en desarrollo. Las compilaciones de prueba usan `test`. Conviene restringir el formulario en Formspree a los dominios publicados.

## Publicar

Cada cambio en `main` ejecuta `.github/workflows/deploy.yml`: instala con `npm ci`, revisa tipos y lint, compila las dos variantes de prueba, corre las pruebas, compila la versión publicada y la sube. Si algo falla, no se publica. En el repositorio, **Settings → Pages → Source** tiene que estar en **GitHub Actions**.

Para probar la URL publicada: `SITE_URL=https://phantomprod.com.ar/ npx playwright test`.

Para volver atrás, revertir el commit en `main`.

## Retirar el audio

Si hay que bajar los extractos, borrar los MP3 de `WEBSITE/public/media/audio` en `main`. No hay que tocar el código: la compilación detecta que faltan, apaga los reproductores y el comparador lo avisa. Los archivos siguen en el historial de git hasta que se reescriba.

## Dominio

`phantomprod.com.ar` está conectado a GitHub Pages desde el 16 de diciembre de 2026. La URL `eggeo-lab.github.io/phantom-producciones` y `www` redirigen a él.

- **Cloudflare (cuenta de Phantom), DNS → Records:** dos registros CNAME, `@` y `www`, hacia `eggeo-lab.github.io`. El proxy tiene que quedar apagado (**DNS only**) para que GitHub renueve el certificado.
- **GitHub, Settings → Pages:** dominio `phantomprod.com.ar` con **Enforce HTTPS** activado.

No hay registros de correo: las casillas `@phantomprod.com.ar` no existen. Si se agregan, se suman registros MX y TXT sin tocar los dos CNAME.

## Indexación

Activada el 16 de diciembre de 2026, con aprobación. `NEXT_PUBLIC_SITE_ENV: production` en `deploy.yml` enciende canonical, hreflang, sitemap, robots y datos estructurados. Para ocultar la web de los buscadores, volver a `staging`.

Pendiente: enviar `https://phantomprod.com.ar/sitemap.xml` en Search Console, con la cuenta de Google de Phantom, y despublicar la web anterior de Framer, que sigue visible para los buscadores. Agregar `NEXT_PUBLIC_GSC_VERIFICATION` y `NEXT_PUBLIC_GA_ID` solo si el cliente entrega los identificadores.

Si se activa Google Analytics, hay que sumar el consentimiento que corresponda y actualizar la página de privacidad.
