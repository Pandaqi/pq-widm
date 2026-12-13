/**
 * Eén plek voor het opnemen van beeld of geluid in de browser.
 * Inzendingen en biechten gebruiken allebei deze code, zodat een fout of
 * limiet maar op één plek hoeft te worden opgelost.
 */

export type OpnameFout = "geen" | "toegang" | "leeg"

export type OpnameSoort = "video" | "audio"

export interface OpnameOpties {
  soort: OpnameSoort
  /** `omgeving` wijst de camera van de telefoon naar buiten, `zelf` naar de speler. */
  camera?: "omgeving" | "zelf"
  /** Na dit aantal seconden stopt de opname vanzelf. */
  maxSeconden: number
  /** Elke seconde, zodat het scherm de teller kan tonen. */
  onTik: (seconden: number) => void
  onKlaar: (
    uitkomst: { blob: Blob; duur: number } | { fout: OpnameFout },
  ) => void
}

export type OpnameStart =
  | { ok: true; stop: () => void; opruimen: () => void }
  | { ok: false; fout: OpnameFout }

function stopSporen(stream: MediaStream): void {
  for (const spoor of stream.getTracks()) spoor.stop()
}

export async function startMediaOpname(
  opties: OpnameOpties,
): Promise<OpnameStart> {
  const media = navigator.mediaDevices
  if (!media?.getUserMedia || typeof MediaRecorder === "undefined") {
    return { ok: false, fout: "geen" }
  }

  const video = opties.soort === "video"
  let stream: MediaStream
  try {
    stream = await media.getUserMedia({
      audio: true,
      video: video
        ? { facingMode: opties.camera === "zelf" ? "user" : "environment" }
        : false,
    })
  } catch {
    return { ok: false, fout: "toegang" }
  }

  const kandidaten = video
    ? ["video/webm;codecs=vp9", "video/webm", "video/mp4"]
    : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
  const mime = kandidaten.find(
    (type) =>
      typeof MediaRecorder.isTypeSupported !== "function" ||
      MediaRecorder.isTypeSupported(type),
  )

  let gekozen: MediaRecorder
  try {
    gekozen = new MediaRecorder(
      stream,
      mime ? { mimeType: mime } : undefined,
    )
  } catch {
    stopSporen(stream)
    return { ok: false, fout: "geen" }
  }

  const brokken: BlobPart[] = []
  let seconden = 0
  let gestopt = false
  let opgeruimd = false
  let timer: number | undefined

  function ruimOp(): void {
    gestopt = true
    if (timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
    if (gekozen.state !== "inactive") gekozen.stop()
    stopSporen(stream)
  }

  function stop(): void {
    if (gestopt) return
    gestopt = true
    if (timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
    if (gekozen.state !== "inactive") gekozen.stop()
    else stopSporen(stream)
  }

  function opruimen(): void {
    opgeruimd = true
    ruimOp()
  }

  gekozen.ondataavailable = (event) => {
    if (event.data.size > 0) brokken.push(event.data)
  }
  gekozen.onstop = () => {
    stopSporen(stream)
    if (opgeruimd) return
    const type = gekozen.mimeType || mime || ""
    const blob = new Blob(brokken, type ? { type } : undefined)
    if (blob.size === 0) {
      opties.onKlaar({ fout: "leeg" })
      return
    }
    opties.onKlaar({ blob, duur: Math.max(1, seconden) * 1000 })
  }

  gekozen.start()
  opties.onTik(0)
  timer = window.setInterval(() => {
    seconden += 1
    opties.onTik(seconden)
    if (seconden >= Math.max(1, opties.maxSeconden)) stop()
  }, 1000)

  return { ok: true, stop, opruimen }
}

/**
 * Leest de duur van een mediabestand voordat het wordt bewaard.
 * Geeft `undefined` als de browser de duur niet kan bepalen.
 */
export async function leesMediaDuur(
  bestand: Blob,
  type = bestand.type,
): Promise<number | undefined> {
  if (!type.startsWith("video/") && !type.startsWith("audio/")) {
    return undefined
  }
  if (typeof document === "undefined") return undefined
  return await new Promise<number | undefined>((resolve) => {
    const element = document.createElement(
      type.startsWith("audio/") ? "audio" : "video",
    ) as HTMLMediaElement
    const url = URL.createObjectURL(bestand)
    let klaar = false
    let timer: number | undefined
    const afronden = (duur?: number): void => {
      if (klaar) return
      klaar = true
      if (timer !== undefined) clearTimeout(timer)
      element.onloadedmetadata = null
      element.ondurationchange = null
      element.onseeked = null
      element.onerror = null
      element.removeAttribute("src")
      element.load?.()
      URL.revokeObjectURL(url)
      resolve(duur)
    }
    timer = window.setTimeout(() => afronden(undefined), 5000)
    element.preload = "metadata"
    const probeerDuur = (): boolean => {
      const duur = element.duration
      if (!Number.isFinite(duur) || duur <= 0) return false
      afronden(Math.round(duur * 1000))
      return true
    }
    element.onloadedmetadata = () => {
      if (probeerDuur()) return
      element.currentTime = 1e101
    }
    element.ondurationchange = () => {
      probeerDuur()
    }
    element.onseeked = () => {
      probeerDuur()
    }
    element.onerror = () => afronden(undefined)
    element.src = url
  })
}
