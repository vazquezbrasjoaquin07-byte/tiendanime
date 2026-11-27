<script setup>
import { computed, ref } from 'vue'
import { EDITORIALES, ORDENES } from '@/config/tienda'

const props = defineProps({
  generos: { type: Array, default: () => [] },
  genero: { type: String, default: '' },
  editorial: { type: String, default: '' },
  orden: { type: String, default: 'popular' },
  cargandoGeneros: { type: Boolean, default: false },
  errorGeneros: { type: Object, default: null },
})

const emit = defineEmits([
  'update:genero',
  'update:editorial',
  'update:orden',
  'limpiar',
  'reintentar-generos',
])

// En el celular el panel se abre y se cierra; en escritorio siempre está visible.
const abierto = ref(false)

const activos = computed(
  () => [props.genero, props.editorial, props.orden !== 'popular' ? props.orden : ''].filter(Boolean).length,
)
</script>

<template>
  <section class="filtros" aria-label="Filtros del catálogo">
    <div class="filtros__cabecera">
      <button
        type="button"
        class="btn btn--secundario filtros__toggle"
        :aria-expanded="abierto"
        aria-controls="panel-filtros"
        @click="abierto = !abierto"
      >
        Filtros
        <span v-if="activos" class="insignia">{{ activos }}</span>
      </button>
      <button v-if="activos" type="button" class="btn btn--fantasma btn--chico" @click="emit('limpiar')">
        Limpiar filtros
      </button>
    </div>

    <div id="panel-filtros" class="filtros__panel" :class="{ 'filtros__panel--abierto': abierto }">
      <fieldset class="filtros__grupo">
        <legend class="filtros__titulo">Editorial</legend>
        <div class="chips">
          <label class="chip">
            <input
              class="chip__input"
              type="radio"
              name="editorial"
              value=""
              :checked="editorial === ''"
              @change="emit('update:editorial', '')"
            />
            <span class="chip__texto">Todas</span>
          </label>
          <label
            v-for="e in EDITORIALES"
            :key="e.id"
            class="chip"
            :style="{ '--chip-fondo': e.color, '--chip-texto': e.colorTexto }"
          >
            <input
              class="chip__input"
              type="radio"
              name="editorial"
              :value="e.id"
              :checked="editorial === e.id"
              @change="emit('update:editorial', e.id)"
            />
            <span class="chip__texto">{{ e.nombre }}</span>
          </label>
        </div>
      </fieldset>

      <fieldset class="filtros__grupo">
        <legend class="filtros__titulo">Género</legend>

        <div v-if="cargandoGeneros" class="chips chips--scroll" aria-hidden="true">
          <span v-for="n in 7" :key="n" class="esqueleto esqueleto--chip"></span>
        </div>

        <p v-else-if="errorGeneros" class="filtros__error" role="alert">
          No pudimos cargar los géneros.
          <button type="button" class="btn btn--fantasma btn--chico" @click="emit('reintentar-generos')">
            Reintentar
          </button>
        </p>

        <div v-else class="chips chips--scroll">
          <label class="chip">
            <input
              class="chip__input"
              type="radio"
              name="genero"
              value=""
              :checked="genero === ''"
              @change="emit('update:genero', '')"
            />
            <span class="chip__texto">Todos</span>
          </label>
          <label v-for="g in generos" :key="g.id" class="chip">
            <input
              class="chip__input"
              type="radio"
              name="genero"
              :value="g.id"
              :checked="genero === g.id"
              @change="emit('update:genero', g.id)"
            />
            <span class="chip__texto">{{ g.nombre }}</span>
          </label>
        </div>
      </fieldset>

      <div class="filtros__grupo filtros__grupo--orden">
        <label class="filtros__titulo" for="orden-catalogo">Ordenar por</label>
        <select
          id="orden-catalogo"
          class="select"
          :value="orden"
          @change="emit('update:orden', $event.target.value)"
        >
          <option v-for="o in ORDENES" :key="o.valor" :value="o.valor">{{ o.etiqueta }}</option>
        </select>
      </div>
    </div>
  </section>
</template>
