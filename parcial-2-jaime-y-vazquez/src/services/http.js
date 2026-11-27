const API_URL = 'https://graphql.anilist.co'
const INTERVALO_MS = 700
const MAX_INTENTOS = 3
const TIMEOUT_MS = 15000
const TTL_CACHE_MS = 5 * 60 * 1000

const cache = new Map()
let cola = Promise.resolve()
let ultimoPedido = 0

export class ApiError extends Error {
  constructor(mensaje, { status = null, causa = null } = {}) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.causa = causa
  }
}

function esperar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms))
}

function agendar(tarea) {
  const turno = cola.then(async () => {
    const espera = ultimoPedido + INTERVALO_MS - Date.now()
    if (espera > 0) await esperar(espera)
    ultimoPedido = Date.now()
  })
  cola = turno
  return turno.then(tarea)
}

function mensajePorEstado(status) {
  if (status === 429) {
    return 'La API recibió muchas consultas seguidas. Esperá unos segundos y reintentá.'
  }
  if (status >= 500) return 'El servicio de mangas tuvo un problema. Probá de nuevo en un rato.'
  return `La API respondió con un error (${status}).`
}

async function pedirConReintentos(cuerpo) {
  let ultimoError = null

  for (let intento = 0; intento < MAX_INTENTOS; intento++) {
    let respuesta
    try {
      respuesta = await agendar(() =>
        fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: cuerpo,
          signal: AbortSignal.timeout(TIMEOUT_MS),
        }),
      )
    } catch (causa) {
      const sinRespuesta = causa?.name === 'TimeoutError' || causa?.name === 'AbortError'
      ultimoError = new ApiError(
        sinRespuesta
          ? 'La API de mangas tardó demasiado en responder. Probá de nuevo en unos segundos.'
          : 'No pudimos conectarnos. Revisá tu conexión a internet.',
        { causa },
      )
      await esperar(700 * (intento + 1))
      continue
    }

    let json = null
    try {
      json = await respuesta.json()
    } catch {

    }

    if (respuesta.ok && json?.data) return json.data

    const status = json?.errors?.[0]?.status ?? respuesta.status
    if (status === 404) {
      throw new ApiError('No encontramos lo que buscabas.', { status: 404 })
    }

    ultimoError = new ApiError(
      respuesta.ok && json?.errors?.[0]?.message
        ? 'La API no pudo procesar la consulta. Probá de nuevo.'
        : mensajePorEstado(respuesta.status),
      { status },
    )

    if (respuesta.status === 429 || respuesta.status >= 500) {
      const pausa = Number(respuesta.headers.get('Retry-After')) || intento + 1
      await esperar(Math.min(pausa, 10) * 1000)
      continue
    }
    throw ultimoError
  }

  throw ultimoError
}


export function consultar(consulta, variables = {}) {
  const limpias = Object.fromEntries(
    Object.entries(variables).filter(([, valor]) => valor !== undefined && valor !== null && valor !== ''),
  )
  const cuerpo = JSON.stringify({ query: consulta, variables: limpias })

  const guardado = cache.get(cuerpo)
  if (guardado && Date.now() - guardado.creado < TTL_CACHE_MS) return guardado.promesa

  const promesa = pedirConReintentos(cuerpo)
  cache.set(cuerpo, { promesa, creado: Date.now() })
  // Si falla, no dejamos el error guardado: el próximo intento vuelve a pedir.
  promesa.catch(() => cache.delete(cuerpo))
  return promesa
}
