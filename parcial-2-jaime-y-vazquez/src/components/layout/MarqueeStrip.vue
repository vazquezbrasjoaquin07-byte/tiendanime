<script setup>
const mensajes = [
  'Envíos a todo el país',
  'Panini',
  'Ivrea',
  'Ovni Press',
  'Novedades todas las semanas',
  'Guardá tus favoritos',
  'Pedile al asistente con IA',
]
// Se duplica la lista para que el recorrido se repita sin cortes.
const cinta = [...mensajes, ...mensajes]
</script>

<template>
  <div class="cinta" aria-hidden="true">
    <div class="cinta__pista">
      <span v-for="(mensaje, i) in cinta" :key="i" class="cinta__item">
        {{ mensaje }} <span class="cinta__estrella">✦</span>
      </span>
    </div>
  </div>
</template>
