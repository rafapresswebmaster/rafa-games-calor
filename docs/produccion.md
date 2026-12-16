# Pruebas y producción

## Verificar una versión

Desde `app/`, con las dependencias instaladas, ejecuta:

```sh
npm test
npm run build
npx vite preview
```

El build ejecuta Vitest, comprueba tipos con `tsc --noEmit` y genera `app/dist/` con Vite. La vista previa sirve esa carpeta. Las cinco pruebas cubren diferencias entre temperaturas de distinto signo, la lectura cero, el rechazo de un valor ausente, la estimación inicial y la separación entre ajustar y enviar.

Para comprobar las integraciones en un navegador, completa una partida con ubicación permitida y cambia de °C a °F tras ver el resultado. Repite con el permiso bloqueado y escribe una ciudad. Prueba también un nombre sin resultados y comprueba que el formulario permite corregirlo. Estas rutas dependen del navegador y de los proveedores externos.

## Configuración y archivos de entorno

La variable opcional `VITE_GA_ID` activa Google Analytics 4. El workflow la lee desde las variables del repositorio. Para un build local de producción, pásala como variable de proceso o configúrala en `app/.env.production`. La [plantilla pública](../.env.production.example) deja el valor vacío.

Google Analytics recibe la vista de página y los eventos `guess_submitted`, `guess_revealed` y `temperature_unit_changed`. Los eventos del juego incluyen la unidad y, al revelar el resultado, si la estimación quedó por debajo, por encima o fue exacta.

Si se incorpora una opción pública, documenta su nombre y un valor ficticio en la plantilla, enlázala explícitamente en el paso de build y actualiza el código que la consume. Los valores `VITE_*` usados en el frontend quedan accesibles en el JavaScript distribuido. Las credenciales privadas requieren un componente de servidor.

El parámetro de despliegue `BASE_PATH` proviene de GitHub Pages. El workflow lo pasa como argumento a Vite para que los archivos JS y CSS se resuelvan bajo la ruta del repositorio. Mantén los archivos de configuración en UTF-8 y los finales de línea en LF, según `.gitattributes`.

## Publicación y diagnóstico

### Hosting de games.rafa.press

El sitio público en LiteSpeed usa el build de Vite y los archivos versionados en `deploy/litespeed/`. Desde la raíz, con acceso SSH al hosting, ejecuta `$env:VITE_GA_ID = gh variable get VITE_GA_ID` y después `.\deploy\litespeed\publish.ps1`. El script instala los recursos antes de reemplazar las páginas de entrada.

Si la política local de Windows impide ejecutar el script, usa `powershell.exe -NoProfile -ExecutionPolicy Bypass -File deploy/litespeed/publish.ps1` para aplicarlo únicamente a ese proceso.

`.htaccess` reconoce los agentes de vista previa de redes sociales y buscadores en la ruta principal y en `index.html`. LiteSpeed les sirve `index.php`, que presenta contenido inicial renderizado en el servidor y reutiliza los metadatos Open Graph y Twitter del HTML compilado. Los navegadores reciben el punto de entrada estático de React. La caché distingue ambas respuestas mediante `Vary: User-Agent`. Edita los metadatos comunes en `app/index.html`.

### GitHub Pages

Un push a `main` activa **Deploy**. También se puede iniciar desde **Actions → Deploy → Run workflow**. El job usa Ubuntu, Node.js 22 y el environment `production`. Instala las dependencias con `npm ci`, compila desde `app/`, sube `app/dist/` y publica ese artefacto con GitHub Pages. El grupo de concurrencia `production` protege el despliegue en curso frente a la cancelación por un nuevo push.

Abre la ejecución correspondiente al commit y comprueba el paso **Run actions/deploy-pages**. Sigue el enlace del environment y verifica que el juego carga estilos, responde a un cambio de unidad y permite revelar una temperatura. [Historial de despliegues](https://github.com/rafapresswebmaster/rafa-games-calor/actions/workflows/deploy.yml)

| Síntoma | Qué comprobar |
| --- | --- |
| Falla la instalación en CI | Reproduce con Node.js 22 y `npm ci` desde `app/`. Comprueba que el manifiesto y el lockfile corresponden al mismo cambio. |
| Falla el build | Ejecuta `npm run build` e identifica si falla una prueba, el chequeo de tipos o el empaquetado. |
| Pages devuelve 404 para JS o CSS | Comprueba la ruta base en el paso de Vite y que Pages esté configurado con GitHub Actions como origen. |
| No se obtiene ubicación | Comprueba HTTPS y el permiso del navegador, o introduce una ciudad cuando aparezca el campo. |
| Aparece la ubicación pero falta la temperatura | Inspecciona la petición de pronóstico en la pestaña Red del navegador y vuelve a intentar el envío. |

Para recuperar una versión anterior, revierte el cambio problemático mediante un commit en `main`. El mismo workflow compilará y publicará esa revisión. Comprueba el resultado en el historial y en la URL de producción.
