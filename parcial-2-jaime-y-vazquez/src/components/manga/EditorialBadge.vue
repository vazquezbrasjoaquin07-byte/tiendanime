<script setup>
import { computed } from 'vue'
import { obtenerEditorial } from '@/config/tienda'

const props = defineProps({
  editorial: { type: String, required: true },
})

const datos = computed(() => obtenerEditorial(props.editorial))
</script>

<template>
  <span
    v-if="datos"
    class="sello"
    :style="{ '--sello-fondo': datos.color, '--sello-texto': datos.colorTexto }"
  >
    {{ datos.nombre }}
  </span>
</template>
