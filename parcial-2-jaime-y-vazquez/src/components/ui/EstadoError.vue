<script setup>
defineProps({
  titulo: { type: String, default: '¡Ups! Algo salió mal' },
  mensaje: { type: String, default: 'No pudimos cargar la información.' },
  compacto: { type: Boolean, default: false },
})
defineEmits(['reintentar'])
</script>

<template>
  <div class="estado estado--error" :class="{ 'estado--compacto': compacto }" role="alert">
    <span class="estado__icono" aria-hidden="true">!</span>
    <div class="estado__cuerpo">
      <h3 class="estado__titulo">{{ titulo }}</h3>
      <p class="estado__texto">{{ mensaje }}</p>
    </div>
    <button type="button" class="btn btn--primario" @click="$emit('reintentar')">Reintentar</button>
  </div>
</template>
