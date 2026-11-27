<script setup>
import MangaCard from './MangaCard.vue'

defineProps({
  mangas: { type: Array, required: true },
  // Muestra un número de ranking sobre cada portada
  numerado: { type: Boolean, default: false },
  // 'grilla' = cuadrícula · 'carrusel' = fila que se desliza
  variante: { type: String, default: 'grilla' },
})
</script>

<template>
  <ul class="grilla" :class="`grilla--${variante}`">
    <li v-for="(manga, i) in mangas" :key="manga.id" class="grilla__item" :style="{ '--i': i % 12 }">
      <MangaCard :manga="manga" :posicion="numerado ? i + 1 : null" />
    </li>
  </ul>
</template>
