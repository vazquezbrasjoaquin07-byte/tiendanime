<script setup>
defineProps({
  cantidad: { type: Number, default: 8 },
})
</script>

<template>
  <div role="status" aria-live="polite" aria-busy="true">
    <p class="visually-hidden">Cargando mangas…</p>
    <ul class="grilla" aria-hidden="true">
      <li v-for="n in cantidad" :key="n" class="grilla__item">
        <div class="esqueleto-card">
          <div class="esqueleto esqueleto-card__portada"></div>
          <div class="esqueleto-card__cuerpo">
            <span class="esqueleto esqueleto--linea esqueleto--corta"></span>
            <span class="esqueleto esqueleto--linea"></span>
            <span class="esqueleto esqueleto--linea esqueleto--media"></span>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
