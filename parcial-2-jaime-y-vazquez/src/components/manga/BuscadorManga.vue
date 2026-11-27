<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, default: 'buscador' },
  etiqueta: { type: String, default: 'Buscar mangas' },
  placeholder: { type: String, default: 'Buscá por título…' },
  // Muestra un botón "Buscar" además del Enter
  boton: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue', 'buscar'])
</script>

<template>
  <form class="buscador" role="search" @submit.prevent="emit('buscar', modelValue)">
    <label class="visually-hidden" :for="id">{{ etiqueta }}</label>

    <svg class="buscador__icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>

    <input
      :id="id"
      class="buscador__input"
      type="search"
      :value="modelValue"
      :placeholder="placeholder"
      autocomplete="off"
      enterkeyhint="search"
      @input="emit('update:modelValue', $event.target.value)"
    />

    <button
      v-if="modelValue"
      type="button"
      class="buscador__limpiar"
      aria-label="Borrar búsqueda"
      @click="emit('update:modelValue', '')"
    >
      ×
    </button>

    <button v-if="boton" type="submit" class="btn btn--primario buscador__enviar">Buscar</button>
  </form>
</template>
