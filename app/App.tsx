import { useEffect } from "react"

export default function App() {
  useEffect(() => { void import("./main") }, [])
  return (
<main>
  <header><b>Adivina la Temperatura</b><div role="group" aria-label="Unidad de temperatura">
    <button type="button" data-unit="C" aria-label="Celsius" aria-pressed="true">°C</button>
    <button type="button" data-unit="F" aria-label="Fahrenheit" aria-pressed="false">°F</button>
  </div></header>
  <section><h1>¿A cuántos grados crees que estamos?</h1>
  <form>
    <div className="comparison">
      <div><label htmlFor="guess">Tu estimación <span className="unit">°C</span></label>
        <fieldset className="controls" aria-label="Ajustar la estimación">
          <div className="guess-value">
            <input id="guess" type="number" inputMode="decimal" step="0.1" defaultValue="25" required />
            <span className="unit" aria-hidden="true">°C</span>
          </div>
          <button id="down" type="button" aria-label="Bajar la temperatura">−</button>
          <button id="up" type="button" aria-label="Subir la temperatura">+</button>
        </fieldset>
      </div>
      <div><label htmlFor="actual">Temperatura local <span className="unit">°C</span></label>
        <output id="actual" aria-live="polite">—</output>
        <p id="apparent" role="status" hidden>Sensación térmica <strong id="apparent-value"></strong></p>
      </div>
    </div>
    <div id="manual-location" hidden>
      <label htmlFor="city">Ciudad (déjala vacía para usar tu ubicación)</label>
      <input id="city" type="text" autoComplete="address-level2" placeholder="Ej. Medellín" />
    </div>
    <button type="submit">Revelar temperatura ↗</button>
  </form>
  <p id="status" role="status">Permite el acceso a tu ubicación para comparar tu estimación con la temperatura local.</p>
  <div id="score" role="status" hidden>
    <div className="score-reading">
      <img className="score-mascot score-sun" src={import.meta.env.BASE_URL + "score-sun.png"} alt="" />
      <img className="score-mascot score-snowflake" src={import.meta.env.BASE_URL + "score-snowflake.png"} alt="" />
      <strong id="score-value"></strong>
    </div>
    <span id="score-label"></span>
    <div id="confetti" aria-hidden="true"></div>
  </div>
  <p id="location" hidden></p></section>
  <footer>Datos meteorológicos de <a href="https://open-meteo.com/">Open-Meteo</a></footer>
</main>
  )
}

