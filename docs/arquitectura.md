# Arquitectura y servicios

React monta el formulario. Después del montaje, un efecto importa dinámicamente `main.ts`, que busca elementos por ID o selector y registra los eventos. Al renombrar un control, actualiza tanto el JSX como su selector. Phaser crea un lienzo decorativo de 640 × 245 píxeles dentro de `#pacifico`. El formulario y los mensajes utilizan elementos HTML independientes del lienzo.

## Ciclo de una consulta

1. El envío bloquea el botón, el campo de ciudad y los controles de estimación mientras se resuelve la consulta.
2. Si hay una ciudad escrita, el juego usa el primer resultado del geocodificador. Si el campo está vacío, solicita la posición al navegador en un contexto seguro. Admite una posición almacenada durante un máximo de cinco minutos y espera hasta 15 segundos.
3. Redondea latitud y longitud a dos decimales. Para la ubicación del dispositivo, muestra esas coordenadas y solicita en paralelo un nombre legible. Un identificador por consulta evita mostrar el nombre de una consulta anterior.
4. Pide la temperatura actual a Open-Meteo. Acepta cualquier número finito, incluido cero. Almacena la lectura y la estimación en Celsius para gestionar los cambios de unidad. La comparación usa la unidad visible y los números se presentan con formato regional colombiano.
5. Al finalizar o fallar, el formulario recupera sus controles. Un fallo al obtener el nombre del lugar conserva la etiqueta de coordenadas y permite completar la partida.

## Datos que salen del navegador

| Destino | Cuándo se consulta | Datos y respuesta utilizada |
| --- | --- | --- |
| `geocoding-api.open-meteo.com/v1/search` | Cuando se escribe una ciudad | Envía el nombre, solicita un resultado en español y usa sus coordenadas, nombre, región y país. |
| `api.open-meteo.com/v1/forecast` | Después de resolver la ubicación | Envía las coordenadas redondeadas y solicita `current=temperature_2m`. Lee `current.temperature_2m`. |
| `api.bigdatacloud.net/data/reverse-geocode-client` | Cuando se obtiene la posición del dispositivo | Envía las coordenadas redondeadas y solicita etiquetas en español. Usa los campos `city` y `locality`. |

Las llamadas se realizan directamente desde el navegador. Los servicios de Open-Meteo tienen un tiempo límite de 15 segundos en la aplicación y el de geocodificación inversa, de 8 segundos. La partida vive en memoria y se reinicia al recargar. El estado se comunica mediante `role="status"`, el resultado mediante una región en vivo y la unidad seleccionada mediante `aria-pressed`.
