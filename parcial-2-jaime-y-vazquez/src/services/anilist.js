import { ApiError, consultar } from './http'
import { registrarMangas } from './catalogoCache'
import { asignarTienda } from '@/utils/tienda'
import { limpiarSinopsis, traducirGenero } from '@/utils/formato'

const GENEROS_OCULTOS = ['Hentai', 'Ecchi']

const ORDENES_API = {
  popular: ['POPULARITY_DESC'],
  puntaje: ['SCORE_DESC'],
  reciente: ['START_DATE_DESC'],
  titulo: ['TITLE_ROMAJI'],
}

const ESTADOS = {
  FINISHED: 'Finished',
  RELEASING: 'Publishing',
  NOT_YET_RELEASED: 'Not yet published',
  CANCELLED: 'Discontinued',
  HIATUS: 'On Hiatus',
}

const TIPOS = { MANGA: 'Manga', ONE_SHOT: 'One-shot', NOVEL: 'Novel' }

const CAMPOS_LISTA = `
  id
  title { romaji english native }
  coverImage { extraLarge large }
  description(asHtml: false)
  genres
  format
  status
  volumes
  chapters
  averageScore
  popularity
  siteUrl
  isAdult
  startDate { year }
  endDate { year }
`

const CONSULTA_LISTA = `
query ($page: Int, $perPage: Int, $search: String, $genre: String, $sort: [MediaSort], $status: MediaStatus, $statusNot: MediaStatus) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { total currentPage lastPage hasNextPage }
    media(type: MANGA, format: MANGA, isAdult: false, search: $search, genre: $genre,
          genre_not_in: ["Hentai", "Ecchi"], sort: $sort, status: $status, status_not: $statusNot) {
      ${CAMPOS_LISTA}
    }
  }
}`

const CONSULTA_DETALLE = `
query ($id: Int) {
  Media(id: $id, type: MANGA) {
    ${CAMPOS_LISTA}
    tags { name rank isMediaSpoiler }
    staff(perPage: 6, sort: RELEVANCE) { edges { role node { name { full } } } }
    rankings { rank type allTime }
  }
}`

const CONSULTA_GENEROS = `{ GenreCollection }`

function limpiarDescripcion(texto) {
  if (!texto) return ''
  const sinHtml = texto
    .replace(/~!.*?!~/gs, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
  return limpiarSinopsis(sinHtml)
}

function textoPublicacion(inicio, fin, estado) {
  if (!inicio?.year) return ''
  const hasta = fin?.year ?? (estado === 'RELEASING' ? 'actualidad' : inicio.year)
  return inicio.year === hasta ? String(inicio.year) : `${inicio.year} – ${hasta}`
}

function extraerAutores(staff) {
  const edges = staff?.edges ?? []
  const autores = edges.filter((e) => /story|art/i.test(e.role ?? ''))
  const elegidos = (autores.length ? autores : edges.slice(0, 2)).map((e) => e.node?.name?.full)
  return [...new Set(elegidos.filter(Boolean))].slice(0, 3)
}

export function normalizarManga(media) {
  const base = {
    id: media.id,
    titulo: media.title?.english || media.title?.romaji || media.title?.native || 'Sin título',
    tituloOriginal: media.title?.romaji ?? '',
    tituloJapones: media.title?.native ?? '',
    imagen: media.coverImage?.extraLarge || media.coverImage?.large || null,
    sinopsis: limpiarDescripcion(media.description),
    generos: (media.genres ?? [])
      .filter((g) => !GENEROS_OCULTOS.includes(g))
      .map((g) => ({ id: g, nombre: traducirGenero(g) })),
    temas: (media.tags ?? [])
      .filter((t) => !t.isMediaSpoiler && t.rank >= 60)
      .slice(0, 4)
      .map((t) => ({ id: t.name, nombre: t.name })),
    demografia: [],
    autores: extraerAutores(media.staff),
    serializaciones: [],
    tipo: TIPOS[media.format] ?? null,
    capitulos: media.chapters ?? null,
    tomos: media.volumes ?? null,
    estado: ESTADOS[media.status] ?? null,
    publicado: textoPublicacion(media.startDate, media.endDate, media.status),
    puntaje: media.averageScore ? media.averageScore / 10 : null,
    votos: null,
    ranking: media.rankings?.find((r) => r.allTime && r.type === 'RATED')?.rank ?? null,
    miembros: media.popularity ?? null,
    url: media.siteUrl ?? null,
  }
  return { ...base, ...asignarTienda(base.id) }
}

function procesarPagina(pagina) {
  const vistos = new Set()
  const items = []
  ;(pagina.media ?? []).forEach((media) => {
    if (vistos.has(media.id) || media.isAdult) return
    vistos.add(media.id)
    const manga = normalizarManga(media)
    if (manga.imagen) items.push(manga)
  })
  registrarMangas(items)

  const info = pagina.pageInfo ?? {}
  return {
    items,
    paginacion: {
      actual: info.currentPage ?? 1,
      ultima: info.lastPage ?? 1,
      hayMas: Boolean(info.hasNextPage),
      total: info.total ?? items.length,
    },
  }
}

export async function listarMangas({ q = '', genero = '', orden = 'popular', pagina = 1, limite = 24 } = {}) {
  const texto = q.trim()
  const datos = await consultar(CONSULTA_LISTA, {
    page: pagina,
    perPage: limite,
    search: texto,
    genre: genero,
    sort: texto && orden === 'popular' ? ['SEARCH_MATCH'] : (ORDENES_API[orden] ?? ORDENES_API.popular),
    statusNot: orden === 'reciente' ? 'NOT_YET_RELEASED' : undefined,
  })
  return procesarPagina(datos.Page)
}

export async function obtenerTop({ filtro = 'bypopularity', pagina = 1, limite = 12 } = {}) {
  const datos = await consultar(CONSULTA_LISTA, {
    page: pagina,
    perPage: limite,
    sort: ['POPULARITY_DESC'],
    status: filtro === 'publishing' ? 'RELEASING' : undefined,
  })
  return procesarPagina(datos.Page)
}

export async function obtenerDetalle(id) {
  const datos = await consultar(CONSULTA_DETALLE, { id: Number(id) })
  if (!datos.Media || datos.Media.isAdult) {
    throw new ApiError('No encontramos lo que buscabas.', { status: 404 })
  }
  const manga = normalizarManga(datos.Media)
  registrarMangas([manga])
  return manga
}

export async function obtenerGeneros() {
  const datos = await consultar(CONSULTA_GENEROS)
  return (datos.GenreCollection ?? [])
    .filter((g) => !GENEROS_OCULTOS.includes(g))
    .map((g) => ({ id: g, nombre: traducirGenero(g), cantidad: null }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export async function obtenerRelacionados(manga) {
  const generoId = manga.generos?.[0]?.id
  if (!generoId) return []
  const { items } = await listarMangas({ genero: generoId, limite: 12 })
  return items.filter((m) => m.id !== manga.id).slice(0, 8)
}
