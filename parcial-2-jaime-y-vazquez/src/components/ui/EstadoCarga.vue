<script setup>
defineProps({
  mensaje: { type: String, default: 'Cargando…' },
})
</script>

<template>
  <div class="estado estado--carga" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <p class="estado__texto">{{ mensaje }}</p>
  </div>
</template>
