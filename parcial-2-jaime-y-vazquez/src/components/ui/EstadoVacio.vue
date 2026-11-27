<script setup>
defineProps({
  titulo: { type: String, required: true },
  mensaje: { type: String, default: '' },
})
</script>

<template>
  <div class="estado estado--vacio">
    <span class="estado__icono estado__icono--grande" aria-hidden="true">?</span>
    <h3 class="estado__titulo">{{ titulo }}</h3>
    <p v-if="mensaje" class="estado__texto">{{ mensaje }}</p>
    <div class="estado__acciones">
      <slot />
    </div>
  </div>
</template>
