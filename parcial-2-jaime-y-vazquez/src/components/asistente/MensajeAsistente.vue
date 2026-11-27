<script setup>
import { computed } from 'vue'
import MangaCard from '@/components/manga/MangaCard.vue'

const props = defineProps({
  // { rol: 'usuario' | 'asistente', texto, recomendaciones: [{ manga, motivo }], error }
  mensaje: { type: Object, required: true },
})

const esUsuario = computed(() => props.mensaje.rol === 'usuario')
</script>

<template>
  <li class="mensaje" :class="esUsuario ? 'mensaje--usuario' : 'mensaje--asistente'">
    <p class="mensaje__autor">{{ esUsuario ? 'Vos' : 'Asistente Otaku' }}</p>

    <div class="mensaje__burbuja" :class="{ 'mensaje__burbuja--error': mensaje.error }">
      <p v-if="mensaje.error" role="alert">{{ mensaje.texto }}</p>
      <p v-else>{{ mensaje.texto }}</p>
    </div>

    <ul v-if="mensaje.recomendaciones?.length" class="reco">
      <li v-for="reco in mensaje.recomendaciones" :key="reco.manga.id" class="reco__item">
        <MangaCard :manga="reco.manga" />
        <p v-if="reco.motivo" class="reco__motivo">{{ reco.motivo }}</p>
      </li>
    </ul>
  </li>
</template>
