import { EDITORIALES } from '@/config/tienda'
function hash(valor) {
  let h = 2166136261
  const texto = String(valor)
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function asignarTienda(id) {
  const h = hash(id)
  const editorial = EDITORIALES[h % EDITORIALES.length]
  const variacion = (h >>> 3) % 9
  const precio = Math.round((editorial.precioBase + variacion * 650) / 100) * 100

  const azar = (h >>> 7) % 10
  const cantidad = (h >>> 11) % 26
  let stock
  if (azar === 0) stock = { estado: 'agotado', unidades: 0 }
  else if (azar <= 2) stock = { estado: 'pocas', unidades: 1 + (cantidad % 4) }
  else stock = { estado: 'disponible', unidades: 5 + cantidad }

  return { editorial: editorial.id, precio, stock }
}

export function etiquetaStock(stock) {
  if (!stock) return 'Consultar stock'
  if (stock.estado === 'agotado') return 'Agotado · reservá el próximo ingreso'
  if (stock.estado === 'pocas') {
    return stock.unidades === 1 ? '¡Última unidad!' : `¡Últimas ${stock.unidades} unidades!`
  }
  return `En stock · ${stock.unidades} unidades`
}
