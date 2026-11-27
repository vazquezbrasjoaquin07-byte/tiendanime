<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAsync } from '@/composables/useAsync'
import { useDebouncedRef } from '@/composables/useDebounce'
import { listarMangas, obtenerGeneros } from '@/services/anilist'
import { IDS_EDITORIALES, IDS_ORDENES, obtenerEditorial } from '@/config/tienda'
import { formatearNumero } from '@/utils/formato'
import { mensajeDeError } from '@/utils/errores'
import BuscadorManga from '@/components/manga/BuscadorManga.vue'
import FiltrosCatalogo from '@/components/manga/FiltrosCatalogo.vue'
import MangaGrid from '@/components/manga/MangaGrid.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EstadoCarga from '@/components/ui/EstadoCarga.vue'
import EstadoError from '@/components/ui/EstadoError.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

const MINIMO_VISIBLE = 12 // con filtro de editorial, completamos hasta tener al menos esta cantidad
const MAX_PAGINAS_AUTOMATICAS = 3

const route = useRoute()
const router = useRouter()

// ── Filtros: la fuente de verdad es la URL (?q=…&genero=…&editorial=…&orden=…) ──
const q = computed(() => String(route.query.q ?? '').trim())
const genero = computed(() => (/^[A-Za-z][A-Za-z -]{0,29}$/.test(String(route.query.genero ?? '')) ? String(route.query.genero) : ''))
const editorial = computed(() =>
  IDS_EDITORIALES.includes(route.query.editorial) ? String(route.query.editorial) : '',
)
const orden = computed(() => (IDS_ORDENES.includes(route.query.orden) ? String(route.query.orden) : 'popular'))

function actualizarQuery(cambios) {
  const siguiente = { ...route.query, ...cambios }
  Object.keys(siguiente).forEach((clave) => {
    const valor = siguiente[clave]
    if (valor === '' || valor == null || (clave === 'orden' && valor === 'popular')) delete siguiente[clave]
  })
  const actuales = Object.keys(route.query)
  const igual =
    actuales.length === Object.keys(siguiente).length &&
    actuales.every((clave) => String(route.query[clave]) === String(siguiente[clave]))
  if (!igual) router.replace({ query: siguiente })
}

// ── Búsqueda: el input se actualiza al instante y la URL con debounce ──
const texto = ref(q.value)
const textoRetrasado = useDebouncedRef(texto, 450)

watch(textoRetrasado, (valor) => actualizarQuery({ q: valor.trim() }))
// Si cambia la URL desde afuera (botón "atrás", enlace compartido), el input la sigue.
watch(q, (valor) => {
  if (valor !== texto.value.trim()) texto.value = valor
})

function buscarAhora() {
  actualizarQuery({ q: texto.value.trim() })
}

function limpiarFiltros() {
  texto.value = ''
  actualizarQuery({ q: '', genero: '', editorial: '', orden: '' })
}

// ── Géneros (para el filtro) ──
const generos = useAsync(obtenerGeneros, { cargandoInicial: true })
const listaGeneros = computed(() => generos.datos ?? [])

// ── Resultados ──
const items = ref([])
const pagina = ref(1)
const hayMas = ref(false)
const total = ref(0)
const cargando = ref(true)
const cargandoMas = ref(false)
const error = ref(null)
const errorMas = ref(null)
let peticionActual = 0

// El filtro de editorial se aplica sobre lo ya cargado (la API no conoce editoriales).
const resultados = computed(() =>
  editorial.value ? items.value.filter((m) => m.editorial === editorial.value) : items.value,
)
const nombreEditorial = computed(() => obtenerEditorial(editorial.value)?.nombre ?? '')

async function cargar(reiniciar) {
  const mia = ++peticionActual
  if (reiniciar) {
    cargando.value = true
    error.value = null
    errorMas.value = null
    items.value = []
    pagina.value = 1
    hayMas.value = false
  } else {
    cargandoMas.value = true
    errorMas.value = null
  }

  try {
    const respuesta = await listarMangas({
      q: q.value,
      genero: genero.value,
      orden: orden.value,
      pagina: reiniciar ? 1 : pagina.value + 1,
    })
    if (mia !== peticionActual) return // llegó una búsqueda más nueva: esta ya no sirve

    const conocidos = new Set(reiniciar ? [] : items.value.map((m) => m.id))
    const nuevos = respuesta.items.filter((m) => !conocidos.has(m.id))
    items.value = reiniciar ? nuevos : [...items.value, ...nuevos]
    pagina.value = respuesta.paginacion.actual
    hayMas.value = respuesta.paginacion.hayMas
    total.value = respuesta.paginacion.total
  } catch (fallo) {
    if (mia !== peticionActual) return
    if (reiniciar) error.value = fallo
    else errorMas.value = fallo
  } finally {
    if (mia === peticionActual) {
      cargando.value = false
      cargandoMas.value = false
    }
  }
}

