<script setup>
import { computed, ref } from 'vue'
import { useFavoritos } from '@/composables/useFavoritos'
import { useToast } from '@/composables/useToast'
import { formatearPrecio } from '@/utils/formato'
import MangaCard from '@/components/manga/MangaCard.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

const { favoritos, cantidad, quitar, vaciar } = useFavoritos()
const { mostrar } = useToast()

const confirmando = ref(false)

// Los últimos agregados aparecen primero.
const ordenados = computed(() => [...favoritos.value].sort((a, b) => b.agregadoEn - a.agregadoEn))
const total = computed(() => favoritos.value.reduce((suma, f) => suma + (f.precio ?? 0), 0))

function quitarUno(favorito) {
  quitar(favorito.id)
  mostrar(`“${favorito.titulo}” se quitó de tus favoritos`)
}

function vaciarTodo() {
  vaciar()
  confirmando.value = false
  mostrar('Vaciaste tu lista de favoritos')
}

// Antes de que un elemento salga, lo "congelamos" en su lugar para que los demás se acomoden suavemente.
function antesDeSalir(el) {
  el.style.top = `${el.offsetTop}px`
  el.style.left = `${el.offsetLeft}px`
  el.style.width = `${el.offsetWidth}px`
  el.style.height = `${el.offsetHeight}px`
}
</script>

<template>
  <div class="favoritos contenedor">
    <header class="pagina-cabecera">
      <p class="eyebrow">Tu lista</p>
      <h1 class="pagina-cabecera__titulo">Favoritos</h1>
      <p v-if="cantidad" class="pagina-cabecera__bajada">
        Tenés <strong>{{ cantidad }}</strong> {{ cantidad === 1 ? 'manga guardado' : 'mangas guardados' }}. Total
        estimado de un tomo de cada uno: <strong>{{ formatearPrecio(total) }}</strong>.
      </p>
    </header>

    <EstadoVacio
      v-if="!cantidad"
      titulo="Todavía no guardaste favoritos"
      mensaje="Tocá el corazón de cualquier manga para guardarlo acá y encontrarlo rápido más tarde."
    >
      <router-link to="/catalogo" class="btn btn--primario">Explorar el catálogo</router-link>
      <router-link to="/asistente" class="btn btn--secundario">Pedir una recomendación ✦</router-link>
    </EstadoVacio>

    <template v-else>
      <div class="favoritos__acciones">
        <button v-if="!confirmando" type="button" class="btn btn--fantasma btn--chico" @click="confirmando = true">
          Vaciar lista
        </button>
        <div v-else class="favoritos__confirmar" role="alert">
          <span>¿Querés quitar los {{ cantidad }} favoritos?</span>
          <button type="button" class="btn btn--peligro btn--chico" @click="vaciarTodo">Sí, vaciar</button>
          <button type="button" class="btn btn--fantasma btn--chico" @click="confirmando = false">Cancelar</button>
        </div>
      </div>

      <transition-group name="lista" tag="ul" class="grilla favoritos__grilla" @before-leave="antesDeSalir">
        <li v-for="favorito in ordenados" :key="favorito.id" class="grilla__item">
          <MangaCard :manga="favorito" />
          <button type="button" class="btn btn--fantasma btn--chico favoritos__quitar" @click="quitarUno(favorito)">
            Quitar de favoritos
          </button>
        </li>
      </transition-group>
    </template>
  </div>
</template>
