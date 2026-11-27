<script setup>
import { computed, ref } from 'vue'
import BotonFavorito from '@/components/ui/BotonFavorito.vue'
import EditorialBadge from './EditorialBadge.vue'
import { formatearPrecio } from '@/utils/formato'

const props = defineProps({
  manga: { type: Object, required: true },
  // Número de ranking opcional (por ejemplo, para un "Top 10")
  posicion: { type: Number, default: null },
})

const imagenRota = ref(false)

const generos = computed(() =>
  (props.manga.generos ?? [])
    .slice(0, 2)
    .map((g) => g.nombre)
    .join(' · '),
)
const agotado = computed(() => props.manga.stock?.estado === 'agotado')
</script>

<template>
  <article class="manga-card" :class="{ 'manga-card--agotado': agotado }">
    <router-link :to="{ name: 'detalle', params: { id: manga.id } }" class="manga-card__enlace">
      <figure class="manga-card__portada">
        <img
          v-if="manga.imagen && !imagenRota"
          :src="manga.imagen"
          :alt="`Portada de ${manga.titulo}`"
          width="225"
          height="320"
          loading="lazy"
          decoding="async"
          @error="imagenRota = true"
        />
        <span v-else class="manga-card__sin-imagen" role="img" :aria-label="`Sin portada para ${manga.titulo}`">漫</span>

        <span v-if="posicion" class="manga-card__posicion" aria-hidden="true">{{ posicion }}</span>
        <span v-if="agotado" class="manga-card__agotado">Agotado</span>
      </figure>

      <div class="manga-card__cuerpo">
        <EditorialBadge :editorial="manga.editorial" />
        <h3 class="manga-card__titulo">{{ manga.titulo }}</h3>
        <p v-if="generos" class="manga-card__generos">{{ generos }}</p>
        <p class="manga-card__precio">{{ formatearPrecio(manga.precio) }}</p>
      </div>
    </router-link>

    <BotonFavorito class="manga-card__favorito" :manga="manga" />
  </article>
</template>
