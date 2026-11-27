export function mensajeDeError(error) {
  if (!error) return ''
  if (typeof error === 'string') return error
  return error.message || 'Ocurrió un error inesperado. Probá de nuevo.'
}
