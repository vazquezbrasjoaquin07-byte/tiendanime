export const EDITORIALES = [
  {
    id: 'panini',
    nombre: 'Panini',
    lema: 'Los grandes shōnen y superventas',
    descripcion: 'Aventuras, peleas y sagas larguísimas para no soltar nunca el tomo.',
    color: '#2457ff',
    colorTexto: '#ffffff',
    precioBase: 11500,
  },
  {
    id: 'ivrea',
    nombre: 'Ivrea',
    lema: 'Clásicos de autor y ediciones de colección',
    descripcion: 'Obras maestras, ediciones especiales y los títulos que hicieron historia.',
    color: '#ff6a13',
    colorTexto: '#16120f',
    precioBase: 13800,
  },
  {
    id: 'ovni',
    nombre: 'Ovni Press',
    lema: 'Joyas seinen, josei y cultura alternativa',
    descripcion: 'Historias de autor, géneros distintos y tesoros para lectores curiosos.',
    color: '#8a3ffc',
    colorTexto: '#ffffff',
    precioBase: 12600,
  },
]

export const IDS_EDITORIALES = EDITORIALES.map((e) => e.id)

export function obtenerEditorial(id) {
  return EDITORIALES.find((e) => e.id === id) ?? null
}

export const ORDENES = [
  { valor: 'popular', etiqueta: 'Más populares' },
  { valor: 'puntaje', etiqueta: 'Mejor puntuados' },
  { valor: 'reciente', etiqueta: 'Más recientes' },
  { valor: 'titulo', etiqueta: 'Título (A-Z)' },
]

export const IDS_ORDENES = ORDENES.map((o) => o.valor)
