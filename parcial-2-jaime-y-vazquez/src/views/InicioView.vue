<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAsync } from '@/composables/useAsync'
import { obtenerGeneros, obtenerTop } from '@/services/anilist'
import { EDITORIALES } from '@/config/tienda'
import { mensajeDeError } from '@/utils/errores'
import BuscadorManga from '@/components/manga/BuscadorManga.vue'
import MangaGrid from '@/components/manga/MangaGrid.vue'
import SkeletonGrid from '@/components/ui/SkeletonGrid.vue'
import EstadoError from '@/components/ui/EstadoError.vue'

const router = useRouter()
const texto = ref('')

const populares = useAsync(() => obtenerTop({ filtro: 'bypopularity', limite: 10 }), { cargandoInicial: true })
const enPublicacion = useAsync(() => obtenerTop({ filtro: 'publishing', limite: 8 }), { cargandoInicial: true })
const generos = useAsync(obtenerGeneros, { cargandoInicial: true })

const listaPopulares = computed(() => populares.datos?.items ?? [])
const listaPublicacion = computed(() => enPublicacion.datos?.items ?? [])
const listaGeneros = computed(() => generos.datos ?? [])
const portadasHero = computed(() => listaPopulares.value.slice(0, 3))

onMounted(() => {
  populares.ejecutar()
  enPublicacion.ejecutar()
  generos.ejecutar()
})

function buscar() {
  const q = texto.value.trim()
  router.push({ name: 'catalogo', query: q ? { q } : {} })
}
</script>

<template>
  <div class="inicio">
    <!-- Portada -->
    <section class="hero" aria-labelledby="hero-titulo">
      <div class="contenedor hero__interior">
        <div class="hero__texto">
          <p class="eyebrow">Tienda de manga · Panini · Ivrea · Ovni Press</p>
          <h1 id="hero-titulo" class="hero__titulo">
            Tu próximo <mark class="resaltado">tomo</mark> está acá.
          </h1>
          <p class="hero__bajada">
            Buscá entre miles de mangas, guardá tus favoritos y dejá que nuestro asistente con IA te diga qué
            leer según lo que tengas ganas.
          </p>

          <BuscadorManga
            v-model="texto"
            id="buscador-inicio"
            etiqueta="Buscar mangas en el catálogo"
            placeholder="Probá con “Berserk” o “Naruto”…"
            boton
            @buscar="buscar"
          />

          <div class="hero__atajos">
            <router-link to="/catalogo" class="btn btn--secundario">Ver catálogo completo</router-link>
            <router-link to="/asistente" class="btn btn--fantasma">Pedile al asistente ✦</router-link>
          </div>
        </div>

        <div class="hero__visual" aria-hidden="true">
          <div class="hero__panel">
            <div class="hero__rayos"></div>
            <template v-if="portadasHero.length">
              <img
                v-for="(m, i) in portadasHero"
                :key="m.id"
                :src="m.imagen"
                alt=""
                width="225"
                height="320"
                class="hero__portada"
                :class="`hero__portada--${i + 1}`"
              />
            </template>
            <template v-else>
              <span v-for="n in 3" :key="n" class="hero__portada hero__portada--vacia" :class="`hero__portada--${n}`"></span>
            </template>
            <span class="hero__kanji">漫画</span>
            <span class="hero__onomatopeya">¡DON!</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Editoriales -->
    <section class="seccion contenedor" aria-labelledby="titulo-editoriales">
      <header class="seccion__cabecera">
        <h2 id="titulo-editoriales" class="seccion__titulo">Elegí tu editorial</h2>
        <p class="seccion__bajada">Cada sello tiene su personalidad. Entrá a la que más te guste.</p>
      </header>
      <ul class="editoriales">
        <li v-for="e in EDITORIALES" :key="e.id">
          <router-link
            :to="{ name: 'catalogo', query: { editorial: e.id } }"
            class="editorial-card"
            :style="{ '--ed-fondo': e.color, '--ed-texto': e.colorTexto }"
          >
            <span class="editorial-card__nombre">{{ e.nombre }}</span>
            <span class="editorial-card__lema">{{ e.lema }}</span>
            <span class="editorial-card__texto">{{ e.descripcion }}</span>
            <span class="editorial-card__cta" aria-hidden="true">Ver tomos →</span>
          </router-link>
        </li>
      </ul>
    </section>

    <!-- Más populares -->
    <section class="seccion contenedor" aria-labelledby="titulo-populares">
      <header class="seccion__cabecera seccion__cabecera--fila">
        <div>
          <h2 id="titulo-populares" class="seccion__titulo">Los más populares</h2>
          <p class="seccion__bajada">Los que más se leen y más se piden.</p>
        </div>
        <router-link :to="{ name: 'catalogo', query: { orden: 'popular' } }" class="enlace-flecha">Ver todos →</router-link>
      </header>

      <SkeletonGrid v-if="populares.cargando" :cantidad="10" />
      <EstadoError
        v-else-if="populares.error"
        :mensaje="mensajeDeError(populares.error)"
        @reintentar="populares.ejecutar()"
      />
      <MangaGrid v-else :mangas="listaPopulares" numerado />
    </section>

    <!-- Banner del asistente -->
    <section class="contenedor" aria-labelledby="titulo-asistente">
      <div class="banner-ia">
        <div class="banner-ia__texto">
          <p class="eyebrow eyebrow--claro">Inteligencia artificial</p>
          <h2 id="titulo-asistente" class="banner-ia__titulo">¿No sabés qué leer?</h2>
          <p>
            Contale al Asistente Otaku qué tenés ganas —“algo corto para arrancar”, “un romance dulce”— y te arma
            la lista con mangas del catálogo.
          </p>
        </div>
        <router-link to="/asistente" class="btn btn--secundario btn--grande">Probar el asistente ✦</router-link>
      </div>
    </section>

    <!-- En publicación -->
    <section class="seccion contenedor" aria-labelledby="titulo-publicacion">
      <header class="seccion__cabecera seccion__cabecera--fila">
        <div>
          <h2 id="titulo-publicacion" class="seccion__titulo">Se siguen publicando</h2>
          <p class="seccion__bajada">Series en curso: siempre hay un tomo nuevo en camino.</p>
        </div>
        <router-link :to="{ name: 'catalogo', query: { orden: 'reciente' } }" class="enlace-flecha">Ver más →</router-link>
      </header>

      <SkeletonGrid v-if="enPublicacion.cargando" :cantidad="8" />
      <EstadoError
        v-else-if="enPublicacion.error"
        :mensaje="mensajeDeError(enPublicacion.error)"
        @reintentar="enPublicacion.ejecutar()"
      />
      <MangaGrid v-else :mangas="listaPublicacion" />
    </section>

    <!-- Géneros -->
    <section v-if="generos.cargando || listaGeneros.length" class="seccion contenedor" aria-labelledby="titulo-generos">
      <header class="seccion__cabecera">
        <h2 id="titulo-generos" class="seccion__titulo">Explorá por género</h2>
      </header>
      <ul v-if="generos.cargando" class="chips-enlace" aria-hidden="true">
        <li v-for="n in 8" :key="n"><span class="esqueleto esqueleto--chip"></span></li>
      </ul>
      <ul v-else class="chips-enlace">
        <li v-for="g in listaGeneros" :key="g.id">
          <router-link :to="{ name: 'catalogo', query: { genero: g.id } }" class="chip-enlace">{{ g.nombre }}</router-link>
        </li>
      </ul>
    </section>
  </div>
</template>
