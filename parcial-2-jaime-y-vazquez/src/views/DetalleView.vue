<script setup>
import { computed, onMounted, watch } from 'vue'
import { useAsync } from '@/composables/useAsync'
import { useToast } from '@/composables/useToast'
import { obtenerDetalle, obtenerRelacionados } from '@/services/anilist'
import { traducirSinopsis } from '@/services/ia'
import { firebaseConfigurado } from '@/config/entorno'
import { etiquetaStock } from '@/utils/tienda'
import {
  formatearNumero,
  formatearPrecio,
  formatearPuntaje,
  traducirEstado,
  traducirTipo,
} from '@/utils/formato'
import { mensajeDeError } from '@/utils/errores'
import BotonFavorito from '@/components/ui/BotonFavorito.vue'
import EstadoError from '@/components/ui/EstadoError.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EditorialBadge from '@/components/manga/EditorialBadge.vue'
import MangaGrid from '@/components/manga/MangaGrid.vue'

const props = defineProps({
  id: { type: String, required: true },
})

const { mostrar } = useToast()

const detalle = useAsync(obtenerDetalle, { cargandoInicial: true })
const relacionados = useAsync(obtenerRelacionados)
const traduccion = useAsync(traducirSinopsis)

const manga = computed(() => detalle.datos)
const parrafos = computed(() => (manga.value?.sinopsis ? manga.value.sinopsis.split(/\n+/) : []))
const parrafosTraducidos = computed(() => (traduccion.datos ? traduccion.datos.split(/\n+/) : []))
const primerGenero = computed(() => manga.value?.generos?.[0]?.nombre ?? '')
const listaRelacionados = computed(() => relacionados.datos ?? [])
const imagenRota = computed(() => !manga.value?.imagen)

const fichaTecnica = computed(() => {
  const m = manga.value
  if (!m) return []
  return [
    { etiqueta: 'Autor/es', valor: m.autores.join(', ') },
    { etiqueta: 'Tipo', valor: traducirTipo(m.tipo) },
    { etiqueta: 'Estado', valor: traducirEstado(m.estado) },
    { etiqueta: 'Publicación', valor: m.publicado },
    { etiqueta: 'Tomos', valor: m.tomos != null ? formatearNumero(m.tomos) : 'En curso' },
    { etiqueta: 'Capítulos', valor: m.capitulos != null ? formatearNumero(m.capitulos) : 'En curso' },
    { etiqueta: 'Público', valor: m.demografia.map((d) => d.nombre).join(', ') },
    { etiqueta: 'Temas', valor: m.temas.map((t) => t.nombre).join(', ') },
    { etiqueta: 'Revista', valor: m.serializaciones.join(', ') },
  ].filter((fila) => fila.valor)
})

function cargarTodo() {
  detalle.ejecutar(props.id)
}

onMounted(cargarTodo)

// Cuando llega el manga: actualizamos el título de la pestaña y buscamos más del mismo género.
watch(
  () => detalle.datos,
  (datos) => {
    if (!datos) return
    document.title = `${datos.titulo} · Tiendanime`
    relacionados.ejecutar(datos)
  },
)

async function copiarEnlace() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    mostrar('Enlace copiado al portapapeles', { tipo: 'exito' })
  } catch {
    mostrar('No pudimos copiar el enlace', { tipo: 'error' })
  }
}
</script>