// Con filtro de editorial puede que la primera página deje pocos resultados:
// traemos algunas páginas más, automáticamente, hasta llenar la pantalla.
async function completarPorEditorial() {
  let intentos = 0
  while (
    editorial.value &&
    resultados.value.length < MINIMO_VISIBLE &&
    hayMas.value &&
    !error.value &&
    !errorMas.value &&
    intentos < MAX_PAGINAS_AUTOMATICAS
  ) {
    intentos++
    const antes = peticionActual
    await cargar(false)
    if (peticionActual !== antes + 1) break // otra búsqueda tomó el control
  }
}

async function recargar() {
  await cargar(true)
  await completarPorEditorial()
}

onMounted(() => {
  recargar()
  generos.ejecutar()
})

// Reacciona a la búsqueda, el género y el orden (lo que se resuelve en la API).
watch([q, genero, orden], recargar)
// La editorial se filtra en el cliente: solo completamos si hacen falta más páginas.
watch(editorial, completarPorEditorial)
</script>

<template>
  <div class="catalogo contenedor">
    <header class="pagina-cabecera">
      <p class="eyebrow">Catálogo</p>
      <h1 class="pagina-cabecera__titulo">Todos los mangas</h1>
      <p class="pagina-cabecera__bajada">
        Buscá por título, filtrá por género o editorial y ordená a tu gusto. Tu búsqueda queda guardada en la
        dirección, así que podés compartirla.
      </p>
    </header>

    <div class="catalogo__controles">
      <BuscadorManga
        v-model="texto"
        id="buscador-catalogo"
        etiqueta="Buscar mangas por título"
        placeholder="Buscar por título…"
        @buscar="buscarAhora"
      />
      <FiltrosCatalogo
        :generos="listaGeneros"
        :genero="genero"
        :editorial="editorial"
        :orden="orden"
        :cargando-generos="generos.cargando"
        :error-generos="generos.error"
        @update:genero="(valor) => actualizarQuery({ genero: valor })"
        @update:editorial="(valor) => actualizarQuery({ editorial: valor })"
        @update:orden="(valor) => actualizarQuery({ orden: valor })"
        @limpiar="limpiarFiltros"
        @reintentar-generos="generos.ejecutar()"
      />
    </div>

    <section class="catalogo__resultados" aria-labelledby="titulo-resultados" :aria-busy="cargando">
      <h2 id="titulo-resultados" class="visually-hidden">Resultados</h2>

      <p v-if="!cargando && !error" class="catalogo__conteo" role="status" aria-live="polite">
        <template v-if="editorial">
          <strong>{{ resultados.length }}</strong> de {{ nombreEditorial }} en lo que llevamos cargado
        </template>
        <template v-else>
          <strong>{{ formatearNumero(resultados.length) }}</strong> de {{ formatearNumero(total) }} mangas
        </template>
        <template v-if="q"> para “{{ q }}”</template>
      </p>

      <SkeletonGrid v-if="cargando" :cantidad="12" />

      <EstadoError
        v-else-if="error"
        :mensaje="mensajeDeError(error)"
        @reintentar="recargar()"
      />

      <EstadoVacio
        v-else-if="resultados.length === 0 && !cargandoMas"
        titulo="No encontramos mangas con esos filtros"
        :mensaje="
          hayMas
            ? 'Probá buscar en más páginas o cambiar los filtros.'
            : 'Probá con otro título o sacá algún filtro.'
        "
      >
        <button v-if="hayMas" type="button" class="btn btn--secundario" @click="cargar(false)">
          Buscar en más páginas
        </button>
        <button type="button" class="btn btn--primario" @click="limpiarFiltros">Limpiar filtros</button>
      </EstadoVacio>

      <template v-else>
        <MangaGrid :mangas="resultados" />

        <div class="catalogo__mas">
          <EstadoCarga v-if="cargandoMas" mensaje="Cargando más mangas…" />
          <EstadoError
            v-else-if="errorMas"
            compacto
            titulo="No pudimos traer más mangas"
            :mensaje="mensajeDeError(errorMas)"
            @reintentar="cargar(false)"
          />
          <button v-else-if="hayMas" type="button" class="btn btn--primario btn--grande" @click="cargar(false)">
            Cargar más mangas
          </button>
          <p v-else class="catalogo__fin">Llegaste al final de la lista ✦</p>
        </div>
      </template>
    </section>
  </div>
</template>
