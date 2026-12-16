# Mega Niño

Mega Niño es un juego web en español. La persona estima la temperatura de su ubicación y la compara con el dato actual de Open-Meteo. La aplicación se ejecuta en el navegador y se distribuye como un sitio estático. [Abrir el juego](https://rafapresswebmaster.github.io/rafa-games-calor/)

## Desarrollo local

Desde la raíz del repositorio, usa Node.js 22 para reproducir el entorno de integración. Ejecuta estos comandos en PowerShell o en una terminal de Linux.

```sh
cd app
npm ci
npm run dev
```

Abre la dirección local que imprime Vite. El juego comienza en 25 °C. Escribe una estimación o usa los botones para ajustarla en pasos de 0,1 grados. Al mantener un botón pulsado durante 350 ms, el ajuste se repite cada 80 ms. Pulsa **Revelar temperatura** para solicitar la ubicación. Si el navegador la bloquea, aparece el campo de ciudad. Escribe un nombre y vuelve a enviar el formulario.

El resultado indica la diferencia y si la estimación quedó por encima o por debajo. Cambiar a Fahrenheit conserva la estimación y convierte el resultado visible. Editar la estimación inicia otro intento y oculta la lectura anterior.

## Organización del repositorio

| Archivo | Responsabilidad |
| --- | --- |
| `app/index.html` y `app/entry.tsx` | Definen el documento en español, cargan los estilos y montan la raíz de React. |
| `app/App.tsx` | Renderiza el formulario, el selector de unidad, los mensajes y el contenedor de la ilustración. |
| `app/main.ts` | Conecta los controles con el DOM, mantiene el estado de la partida, consulta los servicios y dibuja la costa con Phaser. |
| `app/weather.ts` | Valida la lectura meteorológica y calcula el error absoluto redondeado a una décima. |
| `app/style.css` | Define la presentación del juego y sus controles. |
| `app/weather.test.ts` | Comprueba el cálculo, la validación y el marcado inicial del formulario. |
| `app/package.json`, `app/package-lock.json` y `app/tsconfig.json` | Definen scripts, dependencias reproducibles y comprobaciones de TypeScript. |
| `.github/workflows/deploy.yml` | Construye el sitio en Linux y publica el artefacto en GitHub Pages. |

Para cambiar controles o integrar otro proveedor, consulta [Arquitectura y servicios](arquitectura.md). Para compilar, verificar y publicar una versión, consulta [Pruebas y producción](produccion.md).
