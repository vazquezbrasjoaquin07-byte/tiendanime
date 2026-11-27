const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})
const formatoNumero = new Intl.NumberFormat('es-AR')

export function formatearPrecio(valor) {
  return typeof valor === 'number' ? formatoPrecio.format(valor) : 'Consultar'
}

export function formatearNumero(valor) {
  return typeof valor === 'number' ? formatoNumero.format(valor) : '—'
}

export function formatearPuntaje(valor) {
  return typeof valor === 'number' ? valor.toFixed(2) : '—'
}

const GENEROS = {
  Action: 'Acción',
  Adventure: 'Aventura',
  'Avant Garde': 'Vanguardia',
  'Award Winning': 'Premiados',
  'Boys Love': 'Boys Love',
  Comedy: 'Comedia',
  Drama: 'Drama',
  Fantasy: 'Fantasía',
  'Girls Love': 'Girls Love',
  Gourmet: 'Gourmet',
  Horror: 'Terror',
  Mystery: 'Misterio',
  Romance: 'Romance',
  'Sci-Fi': 'Ciencia ficción',
  'Slice of Life': 'Recuentos de la vida',
  Sports: 'Deportes',
  Supernatural: 'Sobrenatural',
  Suspense: 'Suspenso',
  Thriller: 'Thriller',
  Psychological: 'Psicológico',
  Music: 'Música',
  Mecha: 'Mecha',
  'Mahou Shoujo': 'Mahō shōjo',
  Shounen: 'Shōnen',
  Shoujo: 'Shōjo',
  Seinen: 'Seinen',
  Josei: 'Josei',
  Kids: 'Infantil',
}

export function traducirGenero(nombre) {
  return GENEROS[nombre] ?? nombre
}

const ESTADOS = {
  Finished: 'Finalizado',
  Publishing: 'En publicación',
  'On Hiatus': 'En pausa',
  Discontinued: 'Discontinuado',
  'Not yet published': 'Próximamente',
}

export function traducirEstado(estado) {
  return ESTADOS[estado] ?? estado ?? '—'
}

const TIPOS = {
  Manga: 'Manga',
  Novel: 'Novela',
  'Light Novel': 'Novela ligera',
  'One-shot': 'One-shot',
  Doujinshi: 'Dōjinshi',
  Manhwa: 'Manhwa',
  Manhua: 'Manhua',
}

export function traducirTipo(tipo) {
  return TIPOS[tipo] ?? tipo ?? '—'
}

export function limpiarSinopsis(texto) {
  if (!texto) return ''
  return texto
    .replace(/\[Written by[^\]]*\]/gi, '')
    .replace(/\(Source:[^)]*\)/gi, '')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function acortar(texto, largo = 140) {
  if (!texto) return ''
  const limpio = texto.replace(/\s+/g, ' ').trim()
  return limpio.length > largo ? `${limpio.slice(0, largo - 1).trimEnd()}…` : limpio
}

export function ordenarNombreAutor(nombre) {
  if (!nombre) return ''
  if (!nombre.includes(',')) return nombre
  return nombre
    .split(',')
    .map((parte) => parte.trim())
    .reverse()
    .join(' ')
}
