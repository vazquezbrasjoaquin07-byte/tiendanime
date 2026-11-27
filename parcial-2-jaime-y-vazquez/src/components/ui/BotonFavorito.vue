<script setup>
import { computed } from 'vue'
import { useFavoritos } from '@/composables/useFavoritos'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  manga: { type: Object, required: true },
  // 'icono' = corazón chico (tarjetas) · 'completo' = botón con texto (detalle)
  variante: { type: String, default: 'icono' },
})

const { esFavorito, alternar } = useFavoritos()
const { mostrar } = useToast()

const activo = computed(() => esFavorito(props.manga.id))

function manejarClick() {
  const agregado = alternar(props.manga)
  mostrar(
    agregado
      ? `“${props.manga.titulo}” se agregó a tus favoritos`
      : `“${props.manga.titulo}” se quitó de tus favoritos`,
    { tipo: agregado ? 'exito' : 'info' },
  )
}
</script>

<template>
  <button
    type="button"
    class="btn-fav"
    :class="[`btn-fav--${variante}`, { 'btn-fav--activo': activo }]"
    :aria-pressed="variante === 'icono' ? activo : undefined"
    :aria-label="variante === 'icono' ? `Favorito: ${manga.titulo}` : undefined"
    @click="manejarClick"
  >
    <svg class="btn-fav__icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 2.7 4.5 6.4 4.5c2.1 0 3.6 1.1 5.6 3.2 2-2.1 3.5-3.2 5.6-3.2 3.7 0 5.5 3.8 4 7.3C19.5 16.4 12 21 12 21z"
      />
    </svg>
    <span v-if="variante === 'completo'" class="btn-fav__texto">
      {{ activo ? 'Quitar de favoritos' : 'Agregar a favoritos' }}
    </span>
  </button>
</template>
