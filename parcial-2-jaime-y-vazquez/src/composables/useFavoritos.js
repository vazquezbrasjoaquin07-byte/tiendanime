import { computed, ref } from 'vue'
const CLAVE = 'tiendanime:favoritos:v1'

function leer() {
  try {
    const crudo = localStorage.getItem(CLAVE)
    const datos = crudo ? JSON.parse(crudo) : []
    return Array.isArray(datos) ? datos.filter((f) => f && f.id != null) : []
  } catch {
    return []
  }
}

const favoritos = ref(leer())

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(favoritos.value))
  } catch {
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (evento) => {
    if (evento.key === CLAVE) favoritos.value = leer()
  })
}

function crearCopia(manga) {
  return {
    id: Number(manga.id),
    titulo: manga.titulo,
    imagen: manga.imagen,
    generos: (manga.generos ?? []).slice(0, 3),
    editorial: manga.editorial,
    precio: manga.precio,
    stock: manga.stock,
    puntaje: manga.puntaje ?? null,
    tomos: manga.tomos ?? null,
    agregadoEn: Date.now(),
  }
}

export function useFavoritos() {
  const cantidad = computed(() => favoritos.value.length)

  function esFavorito(id) {
    return favoritos.value.some((f) => f.id === Number(id))
  }

  function agregar(manga) {
    if (esFavorito(manga.id)) return
    favoritos.value = [...favoritos.value, crearCopia(manga)]
    guardar()
  }

  function quitar(id) {
    favoritos.value = favoritos.value.filter((f) => f.id !== Number(id))
    guardar()
  }

  function alternar(manga) {
    if (esFavorito(manga.id)) {
      quitar(manga.id)
      return false
    }
    agregar(manga)
    return true
  }

  function vaciar() {
    favoritos.value = []
    guardar()
  }

  return { favoritos, cantidad, esFavorito, agregar, quitar, alternar, vaciar }
}
