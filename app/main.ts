import Phaser from "phaser"
import { track } from "./analytics"
import { difference, temperature } from "./weather"

class Pacifico extends Phaser.Scene {
  create() {
    const g = this.add.graphics()
    g.fillStyle(0xffdf9c).fillCircle(433, 80, 48)
    // Silueta de la costa y capas de oleaje al atardecer.
    g.fillStyle(0xa84932).fillPoints([
      {x:0,y:86}, {x:56,y:96}, {x:93,y:90}, {x:138,y:111},
      {x:184,y:116}, {x:209,y:126}, {x:0,y:132}
    ], true)
    const waves = [0xf87c38, 0xe65629, 0xc63525, 0x982528, 0x741d26]
    waves.forEach((color, band) => {
      const points = []
      for (let x = 0; x <= 640; x += 4) {
        const y = 121 + band * 22 + (3 + band * 2) * Math.sin(x / 58 + band)
        points.push({x, y})
      }
      points.push({x:640,y:245}, {x:0,y:245})
      g.fillStyle(color).fillPoints(points, true)
    })
    g.lineStyle(2, 0xffdaa0, 0.85)
    for (let i = 0; i < 8; i++) {
      const x = 433 + 8 * Math.sin(i * 3)
      const halfWidth = 23 - 2 * i
      g.lineBetween(x - halfWidth, 127 + i * 4, x + halfWidth, 127 + i * 4)
    }
  }
}
const input = document.querySelector<HTMLInputElement>("#guess")!
const form = document.querySelector("form")!
const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!
const controls = form.querySelector("fieldset")!
const status = document.querySelector<HTMLElement>("#status")!
const locationLabel = document.querySelector<HTMLElement>("#location")!
const hint = status.textContent
const result = document.querySelector<HTMLOutputElement>("#actual")!
const apparent = document.querySelector<HTMLElement>("#apparent")!
const apparentValue = document.querySelector<HTMLElement>("#apparent-value")!
const score = document.querySelector<HTMLElement>("#score")!
const scoreValue = document.querySelector<HTMLElement>("#score-value")!
const scoreLabel = document.querySelector<HTMLElement>("#score-label")!
const confetti = document.querySelector<HTMLElement>("#confetti")!
const unitButtons = document.querySelectorAll<HTMLButtonElement>("button[data-unit]")
let unit = "C"
let guessC = input.valueAsNumber
let actualC: number | undefined
let apparentC: number | undefined

function displayed(celsius: number) {
  return Number((unit === "F" ? celsius * 9 / 5 + 32 : celsius).toFixed(1))
}

function celebrate() {
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return
  const colors = ["#ffd166", "#ff686b", "#53d8fb", "#a7f28c"]
  for (let index = 0; index < 28; index++) {
    const piece = document.createElement("i")
    const angle = index * 2.4
    const distance = 48 + Math.random() * 118
    piece.style.backgroundColor = colors[index % colors.length]
    confetti.append(piece)
    const animation = piece.animate([
      { transform: "translate(0, 0)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + 24}px) rotate(${index * 39}deg)`, opacity: 0 }
    ], { duration: 750 + Math.random() * 250, easing: "cubic-bezier(.15,.65,.35,1)" })
    animation.finished.then(() => piece.remove(), () => piece.remove())
  }
}

function showResult(newReveal = false) {
  if (actualC === undefined) return
  const actual = displayed(actualC)
  result.value = actual.toLocaleString("es-CO") + " °" + unit
  if (apparentC !== undefined) {
    apparentValue.textContent = displayed(apparentC).toLocaleString("es-CO") + " °" + unit
    apparent.hidden = false
  }
  result.classList.add("revealed")
  const error = difference(input.valueAsNumber, actual)
  const high = input.valueAsNumber > actual
  score.dataset.outcome = error === 0 ? "exact" : high ? "high" : "low"
  scoreValue.textContent = error.toLocaleString("es-CO") + " °" + unit
  scoreLabel.textContent = error === 0 ? "¡Acertaste!" : high ? "Por encima de la temperatura real" : "Por debajo de la temperatura real"
  status.textContent = ""
  score.hidden = false
  if (newReveal && error === 0) celebrate()
  if (newReveal) track("guess_revealed", { outcome: score.dataset.outcome!, unit })
}

function editGuess() {
  guessC = unit === "C" ? input.valueAsNumber : (input.valueAsNumber - 32) * 5 / 9
  actualC = undefined
  result.value = "—"
  result.classList.remove("revealed")
  apparent.hidden = true
  score.hidden = true
  confetti.replaceChildren()
  status.textContent = hint
}

input.addEventListener("input", editGuess)
function enableHold(control: HTMLButtonElement, step: () => void) {
  let timer: number
  let pointer: number | undefined
  let repeated = false

  function stop() {
    window.clearTimeout(timer)
    pointer = undefined
  }
  function adjust() {
    step()
    editGuess()
  }
  function repeat() {
    if (controls.disabled) return stop()
    repeated = true
    adjust()
    timer = window.setTimeout(repeat, 80)
  }
  control.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return
    pointer = event.pointerId
    repeated = false
    control.setPointerCapture(pointer)
    timer = window.setTimeout(repeat, 350)
  })
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    control.addEventListener(type, event => {
      if (pointer === event.pointerId) stop()
    })
  }
  control.addEventListener("click", event => {
    if (!repeated || event.detail === 0) adjust()
  })
  control.addEventListener("contextmenu", event => event.preventDefault())
  window.addEventListener("blur", stop)
  document.addEventListener("visibilitychange", stop)
}
enableHold(document.querySelector("#up")!, () => input.stepUp())
enableHold(document.querySelector("#down")!, () => input.stepDown())
unitButtons.forEach(toggle => toggle.addEventListener("click", () => {
  if (unit === toggle.dataset.unit) return
  unit = toggle.dataset.unit!
  track("temperature_unit_changed", { unit })
  unitButtons.forEach(item => item.setAttribute("aria-pressed", String(item === toggle)))
  document.querySelectorAll(".unit").forEach(label => { label.textContent = "°"+unit })
  if (Number.isFinite(guessC)) input.value = String(displayed(guessC))
  showResult()
}))
new Phaser.Game({type:Phaser.CANVAS,parent:"pacifico",width:640,height:245,backgroundColor:"#ff9753",scene:Pacifico,audio:{noAudio:true}})
let locationRequest = 0
async function showPlace(latitude: string, longitude: string, request: number) {
  const params = new URLSearchParams({latitude, longitude, localityLanguage:"es"})
  try {
    const response = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?"+params, {signal:AbortSignal.timeout(8000)})
    if (!response.ok) return
    const {city, locality} = await response.json()
    const names = [city, locality].filter(name => typeof name === "string" && name.trim())
    if (names.length && request === locationRequest) {
      locationLabel.textContent = "Ubicación · "+[...new Set(names)].join(" / ")
    }
  } catch {
    // Keep the coordinates visible when the place lookup is unavailable.
  }
}
const manualLocation = document.querySelector<HTMLElement>("#manual-location")!
const cityInput = document.querySelector<HTMLInputElement>("#city")!

