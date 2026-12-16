import { expect, it } from "vitest"
import { difference, temperature } from "./weather"
it("scores guesses across freezing", () => expect(difference(-2, 1.4)).toBe(3.4))
it("accepts a zero reading", () => expect(temperature({current:{temperature_2m:0}})).toBe(0))
it("rejects a missing reading", () => expect(() => temperature({current:{temperature_2m:null}})).toThrow())
import shell from "./index.html?raw"
import App from "./App"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
const pagina = shell + renderToStaticMarkup(createElement(App))

it("inicia la partida en español con una estimación de 25 °C", () => {
  expect(pagina).toContain('lang="es"')
  expect(pagina.match(/<input[^>]+id="guess"[^>]*>/)?.[0]).toContain('value="25"')
})

it("mantiene independientes los controles de ajuste y envío", () => {
  for (const accion of ["Subir", "Bajar"]) {
    expect(pagina).toContain('type="button" aria-label="' + accion + ' la temperatura"')
  }
  expect(pagina).toContain('type="submit"')
})