<template>
  <div class="detalle contenedor">
    <!-- Cargando -->
    <div v-if="detalle.cargando" class="detalle-esqueleto" role="status" aria-live="polite" aria-busy="true">
      <p class="visually-hidden">Cargando detalle del manga…</p>
      <div class="esqueleto detalle-esqueleto__portada" aria-hidden="true"></div>
      <div class="detalle-esqueleto__texto" aria-hidden="true">
        <span class="esqueleto esqueleto--linea esqueleto--corta"></span>
        <span class="esqueleto esqueleto--titulo"></span>
        <span class="esqueleto esqueleto--linea"></span>
        <span class="esqueleto esqueleto--linea"></span>
        <span class="esqueleto esqueleto--linea esqueleto--media"></span>
      </div>
    </div>

    <!-- Error -->
    <template v-else-if="detalle.error">
      <EstadoError
        :titulo="detalle.error.status === 404 ? 'No existe ese manga' : '¡Ups! No pudimos cargar el manga'"
        :mensaje="mensajeDeError(detalle.error)"
        @reintentar="cargarTodo"
      />
      <p class="detalle__volver">
        <router-link to="/catalogo" class="enlace-flecha">← Volver al catálogo</router-link>
      </p>
    </template>

    <!-- Contenido -->
    <article v-else-if="manga" class="detalle__articulo">
      <nav class="migas" aria-label="Ruta de navegación">
        <ol class="migas__lista">
          <li><router-link to="/">Inicio</router-link></li>
          <li><router-link to="/catalogo">Catálogo</router-link></li>
          <li aria-current="page">{{ manga.titulo }}</li>
        </ol>
      </nav>

      <div class="detalle__principal">
        <figure class="detalle__portada">
          <img
            v-if="!imagenRota"
            :src="manga.imagen"
            :alt="`Portada de ${manga.titulo}`"
            width="225"
            height="320"
            decoding="async"
          />
          <span v-else class="detalle__sin-imagen" role="img" :aria-label="`Sin portada para ${manga.titulo}`">漫</span>
        </figure>

        <div class="detalle__info">
          <EditorialBadge :editorial="manga.editorial" />
          <h1 class="detalle__titulo">{{ manga.titulo }}</h1>
          <p v-if="manga.tituloJapones || (manga.tituloOriginal && manga.tituloOriginal !== manga.titulo)" class="detalle__original" lang="ja">
            {{ manga.tituloJapones || manga.tituloOriginal }}
          </p>

          <dl class="stats">
            <div class="stats__item">
              <dt>Puntaje</dt>
              <dd>★ {{ formatearPuntaje(manga.puntaje) }}</dd>
            </div>
            <div class="stats__item">
              <dt>Ranking</dt>
              <dd>{{ manga.ranking ? `#${formatearNumero(manga.ranking)}` : '—' }}</dd>
            </div>
            <div class="stats__item">
              <dt>Tomos</dt>
              <dd>{{ manga.tomos != null ? formatearNumero(manga.tomos) : '—' }}</dd>
            </div>
            <div class="stats__item">
              <dt>Estado</dt>
              <dd class="stats__texto">{{ traducirEstado(manga.estado) }}</dd>
            </div>
          </dl>

          <ul v-if="manga.generos.length" class="etiquetas" aria-label="Géneros">
            <li v-for="g in manga.generos" :key="g.id">
              <router-link :to="{ name: 'catalogo', query: { genero: String(g.id) } }" class="etiqueta">{{ g.nombre }}</router-link>
            </li>
          </ul>

          <div class="compra">
            <p class="compra__precio">
              <span class="compra__monto">{{ formatearPrecio(manga.precio) }}</span>
              <span class="compra__nota">Precio de lista por tomo (referencial)</span>
            </p>
            <p class="stock" :class="`stock--${manga.stock.estado}`">
              <span class="stock__punto" aria-hidden="true"></span>
              {{ etiquetaStock(manga.stock) }}
            </p>
            <div class="compra__acciones">
              <BotonFavorito :manga="manga" variante="completo" />
              <button type="button" class="btn btn--secundario" @click="copiarEnlace">Copiar enlace</button>
              <a
                v-if="manga.url"
                class="btn btn--fantasma"
                :href="manga.url"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver en AniList ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="detalle__cuerpo">
        <section class="detalle__bloque" aria-labelledby="titulo-sinopsis">
          <h2 id="titulo-sinopsis" class="bloque__titulo">Sinopsis</h2>

          <template v-if="parrafos.length">
            <p v-for="(p, i) in parrafos" :key="i" class="detalle__texto" lang="en">{{ p }}</p>

            <div class="traduccion">
              <button
                v-if="firebaseConfigurado && !traduccion.datos"
                type="button"
                class="btn btn--secundario btn--chico"
                :disabled="traduccion.cargando"
                @click="traduccion.ejecutar(manga.sinopsis)"
              >
                {{ traduccion.cargando ? 'Traduciendo…' : 'Traducir al español con IA ✦' }}
              </button>

              <p v-if="traduccion.error" class="traduccion__error" role="alert">
                {{ mensajeDeError(traduccion.error) }}
              </p>

              <div v-if="traduccion.datos" class="traduccion__resultado" aria-live="polite">
                <p class="traduccion__etiqueta">Traducción generada por IA (puede tener errores)</p>
                <p v-for="(p, i) in parrafosTraducidos" :key="i" class="detalle__texto">{{ p }}</p>
              </div>
            </div>
          </template>
          <p v-else class="detalle__texto detalle__texto--vacio">Todavía no hay sinopsis disponible para este manga.</p>
        </section>

        <section class="detalle__bloque" aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha" class="bloque__titulo">Ficha técnica</h2>
          <dl class="ficha">
            <div v-for="fila in fichaTecnica" :key="fila.etiqueta" class="ficha__fila">
              <dt>{{ fila.etiqueta }}</dt>
              <dd>{{ fila.valor }}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section
        v-if="relacionados.cargando || listaRelacionados.length"
        class="detalle__relacionados"
        aria-labelledby="titulo-relacionados"
      >
        <h2 id="titulo-relacionados" class="bloque__titulo">Más de {{ primerGenero }}</h2>
        <SkeletonGrid v-if="relacionados.cargando" :cantidad="4" />
        <MangaGrid v-else :mangas="listaRelacionados" variante="carrusel" />
      </section>
    </article>
  </div>
</template>
