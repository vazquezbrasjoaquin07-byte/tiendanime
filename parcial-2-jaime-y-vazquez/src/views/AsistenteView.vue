<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useAsync } from '@/composables/useAsync'
import { cantidadEnCache, listarEnCache } from '@/services/catalogoCache'
import { obtenerTop } from '@/services/anilist'
import { recomendarMangas } from '@/services/ia'
import { firebaseConfigurado } from '@/config/entorno'
import { mensajeDeError } from '@/utils/errores'
import EstadoCarga from '@/components/ui/EstadoCarga.vue'
import EstadoError from '@/components/ui/EstadoError.vue'
import MensajeAsistente from '@/components/asistente/MensajeAsistente.vue'

const CONTEXTO_MINIMO = 30
const LARGO_MAXIMO = 300
const ESPERA_ENTRE_PEDIDOS_S = 4

const sugerencias = [
  'Algo corto para arrancar con el manga',
  'Una aventura épica con muchas peleas',
  'Un romance dulce para leer tranquilo',
  'Terror o suspenso que me quite el sueño',
  'Un regalo para alguien que nunca leyó manga',
  'Lo más barato que tenga de Ivrea',
]

const pedido = ref('')
const mensajes = ref([])
const pensando = ref(false)
const espera = ref(0)
const finalChat = ref(null)
let reloj = null
let contadorMensajes = 0

// Aseguramos que haya suficientes mangas cargados para dar contexto a la IA.
const preparacion = useAsync(async () => {
  if (cantidadEnCache.value >= CONTEXTO_MINIMO) return true
  await obtenerTop({ filtro: 'bypopularity', pagina: 1, limite: 25 })
  await obtenerTop({ filtro: 'bypopularity', pagina: 2, limite: 25 })
  return true
}, { cargandoInicial: true })

const listo = computed(() => preparacion.datos === true && !preparacion.error)
const puedeEnviar = computed(
  () =>
    listo.value &&
    firebaseConfigurado &&
    !pensando.value &&
    espera.value === 0 &&
    pedido.value.trim().length >= 3,
)

function iniciarEspera() {
  espera.value = ESPERA_ENTRE_PEDIDOS_S
  clearInterval(reloj)
  reloj = setInterval(() => {
    espera.value = Math.max(0, espera.value - 1)
    if (espera.value === 0) clearInterval(reloj)
  }, 1000)
}

function agregarMensaje(datos) {
  mensajes.value = [...mensajes.value, { id: ++contadorMensajes, ...datos }]
  nextTick(() => finalChat.value?.scrollIntoView({ behavior: 'smooth', block: 'end' }))
}

async function enviar(texto = pedido.value) {
  const consulta = texto.trim().slice(0, LARGO_MAXIMO)
  if (consulta.length < 3 || pensando.value || !listo.value || !firebaseConfigurado) return

  agregarMensaje({ rol: 'usuario', texto: consulta })
  pedido.value = ''
  pensando.value = true

  try {
    const catalogo = listarEnCache()
    const respuesta = await recomendarMangas(consulta, catalogo)
    const porId = new Map(catalogo.map((m) => [m.id, m]))
    const recomendaciones = respuesta.recomendaciones
      .map((r) => ({ manga: porId.get(r.id), motivo: r.motivo }))
      .filter((r) => r.manga)

    agregarMensaje({
      rol: 'asistente',
      texto:
        respuesta.mensaje ||
        (recomendaciones.length
          ? 'Mirá lo que encontré para vos:'
          : 'No encontré nada que encaje del todo en el catálogo que tengo cargado. Probá con otro pedido.'),
      recomendaciones,
    })
  } catch (fallo) {
    agregarMensaje({ rol: 'asistente', texto: mensajeDeError(fallo), error: true })
  } finally {
    pensando.value = false
    iniciarEspera()
  }
}

onMounted(() => preparacion.ejecutar())
onBeforeUnmount(() => clearInterval(reloj))
</script>

<template>
  <div class="asistente contenedor">
    <header class="pagina-cabecera">
      <p class="eyebrow">Inteligencia artificial · Gemini</p>
      <h1 class="pagina-cabecera__titulo">Asistente Otaku</h1>
      <p class="pagina-cabecera__bajada">
        Contale qué tenés ganas de leer, con tus palabras. El asistente elige entre los mangas que ya cargó la
        tienda y te explica por qué te pueden gustar.
      </p>
    </header>

    <p v-if="!firebaseConfigurado" class="aviso-config" role="alert">
      <strong>Falta configurar Firebase.</strong>
      Copiá <code>.env.example</code> como <code>.env</code> y completá tus datos (pasos en el README) para activar
      al asistente.
    </p>

    <EstadoCarga v-if="preparacion.cargando" mensaje="Preparando el catálogo para el asistente…" />
    <EstadoError
      v-else-if="preparacion.error"
      titulo="No pudimos preparar el catálogo"
      :mensaje="mensajeDeError(preparacion.error)"
      @reintentar="preparacion.ejecutar()"
    />

    <div v-else class="chat">
      <p class="chat__contexto">
        Contexto del asistente: <strong>{{ cantidadEnCache }}</strong> mangas del catálogo cargados.
      </p>

      <ol class="chat__mensajes" role="log" aria-live="polite" aria-label="Conversación con el asistente">
        <li v-if="!mensajes.length" class="chat__bienvenida">
          <p class="chat__bienvenida-titulo">¡Hola! Soy tu guía de mangas ✦</p>
          <p>Escribí tu pedido o tocá una de estas ideas:</p>
          <ul class="sugerencias">
            <li v-for="s in sugerencias" :key="s">
              <button type="button" class="sugerencia" :disabled="!firebaseConfigurado || pensando" @click="enviar(s)">
                {{ s }}
              </button>
            </li>
          </ul>
        </li>

        <MensajeAsistente v-for="m in mensajes" :key="m.id" :mensaje="m" />

        <li v-if="pensando" class="mensaje mensaje--asistente">
          <p class="mensaje__autor">Asistente Otaku</p>
          <div class="mensaje__burbuja" role="status">
            <span class="puntos" aria-hidden="true"><span></span><span></span><span></span></span>
            <span class="visually-hidden">El asistente está pensando…</span>
          </div>
        </li>
        <li ref="finalChat" class="chat__final" aria-hidden="true"></li>
      </ol>

      <form class="chat__form" @submit.prevent="enviar()">
        <label class="visually-hidden" for="pedido-ia">Tu pedido para el asistente</label>
        <textarea
          id="pedido-ia"
          v-model="pedido"
          class="chat__entrada"
          rows="2"
          :maxlength="LARGO_MAXIMO"
          placeholder="Ej: algo rápido para leer en el colectivo, con humor…"
          :disabled="!firebaseConfigurado"
          @keydown.enter.exact.prevent="enviar()"
        ></textarea>
        <div class="chat__pie">
          <span class="chat__contador" aria-hidden="true">{{ pedido.length }}/{{ LARGO_MAXIMO }}</span>
          <button type="submit" class="btn btn--primario" :disabled="!puedeEnviar">
            {{ pensando ? 'Pensando…' : espera > 0 ? `Esperá ${espera}s` : 'Pedir recomendación' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
