<script setup>
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
</script>

<template>
  <a class="saltar-contenido" href="#contenido">Saltar al contenido</a>
  <AppHeader />

  <main id="contenido" class="contenido">
    <router-view v-slot="{ Component, route }">
      <transition name="pagina" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
  </main>

  <AppFooter />
  <ToastHost />
</template>
