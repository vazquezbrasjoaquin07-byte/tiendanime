<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useFavoritos } from '@/composables/useFavoritos'
import MarqueeStrip from './MarqueeStrip.vue'

const route = useRoute()
const { cantidad } = useFavoritos()
const menuAbierto = ref(false)

// Al navegar, el menú del celular se cierra solo.
watch(
  () => route.fullPath,
  () => {
    menuAbierto.value = false
  },
)
</script>

<template>
  <header class="cabecera">
    <MarqueeStrip />

    <div class="cabecera__barra">
      <div class="contenedor cabecera__interior">
        <router-link to="/" class="logo" aria-label="Tiendanime, ir al inicio">
          <span class="logo__sello" aria-hidden="true">漫</span>
          <span class="logo__texto">Tienda<strong>nime</strong></span>
        </router-link>

        <button
          type="button"
          class="cabecera__boton"
          :aria-expanded="menuAbierto"
          aria-controls="menu-principal"
          @click="menuAbierto = !menuAbierto"
        >
          <span class="visually-hidden">{{ menuAbierto ? 'Cerrar menú' : 'Abrir menú' }}</span>
          <span class="hamburguesa" :class="{ 'hamburguesa--abierta': menuAbierto }" aria-hidden="true"></span>
        </button>

        <nav id="menu-principal" class="menu" :class="{ 'menu--abierto': menuAbierto }" aria-label="Principal">
          <ul class="menu__lista">
            <li><router-link to="/" class="menu__enlace">Inicio</router-link></li>
            <li><router-link to="/catalogo" class="menu__enlace">Catálogo</router-link></li>
            <li><router-link to="/asistente" class="menu__enlace">Asistente IA</router-link></li>
            <li>
              <router-link to="/favoritos" class="menu__enlace">
                Favoritos
                <span v-if="cantidad" :key="cantidad" class="insignia insignia--salto">
                  {{ cantidad }}
                  <span class="visually-hidden">{{ cantidad === 1 ? 'manga guardado' : 'mangas guardados' }}</span>
                </span>
              </router-link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </header>
</template>
