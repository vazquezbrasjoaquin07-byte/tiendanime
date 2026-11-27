import { onBeforeUnmount, ref, watch } from 'vue'
export function useDebouncedRef(origen, espera = 400) {
  const retrasado = ref(origen.value)
  let temporizador = null

  watch(origen, (nuevo) => {
    clearTimeout(temporizador)
    temporizador = setTimeout(() => {
      retrasado.value = nuevo
    }, espera)
  })

  onBeforeUnmount(() => clearTimeout(temporizador))

  return retrasado
}
