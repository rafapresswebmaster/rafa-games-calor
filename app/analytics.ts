const measurementId = import.meta.env.VITE_GA_ID?.trim()

export function track(event: string, parameters: Record<string, string> = {}) {
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return
  const browser = window as Window & { dataLayer?: IArguments[] }

  function gtag(..._command: unknown[]) {
    browser.dataLayer!.push(arguments)
  }

  if (!browser.dataLayer) {
    browser.dataLayer = []
    gtag("js", new Date())
    gtag("config", measurementId)
    const script = document.createElement("script")
    script.async = true
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId
    document.head.append(script)
  }

  gtag("event", event, { ...parameters, send_to: measurementId })
}
