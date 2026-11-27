<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, cerrar } = useToast()
</script>

<template>
  <div class="avisos" role="status" aria-live="polite">
    <transition-group name="aviso" tag="ul" class="avisos__lista">
      <li v-for="t in toasts" :key="t.id" class="aviso" :class="`aviso--${t.tipo}`">
        <span class="aviso__texto">{{ t.mensaje }}</span>
        <button type="button" class="aviso__cerrar" aria-label="Cerrar aviso" @click="cerrar(t.id)">×</button>
      </li>
    </transition-group>
  </div>
</template>
