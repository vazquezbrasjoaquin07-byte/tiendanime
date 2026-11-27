import { ref } from 'vue'

const MAX_ELEMENTOS = 150
const mangas = new Map()

export const cantidadEnCache = ref(0)

export function registrarMangas(lista) {
  lista.forEach((manga) => {
    if (!manga || manga.id == null) return
    mangas.delete(manga.id) // 
    mangas.set(manga.id, manga)
  })
  while (mangas.size > MAX_ELEMENTOS) {
    mangas.delete(mangas.keys().next().value)
  }
  cantidadEnCache.value = mangas.size
}

export function listarEnCache() {
  return Array.from(mangas.values())
}