async function findLocation() {
  const city = cityInput.value.trim()
  if (city) {
    const query = new URLSearchParams({name:city, count:"1", language:"es"})
    const response = await fetch("https://geocoding-api.open-meteo.com/v1/search?"+query, {signal:AbortSignal.timeout(15000)})
    if (!response.ok) throw new Error("No se pudo buscar la ciudad. Inténtalo de nuevo.")
    const place = (await response.json()).results?.[0]
    if (!place) throw new Error("No encontramos esa ciudad. Comprueba el nombre e inténtalo de nuevo.")
    return {latitude:place.latitude as number, longitude:place.longitude as number, name:[place.name, place.admin1, place.country].filter(Boolean).join(", ")}
  }
  try {
    if (!window.isSecureContext) throw new Error("Para usar tu ubicación, abre la página con HTTPS.")
    if (!navigator.geolocation) throw new Error("Este navegador no ofrece acceso a tu ubicación.")
    const position = await new Promise<GeolocationPosition>((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, error => {
        const reason = error.code === 1 ? "El navegador bloqueó el acceso a tu ubicación. Comprueba los permisos del sitio."
          : error.code === 3 ? "La búsqueda de tu ubicación tardó demasiado."
          : "El dispositivo no pudo determinar tu ubicación. Comprueba que la ubicación esté activada."
        reject(new Error(reason))
      }, {timeout:15000, maximumAge:300000}))
    return {latitude:position.coords.latitude, longitude:position.coords.longitude, name:""}
  } catch (error) {
    manualLocation.hidden = false
    throw new Error((error instanceof Error ? error.message : "Ubicación no disponible.")+" También puedes escribir tu ciudad y pulsar Revelar temperatura.")
  }
}

form.onsubmit = async event => {
  event.preventDefault()
  if (button.disabled) return
  track("guess_submitted", { unit })
  actualC = undefined
  result.value = "—"
  result.classList.remove("revealed")
  apparent.hidden = true
  score.hidden = true
  confetti.replaceChildren()
  cityInput.disabled = button.disabled = controls.disabled = true
  try {
    const request = ++locationRequest
    locationLabel.hidden = true
    status.textContent = "Buscando tu ubicación…"
    const place = await findLocation()
    status.textContent = "Consultando la temperatura local…"
    const latitude = place.latitude.toFixed(2)
    const longitude = place.longitude.toFixed(2)
    locationLabel.textContent = place.name || `Ubicación aproximada · Latitud ${latitude}°, longitud ${longitude}°`
    locationLabel.hidden = false
    if (!place.name) void showPlace(latitude, longitude, request)
    const params = new URLSearchParams({latitude, longitude, current:"temperature_2m,apparent_temperature"})
    const response = await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:AbortSignal.timeout(15000)})
    if (!response.ok) throw new Error("Servicio meteorológico no disponible. Inténtalo de nuevo en unos minutos.")
    const weather = await response.json()
    actualC = temperature(weather)
    const feelsLike = weather.current?.apparent_temperature
    apparentC = typeof feelsLike === "number" && Number.isFinite(feelsLike) ? feelsLike : undefined
    showResult(true)
  } catch (error) {
    status.textContent = error instanceof Error && error.name === "Error" ? error.message : "No se pudo consultar el servicio meteorológico. Revisa tu conexión e inténtalo de nuevo."
  } finally {
    cityInput.disabled = controls.disabled = button.disabled = false
  }
}

