export function difference(guess: number, actual: number) {
  return Math.round(Math.abs(guess - actual) * 10) / 10
}
export function temperature(data: {current?: {temperature_2m?: unknown}}) {
  const value = data?.current?.temperature_2m
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("El servicio no devolvió una temperatura válida.")
  return value
}


